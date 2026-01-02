import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";

function time() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function Chat() {
  const [mode, setMode] = useState("agent"); // "chat" | "agent"
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text:
        "👋 **Welcome to the AI AWS Helper**\n\n" +
        "Use **Chat** for normal Q&A.\n" +
        "Use **Agent** when you want tool-calling (it will run tools and show what it did).\n\n" +
        "**Try (Agent mode):**\n" +
        "- Create an S3 bucket name for project praveena-ai-agent in prod\n" +
        "- Generate Terraform for private S3 + CloudFront (OAC)\n",
      time: time()
    }
  ]);

  const listRef = useRef(null);

  // IMPORTANT: in production, VITE_API_URL must be your Render URL
  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:8080";

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages, loading]);

  async function send() {
    const text = input.trim();
    if (!text || loading) return;

    setMessages((m) => [...m, { role: "user", text, time: time() }]);
    setInput("");
    setLoading(true);

    try {
      const endpoint = mode === "agent" ? "/api/agent" : "/api/chat";

      const res = await fetch(`${apiUrl}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text })
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data?.details || data?.error || data?.message || `HTTP ${res.status}`);
      }

      // In agent mode, show tools used if available
      if (mode === "agent" && Array.isArray(data.toolLog) && data.toolLog.length > 0) {
        const toolMarkdown =
          "### ✅ Tools Used\n" +
          data.toolLog
            .map((t, idx) => {
              const inputStr = JSON.stringify(t.input, null, 2);
              const resultStr = JSON.stringify(t.result, null, 2);
              return (
                `**${idx + 1}. ${t.name}**\n\n` +
                `**Input:**\n\`\`\`json\n${inputStr}\n\`\`\`\n\n` +
                `**Result:**\n\`\`\`json\n${resultStr}\n\`\`\`\n`
              );
            })
            .join("\n");

        setMessages((m) => [
          ...m,
          {
            role: "assistant",
            text: `${toolMarkdown}\n---\n\n${data.finalText || ""}`,
            time: time()
          }
        ]);
      } else {
        // Normal chat response
        setMessages((m) => [
          ...m,
          {
            role: "assistant",
            text: data.finalText || "No response",
            time: time()
          }
        ]);
      }
    } catch (e) {
      setMessages((m) => [
        ...m,
        { role: "assistant", text: `❌ ${e.message}`, time: time() }
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.app}>
      {/* Header */}
      <header style={styles.header}>
        <div>
          <h1 style={styles.title}>AI AWS Helper</h1>
          <p style={styles.subtitle}>
            Mode:{" "}
            <b style={{ color: "white" }}>
              {mode === "agent" ? "Agent (Tool-Calling)" : "Chat (Simple)"}
            </b>{" "}
            · Terraform · CloudFront · IAM
          </p>
        </div>

        <div style={styles.headerRight}>
          <button
            onClick={() => setMode((m) => (m === "agent" ? "chat" : "agent"))}
            style={styles.toggleBtn}
            title="Switch between Chat and Agent mode"
          >
            Toggle: {mode === "agent" ? "Agent" : "Chat"}
          </button>

          <a
            href="https://d2jrcwmy0p72hq.cloudfront.net"
            target="_blank"
            rel="noopener noreferrer"
            style={styles.demoBtn}
          >
            Live Demo
          </a>
        </div>
      </header>

      {/* Chat Area */}
      <main ref={listRef} style={styles.chat}>
        {messages.map((m, i) => (
          <div
            key={i}
            style={{
              ...styles.row,
              justifyContent: m.role === "user" ? "flex-end" : "flex-start"
            }}
          >
            <div
              style={{
                ...styles.bubble,
                ...(m.role === "user" ? styles.user : styles.assistant)
              }}
            >
              <div style={styles.meta}>
                <span>{m.role === "user" ? "You" : "Assistant"}</span>
                <span>{m.time}</span>
              </div>

              <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
                {m.text}
              </ReactMarkdown>
            </div>
          </div>
        ))}

        {loading && (
          <div style={{ ...styles.row, justifyContent: "flex-start" }}>
            <div style={{ ...styles.bubble, ...styles.assistant }}>
              ⏳ Thinking…
            </div>
          </div>
        )}
      </main>

      {/* Input */}
      <footer style={styles.footer}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder={
            mode === "agent"
              ? "Ask Agent… (it can use tools)"
              : "Ask Chat… (simple Q&A)"
          }
          style={styles.input}
        />
        <button onClick={send} disabled={loading} style={styles.send}>
          Send
        </button>
      </footer>
    </div>
  );
}

/* ---------------- STYLES ---------------- */

const styles = {
  app: {
    height: "100vh",
    width: "100vw",
    display: "flex",
    flexDirection: "column",
    background: "#0b1220",
    color: "white"
  },
  header: {
    padding: "18px 28px",
    borderBottom: "1px solid rgba(255,255,255,0.08)",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 16
  },
  headerRight: {
    display: "flex",
    gap: 10,
    alignItems: "center"
  },
  title: { margin: 0, fontSize: 22 },
  subtitle: {
    margin: "4px 0 0",
    fontSize: 13,
    color: "rgba(255,255,255,0.65)"
  },
  toggleBtn: {
    padding: "10px 14px",
    borderRadius: 12,
    textDecoration: "none",
    color: "white",
    border: "1px solid rgba(255,255,255,0.15)",
    background: "rgba(255,255,255,0.08)",
    cursor: "pointer",
    fontWeight: 600
  },
  demoBtn: {
    padding: "10px 14px",
    borderRadius: 12,
    textDecoration: "none",
    color: "white",
    border: "1px solid rgba(255,255,255,0.15)",
    background: "rgba(255,255,255,0.06)"
  },
  chat: {
    flex: 1,
    overflowY: "auto",
    padding: "24px 28px"
  },
  row: {
    display: "flex",
    marginBottom: 14
  },
  bubble: {
    maxWidth: "72%",
    padding: "14px 16px",
    borderRadius: 16,
    border: "1px solid rgba(255,255,255,0.12)",
    lineHeight: 1.55
  },
  user: {
    background: "rgba(99,102,241,0.25)"
  },
  assistant: {
    background: "rgba(255,255,255,0.08)"
  },
  meta: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: 12,
    marginBottom: 6,
    opacity: 0.7
  },
  footer: {
    padding: "16px 28px",
    borderTop: "1px solid rgba(255,255,255,0.08)",
    display: "flex",
    gap: 12
  },
  input: {
    flex: 1,
    padding: "12px 14px",
    borderRadius: 14,
    border: "1px solid rgba(255,255,255,0.15)",
    background: "rgba(0,0,0,0.25)",
    color: "white",
    outline: "none"
  },
  send: {
    padding: "12px 18px",
    borderRadius: 14,
    border: "1px solid rgba(255,255,255,0.15)",
    background: "rgba(255,255,255,0.12)",
    color: "white",
    fontWeight: 600,
    cursor: "pointer"
  }
};
