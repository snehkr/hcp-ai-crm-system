import  { useState } from "react";
import InteractionForm from "../components/InteractionForm";
import ChatInterface from "../components/ChatInterface";
import InteractionList from "../components/InteractionList";
import { Stethoscope, PenTool } from "lucide-react";

const LogInteractionPage = () => {
  const [activeTab, setActiveTab] = useState("form"); // 'form' or 'list' for mobile view primarily, but we use split screen for desktop

  return (
    <div className="min-h-screen bg-slate-50 font-sans selection:bg-blue-100 selection:text-blue-900">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 text-white rounded-xl flex items-center justify-center shadow-sm shadow-blue-200">
              <Stethoscope className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                CRM HCP Module
              </h1>
              <p className="text-xs text-slate-500 font-medium">
                AI-Powered Interaction Logger
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-[calc(100vh-6rem)] min-h-[500px]">
          {/* Left Column - Form & List */}
          <div className="lg:col-span-7 flex flex-col gap-6 h-full">
            <div className="flex gap-2 p-1 bg-slate-200/50 rounded-lg w-fit">
              <button
                onClick={() => setActiveTab("form")}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${activeTab === "form" ? "bg-white text-blue-600 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
              >
                <PenTool className="w-4 h-4" /> Live Draft
              </button>
              <button
                onClick={() => setActiveTab("list")}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${activeTab === "list" ? "bg-white text-blue-600 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
              >
                <Stethoscope className="w-4 h-4" /> View History
              </button>
            </div>

            <div className="flex-1 relative">
              {activeTab === "form" ? (
                <div className="absolute inset-0 animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <InteractionForm />
                </div>
              ) : (
                <div className="absolute inset-0 animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <InteractionList />
                </div>
              )}
            </div>
          </div>

          {/* Right Column - AI Chat */}
          <div className="lg:col-span-5 relative min-h-[500px]">
            <div className="absolute inset-0">
              <ChatInterface />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default LogInteractionPage;
