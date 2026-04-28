import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchInteractions } from "../store/crmSlice";
import { Calendar, User, ListTodo } from "lucide-react";

const InteractionList = () => {
  const dispatch = useDispatch();
  const { interactions, loading } = useSelector((state) => state.crm);

  useEffect(() => {
    dispatch(fetchInteractions());
  }, [dispatch]);

  const getSentimentColor = (sentiment) => {
    switch (sentiment?.toLowerCase()) {
      case "positive":
        return "bg-emerald-100 text-emerald-700";
      case "negative":
        return "bg-rose-100 text-rose-700";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col h-full">
      <div className="p-4 border-b border-slate-100 bg-slate-50/50">
        <h2 className="text-lg font-semibold text-slate-800">
          Recent Interactions
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/30">
        {loading && interactions.length === 0 ? (
          <div className="text-center py-8 text-slate-400 text-sm">
            Loading...
          </div>
        ) : interactions.length === 0 ? (
          <div className="text-center py-8 text-slate-400 text-sm">
            No interactions logged yet.
          </div>
        ) : (
          interactions.map((interaction) => (
            <div
              key={interaction.id}
              className="bg-white border border-slate-100 p-4 rounded-xl shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-2 text-slate-800 font-medium">
                  <User className="w-4 h-4 text-blue-500" />
                  {interaction.hcp_name}
                </div>
                <span
                  className={`text-xs px-2.5 py-1 rounded-full font-medium ${getSentimentColor(interaction.sentiment)}`}
                >
                  {interaction.sentiment || "Neutral"}
                </span>
              </div>

              <div className="text-sm text-slate-600 mb-3 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                {interaction.notes}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500 mt-2">
                {interaction.materials_shared && (
                  <div className="flex items-center gap-1.5 text-amber-600 bg-amber-50 px-2 py-1 rounded-md border border-amber-100">
                    <ListTodo className="w-3.5 h-3.5" />
                    <span className="font-medium truncate max-w-[200px]">
                      {interaction.materials_shared}
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-1.5 ml-auto">
                  <Calendar className="w-3.5 h-3.5" />
                  {interaction.interaction_date}
                  {interaction.interaction_time && (
                    <span className="ml-1 border-l border-slate-300 pl-2 text-slate-500">
                      {interaction.interaction_time}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default InteractionList;
