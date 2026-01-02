import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { runAgent } from "./agent/agentLoop.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/", (req, res) => {
  res.send("AWS AI Helper Agent Backend is running. Use /health or POST /api/chat");
});

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.get("/.well-known/appspecific/com.chrome.devtools.json", (req, res) => {
  res.status(204).end();
});

app.post("/api/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    const result = await runAgent(message);
    return res.json(result);
  } catch (error) {
    console.error("Agent error:", error);
    return res.status(500).json({
      error: "Agent execution failed",
      message: error?.message || String(error)
    });
  }
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
