import { useSelector } from "react-redux";
import { Sparkles, Calendar, Clock } from "lucide-react";

const InteractionForm = () => {
  const { interactionState } = useSelector((state) => state.crm);

  const getSentiment = () => {
    if (!interactionState.sentiment) return "";
    return interactionState.sentiment.toLowerCase();
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-full flex flex-col relative overflow-hidden">
      {/* Visual indicator that this is AI controlled */}
      <div className="absolute top-0 right-0 bg-blue-50 text-blue-600 px-3 py-1 text-xs font-medium rounded-bl-lg flex items-center gap-1 border-b border-l border-blue-100">
        <Sparkles className="w-3 h-3" /> AI Populated
      </div>

      <h2 className="text-2xl font-bold mb-4 text-slate-800">
        Log HCP Interaction
      </h2>

      <div className="flex-1 flex flex-col overflow-y-auto pr-2 custom-scrollbar">
        <h3 className="text-sm font-bold text-slate-600 mb-4">
          Interaction Details
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              HCP Name
            </label>
            <input
              type="text"
              readOnly
              value={interactionState.hcp_name || ""}
              className="w-full px-3 py-2 bg-slate-50/50 border border-slate-200 rounded-md outline-none text-slate-700 cursor-not-allowed text-sm focus:border-slate-300"
              placeholder="Search or select HCP..."
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              Interaction Type
            </label>
            <select
              disabled
              className="w-full px-3 py-2 bg-slate-50/50 border border-slate-200 rounded-md outline-none text-slate-700 cursor-not-allowed text-sm appearance-none"
            >
              <option>Meeting</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              Date
            </label>
            <div className="relative">
              <input
                type="text"
                readOnly
                value={interactionState.interaction_date || ""}
                className="w-full px-3 py-2 bg-slate-50/50 border border-slate-200 rounded-md outline-none text-slate-700 cursor-not-allowed text-sm pr-10"
                placeholder="MM/DD/YYYY"
              />
              <Calendar className="w-4 h-4 absolute right-3 top-2.5 text-slate-600" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              Time
            </label>
            <div className="relative">
              <input
                type="text"
                readOnly
                value={interactionState.interaction_time || ""}
                className="w-full px-3 py-2 bg-slate-50/50 border border-slate-200 rounded-md outline-none text-slate-700 cursor-not-allowed text-sm pr-10"
                placeholder="--:-- --"
              />
              <Clock className="w-4 h-4 absolute right-3 top-2.5 text-slate-600" />
            </div>
          </div>
        </div>

        <h3 className="text-sm font-bold text-slate-700 mb-4">
          Observed/Inferred HCP Sentiment
        </h3>
        <div className="flex items-center gap-6 mb-8">
          <label className="flex items-center gap-2 text-sm cursor-not-allowed opacity-90">
            <input
              type="radio"
              checked={getSentiment() === "positive"}
              readOnly
              disabled
              className="w-4 h-4 text-purple-600 bg-slate-100 border-slate-300"
            />
            <span className="flex items-center gap-1">
              😀 <span className="text-slate-700">Positive</span>
            </span>
          </label>
          <label className="flex items-center gap-2 text-sm cursor-not-allowed opacity-90">
            <input
              type="radio"
              checked={getSentiment() === "neutral"}
              readOnly
              disabled
              className="w-4 h-4 text-purple-600 bg-slate-100 border-slate-300"
            />
            <span className="flex items-center gap-1">
              😐 <span className="text-slate-700">Neutral</span>
            </span>
          </label>
          <label className="flex items-center gap-2 text-sm cursor-not-allowed opacity-90">
            <input
              type="radio"
              checked={getSentiment() === "negative"}
              readOnly
              disabled
              className="w-4 h-4 text-purple-600 bg-slate-100 border-slate-300"
            />
            <span className="flex items-center gap-1">
              😟 <span className="text-slate-700">Negative</span>
            </span>
          </label>
        </div>

        {/* Additional fields extracted by AI */}
        <div className="mb-4">
          <label className="block text-sm font-semibold text-slate-700 mb-1">
            Materials Shared
          </label>
          <input
            type="text"
            readOnly
            value={interactionState.materials_shared || ""}
            className="w-full px-3 py-2 bg-slate-50/50 border border-slate-200 rounded-md outline-none text-slate-700 cursor-not-allowed text-sm"
            placeholder="Not specified"
          />
        </div>

        <div className="flex-1 flex flex-col pb-4">
          <label className="block text-sm font-semibold text-slate-700 mb-1">
            Notes
          </label>
          <textarea
            readOnly
            value={interactionState.notes || ""}
            className="w-full flex-1 min-h-[100px] px-3 py-2 bg-slate-50/50 border border-slate-200 rounded-md outline-none text-slate-700 resize-none cursor-not-allowed text-sm"
            placeholder="Not specified"
          ></textarea>
        </div>
      </div>
    </div>
  );
};

export default InteractionForm;
