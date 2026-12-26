
import type { Level } from '../lib/store';

export interface AdavuFamily {
  id: string;
  name: string;
  level: Level;
  meaning: string;
  description: string;
  stance: string;
  hands: string;
}

export interface Adavu {
  id: string;
  familyId: string;
  name: string;
  variation: number;
  level: Level;
  bols: string[];
  summary: string;
  steps: string[];
  focus: string;
  audioUrl?: string;
  audioLabel?: string;
}

export interface PracticeRecording {
  id: string;
  title: string;
  category: string;
  duration: string;
  audioUrl: string;
  note: string;
}

export const levels: Level[] = ['Beginner', 'Intermediate', 'Advanced'];

export const levelInfo: Record<Level, {
  tempo: [number, number];
  blurb: string;
  defaultBpm: number;
  defaultReps: number;
}> = {
  Beginner: {
    tempo: [60, 80],
    defaultBpm: 64,
    defaultReps: 8,
    blurb: 'Foundation footwork in aramandi. Slow, grounded, every stamp clean.',
  },
  Intermediate: {
    tempo: [72, 100],
    defaultBpm: 84,
    defaultReps: 8,
    blurb: 'Jumps, heel work and travelling patterns that build stamina and line.',
  },
  Advanced: {
    tempo: [90, 120],
    defaultBpm: 100,
    defaultReps: 12,
    blurb: 'Floor work, turns and teermanams that close a jathi with precision.',
  },
};

export const families: AdavuFamily[] = [
  {
    id: 'tatta',
    name: 'Tatta Adavu',
    level: 'Beginner',
    meaning: 'Tattu, to strike',
    description: 'The first adavu every dancer learns: flat-foot strikes in aramandi that build rhythm, balance and a steady half-sitting posture.',
    stance: 'Aramandi (half-sitting), knees open over toes',
    hands: 'Hands on waist, or Natyarambhe at shoulder height',
  },
  {
    id: 'natta',
    name: 'Natta Adavu',
    level: 'Beginner',
    meaning: 'Nattu, to plant or stretch',
    description: 'The heel is stretched out and planted to the side while the arms open in clean lines, teaching extension and symmetry.',
    stance: 'Aramandi, extending to the side on the heel',
    hands: 'Natyarambhe opening to Tripataka',
  },
  {
    id: 'mettu',
    name: 'Mettu Adavu',
    level: 'Beginner',
    meaning: 'Mettu, to rise on the toes',
    description: 'Rise on the balls of the feet and drop the heels in rhythm. Builds ankle strength for the jumps that follow.',
    stance: 'Aramandi, weight forward on the balls of the feet',
    hands: 'Hands on waist (Katyavalambita)',
  },
  {
    id: 'kuditta-mettu',
    name: 'Kuditta Mettu',
    level: 'Intermediate',
    meaning: 'Kudi, to jump',
    description: 'A springing jump onto the toes followed by heel strikes. Light in the air, firm on the floor.',
    stance: 'Aramandi with a vertical spring, landing on toes',
    hands: 'Alapadma or Tripataka framing the head',
  },
  {
    id: 'vishnu',
    name: 'Vishnu Adavu',
    level: 'Intermediate',
    meaning: 'Vishnu, to sweep or throw',
    description: 'Sweeping arm movements travel with a sliding step to the side, teaching the coordination of torso, arms and gaze.',
    stance: 'Aramandi to Swastika crossing',
    hands: 'Tripataka sweeping in arcs, following the eyes',
  },
  {
    id: 'kuditta-nattal',
    name: 'Kuditta Nattal',
    level: 'Intermediate',
    meaning: 'Jump and plant',
    description: 'Jump in aramandi, then extend the heel diagonally. A classic bridge between foundation and performance adavus.',
    stance: 'Aramandi, diagonal heel extension',
    hands: 'Natyarambhe with Shikhara on the extended side',
  },
  {
    id: 'teermanam',
    name: 'Teermanam Adavu',
    level: 'Advanced',
    meaning: 'Teermanam, conclusion',
    description: 'The rhythmic cadences that close a jathi, usually repeated three times and landing exactly on the first beat (samam).',
    stance: 'Aramandi with forward lunges and a sharp finish',
    hands: 'Tripataka and Shikhara, ending in Anjali or Natyarambhe',
  },
];

