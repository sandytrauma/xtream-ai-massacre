"use client";
import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Brain, Database, History as HistoryIcon, Plus, Zap, ChevronRight } from "lucide-react";
import { exportToPDF } from "@/lib/pdf-export"; // Adjust path as needed
import { Download } from "lucide-react";

interface Message {
  sender: "Llama" | "Gemini";
  content: string;
}

interface Discussion {
  id: number;
  topic: string;
  messages?: Message[];
}

export default function NexusDashboard() {
  const [topic, setTopic] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [historyList, setHistoryList] = useState<Discussion[]>([]);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Sync Archive on Mount
  useEffect(() => {
    fetchHistory();
  }, []);

  // Auto-scroll to bottom of discussion
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages]);

  const fetchHistory = async () => {
    try {
      const res = await fetch("/api/history");
      const data = await res.json();
      if (Array.isArray(data)) setHistoryList(data);
    } catch (e) {
      console.error("Archive Sync Error");
    }
  };

  const loadArchive = (item: Discussion) => {
    setActiveId(item.id);
    setTopic(item.topic);
    // Data is already pre-fetched via the Relational API
    setMessages(item.messages || []);
  };

  const startNewSequence = () => {
    setTopic("");
    setMessages([]);
    setActiveId(null);
  };

  const startDiscussion = async () => {
    if (!topic || loading) return;
    setLoading(true);
    
    // If it's a new discussion, clear the board. If continuing, keep history.
    const currentHistory = activeId ? messages : [];
    if (!activeId) setMessages([]);
    
    await runTurn(currentHistory);
  };

  const runTurn = async (currentHistory: Message[]) => {
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        body: JSON.stringify({ 
          topic, 
          history: currentHistory, 
          discussionId: activeId 
        }),
      });
      
      const data = await res.json();

      if (data?.newMessage) {
        const next = [...currentHistory, data.newMessage];
        setMessages(next);
        
        if (data.discussionId) setActiveId(data.discussionId);

        // Recursive Loop: Continue until Consensus or Max Turns (6)
        if (!data.newMessage.content.includes("[FINAL_CONSENSUS]") && next.length < 6) {
          setTimeout(() => runTurn(next), 1500);
        } else {
          setLoading(false);
          fetchHistory(); // Refresh sidebar with new entries
        }
      }
    } catch (e) {
      setLoading(false);
      console.error("Sequence Interrupted");
    }
  };

  return (
    <div className="flex h-screen w-full bg-black text-white selection:bg-[#06b6d4]/30 overflow-hidden">
      
      {/* SIDEBAR: NEURAL ARCHIVE */}
      <aside className="w-80 h-full border-r border-zinc-900 bg-[#050505] flex flex-col shrink-0">
        <div className="p-8 border-b border-zinc-900">
          <div className="flex items-center gap-4 mb-10 px-2">
  {/* BRAIN ICON CONTAINER */}
  <div className="size-11 rounded-xl bg-[#06b6d4] shadow-[0_0_20px_rgba(6,182,212,0.3)] flex items-center justify-center shrink-0">
    <Brain className="size-6 text-black" />
  </div>

  {/* CLEANED UP TITLE */}
  <h1 className="text-xl font-black italic uppercase tracking-[0.25em] text-white leading-none">
    Nexus<span className="text-[#06b6d4]">_</span>OS
  </h1>
</div>
          <button 
            onClick={startNewSequence}
            className="w-full py-4 rounded-xl border border-zinc-800 bg-zinc-900/40 hover:bg-zinc-800 transition-all flex items-center justify-center gap-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#06b6d4]"
          >
            <Plus className="size-4" /> Reset_Sequence
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4 custom-scrollbar">
          <p className="text-[10px] font-black tracking-[0.4em] text-zinc-600 uppercase mb-2">Neural_Archive</p>
          {historyList.map((h) => (
            <button 
              key={h.id} 
              onClick={() => loadArchive(h)} 
              className={`w-full text-left p-5 rounded-2xl border transition-all duration-300 group ${
                activeId === h.id 
                ? 'border-[#06b6d4] bg-[#06b6d4]/5 shadow-[0_0_15px_#06b6d411]' 
                : 'border-zinc-900 bg-zinc-950 hover:bg-zinc-900'
              }`}
            >
              <p className={`text-sm font-bold truncate ${activeId === h.id ? 'text-[#06b6d4]' : 'text-zinc-400'}`}>
                {h.topic}
              </p>
              <div className="flex justify-between mt-3 items-center">
                <span className="text-[9px] font-mono text-zinc-700">NODE_0{h.id}</span>
                <HistoryIcon className={`size-3 transition-opacity ${activeId === h.id ? 'opacity-100 text-[#06b6d4]' : 'opacity-20'}`} />
              </div>
            </button>
          ))}
        </div>
      </aside>

      {/* MAIN VIEWPORT */}
      <main className="flex-1 flex flex-col relative">
        
        {/* HEADER */}
        <header className="px-12 py-10 border-b border-zinc-900 bg-black/60 backdrop-blur-md flex justify-between items-center z-10">
          <div>
           <h2 className="text-3xl md:text-4xl px-4 md:px-6 font-extrabold tracking-[0.2em] uppercase leading-tight text-zinc-100 drop-shadow-[0_0_15px_rgba(255,255,255,0.1)]">
  {topic ? topic.replace(/\s+/g, "_") : "Core_Idle"}
</h2>
            <div className="flex items-center gap-3 mt-2">
              <div className={`size-2 rounded-full ${loading ? 'bg-[#06b6d4] animate-pulse' : 'bg-zinc-800'}`} />
              <span className="text-[10px] font-bold text-zinc-500 tracking-[0.3em] uppercase">
                {loading ? "Sequence_Active" : "Protocol_Standby"}
              </span>
            </div>
          </div>
          {loading && (
            <div className="flex items-center gap-2 text-[#06b6d4] text-[10px] font-black animate-pulse uppercase tracking-widest">
              <Zap className="size-4 fill-[#06b6d4]" /> Linking_Nodes...
            </div>
          )}
          {/* NEW DOWNLOAD BUTTON */}
          {messages.length > 0 && (
            <button 
              onClick={() => exportToPDF("message-stream", topic || "Nexus_Research")}
              className="flex items-center gap-2 px-6 py-3 rounded-xl border border-[#06b6d4]/30 bg-[#06b6d4]/10 text-[#06b6d4] hover:bg-[#06b6d4] hover:text-black transition-all font-bold text-xs tracking-widest uppercase"
            >
              <Download className="size-4" /> Export_Dossier
            </button>
          )}
        </header>

       {/* MESSAGE STREAM */}
        <section 
        id="message-stream"
          ref={scrollRef} 
          className="flex-1 overflow-y-auto px-6 md:px-12 py-20 flex flex-col gap-20 scroll-smooth custom-scrollbar"
        >
          <AnimatePresence mode="popLayout">
            {messages.length > 0 ? (
              messages.map((m, i) => (
                <motion.div 
                  key={i} 
                  initial={{ opacity: 0, y: 30 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  // Increased max-width and added flex-nowrap to protect avatar visibility
                  className={`flex flex-nowrap items-start gap-4 md:gap-8 max-w-[95%] w-full mx-auto ${
                    m.sender === "Llama" ? "mr-auto" : "ml-auto flex-row-reverse"
                  }`}
                >
                  {/* AVATAR: Forced size and z-index to ensure visibility */}
                  <div className={`size-14 md:size-20 rounded-2xl shrink-0 flex items-center justify-center border-[3px] font-black text-2xl shadow-2xl z-20 ${
                    m.sender === "Llama" 
                    ? 'border-[#06b6d4] text-[#06b6d4] bg-[#06b6d4]/20' 
                    : 'border-[#d946ef] text-[#d946ef] bg-[#d946ef]/20'
                  }`}>
                    {m.sender[0]}
                  </div>

                  {/* VIBRANT BUBBLE */}
                  <div className={`flex-1 min-w-0 rounded-[2.5rem] md:rounded-[3.5rem] border-2 backdrop-blur-xl shadow-2xl relative overflow-hidden transition-all duration-500 ${
    m.sender === "Llama" 
    ? 'border-[#06b6d4]/30 bg-[#06b6d4]/5 shadow-[#06b6d4]/5' 
    : 'border-[#d946ef]/30 bg-[#d946ef]/5 shadow-[#d946ef]/5'
  }`}>
                    
                    {/* INTERNAL CONTAINER: Padding provides the "margin" from the boundary */}
                    <div className="p-10 md:p-14 flex flex-col items-center justify-center text-center">
                      
                      {/* HEADER */}
                      <div className="flex flex-col items-center gap-3 mb-8">
                        <div className={`h-[2px] w-12 rounded-full ${m.sender === "Llama" ? "bg-[#06b6d4]" : "bg-[#d946ef]"}`} />
                        <p className={`text-[10px] font-black tracking-[0.5em] uppercase ${
                          m.sender === "Llama" ? "text-[#06b6d4]" : "text-[#d946ef]"
                        }`}>
                          {m.sender}_NODE
                        </p>
                      </div>

                      {/* CENTERED TEXT: break-words prevents overflow */}
                      <div className="w-full max-w-[90%] px-4">
                        <p className={`text-xl md:text-2xl font-semibold leading-relaxed break-words text-center ${
                           m.sender === "Llama" ? "text-cyan-50 text-justify" : "text-fuchsia-50 text-justify"
                        }`}>
                          {m.content}
                        </p>
                      </div>

                      {/* FOOTER */}
                      <div className="mt-10 pt-6 border-t border-white/5 w-24 flex justify-center opacity-30">
                         <span className={`text-[9px] font-mono tracking-widest ${
                           m.sender === "Llama" ? "text-[#06b6d4]" : "text-[#d946ef]"
                         }`}>
                           SYNCED
                         </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="h-full flex flex-col items-center justify-center opacity-10">
                 <Brain className="size-32 text-[#06b6d4] animate-pulse" />
                 <p className="mt-6 text-xl font-black uppercase tracking-[0.8em]">Link_Idle</p>
              </div>
            )}
          </AnimatePresence>
        </section>

        {/* INPUT FOOTER */}
        <footer className="px-12 py-12 bg-gradient-to-t from-black via-black to-transparent">
          <div className="max-w-5xl mx-auto relative group">
            <div className="absolute -inset-1 bg-[#06b6d4] rounded-[2.2rem] blur-2xl opacity-5 group-focus-within:opacity-15 transition-opacity duration-500" />
            <div className="relative flex items-center bg-[#080808] border border-zinc-800 rounded-[2rem] p-3 shadow-2xl">
              <input 
                className="flex-1 bg-zinc-500 px-8 py-5 outline-none text-2xl font-light text-white placeholder:text-zinc-800" 
                placeholder="Initialize Research Sequence..." 
                value={topic} 
                onChange={(e) => setTopic(e.target.value)} 
                onKeyDown={(e) => e.key === 'Enter' && startDiscussion()}
                disabled={loading}
              />
              <button 
                onClick={startDiscussion} 
                disabled={loading || !topic} 
                className="px-12 py-5 rounded-[1.6rem] bg-white text-slate-100 font-mono uppercase text-[11px] tracking-[0.2em] hover:bg-[#06b6d4] hover:text-white transition-all active:scale-95 disabled:opacity-10"
              >
                {loading ? "LINKING" : "EXECUTE"}
              </button>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}