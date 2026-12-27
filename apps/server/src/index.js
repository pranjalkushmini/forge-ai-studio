import cors from "cors";
import express from "express";
import { createHash } from "node:crypto";

const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));

const port = Number(process.env.PORT || 8787);

function localScenePlan(prompt) {
  const text = String(prompt || "").toLowerCase();
  if (/egg|chicken|character|avatar|creature/.test(text)) {
    const isEgg = /egg/.test(text);
    return {
      objects: [
        {id:"ai-character-spawn",name:isEgg?"Golden Egg Creature":"Custom Creature",type:"Spawn",position:"0, 0, 3",color:"#A184FF",icon:"◎"},
        {id:"ai-character-body",name:isEgg?"Egg Body":"Creature Body",type:"Model",position:"0, 1, 0",color:isEgg?"#F2B45D":"#69C98A",icon:isEgg?"●":"♟"},
        {id:"ai-character-glow",name:isEgg?"Egg Glow Accent":"Creature Effect",type:"Part",position:"0, 2, 0",color:"#FFF0A6",icon:"✦"},
      ],
      explanation: isEgg
        ? "Created an editable golden egg creature draft with a spawn, stylized body, and glow accent. Next steps: add eyes, rigging, animation, and a PBR material."
        : "Created an editable creature/avatar starter with a spawn and stylized body. It is ready for mesh, rig, texture, and animation refinements.",
    };
  }
  if (/obby|parkour|jump/.test(text)) {
    return {
      objects: [
        {id:"ai-obby-spawn",name:"AI Obby Spawn",type:"Spawn",position:"0, 0, 4",color:"#A184FF",icon:"◎"},
        {id:"ai-obby-1",name:"Jump Platform",type:"Part",position:"0, 1, 1",color:"#73D3A1",icon:"▰"},
        {id:"ai-obby-2",name:"Jump Platform",type:"Part",position:"2, 2, -2",color:"#F2B45D",icon:"▰"},
        {id:"ai-obby-3",name:"Finish Platform",type:"Part",position:"-1, 3, -5",color:"#63A7F5",icon:"▰"},
      ],
      explanation: "Created a start spawn and a three-stage parkour route. The platforms are editable and can later be replaced with marketplace parts or AI-generated meshes.",
    };
  }
  if (/forest|nature|meadow|park/.test(text)) {
    return {
      objects: [
        {id:"ai-forest-spawn",name:"Forest Spawn",type:"Spawn",position:"0, 0, 3",color:"#A184FF",icon:"◎"},
        {id:"ai-forest-1",name:"Ancient Oak",type:"Model",position:"-3, 0, 0",color:"#69C98A",icon:"♣"},
        {id:"ai-forest-2",name:"Ancient Oak",type:"Model",position:"3, 0, -2",color:"#69C98A",icon:"♣"},
        {id:"ai-forest-3",name:"Golden Reward",type:"Part",position:"0, 1, -4",color:"#F2B45D",icon:"●"},
      ],
      explanation: "Created a forest starter layout with a spawn, two editable tree models, and a reward point.",
    };
  }
  return {
    objects: [
      {id:"ai-adventure-spawn",name:"Adventure Spawn",type:"Spawn",position:"0, 0, 4",color:"#A184FF",icon:"◎"},
      {id:"ai-adventure-path",name:"Adventure Path",type:"Part",position:"-2, 0, 0",color:"#70A9FF",icon:"▰"},
      {id:"ai-adventure-reward",name:"Reward Sphere",type:"Part",position:"3, 1, -3",color:"#F2B45D",icon:"●"},
    ],
    explanation: "Created a general adventure loop with a spawn, route element, and reward point. Open the AI agent again to refine the scene.",
  };
}

async function callOpenAiCompatible(prompt, existingObjects) {
  if (!process.env.AI_API_URL || !process.env.AI_API_KEY) return null;
  const system = "You are a game scene design agent. Return strict JSON with objects and explanation. Objects require id,name,type,position,color,icon. Only use types Spawn, Model, Part, Terrain.";
  const response = await fetch(process.env.AI_API_URL, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${process.env.AI_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.AI_MODEL || "forge-agent",
      messages: [
        { role: "system", content: system },
        { role: "user", content: `Existing objects: ${JSON.stringify(existingObjects)}\nRequest: ${prompt}` },
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
    }),
  });
  if (!response.ok) throw new Error(`AI provider returned ${response.status}`);
  const completion = await response.json();
  const content = completion.choices?.[0]?.message?.content;
  return content ? JSON.parse(content) : null;
}

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    ai: Boolean(process.env.AI_API_URL && process.env.AI_API_KEY),
    publishing: Boolean(process.env.ROBLOX_API_KEY && process.env.ROBLOX_UNIVERSE_ID),
  });
});

app.post("/api/agent/plan", async (req, res) => {
  const prompt = String(req.body?.prompt || "").trim();
  if (!prompt) return res.status(400).json({ error: "prompt is required" });
  if (prompt.length > 2000) return res.status(400).json({ error: "prompt is too long" });

  try {
    const aiPlan = await callOpenAiCompatible(prompt, req.body?.objects || []);
    if (aiPlan?.objects && aiPlan?.explanation) {
      return res.json(aiPlan);
    }
  } catch (error) {
    console.error("AI provider unavailable:", error.message);
  }
  return res.json(localScenePlan(prompt));
});

app.post("/api/publish", async (req, res) => {
  const projectName = String(req.body?.projectName || "Forge AI Draft").slice(0, 80);
  const objectCount = Number(req.body?.objectCount || 0);
  const hasConfig = Boolean(process.env.ROBLOX_API_KEY && process.env.ROBLOX_UNIVERSE_ID);

  if (!hasConfig) {
    return res.json({
      mode: "preview",
      message: "Roblox publishing credentials are not configured.",
      projectName,
      objectCount,
      requestId: createHash("sha256").update(`${projectName}:${Date.now()}`).digest("hex").slice(0, 12),
    });
  }

  return res.status(501).json({
    mode: "configured",
    error: "Open Cloud publishing adapter is intentionally not enabled until the exact place/version API contract is confirmed.",
  });
});

app.listen(port, "0.0.0.0", () => {
  console.log(`Forge AI server listening on http://0.0.0.0:${port}`);
});