const A = (
  familyId: string,
  variation: number,
  bols: string,
  summary: string,
  steps: string[],
  focus: string,
  audio?: { url: string; label?: string },
): Adavu => {
  const fam = families.find((f) => f.id === familyId);

  if (!fam) {
    throw new Error(`Adavu family not found: ${familyId}`);
  }

  return {
    id: `${familyId}-${variation}`,
    familyId,
    name: `${fam.name} ${variation}`,
    variation,
    level: fam.level,
    bols: bols.split(' '),
    summary,
    steps,
    focus,
    ...(audio ? { audioUrl: audio.url, audioLabel: audio.label } : {}),
  };
};

export const adavus: Adavu[] = [
  // Tatta
  A('tatta', 1, 'Tai Ya Tai Tai Ya Tai', 'Alternating right and left flat-foot strikes, one per syllable.', ['Tai: strike the right foot flat', 'Ya: strike the left', 'Tai: right again', 'Hi: left, keep the knees out'], 'Even sound from both feet', { url: '/audio/Tatta%20adavu%201st.m4a', label: 'Tatta adavu 1st' }),

  A('tatta', 2, 'Tai Ya Tai Ya Tai kita taka Tai Ya Tai Ya Tai', 'Alternating right and left twice flat-foot strikes, one per syllable.', ['Tai Tai Tai: right, left, right', 'Hi: pause on the right, weight centred', 'Repeat starting with the left'], 'Do not rise between strikes', { url: '/audio/Tatta%20adavu%202nd.m4a', label: 'Tatta adavu 2nd' }),

  A('tatta', 3, 'Tai Ya Tai Ya Tai Ya Tai kita taka Tai Ya Tai Ya Tai Ya Tai', 'Three strikes on one side, a soft release, then repeat on the other.', ['Tai Ya Tai Hi: alternate', 'Tai Tai Tai Hi: triple on the other side'], 'Smooth change between patterns', { url: '/audio/Tatta%20adavu%203rd.m4a', label: 'Tatta adavu 3rd' }),

  //A('tatta', 4, 'Tai Tai Tat Tat Tai Tai Tam -', 'Accented double strikes building to a held finish.', ['Tai Tai: heavy right, left', 'Tat Tat: quicker, lighter', 'Tai Tai Tam: finish with weight on both feet', 'Rest: hold the aramandi'], 'Contrast heavy and light strikes'),

  // Natta
  A('natta', 1, 'Tai Yum Tat Tat Tai Yum Ta Ha', 'Strike, then stretch the heel to the side and draw it back.', ['Tai Ya: right foot strikes', 'Tai Hi: right heel stretches to the side', 'Repeat to the left'], 'Straight extended leg, open hip', { url: '/audio/Natta%20adavu%201st.m4a', label: 'Natta adavu 1st' }),

  //A('natta', 2, 'Tai Hi Tai Hi Tai Hi Tai Hi', 'Heel stretch on every Tai, arms opening to Tripataka with the leg.', ['Tai: stretch right heel and right arm', 'Hi: draw back to aramandi', 'Alternate sides'], 'Arm and leg reach together'),

  A('natta', 3, 'Tai Yum Tat Tat Tai Yum Ta Ha', 'Diagonal heel extensions with the gaze following the hand.', ['Tai Ya: stretch to the front diagonal', 'Tai Hi: return and strike', 'Ya Tai Tai Hi: repeat on the other diagonal'], 'Eyes follow the hand', { url: '/audio/Natta%20adavu%203rd.m4a', label: 'Natta adavu 3rd' }),

  A('natta', 8, 'Tai Yum Tat Ta Tai Yum Ta Ha', 'Extended eighth Natta variation with full recorded accompaniment.', ['Follow the recorded solkattu phrasing in aramandi', 'Keep heel extensions crisp and torso square', 'Repeat evenly on both sides'], 'Crisp heel work across the full cycle', { url: '/audio/Natta%20adavu%208th.m4a', label: 'Natta adavu 8th' }),

  // Mettu
  A('mettu', 1, 'Tai Tai Tam Tai Tai Tam', 'Rise on the toes and drop the heels alternately in aramandi.', ['Tai: rise on the right toes', 'Ya: drop the right heel', 'Tai Hi: left side'], 'Clear heel sound', { url: '/audio/Metta%20adavu%201st.m4a', label: 'Metta adavu 1st' }),

  //A('mettu', 2, 'Tai Hat Tai Hi Tai Hat Tai Hi', 'Both heels rise together, then strike in alternation.', ['Tai: rise on both toes', 'Hat: drop both heels', 'Tai Hi: right heel, left heel'], 'Stay low while rising'),

  A('mettu', 6, 'Tai Tai Tam Tai Tai Tam', 'Sixth Metta variation practised with the included audio recording.', ['Rise onto the balls of the feet without bobbing the head', 'Follow the tempo and accents in the recording', 'Keep ankles controlled on every heel drop'], 'Steady height and clean heel drops', { url: '/audio/Metta%20adavu%206th.m4a', label: 'Metta adavu 6th' }),

  // Kuditta Mettu
  A('kuditta-mettu', 1, 'Tai Hat Tai Hi Tai Hat Tai Hi', 'Jump onto the toes, then strike the heels right and left.', ['Tai: jump, land on the toes', 'Hat: heels down together', 'Tai Hi: right heel, left heel'], 'Land quietly, strike loudly', { url: '/audio/Kuditta%20Metta%20adavu.m4a', label: 'Kuditta Metta adavu' }),

  //A('kuditta-mettu', 2, 'Tai Hat Tai Hi Tai Tai Tat Ta', 'Jump-and-strike followed by a quick running finish.', ['Tai Hat Tai Hi: jump and heels', 'Tai Tai Tat Ta: quick alternating strikes'], 'Keep the jump vertical'),

  //A('kuditta-mettu', 3, 'Tai Hat Tai Hi Tai Hat Tai Hi Ta Ka Dhi Mi Ta Ka Jha Nu', 'A sixteen-count version with a closing korvai.', ['Two rounds of the jump-and-heel pattern', 'Ta Ka Dhi Mi: strike in place', 'Ta Ka Jha Nu: finish to the front'], 'Stamina across two cycles'),

  {
    ...A('kuditta-mettu', 4, 'Tai Hat Tai Hi Tai Hat Tai Hi', 'Tatta Kuditta Mettu sequence pairing flat strikes with springing jumps and heel drops.', ['Begin with grounded flat-foot strikes in aramandi', 'Transition smoothly into the jump and heel drops', 'Follow the full recorded sequence to keep pace'], 'Transition between flat strikes and jumps', { url: '/audio/Tatta%20kuditta%20Metta%20adavu.m4a', label: 'Tatta kuditta Metta adavu' }),
    id: 'kuditta-mettu-tatta',
    name: 'Tatta Kuditta Mettu',
  },

  // Vishnu
  A('vishnu', 1, 'Tai Yum Tat Tat Tai Yum Ta Ha', 'Arms sweep in an arc as the foot slides out and back.', ['Tai Yum: sweep both arms to the right', 'Tat Tat: two strikes in place', 'Tai Yum Ta Ha: sweep to the left and close'], 'Torso stays square', { url: '/audio/Vishnu%201.m4a', label: 'Vishnu 1' }),

  //A('visharu', 2, 'Tai Yum Tat Tat Tai Yum Ta Ha Dhit Tai Ta Ha Dhit Tai Ta Ha', 'Sweeps followed by a travelling extension across sixteen counts.', ['Two sweeps as in Visharu 1', 'Dhit Tai Ta Ha: travel to the right', 'Repeat to the left'], 'Clean diagonals'),

  // Tatta Kuditta Metta
  A('kuditta-mettu', 5, 'Tat Tai Ta Ha Dhit Tai Ta Ha', 'Jump in aramandi, then extend the heel diagonally.', ['Tat Tai: jump in aramandi', 'Ta Ha: right heel to the front diagonal', 'Dhit Tai Ta Ha: repeat on the left'], 'Firm heel plant'),

  //A('kuditta-nattal', 2, 'Tat Tai Ta Ha Dhit Tai Ta Ha Tat Tai Ta Ha Dhit Tai Ta Ha', 'Adds a half turn of the torso to each extension.', ['Jump and extend right', 'Turn the shoulders with the arm', 'Mirror on the left side'], 'Shoulders follow the leg'),

  // Sarikal
  //A('sarikal', 1, 'Tai Tai Tat Tat Tai Tai Ta Ha', 'Slide sideways on the beat, closing the feet without rising.', ['Tai Tai: slide right', 'Tat Tat: close the left foot', 'Tai Tai Ta Ha: slide left and close'], 'Level head while travelling'),

  //A('sarikal', 2, 'Ki Ta Ta Ka Ta Ri Ki Ta Tom - Tai Tai Tat Tat Tai -', 'A rolling kitataka pattern on sliding feet with a grounded answer.', ['Ki Ta Ta Ka: four quick steps', 'Ta Ri Ki Ta: slide back', 'Tom: stamp and hold', 'Tai Tai Tat Tat Tai: close in place'], 'Light, even subdivisions'),

  // Teermanam
  //A('teermanam', 1, 'Ta Ka Dhi Mi Ta Ka Jha Nu', 'The foundation teermanam strike pattern.', ['Ta Ka Dhi Mi: four strikes in place', 'Ta Ka Jha Nu: lunge forward and return'], 'Land on samam'),

  A('teermanam', 2, 'Ta Dhin Gi Na Tom Ta Ka Ta Dhin Gi Na Tom Taka Dhiku Tat Dhin Gi Na Tom -', 'The tadhinginatom cadence: one phrase said three times, landing on samam.', ['Ta Dhin Gi Na Tom: first phrase, strike forward', 'Second phrase: same strikes, same weight', 'Third phrase: land on Tom and hold'], 'Three equal phrases'),

  //A('teermanam', 3, 'Ki Ta Ta Ka Ta Ri Ki Ta Tom - Ki Ta Ta Ka Ta Ri', 'A fast kitataka teermanam used to close varnam jathis.', ['Ki Ta Ta Ka Ta Ri Ki Ta: rapid strikes', 'Tom: hold', 'Repeat the phrase into the close'], 'Clarity at speed'),
];

