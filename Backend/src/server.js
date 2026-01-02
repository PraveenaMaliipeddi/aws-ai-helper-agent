import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { runChat, runAgent } from "./agent/agentLoop.js";

dotenv.config();

const app = express();

app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type"]
}));

app.use(express.json({ limit: "1mb" }));

app.get("/health", (req, res) => res.json({ status: "ok" }));

app.get("/.well-known/appspecific/com.chrome.devtools.json", (req, res) => {
  res.status(204).end();
});

app.get("/", (req, res) => {
  res.send("Backend running. Use /health, POST /api/chat, POST /api/agent");
});

app.post("/api/chat", async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ error: "Message is required" });

    const result = await runChat(message);
    res.json(result);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Chat failed", details: e.message });
  }
});

app.post("/api/agent", async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ error: "Message is required" });

    const result = await runAgent(message);
    res.json(result);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Agent failed", details: e.message });
  }
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));
