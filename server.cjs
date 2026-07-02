var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_vite = require("vite");
var import_genai = require("@google/genai");
var import_dotenv = __toESM(require("dotenv"), 1);
import_dotenv.default.config();
var PORT = 3e3;
async function startServer() {
  const app = (0, import_express.default)();
  app.use(import_express.default.json({ limit: "15mb" }));
  app.use(import_express.default.urlencoded({ extended: true, limit: "15mb" }));
  const ai = new import_genai.GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build"
      }
    }
  });
  app.post("/api/govflow/generate", async (req, res) => {
    console.log("[GovFlow Server] Received workflow generation request...");
    try {
      const { description, imageBase64, imageMime } = req.body;
      console.log(`[GovFlow Server] Input parameters: description length = ${description?.length || 0}, isImagePresent = ${!!imageBase64}`);
      if (!description && !imageBase64) {
        return res.status(400).json({ error: "Missing required workflow description or diagram image." });
      }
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
      const contentsParts = [];
      if (imageBase64 && imageMime) {
        contentsParts.push({
          inlineData: {
            mimeType: imageMime,
            data: imageBase64
          }
        });
      }
      const promptText = `Analyze the following input:
${description ? `[WORKFLOW DESCRIPTION / LOG / SPECIFICATION]:
${description}` : "Analyze this workflow diagram/photo."}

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
      const responseSchema = {
        type: import_genai.Type.OBJECT,
        properties: {
          serviceName: { type: import_genai.Type.STRING, description: "Highly polished human title of this public service flow." },
          summary: { type: import_genai.Type.STRING, description: "Brief design specification of the diagram flow." },
          patterns: {
            type: import_genai.Type.ARRAY,
            items: { type: import_genai.Type.STRING },
            description: "An array of identified reusable service patterns."
          },
          nodes: {
            type: import_genai.Type.ARRAY,
            items: {
              type: import_genai.Type.OBJECT,
              properties: {
                id: { type: import_genai.Type.STRING },
                type: { type: import_genai.Type.STRING },
                label: { type: import_genai.Type.STRING },
                position: {
                  type: import_genai.Type.OBJECT,
                  properties: {
                    x: { type: import_genai.Type.NUMBER },
                    y: { type: import_genai.Type.NUMBER }
                  },
                  required: ["x", "y"]
                },
                data: {
                  type: import_genai.Type.OBJECT,
                  properties: {
                    label: { type: import_genai.Type.STRING },
                    type: { type: import_genai.Type.STRING },
                    latency: { type: import_genai.Type.NUMBER },
                    failRate: { type: import_genai.Type.NUMBER },
                    requiresAuth: { type: import_genai.Type.BOOLEAN },
                    documentation: { type: import_genai.Type.STRING },
                    contentBlocks: {
                      type: import_genai.Type.ARRAY,
                      items: {
                        type: import_genai.Type.OBJECT,
                        properties: {
                          id: { type: import_genai.Type.STRING },
                          type: { type: import_genai.Type.STRING },
                          // 'h1' | 'h2' | 'p'
                          text: { type: import_genai.Type.STRING }
                        },
                        required: ["id", "type", "text"]
                      }
                    },
                    formFields: {
                      type: import_genai.Type.ARRAY,
                      items: {
                        type: import_genai.Type.OBJECT,
                        properties: {
                          id: { type: import_genai.Type.STRING },
                          label: { type: import_genai.Type.STRING },
                          type: { type: import_genai.Type.STRING },
                          // 'text' | 'number' | 'email' | 'textarea' | 'checkbox'
                          placeholder: { type: import_genai.Type.STRING },
                          required: { type: import_genai.Type.BOOLEAN }
                        },
                        required: ["id", "label", "type", "required"]
                      }
                    },
                    requestFields: {
                      type: import_genai.Type.ARRAY,
                      items: {
                        type: import_genai.Type.OBJECT,
                        properties: {
                          id: { type: import_genai.Type.STRING },
                          key: { type: import_genai.Type.STRING },
                          value: { type: import_genai.Type.STRING },
                          inRequest: { type: import_genai.Type.BOOLEAN }
                        },
                        required: ["id", "key", "value"]
                      }
                    },
                    responseFields: {
                      type: import_genai.Type.ARRAY,
                      items: {
                        type: import_genai.Type.OBJECT,
                        properties: {
                          id: { type: import_genai.Type.STRING },
                          key: { type: import_genai.Type.STRING },
                          value: { type: import_genai.Type.STRING }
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
            type: import_genai.Type.ARRAY,
            items: {
              type: import_genai.Type.OBJECT,
              properties: {
                id: { type: import_genai.Type.STRING },
                source: { type: import_genai.Type.STRING },
                target: { type: import_genai.Type.STRING },
                label: { type: import_genai.Type.STRING },
                data: {
                  type: import_genai.Type.OBJECT,
                  properties: {
                    condition: {
                      type: import_genai.Type.OBJECT,
                      properties: {
                        field: { type: import_genai.Type.STRING },
                        operator: { type: import_genai.Type.STRING },
                        value: { type: import_genai.Type.STRING }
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
            type: import_genai.Type.ARRAY,
            items: { type: import_genai.Type.STRING }
          },
          assumptions: {
            type: import_genai.Type.ARRAY,
            items: { type: import_genai.Type.STRING }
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
          responseSchema,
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
    } catch (error) {
      console.error("[GovFlow Server] Error processing generation request:", error);
      res.status(500).json({ error: error?.message || "Parsing session failed." });
    }
  });
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}
startServer();
//# sourceMappingURL=server.cjs.map
