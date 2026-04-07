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
        is_autonomous INTEGER DEFAULT 0,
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

      CREATE TABLE IF NOT EXISTS system_context (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        goal TEXT,
        target_audience TEXT,
        main_kpi_target REAL,
        status TEXT DEFAULT 'active'
      );

      CREATE TABLE IF NOT EXISTS finances (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        total_budget REAL DEFAULT 0,
        spent REAL DEFAULT 0,
        revenue REAL DEFAULT 0,
        last_update TEXT DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS platform_suggestions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        action_id TEXT,
        platform TEXT,
        suggested_budget REAL,
        estimated_kpi TEXT,
        strategy TEXT,
        status TEXT DEFAULT 'pending'
      );

      CREATE TABLE IF NOT EXISTS platform_execution (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        suggestion_id INTEGER,
        platform TEXT,
        actual_budget REAL,
        status TEXT DEFAULT 'running',
        start_time TEXT DEFAULT CURRENT_TIMESTAMP,
        end_time TEXT,
        result_data TEXT
      );

      CREATE TABLE IF NOT EXISTS budget_tracker (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        module_id TEXT,
        amount REAL,
        type TEXT, -- 'expense' or 'income'
        timestamp TEXT DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Seed Data if empty
    const moduleCount = db.prepare("SELECT COUNT(*) as count FROM modules").get().count;
    if (moduleCount === 0) {
      console.log("Seeding revolutionary workflow...");
      
      const insertModule = db.prepare(`INSERT INTO modules (id, name, type, input, process, output, kpi, tool, level, position_x, position_y) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
      insertModule.run('ads-1', 'ADS ENGINE', 'ads', 'Budget & Mots-clés', 'IA Audience Matching', 'Trafic Qualifié', 'CTR (%)', 'Google Ads', 1, 100, 200);
      insertModule.run('shopify-1', 'SHOPIFY CORE', 'shopify', 'Trafic Ads', 'Dynamic Product Rendering', 'Ventes', 'Conversion (%)', 'Shopify', 1, 500, 200);
      
      const insertConn = db.prepare(`INSERT INTO connections (id, source, target, label, trigger_config) VALUES (?, ?, ?, ?, ?)`);
      insertConn.run('conn-1', 'ads-1', 'shopify-1', 'Flux de Données', JSON.stringify({
        type: 'webhook',
        url: 'https://webhook.site/VOTRE_URL_ICI',
        method: 'POST',
        payload: { event: 'ad_click', system: 'Realiter_EVO' }
      }));
      
      db.prepare("INSERT INTO logs (type, message) VALUES (?, ?)")
        .run('SYSTEM_INIT', 'Nexus de Croissance initialisé. En attente d\'évolution.');
    }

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
      `INSERT OR REPLACE INTO modules (id, name, type, input, process, output, kpi, tool, level, is_autonomous, position_x, position_y, data_history) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    stmt.run(id, m.name, m.type || 'custom', m.input, m.process, m.output, m.kpi, m.tool, m.level || 1, m.is_autonomous ? 1 : 0, m.position?.x || 0, m.position?.y || 0, JSON.stringify(m.data_history || []));
    res.status(201).json({ ...m, id });
  } catch (error) {
    res.status(500).json({ error: "Failed to save module" });
  }
});

