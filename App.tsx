
import React, { useState, useEffect, useRef } from 'react';
import { PlayerRole, GameChapter, GameState, NPC, Evidence, Scenario } from './types';
import { SCENARIOS } from './constants';
import { GeminiService } from './services/geminiService';

import ScenarioSelection from './components/ScenarioSelection';
import RoleSelection from './components/RoleSelection';
import GameLayout from './components/GameLayout';
import NarrativeScene from './components/NarrativeScene';
import InterrogationRoom from './components/InterrogationRoom';
import EvidenceLog from './components/EvidenceLog';

const gemini = new GeminiService();

const App: React.FC = () => {
  const [agreed, setAgreed] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [showComingSoon, setShowComingSoon] = useState(false);
  const [showCredits, setShowCredits] = useState(false);
  const [state, setState] = useState<GameState & { playerSuspicion: number }>({
    scenario: null,
    role: null,
    chapter: GameChapter.INCIDENT_REVEAL,
    evidence: [],
    dialogueHistory: [],
    incidentImage: null,
    selectedNPCId: null,
    npcMemory: {},
    npcSuspicion: {},
    playerSuspicion: 10,
    isProcessing: false,
    ending: null
  });

  const [narrativeText, setNarrativeText] = useState("");
  const [actionResult, setActionResult] = useState<string | null>(null);
  
  const audioCtxRef = useRef<AudioContext | null>(null);
  const bgMusicRef = useRef<HTMLAudioElement | null>(null);

  const initAudio = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (!bgMusicRef.current) {
      bgMusicRef.current = new Audio('https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3'); 
      bgMusicRef.current.loop = true;
      bgMusicRef.current.volume = 0.2;
      bgMusicRef.current.play().catch(() => console.log("User must interact first"));
    }
  };

  const decodeAndPlayAudio = async (base64: string) => {
    if (!audioCtxRef.current) return;
    try {
      const binary = atob(base64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      const dataInt16 = new Int16Array(bytes.buffer);
      const buffer = audioCtxRef.current.createBuffer(1, dataInt16.length, 24000);
      const channelData = buffer.getChannelData(0);
      for (let i = 0; i < dataInt16.length; i++) channelData[i] = dataInt16[i] / 32768.0;
      const source = audioCtxRef.current.createBufferSource();
      source.buffer = buffer;
      source.connect(audioCtxRef.current.destination);
      source.start();
    } catch (e) { console.error("Audio error", e); }
  };

  const handleScenarioSelect = (scenario: Scenario) => {
    setState(prev => ({
      ...prev,
      scenario,
      chapter: GameChapter.INCIDENT_REVEAL,
      evidence: scenario.initialEvidence,
      npcSuspicion: scenario.npcs.reduce((acc, n) => ({ ...acc, [n.id]: 0 }), {})
    }));
  };

  const handleRoleSelect = async (role: PlayerRole) => {
    if (!state.scenario) return;
    initAudio();
    setState(prev => ({ ...prev, role, isProcessing: true }));
    const introText = await gemini.generateNarrativeBeat(GameChapter.INCIDENT_REVEAL, role);
    const img = await gemini.generateIncidentImage(`Scene: ${state.scenario.location}. ${state.scenario.theme}. Role: ${role}`);
    setNarrativeText(introText);
    setState(prev => ({ ...prev, incidentImage: img, isProcessing: false }));
  };

  const handleNextCase = (nextScenario: Scenario) => {
    setState({
      scenario: nextScenario,
      role: null,
      chapter: GameChapter.INCIDENT_REVEAL,
      evidence: nextScenario.initialEvidence,
      dialogueHistory: [],
      incidentImage: null,
      selectedNPCId: null,
      npcMemory: {},
      npcSuspicion: nextScenario.npcs.reduce((acc, n) => ({ ...acc, [n.id]: 0 }), {}),
      playerSuspicion: 10,
      isProcessing: false,
      ending: null
    });
    setNarrativeText("");
    setActionResult(null);
  };

  const nextChapter = async () => {
    if (!state.scenario) return;
    
    // 5th Chapter Logic: Trigger Coming Soon popup
    if (state.chapter === GameChapter.FINAL_DECISION) {
      setShowComingSoon(true);
      return;
    }

    // Teleport logic: Jump to the next scenario immediately
    const currentScenarioIndex = SCENARIOS.findIndex(s => s.id === state.scenario?.id);
    const nextScenario = currentScenarioIndex !== -1 && currentScenarioIndex < SCENARIOS.length - 1 
      ? SCENARIOS[currentScenarioIndex + 1] 
      : SCENARIOS[0];
    
    handleNextCase(nextScenario);
  };

  const handleAction = async (action: string) => {
    setState(prev => ({ ...prev, isProcessing: true }));
    const response = await gemini.performNarrativeAction(action, narrativeText, state.role!);
    setActionResult(response.resultText);
    
    if (response.revealedEvidenceId) {
      setState(p => ({
        ...p,
        evidence: p.evidence.map(e => e.id === response.revealedEvidenceId ? { ...e, found: true } : e),
        isProcessing: false
      }));
    } else {
      setState(prev => ({ ...prev, isProcessing: false }));
    }
  };

  const selectNPC = (id: string) => {
    if (state.role !== PlayerRole.DETECTIVE) return;
    setState(prev => ({ ...prev, selectedNPCId: id }));
  };

  const sendMessage = async (msg: string) => {
    if (!state.scenario || !state.role) return;
    const isDetective = state.role === PlayerRole.DETECTIVE;
    const activeNPC = isDetective 
      ? state.scenario.npcs.find(n => n.id === state.selectedNPCId) 
      : { id: 'detective_ai', name: 'Lead Detective', role: 'Interrogator', description: 'Observant and cold.', portrait: 'https://picsum.photos/seed/detective/300/400' } as any;

    if (isDetective && !state.selectedNPCId) return;

    const newHistory = [...state.dialogueHistory, { speaker: "You", text: msg }];
    setState(prev => ({ ...prev, dialogueHistory: newHistory, isProcessing: true }));
    
    const result = await gemini.getNPCDialogue(activeNPC, state.role!, msg, state.chapter, state.evidence, newHistory, isDetective ? (state.npcSuspicion[activeNPC.id] || 0) : state.playerSuspicion);
    
    if (result.audioData) await decodeAndPlayAudio(result.audioData);

    const suspChange = result.suspicionChange || 0;

    setState(prev => {
      let updatedNpcSuspicion = { ...prev.npcSuspicion };
      if (isDetective) {
        const passiveIncrease = 1; 
        Object.keys(updatedNpcSuspicion).forEach(id => {
          updatedNpcSuspicion[id] = Math.max(0, Math.min(100, updatedNpcSuspicion[id] + passiveIncrease));
        });
        updatedNpcSuspicion[activeNPC.id] = Math.max(0, Math.min(100, updatedNpcSuspicion[activeNPC.id] + suspChange));
      }
      
      const updatedPlayerSuspicion = !isDetective 
        ? Math.max(0, Math.min(100, prev.playerSuspicion + suspChange))
        : prev.playerSuspicion;

      return {
        ...prev,
        dialogueHistory: [...newHistory, { speaker: activeNPC.name, text: result.text }],
        npcSuspicion: updatedNpcSuspicion,
        playerSuspicion: updatedPlayerSuspicion,
        isProcessing: false,
      };
    });
  };

  const handleInspectEvidence = async (evidenceId: string) => {
    const item = state.evidence.find(e => e.id === evidenceId);
    if (!item || item.isInspected) return;

    setState(prev => ({ ...prev, isProcessing: true }));
    const clue = await gemini.inspectEvidence(item.name);
    
    setState(prev => ({
      ...prev,
      isProcessing: false,
      evidence: prev.evidence.map(e => e.id === evidenceId ? { ...e, subClue: clue, isInspected: true } : e)
    }));
  };

  const handleArrest = (npcId: string) => {
    if (!state.scenario) return;
    const target = state.scenario.npcs.find(n => n.id === npcId);
    if (!target) return;
    
    const isCorrect = (state.scenario.id === 'miller_manor' && target.id === 'marcus') || 
                      (state.scenario.id === 'ratneshwar' && target.id === 'aarav') ||
                      (state.scenario.id === 'volkov_house' && target.id === 'alexei') ||
                      (state.scenario.id === 'paper_lanterns' && target.id === 'chen_bo') ||
                      (state.scenario.id === 'the_silence' && target.id === 'bilal');
    
    const endingText = isCorrect 
      ? `CASE SOLVED: You arrested ${target.name}. They were the killer. Justice has been served in ${state.scenario.location}.`
      : `MISTRIAL: You arrested ${target.name}, who was innocent. The real killer used the chaos to vanish. You failed.`;

    setState(prev => ({ ...prev, chapter: GameChapter.ENDING, ending: endingText }));
  };

  const handleHome = () => {
    setState({
      scenario: null,
      role: null,
      chapter: GameChapter.INCIDENT_REVEAL,
      evidence: [],
      dialogueHistory: [],
      incidentImage: null,
      selectedNPCId: null,
      npcMemory: {},
      npcSuspicion: {},
      playerSuspicion: 10,
      isProcessing: false,
      ending: null
    });
    setGameStarted(true); // Return directly to Scenario Selection as requested
    setShowComingSoon(false);
    setShowCredits(false);
    setNarrativeText("");
    setActionResult(null);
  };

  const handleExit = () => {
    window.location.href = "about:blank";
  };

  if (!agreed) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-6 transition-all duration-1000">
        <div className="max-w-xl w-full bg-slate-900 border border-slate-700 p-10 rounded shadow-2xl animate-fade-in relative z-50">
          <h1 className="text-4xl font-serif font-bold text-white text-center mb-8 uppercase tracking-widest border-b border-slate-700 pb-4">
            Disclaimer
          </h1>
          <div className="space-y-6 text-slate-300 font-serif text-lg leading-relaxed mb-10">
            <p>This game is a <span className="text-white font-bold italic underline decoration-amber-500">fictional work.</span></p>
            <p>It is inspired by general real-world situations, but it does not represent or recreate any real incident, crime, person, or location.</p>
            <p>All characters, events, and outcomes are imaginary. Any resemblance to real life is purely coincidental.</p>
            <p className="pt-2 text-slate-400">This experience focuses on choices, consequences, and perspective within a fictional setting.</p>
          </div>
          <div className="flex flex-col gap-4">
            <button 
              onClick={() => setAgreed(true)}
              className="w-full py-4 bg-amber-600 hover:bg-white hover:text-black transition-all text-black font-black uppercase tracking-[0.2em] shadow-[0_0_20px_rgba(245,158,11,0.3)]"
            >
              Agree & Continue
            </button>
            <button 
              onClick={handleExit}
              className="w-full py-4 border border-slate-700 hover:bg-red-950/20 text-slate-500 hover:text-slate-200 transition-all font-bold uppercase tracking-[0.1em] text-sm"
            >
              Exit
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!gameStarted) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-8 bg-[url('https://www.transparenttextures.com/patterns/black-linen.png')] relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black opacity-80 z-0"></div>
        <div className="relative z-10 text-center animate-fade-in flex flex-col items-center">
          <h1 className="text-6xl md:text-9xl font-serif font-black text-white mb-4 tracking-tighter drop-shadow-[0_0_40px_rgba(255,255,255,0.1)]">
            TRUTH HAS MANY FACES
          </h1>
          <p className="text-amber-600 font-mono-elite text-xl md:text-2xl uppercase tracking-[0.5em] mb-16 opacity-80">
            A Noir Psychological Mystery Engine
          </p>
          
          <div className="flex flex-col gap-6 w-full max-w-sm">
            <button 
              onClick={() => { setGameStarted(true); initAudio(); }}
              className="group py-5 px-12 bg-white text-black font-black uppercase tracking-[0.3em] hover:bg-amber-600 hover:scale-110 transition-all shadow-xl"
            >
              Start Game
            </button>
            <button className="py-4 border border-slate-800 text-slate-500 uppercase font-bold tracking-widest hover:text-slate-100 hover:border-slate-500 transition-all">
              Settings
            </button>
            <button 
              onClick={() => setShowCredits(true)}
              className="py-4 border border-slate-800 text-slate-500 uppercase font-bold tracking-widest hover:text-slate-100 hover:border-slate-500 transition-all"
            >
              Credits
            </button>
          </div>
        </div>

        {showCredits && (
          <div className="fixed inset-0 bg-black/95 z-[100] flex flex-col items-center justify-center p-8 animate-fade-in backdrop-blur-md">
            <div className="max-w-3xl w-full text-center">
              <h2 className="text-5xl font-serif font-black text-amber-500 mb-12 tracking-tighter uppercase italic">Credits</h2>
              <div className="space-y-12">
                <div className="animate-fade-in" style={{ animationDelay: '0.2s' }}>
                  <p className="text-slate-500 font-mono-elite text-xs uppercase tracking-[0.3em] mb-2">Lead Narrative Architect & Creative Director</p>
                  <h3 className="text-3xl font-serif font-bold text-slate-100">Mohammad Anzar Uddin</h3>
                </div>
                <div className="animate-fade-in" style={{ animationDelay: '0.4s' }}>
                  <p className="text-slate-500 font-mono-elite text-xs uppercase tracking-[0.3em] mb-2">Principal Systems Engineer, UI Specialist & Visionary</p>
                  <h3 className="text-3xl font-serif font-bold text-slate-100">Ayan Ahmad Khan</h3>
                </div>
                <div className="animate-fade-in" style={{ animationDelay: '0.6s' }}>
                  <p className="text-slate-500 font-mono-elite text-xs uppercase tracking-[0.3em] mb-2">Core Narrative Intelligence & Procedural Engine</p>
                  <h3 className="text-3xl font-serif font-bold text-amber-600">Gemini AI</h3>
                </div>
              </div>
              <button 
                onClick={() => setShowCredits(false)}
                className="mt-20 px-12 py-4 border border-slate-700 text-slate-400 hover:text-white hover:border-white transition-all font-black uppercase tracking-[0.2em] text-sm"
              >
                Close Credits
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (showComingSoon) {
    return (
      <div className="fixed inset-0 bg-black/95 flex flex-col items-center justify-center p-8 text-center z-[100] animate-fade-in backdrop-blur-2xl">
        <div className="max-w-4xl w-full p-16 bg-slate-900/40 border-4 border-amber-600/30 shadow-[0_0_200px_rgba(245,158,11,0.1)] flex flex-col items-center">
          <h1 className="text-8xl md:text-[11rem] font-serif font-black text-amber-500 mb-8 tracking-tighter uppercase italic leading-none select-none drop-shadow-[0_5px_15px_rgba(0,0,0,1)]">
            COMING SOON
          </h1>
          <div className="w-full h-1 bg-gradient-to-r from-transparent via-amber-600 to-transparent mb-12"></div>
          <p className="text-3xl md:text-5xl text-slate-100 font-serif font-bold italic mb-16 max-w-3xl leading-tight">
            The investigation is only beginning. <br/>
            <span className="text-amber-400 mt-4 block text-4xl">Thank you for playing.</span>
          </p>
          <button 
            onClick={handleHome} 
            className="group px-16 py-6 bg-amber-600 text-slate-950 text-2xl font-black uppercase tracking-[0.4em] hover:bg-white hover:scale-105 transition-all shadow-2xl relative overflow-hidden border-b-4 border-amber-800 active:border-b-0"
          >
            <span className="relative z-10">CLOSE DOSSIER</span>
            <div className="absolute inset-0 bg-white translate-x-[-100%] group-hover:translate-x-0 transition-transform duration-300"></div>
          </button>
        </div>
      </div>
    );
  }

  if (!state.scenario) return <ScenarioSelection onSelect={handleScenarioSelect} />;
  if (!state.role) return <RoleSelection onSelect={handleRoleSelect} />;

  if (state.chapter === GameChapter.ENDING || state.playerSuspicion >= 100) {
    const isLoss = state.playerSuspicion >= 100;
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-8 text-center overflow-hidden">
        <h1 className="text-8xl md:text-[13rem] font-black font-serif text-red-700 mb-2 tracking-tighter drop-shadow-[0_0_60px_rgba(220,38,38,1)] animate-pulse uppercase italic leading-none select-none">
          {isLoss ? "CAUGHT" : "VERDICT"}
        </h1>
        <div className="w-full max-w-4xl h-2 bg-gradient-to-r from-transparent via-red-600 to-transparent mb-16 shadow-[0_0_25px_rgba(220,38,38,1)]"></div>
        <p className="text-3xl md:text-4xl text-slate-100 max-w-4xl font-serif font-bold italic mb-20 leading-tight tracking-tight drop-shadow-md">
          {isLoss ? "The Lead Detective saw through your facade. The truth was your ultimate undoing." : state.ending}
        </p>
        
        <button 
          onClick={handleHome} 
          className="px-20 py-7 bg-amber-600 rounded-none text-slate-950 text-2xl font-black uppercase tracking-[0.4em] hover:bg-white hover:scale-110 active:scale-95 transition-all shadow-[0_0_50px_rgba(245,158,11,0.6)] border-4 border-amber-500"
        >
          NEW INVESTIGATION
        </button>
      </div>
    );
  }

  return (
    <GameLayout role={state.role} chapter={state.chapter} onNext={nextChapter} isProcessing={state.isProcessing} onHome={handleHome}>
      {state.incidentImage && (
        <div className="fixed inset-0 pointer-events-none opacity-20 bg-cover bg-center z-0" style={{ backgroundImage: `url(${state.incidentImage})` }} />
      )}
      
      <div className="flex flex-col relative z-10">
        {state.chapter <= GameChapter.CRIME_SCENE && (
          <NarrativeScene 
            role={state.role}
            text={narrativeText} 
            actionResult={actionResult}
            image={state.incidentImage} 
            chapter={state.chapter} 
            evidenceList={state.evidence} 
            onAction={handleAction}
            npcs={state.scenario.npcs}
            selectedNPCId={state.selectedNPCId}
            onSelectNPC={selectNPC}
            onSendMessage={sendMessage}
            onArrest={handleArrest}
            onEscape={() => {}}
            history={state.dialogueHistory}
            isProcessing={state.isProcessing}
            playerSuspicion={state.playerSuspicion}
            npcSuspicion={state.npcSuspicion}
          />
        )}

        {(state.chapter >= GameChapter.INTERROGATIONS && state.chapter < GameChapter.FINAL_DECISION) && (
          <InterrogationRoom 
            role={state.role}
            npcs={state.scenario.npcs} 
            suspicionLevels={state.npcSuspicion} 
            playerSuspicion={state.playerSuspicion}
            selectedNPCId={state.selectedNPCId} 
            onSelectNPC={selectNPC}
            history={state.dialogueHistory} 
            onSendMessage={sendMessage} 
            isProcessing={state.isProcessing}
            evidence={state.evidence}
            onArrest={handleArrest}
          />
        )}

        {state.chapter === GameChapter.FINAL_DECISION && (
          <div className="text-center py-10 animate-fade-in">
             {state.role === PlayerRole.DETECTIVE ? (
               <>
                 <h2 className="text-4xl font-serif text-amber-500 mb-10">Point the Finger</h2>
                 <div className="flex flex-wrap justify-center gap-8">
                   {state.scenario.npcs.map(n => (
                     <button key={n.id} onClick={() => handleArrest(n.id)} className="p-6 bg-slate-900 border border-slate-700 rounded hover:border-red-500 transition-all group">
                       <img src={n.portrait} className="w-32 h-32 rounded mb-4 object-cover grayscale group-hover:grayscale-0" />
                       <p className="font-bold">{n.name}</p>
                       <p className="text-[10px] text-slate-500 uppercase">{n.role}</p>
                     </button>
                   ))}
                 </div>
               </>
             ) : (
               <div className="max-w-xl mx-auto">
                  <h2 className="text-4xl font-serif text-amber-500 mb-6">Final Reckoning</h2>
                  <p className="text-xl text-slate-300 mb-10">The interrogation is ending. One more chapter to see if you survive.</p>
               </div>
             )}
          </div>
        )}
        <div className="mt-8 pb-10">
          <EvidenceLog evidence={state.evidence} onInspect={handleInspectEvidence} />
        </div>
      </div>
    </GameLayout>
  );
};

export default App;
