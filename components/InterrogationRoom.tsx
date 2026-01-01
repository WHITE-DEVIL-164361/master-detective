import React, { useState, useRef, useEffect } from 'react';
import { NPC, Evidence, PlayerRole } from '../types';

interface InterrogationRoomProps {
  role: PlayerRole;
  npcs: NPC[];
  suspicionLevels: Record<string, number>;
  playerSuspicion: number;
  selectedNPCId: string | null;
  onSelectNPC: (id: string) => void;
  history: { speaker: string; text: string }[];
  onSendMessage: (msg: string) => void;
  isProcessing: boolean;
  evidence: Evidence[];
  onArrest: (id: string) => void;
}

const HighlightText: React.FC<{ text: string }> = ({ text }) => {
  const parts = text.split(/(".*?")/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith('"') && part.endsWith('"')) {
          const inner = part.slice(1, -1);
          return (
            <span key={i} className="text-amber-400 font-bold border-b-2 border-amber-500/50 cursor-help transition-all hover:bg-amber-500/10 px-0.5 rounded">
              {inner}
            </span>
          );
        }
        return part;
      })}
    </>
  );
};

const InterrogationRoom: React.FC<InterrogationRoomProps> = ({ 
  role, npcs, suspicionLevels, playerSuspicion, selectedNPCId, onSelectNPC, history, onSendMessage, isProcessing, evidence, onArrest
}) => {
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const isDetective = role === PlayerRole.DETECTIVE;
  
  const npc = isDetective 
    ? npcs.find(n => n.id === selectedNPCId)
    : { id: 'lead_detective', name: 'Lead Detective', role: 'Interrogator', portrait: 'https://picsum.photos/seed/interrogator/300/400' } as any;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history, isProcessing]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isProcessing) return;
    onSendMessage(input);
    setInput("");
  };

  return (
    <div className="flex flex-col h-full relative max-w-7xl mx-auto w-full">
      {/* Suspect Selection Bar */}
      {isDetective && (
        <div className="flex justify-center gap-6 py-4 bg-slate-900/60 backdrop-blur-md border-b border-slate-800 shadow-xl rounded-t-2xl">
          {npcs.map(n => (
            <button key={n.id} onClick={() => onSelectNPC(n.id)}
              className={`flex flex-col items-center group transition-all duration-300 ${selectedNPCId === n.id ? 'scale-105 opacity-100' : 'opacity-40 grayscale hover:opacity-100 hover:grayscale-0'}`}>
              <div className={`relative p-1 rounded-full border-2 transition-all duration-300 ${selectedNPCId === n.id ? 'border-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.4)]' : 'border-slate-800'}`}>
                <img src={n.portrait} className="w-14 h-14 rounded-full object-cover" />
              </div>
              <span className={`text-[10px] font-black uppercase tracking-[0.1em] mt-2 ${selectedNPCId === n.id ? 'text-amber-500' : 'text-slate-500'}`}>
                {n.name.split(' ')[0]}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Main Interrogation Arena */}
      <div className="flex flex-col md:flex-row gap-6 mt-6 min-h-[600px]">
        {/* Left: Suspect Portrait & Profile */}
        <div className="md:w-1/3 flex flex-col gap-4">
          <div className="bg-slate-900/90 border-2 border-slate-800 p-6 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.8)] relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent z-10"></div>
            <img 
              src={npc?.portrait} 
              className={`w-full aspect-[3/4] object-cover rounded-lg transition-all duration-1000 contrast-125 brightness-110 shadow-2xl ${((isDetective ? (suspicionLevels[npc?.id] || 0) : playerSuspicion) > 70) ? 'grayscale-0 border-4 border-red-700 shadow-[0_0_40px_rgba(220,38,38,0.5)]' : 'grayscale border border-slate-700'}`} 
            />
            <div className="absolute bottom-6 left-6 right-6 z-20">
              <h3 className="text-3xl font-serif font-black text-amber-500 uppercase tracking-tighter leading-none mb-2 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                {npc?.name}
              </h3>
              <p className="text-[10px] text-slate-400 uppercase tracking-[0.4em] font-mono-elite drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">{npc?.role}</p>
            </div>
          </div>
          
          <div className="bg-slate-900/40 border border-slate-800 p-4 rounded-xl flex justify-between items-center">
             <span className="text-[10px] font-mono-elite uppercase text-slate-500 tracking-widest">
               {isDetective ? "Guilt Level" : "Nervous Index"}
             </span>
             <div className="flex items-center gap-3">
               <span className={`text-xl font-black ${ (isDetective ? (suspicionLevels[npc?.id] || 0) : playerSuspicion) > 70 ? 'text-red-500' : 'text-amber-500'}`}>
                {isDetective ? (suspicionLevels[npc?.id] || 0) : playerSuspicion}%
               </span>
               <div className="w-24 h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                  <div 
                    className={`h-full transition-all duration-700 ${ (isDetective ? (suspicionLevels[npc?.id] || 0) : playerSuspicion) > 70 ? 'bg-red-600' : 'bg-amber-600'}`} 
                    style={{ width: `${isDetective ? (suspicionLevels[npc?.id] || 0) : playerSuspicion}%` }} 
                  />
               </div>
             </div>
          </div>
        </div>

        {/* Right: Dialogue Log (The "Unlimited" part) */}
        <div className="flex-1 flex flex-col bg-slate-900/95 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
          <div className="bg-slate-950/80 px-6 py-3 border-b border-slate-800 flex justify-between items-center">
            <span className="text-[10px] font-mono-elite text-amber-500 uppercase tracking-[0.3em]">Interrogation Log</span>
            <span className="text-[9px] text-slate-600 uppercase">Transcript active</span>
          </div>
          
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth custom-scrollbar">
            {history.length === 0 ? (
              <div className="h-full flex items-center justify-center opacity-20 italic font-serif text-xl">
                The air is thick with anticipation. Break the silence.
              </div>
            ) : (
              history.map((entry, idx) => (
                <div key={idx} className={`flex flex-col ${entry.speaker === "You" ? "items-end" : "items-start"} animate-fade-in`}>
                  <div className={`flex items-baseline gap-2 mb-1 ${entry.speaker === "You" ? "flex-row-reverse" : "flex-row"}`}>
                    <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">{entry.speaker}</span>
                    <span className="text-[8px] text-slate-700">{idx + 1}</span>
                  </div>
                  <div className={`max-w-[85%] px-5 py-3 rounded-2xl text-lg font-serif leading-relaxed ${entry.speaker === "You" ? "bg-amber-950/20 text-amber-100 border border-amber-900/30 rounded-tr-none" : "bg-slate-800/60 text-slate-200 border border-slate-700/50 rounded-tl-none"}`}>
                    <HighlightText text={entry.text} />
                  </div>
                </div>
              ))
            )}
            {isProcessing && (
              <div className="flex items-center gap-2 text-amber-500 font-mono-elite text-xs animate-pulse italic">
                <span>The truth is shifting...</span>
              </div>
            )}
          </div>

          <form onSubmit={onSubmit} className="p-6 bg-slate-950/70 border-t border-slate-800 flex gap-4">
            <input 
              type="text" 
              value={input} 
              onChange={(e) => setInput(e.target.value)}
              placeholder={isDetective ? `Press ${npc?.name || 'suspect'}...` : "Deliver your response..."}
              disabled={(!selectedNPCId && isDetective) || isProcessing}
              className="flex-1 bg-slate-900 border-2 border-slate-800 rounded-full px-8 py-4 text-slate-100 focus:outline-none focus:border-amber-500 transition-all text-base font-mono-elite disabled:opacity-50"
            />
            <button 
              type="submit" 
              disabled={!input.trim() || isProcessing || (!selectedNPCId && isDetective)}
              className="px-10 bg-amber-600 hover:bg-white text-slate-950 font-black uppercase text-xs rounded-full transition-all shadow-xl active:scale-95 disabled:opacity-0"
            >
              {isDetective ? "Press" : "Reply"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
export default InterrogationRoom;