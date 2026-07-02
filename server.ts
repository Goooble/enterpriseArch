import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const PORT = 3000;

async function startServer() {
  const app = express();
  
  // Set up body parsers with limits for diagram snapshots
  app.use(express.json({ limit: "15mb" }));
  app.use(express.urlencoded({ extended: true, limit: "15mb" }));

  // Initialize Gemini API
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  // API Endpoint to process workflow conversion
  app.post("/api/govflow/generate", async (req, res) => {
    console.log("[GovFlow Server] Received workflow generation request...");
    try {
      const { description, imageBase64, imageMime } = req.body;
      console.log(`[GovFlow Server] Input parameters: description length = ${description?.length || 0}, isImagePresent = ${!!imageBase64}`);

      if (!description && !imageBase64) {
        return res.status(400).json({ error: "Missing required workflow description or diagram image." });
      }

      // Check for valid API Key before running to avoid silent hangs or generic credential failure states
      if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "MY_GEMINI_API_KEY" || process.env.GEMINI_API_KEY.trim() === "") {
        console.error("[GovFlow Server] Failure: GEMINI_API_KEY is not configured or holds a placeholder.");
        return res.status(400).json({ 
          error: "GEMINI_API_KEY has not been configured in Secrets. Please click on 'Settings > Secrets' on the top-right of AI Studio's workspace and add your Gemini API key to run AI workflow generation." 
        });
      }

      const systemPrompt = `You are an expert Government Service Architect and GovFlow Diagram Generator.
Your task is to analyze a service blueprint, BPMN diagram, journey map, workflow description, process document, or photograph of a whiteboard and convert it into a structured GovFlow workflow.

Your goal is to identify and construct:
- Citizen-facing steps (pages, forms, uploads)
- Forms and data collection (fields, types, keys)
- Authentication or verification steps
- Decisions and branching logic
- External services and APIs (keys, requests, responses)
- Databases and state storage
- Notifications and messaging
- Scheduling or booking activities
- Missing dependencies
- Reusable service patterns

Node Types strictly mapping:
- 'page': Welcome/landing page, instruction screen, policy/info screens.
- 'form': Document upload, data collection forms (fields list, placeholders, etc.).
- 'auth': Multi-factor authentication, Citizen login, Gov ID auth step-up.
- 'payment': Secure online checkout, processing fees, license payments, or municipal taxes with gateways.
- 'api': External government legacy systems, REST APIs, or calculation/rules engine endpoints.
- 'decision': Route evaluator (Must connect to subsequent outcomes/pages/forms based on decision fields).
- 'database': Persistent record locking/storing block.
- 'notification': Citizen email, SMS, postal delivery, alert notification actions.

Edge mappings:
Every node must connect and transition cleanly. If a 'decision' node is used, specify explicit paths for 'YES', 'NO' or conditional evaluations.

You MUST produce a JSON adhering to the specified schema, where coordinates are laid out cleanly on a vertical flow (spaced out in steps, e.g. step 1: y: 0, step 2: y: 150, step 3: y: 300). For branches, offset x values (e.g. branch A: x: -150, branch B: x: 300). No overlapping nodes please.`;

      // Construct content parts strictly conforming to @google/genai SDK Part specifications
      const contentsParts: any[] = [];
      
      if (imageBase64 && imageMime) {
        contentsParts.push({
          inlineData: {
            mimeType: imageMime,
            data: imageBase64
          }
        });
      }

      const promptText = `Analyze the following input:
${description ? `[WORKFLOW DESCRIPTION / LOG / SPECIFICATION]:\n${description}` : "Analyze this workflow diagram/photo."}

Return a fully completed structured GovFlow JSON workflow database matching the requested schema. Ensure coordinates (x, y) are set nicely so the nodes are positioned logically on the canvas without overlaps. 

CRITICAL - RICH DATA REQUIREMENT:
To support production-ready simulation, you MUST enrich every node to the fullest possible extent:
1. For every 'page' node, you MUST generate a thorough 'contentBlocks' array containing:
   - At least one 'h1' block representing the page main title.
   - At least one 'h2' block representing subtitle instructions.
   - Multiple 'p' blocks representing detailed service information, eligibility policies, or instructions.
2. For every 'form' node, you MUST generate a rich 'formFields' array of realistic fields (e.g., email, street address, tax IDs, file uploads) with labels, types, and placeholders.
3. For every 'api' node, you MUST provide explicit 'requestFields' and 'responseFields' containing typical parameters (such as status codes, payload keys, or authentication tokens).
4. For every 'database' node, explain the specific record tables/schemas created or loaded in the 'documentation' field.
5. For every 'notification' node, include explicit placeholders for the target recipient and delivery channels.

Required Response Schema Structure:
- serviceName: string (Descriptive, e.g. "Municipal Permit Approval")
- summary: string (1-2 sentences of the intent)
- patterns: string[] (Recognized reusable pattern IDs)
- nodes: Array of AppNode structure
  - id: string (unique short string, e.g., "start", "api-verify", etc.)
  - type: 'page' | 'form' | 'auth' | 'payment' | 'api' | 'decision' | 'database' | 'notification'
  - label: string (concise name, e.g., "Verify Identity")
  - position: { x: number, y: number }
  - data: {
      label: string (same as label)
      type: as type
      latency: number (simulated typical delay in ms, default 0 or typical API delay)
      failRate: number (fail probability, e.g., 0.05 or 0)
      requiresAuth: boolean (whether active session authentication required, boolean)
      documentation: string (brief system intent explanation)
      contentBlocks: optional array of static elements (for page type, ex: [{ id: "b1", type: "h1", text: "Welcome to GovFlow" }, { id: "b2", type: "h2", text: "Please read before you begin" }, { id: "b3", type: "p", text: "Make sure you have your ID, permit registry, and verification status prepared." }])
      formFields: optional array of form fields (for form type, ex: [{ id: "f1", label: "Full Name", type: "text" | "number" | "email" | "textarea" | "checkbox", required: true, placeholder: "e.g. John Doe" }])
      requestFields: optional array of parameters (for api type, ex: [{ id: "r1", key: "citizen_id", value: "string", inRequest: true }])
      responseFields: optional array of parameters (for api type, ex: [{ id: "p1", key: "eligible", value: "true" }])
    }
- edges: Array of:
  - id: string (e.g. "e1", "e-decision-yes")
  - source: string (source node id)
  - target: string (target node id)
  - label: optional string (transition title like "YES: Validated", "NO: Denied")
  - data: optional object holding conditions { condition: { field: string, operator: "==" | "!=" | ">" | "<" | "contains", value: string } }
- missingDependencies: string[] (e.g. ["Identity Provider", "Payment Gateway"])
- assumptions: string[] (e.g. ["Assuming applicant has standard post code format", "Requires prior login session"])`;

      contentsParts.push({ text: promptText });

      // Define schema fields structure using GoogleGenAI Type
      const responseSchema = {
        type: Type.OBJECT,
        properties: {
          serviceName: { type: Type.STRING, description: "Highly polished human title of this public service flow." },
          summary: { type: Type.STRING, description: "Brief design specification of the diagram flow." },
          patterns: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "An array of identified reusable service patterns."
          },
          nodes: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                type: { type: Type.STRING },
                label: { type: Type.STRING },
                position: {
                  type: Type.OBJECT,
                  properties: {
                    x: { type: Type.NUMBER },
                    y: { type: Type.NUMBER }
                  },
                  required: ["x", "y"]
                },
                data: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    type: { type: Type.STRING },
                    latency: { type: Type.NUMBER },
                    failRate: { type: Type.NUMBER },
                    requiresAuth: { type: Type.BOOLEAN },
                    documentation: { type: Type.STRING },
                    contentBlocks: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          id: { type: Type.STRING },
                          type: { type: Type.STRING }, // 'h1' | 'h2' | 'p'
                          text: { type: Type.STRING }
                        },
                        required: ["id", "type", "text"]
                      }
                    },
                    formFields: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          id: { type: Type.STRING },
                          label: { type: Type.STRING },
                          type: { type: Type.STRING }, // 'text' | 'number' | 'email' | 'textarea' | 'checkbox'
                          placeholder: { type: Type.STRING },
                          required: { type: Type.BOOLEAN }
                        },
                        required: ["id", "label", "type", "required"]
                      }
                    },
                    requestFields: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          id: { type: Type.STRING },
                          key: { type: Type.STRING },
                          value: { type: Type.STRING },
                          inRequest: { type: Type.BOOLEAN }
                        },
                        required: ["id", "key", "value"]
                      }
                    },
                    responseFields: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          id: { type: Type.STRING },
                          key: { type: Type.STRING },
                          value: { type: Type.STRING }
                        },
                        required: ["id", "key", "value"]
                      }
                    }
                  },
                  required: ["label", "type", "latency", "failRate", "requiresAuth"]
                }
              },
              required: ["id", "type", "label", "position", "data"]
            }
          },
          edges: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                source: { type: Type.STRING },
                target: { type: Type.STRING },
                label: { type: Type.STRING },
                data: {
                  type: Type.OBJECT,
                  properties: {
                    condition: {
                      type: Type.OBJECT,
                      properties: {
                        field: { type: Type.STRING },
                        operator: { type: Type.STRING },
                        value: { type: Type.STRING }
                      },
                      required: ["field", "operator", "value"]
                    }
                  }
                }
              },
              required: ["id", "source", "target"]
            }
          },
          missingDependencies: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          assumptions: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        },
        required: ["serviceName", "summary", "nodes", "edges", "missingDependencies", "assumptions"]
      };

      console.log("[GovFlow Server] Dispatching request to Gemini Flash model...");
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: { parts: contentsParts },
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json",
          responseSchema: responseSchema,
          temperature: 0.2
        }
      });

      console.log("[GovFlow Server] Received response from Gemini. Extracting text...");
      const text = response.text;
      if (!text) {
        throw new Error("Empty response from AI engine");
      }

      console.log("[GovFlow Server] Successfully retrieved structured response! Parsing JSON...");
      const trimmedData = text.trim();
      const parsed = JSON.parse(trimmedData);
      console.log(`[GovFlow Server] Completed parsing! Generated service Name: "${parsed.serviceName}". Generated nodes: ${parsed.nodes?.length}`);
      res.json(parsed);

    } catch (error: any) {
      console.error("[GovFlow Server] Error processing generation request:", error);
      res.status(500).json({ error: error?.message || "Parsing session failed." });
    }
  });

  // Serve static assets and Vite middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
