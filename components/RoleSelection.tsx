
import React from 'react';
import { PlayerRole } from '../types';

interface RoleSelectionProps {
  onSelect: (role: PlayerRole) => void;
}

const RoleSelection: React.FC<RoleSelectionProps> = ({ onSelect }) => {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 bg-[url('https://www.transparenttextures.com/patterns/asfalt-dark.png')]">
      <div className="max-w-5xl w-full">
        <div className="text-center mb-16 animate-fade-in">
          <h1 className="text-5xl md:text-7xl font-serif text-slate-100 mb-4 drop-shadow-lg tracking-tighter">
            IDENTITY FILE
          </h1>
          <p className="text-amber-600 font-mono-elite text-xl tracking-widest uppercase">
            Who are you in this story?
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <RoleCard 
            title="THE DETECTIVE"
            description="Seek the truth. Interrogate suspects, find contradictions, and point the finger at the guilty."
            icon="🔍"
            onClick={() => onSelect(PlayerRole.DETECTIVE)}
          />
          <RoleCard 
            title="THE SUSPECT"
            description="You are in the crosshairs. Clear your name before the handcuffs click. Survival is the goal."
            icon="⚖️"
            onClick={() => onSelect(PlayerRole.VICTIM)}
          />
          <RoleCard 
            title="THE MURDERER"
            description="You are the architect of death. Mislead the detective and escape by being undetected."
            icon="🔪"
            onClick={() => onSelect(PlayerRole.MURDERER)}
          />
        </div>
      </div>
    </div>
  );
};

const RoleCard: React.FC<{ title: string, description: string, icon: string, onClick: () => void }> = ({ title, description, icon, onClick }) => (
  <div 
    onClick={onClick}
    className="group relative bg-slate-900/80 border border-slate-800 p-8 rounded-lg cursor-pointer transition-all hover:scale-105 hover:bg-slate-800 hover:border-amber-500 shadow-2xl"
  >
    <div className="text-5xl mb-6 grayscale group-hover:grayscale-0 transition-all">{icon}</div>
    <h2 className="text-2xl font-serif mb-4 text-slate-200 group-hover:text-amber-500 transition-colors">{title}</h2>
    <p className="text-slate-400 text-sm leading-relaxed mb-6 group-hover:text-slate-300">
      {description}
    </p>
    <div className="absolute bottom-4 right-8 text-amber-500 opacity-0 group-hover:opacity-100 transition-opacity font-bold text-[10px] uppercase tracking-widest">
      Assume Identity →
    </div>
  </div>
);

export default RoleSelection;
