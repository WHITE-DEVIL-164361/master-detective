
export enum PlayerRole {
  DETECTIVE = 'Detective',
  VICTIM = 'Victim',
  MURDERER = 'Murderer'
}

export enum GameChapter {
  INCIDENT_REVEAL = 1,
  CRIME_SCENE = 2,
  INTERROGATIONS = 3,
  PSYCHOLOGICAL_PRESSURE = 4,
  FINAL_DECISION = 5,
  ENDING = 6
}

export interface NPC {
  id: string;
  name: string;
  role: string;
  description: string;
  truth: string;
  knowledgeScope: string;
  liePattern: string;
  emotionalState: string;
  portrait: string;
}

export interface Evidence {
  id: string;
  name: string;
  description: string;
  found: boolean;
  subClue?: string;
  isInspected?: boolean;
}

export interface Scenario {
  id: string;
  title: string;
  location: string;
  description: string;
  npcs: NPC[];
  initialEvidence: Evidence[];
  theme: string;
}

export interface GameState {
  scenario: Scenario | null;
  role: PlayerRole | null;
  chapter: GameChapter;
  evidence: Evidence[];
  dialogueHistory: { speaker: string; text: string }[];
  incidentImage: string | null;
  selectedNPCId: string | null;
  npcMemory: Record<string, string[]>;
  npcSuspicion: Record<string, number>;
  playerSuspicion: number;
  isProcessing: boolean;
  ending: string | null;
}

export interface StoryBeat {
  chapter: GameChapter;
  title: string;
  description: string;
  roleContext: Record<PlayerRole, string>;
}
