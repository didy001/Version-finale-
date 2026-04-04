import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import fs from "fs";
import Database from "better-sqlite3";

console.log("SERVER STARTING...");
fs.writeFileSync("test.txt", "SERVER STARTED AT " + new Date().toISOString());
const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "realiter.db");

app.use(express.json());

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", database: db ? "connected" : "disconnected" });
});

let db: any;

function initDb() {
  try {
    console.log("Initializing database at:", DB_FILE);
    
    // Ensure the directory exists
    const dbDir = path.dirname(DB_FILE);
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }

    db = new Database(DB_FILE);
    console.log("Database file opened. Running migrations...");

    db.exec(`
      CREATE TABLE IF NOT EXISTS modules (
        id TEXT PRIMARY KEY,
        name TEXT,
        type TEXT,
        input TEXT,
        process TEXT,
        output TEXT,
        kpi TEXT,
        tool TEXT,
        level INTEGER DEFAULT 1,
        position_x REAL,
        position_y REAL,
        data_history TEXT DEFAULT '[]'
      );

      CREATE TABLE IF NOT EXISTS connections (
        id TEXT PRIMARY KEY,
        source TEXT,
        target TEXT,
        label TEXT,
        trigger_config TEXT DEFAULT '{}'
      );

      CREATE TABLE IF NOT EXISTS logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp TEXT DEFAULT CURRENT_TIMESTAMP,
        type TEXT,
        message TEXT,
        details TEXT
      );
    `);
    console.log("Database initialized successfully.");
  } catch (error) {
    console.error("Failed to initialize database:", error);
    return false;
  }
  return true;
}

// API Routes
app.get("/api/modules", (req, res) => {
  try {
    const modules = db.prepare("SELECT * FROM modules").all();
    res.json(modules.map((m: any) => ({
      ...m,
      position: { x: m.position_x, y: m.position_y },
      data_history: JSON.parse(m.data_history || '[]')
    })));
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch modules" });
  }
});

app.post("/api/modules", (req, res) => {
  try {
    const m = req.body;
    const id = m.id || Date.now().toString();
    const stmt = db.prepare(
      `INSERT OR REPLACE INTO modules (id, name, type, input, process, output, kpi, tool, level, position_x, position_y, data_history) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    stmt.run(id, m.name, m.type || 'custom', m.input, m.process, m.output, m.kpi, m.tool, m.level || 1, m.position?.x || 0, m.position?.y || 0, JSON.stringify(m.data_history || []));
    res.status(201).json({ ...m, id });
  } catch (error) {
    res.status(500).json({ error: "Failed to save module" });
  }
});

app.put("/api/modules/:id", (req, res) => {
  try {
    const m = req.body;
    const stmt = db.prepare(
      `UPDATE modules SET name=?, type=?, input=?, process=?, output=?, kpi=?, tool=?, level=?, position_x=?, position_y=?, data_history=? WHERE id=?`
    );
    stmt.run(m.name, m.type, m.input, m.process, m.output, m.kpi, m.tool, m.level, m.position?.x, m.position?.y, JSON.stringify(m.data_history), req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to update module" });
  }
});

app.delete("/api/modules/:id", (req, res) => {
  try {
    db.prepare("DELETE FROM modules WHERE id=?").run(req.params.id);
    db.prepare("DELETE FROM connections WHERE source=? OR target=?").run(req.params.id, req.params.id);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: "Failed to delete module" });
  }
});

app.get("/api/connections", (req, res) => {
  try {
    const connections = db.prepare("SELECT * FROM connections").all();
    res.json(connections.map((c: any) => ({
      ...c,
      data: { trigger: JSON.parse(c.trigger_config || '{}') }
    })));
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch connections" });
  }
});

app.post("/api/connections", (req, res) => {
  try {
    const edges = req.body;
    db.prepare("DELETE FROM connections").run();
    const insert = db.prepare("INSERT INTO connections (id, source, target, label, trigger_config) VALUES (?, ?, ?, ?, ?)");
    
    const transaction = db.transaction((edges: any[]) => {
      for (const edge of edges) {
        insert.run(edge.id, edge.source, edge.target, edge.label || '', JSON.stringify(edge.data?.trigger || {}));
      }
    });
    
    transaction(edges);
    res.status(201).json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to save connections" });
  }
});

// Logs Endpoint
app.get("/api/logs", (req, res) => {
  try {
    const logs = db.prepare("SELECT * FROM logs ORDER BY timestamp DESC LIMIT 50").all();
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch logs" });
  }
});

// Trigger Endpoint
app.post("/api/trigger", async (req, res) => {
  try {
    const { sourceId, targetId, payload } = req.body;
    const connection = db.prepare("SELECT * FROM connections WHERE source=? AND target=?").get(sourceId, targetId);
    
    if (!connection) return res.status(404).json({ error: "Connection not found" });
    
    const trigger = JSON.parse(connection.trigger_config || '{}');
    
    if (trigger.type === 'webhook' && trigger.url) {
      try {
        const response = await fetch(trigger.url, {
          method: trigger.method || 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...trigger.payload, ...payload })
        });
        const result = await response.json();
        
        db.prepare("INSERT INTO logs (type, message, details) VALUES (?, ?, ?)")
          .run('TRIGGER_SUCCESS', `Webhook sent to ${trigger.url}`, JSON.stringify(result));
          
        return res.json({ status: "triggered", result });
      } catch (fetchError: any) {
        db.prepare("INSERT INTO logs (type, message, details) VALUES (?, ?, ?)")
          .run('TRIGGER_ERROR', `Failed to send webhook to ${trigger.url}`, fetchError.message);
        throw fetchError;
      }
    }
    
    res.json({ status: "no_action_configured" });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Auto-Optimization Logic (Simulation)
app.post("/api/modules/:id/optimize", (req, res) => {
  try {
    const { kpiValue } = req.body;
    const module = db.prepare("SELECT * FROM modules WHERE id=?").get(req.params.id);
    
    if (!module) return res.status(404).json({ error: "Module not found" });
    
    const history = JSON.parse(module.data_history || '[]');
    history.push({ timestamp: new Date().toISOString(), value: kpiValue });
    
    let newLevel = module.level;
    let newProcess = module.process;
    let upgraded = false;
    
    if (kpiValue > 80) {
      newLevel += 1;
      newProcess = `${module.process} (Optimized v${newLevel})`;
      upgraded = true;
    }
    
    db.prepare("UPDATE modules SET level=?, process=?, data_history=? WHERE id=?")
      .run(newLevel, newProcess, JSON.stringify(history), req.params.id);
    
    db.prepare("INSERT INTO logs (type, message, details) VALUES (?, ?, ?)")
      .run('OPTIMIZATION', `Module ${module.name} optimized with KPI ${kpiValue}`, JSON.stringify({ oldLevel: module.level, newLevel, upgraded }));
      
    res.json({ level: newLevel, process: newProcess, upgraded });
  } catch (error) {
    res.status(500).json({ error: "Failed to optimize module" });
  }
});

async function startServer() {
  initDb();

  if (process.env.NODE_ENV !== "production") {
    console.log("Starting Vite in middleware mode...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch(err => {
  console.error("Critical server error:", err);
  process.exit(1);
});