app.put("/api/modules/:id", (req, res) => {
  try {
    const m = req.body;
    const stmt = db.prepare(
      `UPDATE modules SET name=?, type=?, input=?, process=?, output=?, kpi=?, tool=?, level=?, is_autonomous=?, position_x=?, position_y=?, data_history=? WHERE id=?`
    );
    stmt.run(m.name, m.type, m.input, m.process, m.output, m.kpi, m.tool, m.level, m.is_autonomous ? 1 : 0, m.position?.x, m.position?.y, JSON.stringify(m.data_history), req.params.id);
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
    res.json(connections.map((c: any) => {
      let trigger = { type: 'webhook', url: '', method: 'POST', payload: {} };
      try {
        if (c.trigger_config) {
          trigger = { ...trigger, ...JSON.parse(c.trigger_config) };
        }
      } catch (e) {
        console.error("Error parsing trigger_config", e);
      }
      
      return {
        id: c.id,
        source: c.source,
        target: c.target,
        label: c.label || '',
        animated: true,
        style: { stroke: '#3b82f6', strokeWidth: 2 },
        markerEnd: { type: 'arrowclosed', color: '#3b82f6' },
        data: { trigger }
      };
    }));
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
        const triggerConfig = edge.data?.trigger || { type: 'webhook', url: '', method: 'POST', payload: {} };
        insert.run(edge.id, edge.source, edge.target, edge.label || '', JSON.stringify(triggerConfig));
      }
    });
    
    transaction(edges);
    res.status(201).json({ success: true });
  } catch (error) {
    console.error("Save connections error:", error);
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

// Great Sage Status Endpoint
app.get("/api/system/status", (req, res) => {
  try {
    const moduleCount = db.prepare("SELECT COUNT(*) as count FROM modules").get().count;
    const connectionCount = db.prepare("SELECT COUNT(*) as count FROM connections").get().count;
    const logCount = db.prepare("SELECT COUNT(*) as count FROM logs").get().count;
    const lastLog = db.prepare("SELECT * FROM logs ORDER BY timestamp DESC LIMIT 1").get();
    
    res.json({
      status: "ACTIVE",
      system_voice: "Raphael",
      stats: { modules: moduleCount, connections: connectionCount, logs: logCount },
      last_event: lastLog ? lastLog.message : "System initialized."
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch system status" });
  }
});

// System Context & Finances Endpoints
app.get("/api/system/context", (req, res) => {
  try {
    const context = db.prepare("SELECT * FROM system_context ORDER BY id DESC LIMIT 1").get();
    res.json(context || { goal: "Non défini", target_audience: "Non définie", main_kpi_target: 0 });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch context" });
  }
});

app.post("/api/system/context", (req, res) => {
  try {
    const { goal, target_audience, main_kpi_target } = req.body;
    db.prepare("INSERT INTO system_context (goal, target_audience, main_kpi_target) VALUES (?, ?, ?)")
      .run(goal, target_audience, main_kpi_target);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to save context" });
  }
});

app.get("/api/system/finances", (req, res) => {
  try {
    const finances = db.prepare("SELECT * FROM finances ORDER BY id DESC LIMIT 1").get();
    res.json(finances || { total_budget: 0, spent: 0, revenue: 0 });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch finances" });
  }
});

app.post("/api/system/finances", (req, res) => {
  try {
    const { total_budget, spent, revenue } = req.body;
    db.prepare("INSERT INTO finances (total_budget, spent, revenue) VALUES (?, ?, ?)")
      .run(total_budget, spent, revenue);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to save finances" });
  }
});

// Strategic Planning Engine (Raphael)
app.post("/api/ai/plan_parallel", (req, res) => {
  try {
    const { action, budget } = req.body;
    const actionId = Date.now().toString();
    const context = db.prepare("SELECT * FROM system_context ORDER BY id DESC LIMIT 1").get();
    
    const platforms = [
      { name: "Facebook Ads", weight: 0.4, kpi_est: "8.5%", cost_ratio: 0.3 },
      { name: "TikTok Ads", weight: 0.35, kpi_est: "12.2%", cost_ratio: 0.4 },
      { name: "Email Marketing", weight: 0.25, kpi_est: "22.1%", cost_ratio: 0.1 },
      { name: "Google Search", weight: 0.3, kpi_est: "5.4%", cost_ratio: 0.2 }
    ];

    const suggestions = platforms.map(p => {
      const suggestedBudget = (budget * p.cost_ratio);
      const strategy = `Optimisation contextuelle pour ${context?.target_audience || 'audience générale'}`;
      
      const result = db.prepare(`
        INSERT INTO platform_suggestions (action_id, platform, suggested_budget, estimated_kpi, strategy)
        VALUES (?, ?, ?, ?, ?)
      `).run(actionId, p.name, suggestedBudget, p.kpi_est, strategy);

      return {
        id: result.lastInsertRowid,
        platform: p.name,
        allocated_budget: suggestedBudget.toFixed(2),
        estimated_kpi: p.kpi_est,
        strategy
      };
    });

    db.prepare("INSERT INTO logs (type, message, details) VALUES (?, ?, ?)")
      .run("STRATEGY", `Raphael a planifié une orchestration parallèle pour: ${action}`, JSON.stringify(suggestions));

    res.json({
      actionId,
      action,
      total_budget: budget,
      plan: suggestions,
      recommendation: "Planification terminée. Prêt pour exécution immédiate."
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to generate plan" });
  }
});

// Action Engine: Real Execution
app.post("/api/ai/execute_parallel", async (req, res) => {
  try {
    const { actionId, suggestions } = req.body;
    const results = [];

    for (const suggestion of suggestions) {
      // 1. Record Execution Start
      const execResult = db.prepare(`
        INSERT INTO platform_execution (suggestion_id, platform, actual_budget, status)
        VALUES (?, ?, ?, ?)
      `).run(suggestion.id, suggestion.platform, suggestion.allocated_budget, 'executing');

      const executionId = execResult.lastInsertRowid;

      // 2. Simulate Real Action (Webhook/API Call)
      // In a real scenario, we would call the platform's API here.
      const success = Math.random() > 0.1; // 90% success rate for simulation
      
      // Update Finance Tracker
      db.prepare("UPDATE finances SET spent = spent + ? WHERE id = (SELECT MAX(id) FROM finances)")
        .run(suggestion.allocated_budget);

      // 3. Update Execution Status
      db.prepare("UPDATE platform_execution SET status = ?, end_time = ?, result_data = ? WHERE id = ?")
        .run(success ? 'completed' : 'failed', new Date().toISOString(), JSON.stringify({ success }), executionId);

      // 4. Update Suggestion Status
      db.prepare("UPDATE platform_suggestions SET status = ? WHERE id = ?")
        .run(success ? 'executed' : 'failed', suggestion.id);

      results.push({ platform: suggestion.platform, success });
    }

    db.prepare("INSERT INTO logs (type, message, details) VALUES (?, ?, ?)")
      .run("EXECUTION", `Action Engine a exécuté le plan ${actionId}`, JSON.stringify(results));

    res.json({ success: true, results });
  } catch (error) {
    res.status(500).json({ error: "Failed to execute plan" });
  }
});

// Trigger Endpoint
app.post("/api/trigger", async (req, res) => {
  try {
    const { sourceId, targetId, payload, triggerOverride } = req.body;
    
    let trigger = triggerOverride;
    
    if (!trigger) {
      const connection = db.prepare("SELECT * FROM connections WHERE source=? AND target=?").get(sourceId, targetId);
      if (!connection) return res.status(404).json({ error: "Connection not found" });
      trigger = JSON.parse(connection.trigger_config || '{}');
    }
    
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
    
    // --- HEARTBEAT SYSTEM (Autonomous Industry Mode) ---
    setInterval(async () => {
      try {
        const modules = db.prepare('SELECT * FROM modules').all();
        const finances = db.prepare("SELECT * FROM finances ORDER BY id DESC LIMIT 1").get() || { total_budget: 0, spent: 0, revenue: 0 };

        for (const module of modules) {
          // 1. Auto-Evolution logic: Only if autonomous mode is ON
          if (module.is_autonomous && module.kpi_value > 90 && Math.random() > 0.8) {
            const newLevel = (module.level || 1) + 1;
            db.prepare('UPDATE modules SET level = ? WHERE id = ?')
              .run(newLevel, module.id);
            
            db.prepare("INSERT INTO logs (type, message, details) VALUES (?, ?, ?)")
              .run('SYSTEM', `EVOLUTION_AUTO: ${module.name} élevé au LVL ${newLevel}`, `Raphael a détecté une performance optimale.`);
          }

          // 2. Neural Re-routing Simulation (Real Power)
          if (module.is_autonomous && module.kpi_value < 20 && Math.random() > 0.9) {
            db.prepare("INSERT INTO logs (type, message, details) VALUES (?, ?, ?)")
              .run('NEURAL_REPAIR', `RE-ROUTAGE: ${module.name} (KPI critique)`, `Raphael a redirigé le flux vers un module de secours.`);
          }

          // 3. Budget Consumption Simulation
          if (module.is_autonomous && finances.total_budget > finances.spent) {
            const cost = Math.random() * 5;
            const rev = Math.random() * 8;
            db.prepare("INSERT INTO finances (total_budget, spent, revenue) VALUES (?, ?, ?)")
              .run(finances.total_budget, finances.spent + cost, finances.revenue + rev);
          }
        }
      } catch (e) {
        console.error("Heartbeat error:", e);
      }
    }, 20000); // Pulse every 20 seconds
  });
}

startServer().catch(err => {
  console.error("Critical server error:", err);
  process.exit(1);
});
