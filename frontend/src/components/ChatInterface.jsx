import { useState, useRef, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { sendChatMessage, fetchInteractions } from "../store/crmSlice";
import { Loader2 } from "lucide-react";
import toast from "react-hot-toast";

const ChatInterface = () => {
  const [message, setMessage] = useState("");
  const dispatch = useDispatch();
  const { chatHistory, loading } = useSelector((state) => state.crm);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim() || loading) return;

    const currentMessage = message;
    setMessage("");

    try {
      const resultAction = await dispatch(sendChatMessage(currentMessage));
      if (sendChatMessage.fulfilled.match(resultAction)) {
        const botMsg = resultAction.payload.botResponse.toLowerCase();
        const newState = resultAction.payload.interaction;

        const isSaved =
          botMsg.includes("saved to db") ||
          botMsg.includes("saved") ||
          botMsg.includes("successfully") ||
          (newState &&
            newState.hcp_name === null &&
            newState.interaction_date === null);

        if (isSaved) {
          toast.success("Database updated successfully via AI!", {
            icon: "🤖",
          });
          dispatch(fetchInteractions());
        } else if (botMsg.includes("missing") || botMsg.includes("failed")) {
          toast.error("Validation required fields missing.", { icon: "⚠️" });
        }
      }
    // eslint-disable-next-line no-unused-vars
    } catch (err) {
      toast.error("Error communicating with AI agent.");
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 h-full flex flex-col overflow-hidden relative">
      <div className="p-5 bg-white pb-2 shrink-0">
        <h2 className="text-xl font-bold text-blue-500 flex items-center gap-2">
          <span>🤖</span> AI Assistant
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Log Interaction details here via chat
        </p>
      </div>

      <div className="flex-1 overflow-y-auto min-h-0 p-5 space-y-5 custom-scrollbar">
        {chatHistory.length === 0 && (
          <div className="flex text-slate-700 text-[15px] p-4 bg-[#eaf8f9] rounded-xl rounded-tl-sm">
            Log interaction details here (e.g., "Met Dr. Smith, discussed
            Prodo-X efficacy, positive sentiment, shared brochure") or ask for
            help.
          </div>
        )}

        {chatHistory.map((msg, idx) => {
          const isUser = msg.role === "user";
          const isSuccess =
            !isUser && msg.content.toLowerCase().includes("successfully");

          return (
            <div key={idx} className="flex gap-3">
              <div
                className={`w-full p-4 text-[15px] rounded-xl shadow-sm ${
                  isUser
                    ? "bg-[#f4f4f4] border-l-4 border-blue-500 text-slate-800 rounded-bl-sm"
                    : isSuccess
                      ? "bg-[#eaf8e6] text-slate-800 border border-[#d1efcc] rounded-tl-sm"
                      : "bg-[#eaf8f9] text-slate-800 border border-[#d2f0f4] rounded-tl-sm"
                }`}
              >
                {isSuccess ? (
                  <div className="flex gap-2">
                    <span className="shrink-0 mt-0.5">✅</span>
                    <div className="whitespace-pre-wrap leading-relaxed">
                      {msg.content.replace(/\*\*/g, "")}
                    </div>
                  </div>
                ) : (
                  <div className="whitespace-pre-wrap leading-relaxed">
                    {msg.content.replace(/\*\*/g, "")}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex gap-3">
            <div className="w-full bg-[#eaf8f9] border border-[#d2f0f4] text-slate-800 rounded-xl rounded-tl-sm p-4 shadow-sm flex items-center gap-3">
              <Loader2 className="w-5 h-5 animate-spin text-blue-500" />
              <span className="text-[15px] text-slate-600">
                AI is processing...
              </span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} className="pb-2" />
      </div>

      <div className="p-4 bg-white shrink-0 relative border-t border-slate-100">
        <form onSubmit={handleSubmit} className="flex items-center gap-3">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            disabled={loading}
            placeholder="Describe Interaction..."
            className="flex-1 px-4 py-3 bg-[#e8e8e8] border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all disabled:opacity-50 text-[15px] text-slate-800 shadow-inner"
          />
          <button
            type="submit"
            disabled={loading || !message.trim()}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-colors disabled:opacity-50 disabled:hover:bg-blue-600 shadow-md flex items-center justify-center shrink-0"
          >
            A Log
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatInterface;
