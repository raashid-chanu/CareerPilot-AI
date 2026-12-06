import { useState } from "react";
import { FiMessageCircle, FiSend, FiX } from "react-icons/fi";
import { useAuth } from "../context/useAuth";
import api, { extractApiError } from "../services/api";

export default function CareerAssistantWidget() {
  const { isAuthenticated, user } = useAuth();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hi! I am your CareerPilot AI Mentor. Ask me about placements, resume bullets, DSA prep, or interview strategy.",
    },
  ]);

  if (!isAuthenticated) return null;

  const handleSend = async (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || sending) return;

    const nextMessages = [...messages, { role: "user", content: text }];
    setMessages(nextMessages);
    setInput("");
    setSending(true);

    try {
      const response = await api.post("/assistant/chat", {
        message: text,
        history: nextMessages.slice(-6),
      });
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: response.data.reply },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `Sorry ${user?.full_name || ""}, I hit an error: ${extractApiError(error)}`,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {open ? (
        <div className="flex h-[440px] w-80 flex-col overflow-hidden rounded-3xl border border-white/15 bg-slate-900 shadow-2xl sm:w-96">
          <div className="flex items-center justify-between border-b border-white/10 bg-gradient-to-r from-cyan-600/25 to-violet-600/25 px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-white">
                AI Career Mentor
              </p>
              <p className="text-[11px] text-slate-300">
                Personalized placement guidance
              </p>
            </div>
            <button
              type="button"
              aria-label="Close AI Career Mentor"
              onClick={() => setOpen(false)}
              className="rounded-full p-1.5 text-slate-300 hover:bg-white/10"
            >
              <FiX className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-xs">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-5 ${
                  msg.role === "user"
                    ? "ml-auto bg-cyan-600 text-white"
                    : "border border-white/10 bg-slate-800 text-slate-200"
                }`}
              >
                {msg.content}
              </div>
            ))}
            {sending && (
              <div className="max-w-[75%] rounded-2xl border border-white/10 bg-slate-800 px-3.5 py-2 text-slate-400">
                Thinking...
              </div>
            )}
          </div>

          <form
            onSubmit={handleSend}
            className="flex items-center gap-2 border-t border-white/10 p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a career question..."
              className="flex-1 rounded-xl border border-white/10 bg-slate-800 px-3 py-2 text-xs text-white outline-none focus:border-cyan-400"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Send message"
              className="rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 p-2.5 text-white disabled:opacity-50"
            >
              <FiSend className="h-4 w-4" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-xl shadow-cyan-500/25 transition hover:scale-105"
        >
          <FiMessageCircle className="h-5 w-5" />
          <span className="hidden sm:inline">AI Mentor</span>
        </button>
      )}
    </div>
  );
}
