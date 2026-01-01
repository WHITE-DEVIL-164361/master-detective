
import React from 'react';
import { Evidence } from '../types';

interface EvidenceLogProps {
  evidence: Evidence[];
  onInspect: (id: string) => void;
}

const HighlightText: React.FC<{ text: string }> = ({ text }) => {
  // Use regex to find text inside double quotes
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

const EvidenceLog: React.FC<EvidenceLogProps> = ({ evidence, onInspect }) => {
  const foundItems = evidence.filter(e => e.found);

  return (
    <div className="bg-slate-900/80 border-t border-slate-800 p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xs font-mono-elite uppercase text-amber-500 tracking-[0.2em]">Forensic Files ({foundItems.length})</h3>
        <p className="text-[9px] text-slate-500 uppercase italic">Interactive Analysis | Heat Increasing</p>
      </div>
      <div className="flex flex-wrap gap-3">
        {foundItems.length === 0 ? (
          <span className="text-slate-600 text-xs italic">No evidence discovered yet. Search the room.</span>
        ) : (
          foundItems.map(item => (
            <div 
              key={item.id}
              onClick={() => onInspect(item.id)}
              className={`bg-slate-800 border px-3 py-1 rounded text-[10px] font-bold uppercase transition-all cursor-pointer group relative ${
                item.isInspected ? 'border-amber-500 text-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.2)]' : 'border-slate-700 text-slate-300 hover:border-amber-600'
              }`}
            >
              {item.name}
              
              <div className="absolute bottom-full mb-2 left-0 w-64 p-3 bg-slate-950 border border-slate-700 rounded-lg shadow-2xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-[70]">
                <p className="text-slate-200 mb-2 leading-relaxed">
                  <HighlightText text={item.description} />
                </p>
                {item.subClue ? (
                  <div className="pt-2 border-t border-slate-800">
                    <span className="text-amber-500 text-[8px] uppercase font-mono-elite block mb-1">Analytical Deep-Dive:</span>
                    <p className="text-amber-100 italic">
                      <HighlightText text={item.subClue} />
                    </p>
                  </div>
                ) : (
                  <p className="text-[8px] text-slate-500 uppercase">Click to run deep-scan</p>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default EvidenceLog;
