import React, { useState } from 'react';
import { Evidence, GameChapter, NPC, PlayerRole } from '../types';

interface NarrativeSceneProps {
  role: PlayerRole;
  text: string;
  actionResult: string | null;
  image: string | null;
  chapter: GameChapter;
  npcs: NPC[];
  selectedNPCId: string | null;
  onSelectNPC: (id: string) => void;
  onAction: (action: string) => void;
  onSendMessage: (msg: string) => void;
  onArrest: (npcId: string) => void;
  onEscape: () => void;
  history: { speaker: string; text: string }[];
  evidenceList: Evidence[];
  isProcessing: boolean;
  playerSuspicion: number;
  npcSuspicion: Record<string, number>;
}

const HighlightText: React.FC<{ text: string }> = ({ text }) => {
  const parts = text.split(/(".*?")/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith('"') && part.endsWith('"')) {
          const inner = part.slice(1, -1);
          return (
            <span key={i} className="text-amber-400 font-bold border-b border-amber-500/50">
              {inner}
            </span>
          );
        }
        return part;
      })}
    </>
  );
};

const NarrativeScene: React.FC<NarrativeSceneProps> = ({ 
  role,
  text, 
  actionResult,
  image, 
  chapter, 
  npcs,
  selectedNPCId,
  onSelectNPC,
  onAction,
  onSendMessage,
  onArrest,
  onEscape,
  history,
  evidenceList,
  isProcessing,
  playerSuspicion,
  npcSuspicion
}) => {
  const [input, setInput] = useState("");
  const isDetective = role === PlayerRole.DETECTIVE;

  const actions = [
    "Search the surroundings",
    "Inspect the body",
    "Examine the ritual space"
  ];

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isProcessing) return;
    if (isDetective && !selectedNPCId) return;
    onSendMessage(input);
    setInput("");
  };

  const selectedNPC = isDetective 
    ? npcs.find(n => n.id === selectedNPCId)
    : { id: 'interrogator', name: 'Lead Detective', role: 'Interrogator', description: 'He is waiting for you to trip up.', portrait: 'https://picsum.photos/seed/det/300/400' } as any;

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-4 py-2 animate-fade-in">
      
      {/* Top Bar */}
      <div className="flex flex-wrap justify-between gap-4 py-3 bg-slate-900/60 backdrop-blur-md rounded-lg border border-slate-700 px-6">
        <div className="flex gap-6">
          {isDetective ? (
            <>
              <span className="text-xs self-center text-slate-500 uppercase font-mono-elite tracking-widest">Suspects:</span>
              {npcs.map(n => (
                <button 
                  key={n.id} 
                  onClick={() => onSelectNPC(n.id)}
                  className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-all group ${selectedNPCId === n.id ? 'bg-amber-500/20 border border-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.2)]' : 'opacity-40 grayscale hover:opacity-100 hover:grayscale-0'}`}
                >
                  <img src={n.portrait} className="w-10 h-10 rounded-full object-cover border-2 border-slate-700 group-hover:border-amber-500" />
                  <div className={`text-sm font-black uppercase tracking-widest transition-colors ${selectedNPCId === n.id ? 'text-amber-500' : 'text-slate-100'}`}>
                    {n.name}
                  </div>
                </button>
              ))}
            </>
          ) : (
            <span className="text-xs self-center text-amber-500 uppercase font-mono-elite tracking-[0.3em]">Interrogation Underway</span>
          )}
        </div>
        
        <div className="flex items-center gap-4">
           <div className="text-right">
              <div className="text-[9px] uppercase font-mono-elite text-slate-400 tracking-widest mb-1">
                {isDetective ? "Discovery Progress" : "Guilt Exposure"}
              </div>
              <div className="w-40 h-2 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
                  <div 
                    className={`h-full transition-all duration-500 ${playerSuspicion > 70 ? 'bg-red-600 animate-pulse' : 'bg-amber-600'}`} 
                    style={{ width: `${isDetective ? (evidenceList.filter(e => e.found).length * 33.3) : playerSuspicion}%` }}
                  />
              </div>
           </div>
        </div>
      </div>

      <div className="flex flex-col md:grid md:grid-cols-4 gap-4">
        
        <div className="md:col-span-3 flex flex-col gap-4">
          <div className="bg-slate-900/40 p-6 rounded-xl border border-slate-800 backdrop-blur-sm">
            <h2 className="text-xs font-mono-elite text-amber-500 uppercase tracking-widest mb-2">Narrative Log</h2>
            <div className="text-lg font-serif leading-relaxed text-slate-200">
              <HighlightText text={text} />
            </div>
            {actionResult && (
              <div className="mt-4 text-sm font-mono-elite text-amber-100 italic">
                <HighlightText text={actionResult} />
              </div>
            )}
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-xl flex flex-col shadow-2xl overflow-hidden min-h-[450px]">
            <div className="flex-1 p-6 space-y-6">
              {selectedNPC && (
                <>
                  <div className="flex gap-6 items-start border-b border-slate-800 pb-6">
                    <img src={selectedNPC.portrait} className="w-24 h-24 rounded-lg object-cover border-4 border-slate-700 shadow-2xl transition-all group-hover:border-amber-500" />
                    <div className="flex-1">
                      <div className="text-4xl font-serif font-black text-amber-500 uppercase mb-2 tracking-tighter drop-shadow-[0_2px_10px_rgba(245,158,11,0.3)]">
                        {selectedNPC.name}
                      </div>
                      <div className="text-[10px] text-slate-500 uppercase tracking-[0.5em] font-mono-elite mb-2">{selectedNPC.role}</div>
                      <p className="text-slate-300 italic text-sm leading-relaxed max-w-lg">{selectedNPC.description}</p>
                    </div>
                    {isDetective && selectedNPCId && (
                      <button 
                        onClick={() => onArrest(selectedNPCId)}
                        className="px-6 py-3 bg-red-700 text-white font-black text-xs rounded uppercase hover:bg-red-500 transition-all shadow-xl border-b-4 border-red-900 active:border-b-0 active:translate-y-1"
                      >
                        Arrest Suspect
                      </button>
                    )}
                  </div>
                  <div className="space-y-4 pt-4">
                    {history.slice(-4).map((h, i) => (
                      <div key={i} className={`flex flex-col ${h.speaker === "You" ? "items-end" : "items-start"}`}>
                        <span className={`text-[9px] uppercase mb-1 font-black tracking-[0.2em] ${h.speaker === "You" ? "text-amber-500/50" : "text-slate-500"}`}>
                          {h.speaker}
                        </span>
                        <div className={`max-w-[85%] px-5 py-3 rounded-2xl text-base ${h.speaker === "You" ? "bg-amber-950/30 text-amber-50 border border-amber-900/30" : "bg-slate-800/60 text-slate-200 border border-slate-700/50"}`}>
                          <HighlightText text={h.text} />
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            <form onSubmit={onSubmit} className="p-5 bg-slate-950/70 border-t border-slate-800">
               <div className="flex gap-3">
                 <input 
                   type="text"
                   value={input}
                   onChange={e => setInput(e.target.value)}
                   disabled={(!selectedNPCId && isDetective) || isProcessing}
                   placeholder={isDetective ? `Question ${selectedNPC?.name || 'suspect'}...` : "Type your statement..."}
                   className="flex-1 bg-slate-900 border-2 border-slate-800 rounded-full px-6 py-3 text-sm focus:border-amber-500 text-slate-100 outline-none transition-all placeholder:text-slate-600"
                 />
                 <button 
                  type="submit" 
                  disabled={!input.trim() || isProcessing}
                  className="bg-amber-600 hover:bg-white text-slate-950 font-black px-8 py-3 rounded-full text-xs uppercase transition-all shadow-lg active:scale-95"
                 >
                   Send
                 </button>
               </div>
            </form>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800 shadow-xl">
            <h3 className="text-[10px] font-mono-elite text-slate-500 uppercase tracking-[0.3em] mb-4 text-center">Scene Actions</h3>
            <div className="flex flex-col gap-3">
              {actions.map(act => (
                <button 
                  key={act} 
                  onClick={() => onAction(act)}
                  className="text-left text-[10px] uppercase font-bold text-slate-400 hover:text-amber-500 transition-all border border-slate-800 px-4 py-3 rounded-lg bg-slate-950/40 hover:bg-slate-900 hover:border-amber-900/50"
                >
                  {act}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NarrativeScene;