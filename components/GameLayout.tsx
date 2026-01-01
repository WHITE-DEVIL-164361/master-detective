
import React from 'react';
import { PlayerRole, GameChapter } from '../types';

interface GameLayoutProps {
  role: PlayerRole;
  chapter: GameChapter;
  onNext: () => void;
  onHome: () => void;
  isProcessing: boolean;
  children: React.ReactNode;
}

const GameLayout: React.FC<GameLayoutProps> = ({ role, chapter, onNext, onHome, isProcessing, children }) => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col">
      {/* Header */}
      <header className="sticky top-0 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 p-4 flex justify-between items-center z-50">
        <div className="flex items-center gap-4 md:gap-8">
          <button 
            onClick={onHome}
            className="p-2 hover:bg-slate-800 rounded transition-colors text-slate-400 hover:text-amber-500"
            title="Return Home"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
          </button>
          <h1 className="text-lg md:text-xl font-serif font-bold text-amber-500 hidden sm:block">TRUTH HAS MANY FACES</h1>
          <div className="flex items-center gap-2 md:gap-4 text-[10px] md:text-xs font-mono-elite tracking-widest text-slate-500 uppercase">
            <span>Role: <span className="text-slate-200">{role}</span></span>
            <span className="w-px h-4 bg-slate-700"></span>
            <span>Case File Progress</span>
          </div>
        </div>
        
        <button 
          onClick={onNext}
          disabled={isProcessing}
          className="bg-[#1a2235] text-slate-200 px-6 py-2.5 rounded border border-slate-700/50 hover:bg-slate-700 transition-all flex items-center gap-2 font-black text-xs uppercase tracking-widest disabled:opacity-50"
        >
          NEXT CHAPTER →
        </button>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 relative p-4 md:p-8 noir-gradient">
        {children}
      </main>

      {/* Processing Overlay - Visual Only */}
      {isProcessing && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm pointer-events-none flex flex-col items-center justify-center z-[60] animate-fade-in">
          <div className="text-amber-500 font-mono-elite text-sm md:text-base uppercase tracking-[0.5em] animate-pulse drop-shadow-[0_0_10px_rgba(245,158,11,0.5)]">
            The truth is shifting...
          </div>
        </div>
      )}
    </div>
  );
};

export default GameLayout;
