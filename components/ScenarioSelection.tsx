
import React from 'react';
import { Scenario } from '../types';
import { SCENARIOS } from '../constants';

interface ScenarioSelectionProps {
  onSelect: (scenario: Scenario) => void;
}

const getRomanNumeral = (index: number) => {
  const numerals = ['I', 'II', 'III', 'IV', 'V'];
  return numerals[index] || (index + 1).toString();
};

const ScenarioSelection: React.FC<ScenarioSelectionProps> = ({ onSelect }) => {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 bg-[url('https://www.transparenttextures.com/patterns/black-paper.png')]">
      <div className="max-w-7xl w-full">
        <div className="text-center mb-12 animate-fade-in">
          <h1 className="text-5xl md:text-8xl font-serif text-slate-100 mb-4 drop-shadow-2xl tracking-tighter">
            CHOOSE YOUR CASE
          </h1>
          <p className="text-amber-600 font-mono-elite text-xl tracking-widest uppercase opacity-70">
            Select a mystery to begin
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {SCENARIOS.map((scenario, index) => (
            <div 
              key={scenario.id}
              onClick={() => onSelect(scenario)}
              className="group relative bg-slate-900/60 border-2 border-slate-800 p-8 rounded-xl cursor-pointer transition-all hover:scale-[1.02] hover:bg-slate-800 hover:border-amber-500 shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col"
            >
              <div className="absolute top-0 right-0 p-4 font-mono-elite text-[10px] text-slate-500 uppercase">
                Scenario {getRomanNumeral(index)}
              </div>
              <h2 className="text-2xl font-serif mb-2 text-slate-100 group-hover:text-amber-500 transition-colors">
                {scenario.title}
              </h2>
              <p className="text-amber-600/60 text-[10px] font-mono-elite uppercase tracking-widest mb-4">
                Location: {scenario.location}
              </p>
              <p className="text-slate-400 text-sm leading-relaxed mb-8 group-hover:text-slate-200 flex-grow">
                {scenario.description}
              </p>
              <div className="flex items-center justify-between mt-auto">
                <span className="text-[9px] text-slate-600 uppercase font-bold tracking-tighter">Theme: {scenario.theme}</span>
                <div className="text-amber-500 opacity-0 group-hover:opacity-100 transition-all font-bold tracking-widest uppercase text-[10px]">
                  Open Case File →
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-16 text-center opacity-30 text-[10px] uppercase font-mono-elite tracking-[0.5em] text-slate-500">
          Powered by Gemini AI Narrative Engine
        </div>
      </div>
    </div>
  );
};

export default ScenarioSelection;
