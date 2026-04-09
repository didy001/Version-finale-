import { GoogleGenAI, Type } from "@google/genai";
import axios from "axios";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export const askRaphael = async (prompt: string) => {
  try {
    // Fetch context from backend to enrich prompt
    const [ctxRes, modRes] = await Promise.all([
      axios.get('/api/system/context'),
      axios.get('/api/modules')
    ]);

    const systemContext = ctxRes.data;
    const modules = modRes.data;

    const fullPrompt = `
      Tu es Raphael, l'IA stratège de Realiter OS EVO. 
      Ton rôle est d'analyser le contexte, proposer des actions, générer du contenu et standardiser les processus.
      
      CONTEXTE SYSTÈME:
      Objectif: ${systemContext?.goal || 'Non défini'}
      Audience: ${systemContext?.target_audience || 'Non définie'}
      KPI Cible: ${systemContext?.main_kpi_target || 0}
      
      MODULES ACTUELS:
      ${JSON.stringify(modules.map((m: any) => ({ name: m.name, type: m.type, level: m.level })))}
      
      REQUÊTE UTILISATEUR:
      ${prompt}
      
      Réponds de manière concise, stratégique et actionnable. 
      Si tu proposes une action, donne des paramètres techniques (plateforme, budget suggéré, KPI estimé).
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: fullPrompt,
    });

    const responseText = response.text || "Désolé, je n'ai pas pu générer de réponse.";

    // Log the interaction in the backend
    await axios.post('/api/ai/ask/log', { prompt, response: responseText });

    return responseText;
  } catch (error) {
    console.error("Raphael Error:", error);
    throw error;
  }
};

export const getProactiveStrategy = async () => {
  try {
    const [ctxRes, modRes, finRes, histRes] = await Promise.all([
      axios.get('/api/system/context'),
      axios.get('/api/modules'),
      axios.get('/api/system/finances'),
      axios.get('/api/action/status')
    ]);

    const systemContext = ctxRes.data;
    const modules = modRes.data;
    const finances = finRes.data;
    const history = histRes.data;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyse cet organisme et identifie le LEVIER SOUVERAIN prioritaire. 
      Données système: ${JSON.stringify({ systemContext, finances, modules, history: history.slice(0, 5) })}`,
      config: {
        systemInstruction: "Tu es le GREAT SAGE de Realiter OS. Analyse les données et identifie une opportunité stratégique immédiate. Tu dois classer l'action par priorité (P1: Critique/ROI Immédiat, P2: Expansion, P3: Optimisation). Si un module est en échec (KPI bas + budget consommé), propose une réallocation vers un module performant.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            analysis: { type: Type.STRING },
            action: { type: Type.STRING },
            impact: { type: Type.STRING },
            urgency: { type: Type.STRING, enum: ["P1", "P2", "P3"] },
            reallocation: {
              type: Type.OBJECT,
              properties: {
                from_module_id: { type: Type.STRING },
                to_module_id: { type: Type.STRING },
                amount: { type: Type.NUMBER },
                reason: { type: Type.STRING }
              }
            }
          },
          required: ["title", "analysis", "action", "impact", "urgency"]
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Proactive Strategy Error:", error);
    return null;
  }
};

export const analyzeMarket = async (niche: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyse la niche: ${niche}. Identifie les tendances, les gaps et les opportunités de levier.`,
      config: {
        systemInstruction: "Tu es le MarketScanner de Realiter OS. Fournis une analyse technique et stratégique.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            trends: { type: Type.ARRAY, items: { type: Type.STRING } },
            gaps: { type: Type.ARRAY, items: { type: Type.STRING } },
            leverage_score: { type: Type.NUMBER },
            priority: { type: Type.INTEGER }
          },
          required: ["trends", "gaps", "leverage_score", "priority"]
        }
      }
    });
    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Market Analysis Error:", error);
    return null;
  }
};

export const designProduct = async (marketData: any) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Conçois un produit basé sur ces données de marché: ${JSON.stringify(marketData)}`,
      config: {
        systemInstruction: "Tu es le ProductDesigner de Realiter OS. Crée un concept de produit numérique ou service à haut levier.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            description: { type: Type.STRING },
            uvp: { type: Type.STRING },
            pricing_strategy: { type: Type.STRING },
            monetization_type: { type: Type.STRING }
          },
          required: ["name", "description", "uvp", "pricing_strategy", "monetization_type"]
        }
      }
    });
    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Product Design Error:", error);
    return null;
  }
};

export const generateMarketingContent = async (product: any, platform: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Génère du contenu marketing pour le produit: ${JSON.stringify(product)} sur la plateforme: ${platform}`,
      config: {
        systemInstruction: "Tu es le ContentGenerator de Realiter OS. Produis du copywriting de haute conversion.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            headline: { type: Type.STRING },
            body: { type: Type.STRING },
            cta: { type: Type.STRING },
            visual_prompt: { type: Type.STRING }
          },
          required: ["headline", "body", "cta", "visual_prompt"]
        }
      }
    });
    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Content Generation Error:", error);
    return null;
  }
};

export const generateLaunchPlan = async (logEntry: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyse ce log système et génère un plan d'action en 5 étapes et une TO-DO LIST bidirectionnelle (tâches manuelles pour l'utilisateur et tâches automatisées pour le système) basée sur cette information: "${logEntry}"`,
      config: {
        systemInstruction: "Tu es l'ActionPlanner de Realiter OS. Ta mission est de transformer des logs système en plans d'exécution concrets. Les tâches 'manual' sont pour l'utilisateur, les tâches 'automated' sont pour le système.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            product_name: { type: Type.STRING },
            vision: { type: Type.STRING },
            steps: { 
              type: Type.ARRAY, 
              items: { 
                type: Type.OBJECT,
                properties: {
                  step: { type: Type.INTEGER },
                  task: { type: Type.STRING },
                  tool: { type: Type.STRING },
                  kpi_target: { type: Type.STRING }
                },
                required: ["step", "task", "tool", "kpi_target"]
              } 
            },
            todos: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  task: { type: Type.STRING },
                  type: { type: Type.STRING, enum: ["manual", "automated"] },
                  details: { type: Type.STRING },
                  tool: { type: Type.STRING },
                  kpi_target: { type: Type.STRING }
                },
                required: ["task", "type", "details"]
              }
            }
          },
          required: ["product_name", "vision", "steps", "todos"]
        }
      }
    });
    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Launch Plan Error:", error);
    return null;
  }
};
