import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";

function time() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function Chat() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text:
        "👋 **Welcome to the AI AWS Helper Agent**\n\n" +
        "Ask me about AWS, Terraform, CloudFront, IAM, or best practices.\n\n" +
        "**Try:**\n" +
        "- Generate Terraform for private S3 + CloudFront (OAC)\n" +
        "- Explain IAM users vs roles\n",
      time: time()
    }
  ]);

  const listRef = useRef(null);
  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:8080";

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages, loading]);

  async function send() {
    const text = input.trim();
    if (!text || loading) return;

    setMessages(m => [...m, { role: "user", text, time: time() }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(`${apiUrl}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.message || "Request failed");
      }

      setMessages(m => [
        ...m,
        { role: "assistant", text: data.finalText || "No response", time: time() }
      ]);
    } catch (e) {
      setMessages(m => [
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
          <h1 style={styles.title}>AI AWS Helper Agent</h1>
          <p style={styles.subtitle}>
            Bedrock Tool-Calling · Terraform · CloudFront · IAM
          </p>
        </div>

        <a
          href="https://d2jrcwmy0p72hq.cloudfront.net"
          target="_blank"
          rel="noopener noreferrer"
          style={styles.demoBtn}
        >
          Live Demo
        </a>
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
                <span>{m.role === "user" ? "You" : "Agent"}</span>
                <span>{m.time}</span>
              </div>

              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeHighlight]}
              >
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
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && send()}
          placeholder="Ask AWS… (example: Generate Terraform for S3 + CloudFront OAC)"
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
    alignItems: "center"
  },
  title: { margin: 0, fontSize: 22 },
  subtitle: {
    margin: "4px 0 0",
    fontSize: 13,
    color: "rgba(255,255,255,0.65)"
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
    maxWidth: "70%",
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