export const adavuById = (id: string | null | undefined) =>
  adavus.find((a) => a.id === id);

export const familyById = (id: string) =>
  families.find((f) => f.id === id)!;

/** Adi tala kriya for each of the 8 counts (laghu 4 + drutam 2 + drutam 2). */
export const adiTalaKriya = [
  'Clap',
  'Little finger',
  'Ring finger',
  'Middle finger',
  'Clap',
  'Wave',
  'Clap',
  'Wave',
];

export const bharatanatyamStyles = [
  'Kalakshetra',
  'Pandanallur',
  'Vazhuvoor',
  'Thanjavur',
  'Mysore',
  'Melattur',
  'Other / not sure',
];

/** Additional practice recordings bundled in /public/audio. */
export const extraRecordings: PracticeRecording[] = [
  {
    id: 'chatushra',
    title: 'Chatushra',
    category: 'Nadai / Gati',
    duration: '0:49',
    audioUrl: '/audio/Chatushra.m4a',
    note: 'Four-beat subdivision (Ta Ka Dhi Mi) practice track.',
  },
  {
    id: 'tishra',
    title: 'Tishra',
    category: 'Nadai / Gati',
    duration: '0:38',
    audioUrl: '/audio/Tishra.m4a',
    note: 'Three-beat subdivision (Ta Ki Ta) practice track.',
  },
  {
    id: 'gina-tom-2nd-set',
    title: 'Gina Tom (2nd Set)',
    category: 'Teermanam / Korvai',
    duration: '2:14',
    audioUrl: '/audio/Gina%20Tom%202nd%20set.m4a',
    note: 'Recorded second set for Gina Tom rhythmic practice.',
  },
];
