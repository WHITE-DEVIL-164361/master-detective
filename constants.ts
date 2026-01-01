import { PlayerRole, GameChapter, NPC, Evidence, Scenario } from './types';

export const SCENARIOS: Scenario[] = [
  {
    id: 'miller_manor',
    title: "The Last Gala at Miller Manor",
    location: "Miller Manor, London",
    description: "A high-society murder in a rain-slicked mansion. Classic English Noir.",
    theme: "Classic Noir, High Society, Embezzlement",
    npcs: [
      {
        id: 'marcus',
        name: 'Marcus Sterling',
        role: 'Business Partner',
        description: 'A sharp-dressed man with restless eyes. Julian\'s partner for twenty years, often found lingering near the private safe.',
        truth: 'Marcus embezzled millions and killed Julian to cover it up.',
        knowledgeScope: 'Business finances, safe codes, security layout.',
        liePattern: 'Deflects to Julian\'s health. Claims he was in the wine cellar.',
        emotionalState: 'Defensive, calculative.',
        portrait: 'https://picsum.photos/seed/marcus/300/400'
      },
      {
        id: 'elena',
        name: 'Elena Miller',
        role: 'The Widow',
        description: 'Elegantly dressed in mourning attire. Calm, perhaps too calm for a woman who just lost her husband.',
        truth: 'Hiding an affair, but didn\'t kill Julian.',
        knowledgeScope: 'Family drama, Julian\'s medication, guest list.',
        liePattern: 'Cold, brief statements. Avoids eye contact.',
        emotionalState: 'Regal, secretly terrified.',
        portrait: 'https://picsum.photos/seed/elena/300/400'
      },
      {
        id: 'silas',
        name: 'Silas Vane',
        role: 'The Butler',
        description: 'Has served the Miller family for decades. He moves through the house like a ghost, seeing everything and saying nothing.',
        truth: 'Saw Marcus leaving but is being blackmailed.',
        knowledgeScope: 'House layout, corridors, guest movements.',
        liePattern: 'Technically true but incomplete info.',
        emotionalState: 'Rigid, professional.',
        portrait: 'https://picsum.photos/seed/silas/300/400'
      }
    ],
    initialEvidence: [
      { id: 'letter', name: 'Threatening Letter', description: 'A typed note with an "unusual font" and "no signature".', found: false },
      { id: 'glass', name: 'Broken Wine Glass', description: 'Smells of "bitter almonds"—cyanide.', found: false },
      { id: 'ledger', name: 'Audit Report', description: 'Financial documents with "erased entries".', found: false }
    ]
  },
  {
    id: 'ratneshwar',
    title: "Three Bells at Ratneshwar",
    location: "Ratneshwar Haveli, Varanasi",
    description: "A mysterious death during a power cut during the Ganga Aarti. Indian Gothic Noir.",
    theme: "Indian Gothic, Rituals, Revenge, Atmospheric Varanasi",
    npcs: [
      {
        id: 'ananya',
        name: 'Ananya Mishra',
        role: 'The Heir',
        description: 'Legal successor of the Trust. Returned after 10 years abroad, just weeks before the mysterious death occurred.',
        truth: 'Altered land records after the death and intended to expose Raghunath publicly.',
        knowledgeScope: 'Property and control, trust documents, haveli ventilation design.',
        liePattern: 'Argues aggressively about trust documents and legal rights.',
        emotionalState: 'Combative, restless, defensive about her 10-year absence.',
        portrait: 'https://picsum.photos/seed/ananya/300/400'
      },
      {
        id: 'shastri',
        name: 'Shastri Ji',
        role: 'The Priest',
        description: 'Head priest who performed the final aarti. He insists the sacred rituals cannot be questioned by outsiders.',
        truth: 'Knowingly helped silence a death 12 years ago and allowed restricted incense into the sanctum.',
        knowledgeScope: 'Rituals, temple history, incense types, bell rope mechanics.',
        liePattern: 'Provides spiritual riddles, insists rituals are sacred, chanting was unusually loud.',
        emotionalState: 'Fanatic, stoic, burdened by a 12-year-old secret.',
        portrait: 'https://picsum.photos/seed/shastriji/300/400'
      },
      {
        id: 'aarav',
        name: 'Aarav Shastri',
        role: 'The Volunteer',
        description: 'A humble law graduate helping with crowd control. He appears eager to help but his eyes remain cold.',
        truth: 'The Murderer. Seeking revenge for his brother who died 12 years ago. Used toxic incense.',
        knowledgeScope: 'Toxicology, bell mechanics, ventilation design, legal internships.',
        liePattern: 'Helpful, acts as an outsider, maintains he was outside managing the crowd.',
        emotionalState: 'Calm, observant, deeply focused on his moral justification.',
        portrait: 'https://picsum.photos/seed/aarav/300/400'
      }
    ],
    initialEvidence: [
      { id: 'incense', name: 'Sacrificial Incense', description: 'Custom-ordered sticks with a "cloying, thick scent". Likely source of suffocation.', found: false },
      { id: 'bell_rope', name: 'Temple Bell Rope', description: 'Replaced this morning. Allowed "continuous ringing", masking distress sounds.', found: false },
      { id: 'records', name: 'Old Temple Ledger', description: 'Contains a missing page from "twelve years ago". Details a previous cover-up.', found: false }
    ]
  },
  {
    id: 'volkov_house',
    title: "The Last Toast in Volkov House",
    location: "Soviet Apartment, St. Petersburg",
    description: "A winter night in a sealed apartment. In a world of toasts and paranoia, one glass was meant to be the last.",
    theme: "Soviet Noir, Revenge, Paranoia, St. Petersburg Winter",
    npcs: [
      {
        id: 'irina',
        name: 'Irina Volkov',
        role: 'The Journalist',
        description: 'Sergei\'s daughter. Sharp, intellectual, and carrying a deep-seated resentment for her father\'s dark past.',
        truth: 'She drugged Sergei’s drink with a sedative to force a confession, unknowingly aiding the real poisoner.',
        knowledgeScope: 'Sergei\'s secret archives, household routine, internal microphones.',
        liePattern: 'Speaks about journalistic ethics and her mother\'s tragic end. Avoids the topic of the dinner menu.',
        emotionalState: 'Bitter, hyper-focused, vibrating with unspoken guilt.',
        portrait: 'https://picsum.photos/seed/irina/300/400'
      },
      {
        id: 'mikhail',
        name: 'Mikhail Petrov',
        role: 'The Old Guard',
        description: 'An old KGB associate with a gravelly voice and hands that never stop shaking from a lifetime of secrets.',
        truth: 'He sabotaged the apartment heating to pressure Sergei into giving up a specific dossier.',
        knowledgeScope: 'Cold War tradecraft, plumbing, names of deceased informants.',
        liePattern: 'Uses nostalgic diversions about the "glory days". Claims he left before the final toast.',
        emotionalState: 'Exhausted, paranoid, clinging to obsolete loyalties.',
        portrait: 'https://picsum.photos/seed/mikhail/300/400'
      },
      {
        id: 'alexei',
        name: 'Alexei Morozov',
        role: 'The Neighbor',
        description: 'A soft-spoken violin teacher who lives across the thin-walled hall, often heard practicing deep into the night.',
        truth: 'Spiked the commemorative vodka bottle with antifreeze days earlier to avenge his parents.',
        knowledgeScope: 'Chemical properties of industrial fluids, violin practice schedules, building acoustics.',
        liePattern: 'Excessively humble. Claims he was practicing a "Tchaikovsky concerto" throughout the evening.',
        emotionalState: 'Eerie calm, morally resolved, hiding behind a facade of frailty.',
        portrait: 'https://picsum.photos/seed/alexei/300/400'
      }
    ],
    initialEvidence: [
      { id: 'vodka', name: 'Commemorative Vodka', description: 'A high-end bottle with a faint "metallic aftertaste". It contains traces of ethylene glycol.', found: false },
      { id: 'radiator', name: 'Sabotaged Radiator', description: 'The valve has been "deliberately loosened", letting in the St. Petersburg frost.', found: false },
      { id: 'recorder', name: 'Concealed Recorder', description: 'Hidden behind a bookshelf. Captures a "slurred toast" and the sound of someone crying.', found: false }
    ]
  },
  {
    id: 'paper_lanterns',
    title: "Paper Lanterns Don’t Cast Shadows",
    location: "Ancestral Courtyard House, Suzhou",
    description: "A Ghost Festival night where filial piety masks a deadly ritual. Tradition demands silence, but the shadows speak.",
    theme: "Chinese Noir, Ghost Festival, Filial Piety, Ancestral Secrets",
    npcs: [
      {
        id: 'li_qiao',
        name: 'Li Qiao',
        role: 'Eldest Son',
        description: 'The heir to the family fortune. He stands stiffly, eyes fixed on the ancestral tablets with a look of extreme pressure.',
        truth: 'He falsified safety reports years ago to maintain profit margins.',
        knowledgeScope: 'Factory operations, inheritance details, safety regulations.',
        liePattern: 'Deflects questions toward ancestral duty and his alibi of burning incense.',
        emotionalState: 'Stressed, defensive of family reputation.',
        portrait: 'https://picsum.photos/seed/liqiao/300/400'
      },
      {
        id: 'mei_lin',
        name: 'Mei Lin',
        role: 'Daughter-in-law',
        description: 'A former rural worker who married into the family. She handles the festival offerings with strangely trembling hands.',
        truth: 'She swapped medicine labels to cause Li Wenhua discomfort, but the dosage was not lethal.',
        knowledgeScope: 'Li Wenhua\'s medication, kitchen movements, festival preparation.',
        liePattern: 'Speaks of the abuse and humiliation she suffered. Avoids the medicine cabinet.',
        emotionalState: 'Resentful, quietly desperate.',
        portrait: 'https://picsum.photos/seed/meilin/300/400'
      },
      {
        id: 'chen_bo',
        name: 'Chen Bo',
        role: 'The Accountant',
        description: 'A trusted family outsider who has managed the accounts for a decade. He is meticulously organized and quiet.',
        truth: 'His sister died in a factory dorm fire caused by Li Wenhua\'s negligence. He laced the ritual incense with arsenic.',
        knowledgeScope: 'Financial records, donation history, chemical properties of incense.',
        liePattern: 'Humble and helpful. Claims to have been organizing charity donations.',
        emotionalState: 'Cold, calculated, driven by silent vengeance.',
        portrait: 'https://picsum.photos/seed/chenbo/300/400'
      }
    ],
    initialEvidence: [
      { id: 'arsenic_incense', name: 'Arsenic-laced Incense', description: 'Traditional incense sticks that leave a "unusual white ash" when burned.', found: false },
      { id: 'safety_report', name: 'Falsified Safety Report', description: 'A document regarding a "factory dorm fire" with altered dates and signatures.', found: false },
      { id: 'medicine_labels', name: 'Swapped Labels', description: 'A medicine bottle where the "label has been peeled" and reapplied.', found: false }
    ]
  },
  {
    id: 'the_silence',
    title: "The Silence Between Two Azaans",
    location: "Old Haveli, Lahore",
    description: "Between the calls to prayer, a patriarch falls. In a house governed by honor, silence is the deadliest weapon.",
    theme: "Pakistani Noir, Honor, Family Reputation, Religious Authority",
    npcs: [
      {
        id: 'ayesha',
        name: 'Ayesha Kareem',
        role: 'The Niece',
        description: 'A determined law student. She carries a heavy leather satchel and seems to be searching for something in the archives.',
        truth: 'She planned to leak documents detailing her uncle\'s crimes, but didn\'t kill him.',
        knowledgeScope: 'Kareemullah\'s business dealings, legal files, inheritance law.',
        liePattern: 'Argues about legal precedents and her NGO work to avoid talking about her relationship with her uncle.',
        emotionalState: 'Defiant, intellectual, hiding a deep fear.',
        portrait: 'https://picsum.photos/seed/ayesha/300/400'
      },
      {
        id: 'maulana',
        name: 'Maulana Farooq',
        role: 'The Imam',
        description: 'The spiritual leader of the local mosque. His voice carries a deceptive softness that commands the entire room.',
        truth: 'He noticed the patriarch collapsing but delayed calling for help to avoid scandal during prayer.',
        knowledgeScope: 'Ritual schedules, local gossip, family history, moral authority.',
        liePattern: 'Quotes scripture to deflect blame and emphasizes the sanctity of the Maghrib prayer.',
        emotionalState: 'Authoritative, quietly conflicted.',
        portrait: 'https://picsum.photos/seed/maulana/300/400'
      },
      {
        id: 'bilal',
        name: 'Bilal',
        role: 'The Driver',
        description: 'Loyal to the family for 15 years, he is nearly invisible in the house, always waiting in the driveway with a thermos of tea.',
        truth: 'His brother vanished after accusing Kareemullah. Bilal mixed heart medication with grapefruit extract in the tea.',
        knowledgeScope: 'Kareemullah\'s medical routine, tea preparation, chemical interactions.',
        liePattern: 'Uses his low social status to appear harmless. Claims he was only preparing the car.',
        emotionalState: 'Eerily patient, morally cold.',
        portrait: 'https://picsum.photos/seed/bilal/300/400'
      }
    ],
    initialEvidence: [
      { id: 'heart_tea', name: 'Contaminated Tea', description: 'A thermos of tea that smells faintly of "citrus"—specifically grapefruit extract.', found: false },
      { id: 'missing_brother', name: 'Faded Photograph', description: 'A photo of a young man with a "Missing" stamp. He looks remarkably like Bilal.', found: false },
      { id: 'stolen_dossier', name: 'Stolen Dossier', description: 'Files detailing "forced disappearances" and "illegal contracts".', found: false }
    ]
  }
];