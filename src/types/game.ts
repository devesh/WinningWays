export type VolumeId = 1 | 2 | 3 | 4;

export type GameClass =
  | 'partizan'
  | 'impartial'
  | 'loopy'
  | 'board'
  | 'solitaire'
  | 'automaton';

export type EngineId =
  | 'hackenbush'
  | 'strip'
  | 'cake-grid'
  | 'graph-coloring'
  | 'take-break'
  | 'compound-heat'
  | 'coin-turning'
  | 'dots-boxes'
  | 'sprouts'
  | 'sylver-coinage'
  | 'trapping-hunt'
  | 'lines-squares'
  | 'peg-solitaire'
  | 'puzzles'
  | 'game-of-life';

export interface VolumeMeta {
  id: VolumeId;
  title: string;
  subtitle: string;
  partLabel: string;
  description: string;
  accentColor: string;
}

export interface ChapterMeta {
  number: number;
  volumeId: VolumeId;
  title: string;
  summary: string;
  keyIdeas: string[];
}

export interface GameMeta {
  id: string;
  title: string;
  volumeId: VolumeId;
  chapter: number;
  gameClass: GameClass;
  engineId: EngineId;
  variant: string;
  tagline: string;
  players: '2P Partizan' | '2P Impartial' | '1P Solitaire' | '0P Automaton';
  cgtConcepts: string[];
  featured?: boolean;
}

export interface TutorialMoveEvent {
  action: string;
  valid: boolean;
  isOptimal?: boolean;
  summary?: string;
  payload?: Record<string, unknown>;
}

export interface NumericAnswer {
  /** Correct value. */
  answer: number;
  /** Acceptable absolute error (defaults to exact). */
  tolerance?: number;
  /** Unit or short label shown beside the input, e.g. "moves". */
  unit?: string;
  placeholder?: string;
}

export interface TextAnswer {
  /** Accepted answers, compared after normalizing whitespace, backticks, and minus signs. */
  accepted: string[];
  placeholder?: string;
  /** Shown after an incorrect attempt. */
  hint?: string;
}

export interface TutorialQuiz {
  prompt: string;
  options?: string[];
  correctIndex?: number;
  /** When present, the quiz takes a short numeric answer instead of options. */
  numeric?: NumericAnswer;
  explanation: string;
}

export interface SocraticFollowUp {
  prompt: string;
  options: string[];
  correctIndex: number;
  correctFeedback: string;
  wrongFeedback?: string;
  /** Optional board preset shown during this follow-up question. */
  preset?: Record<string, unknown>;
}

export interface SocraticPrompt {
  question: string;
  options?: string[];
  correctIndex?: number;
  /** When present, the main question takes a short numeric answer instead of options. */
  numeric?: NumericAnswer;
  /** When present, the main question takes a short typed answer instead of options. */
  text?: TextAnswer;
  correctExplanation: string;
  followUp: SocraticFollowUp;
  followUpsByOption?: Record<number, SocraticFollowUp>;
  directExplanation: string;
  /** Optional board preset shown once the explanation / solution is revealed. */
  explainedPreset?: Record<string, unknown>;
  /** Optional final question asked after the direct explanation is shown. */
  postCheck?: TutorialQuiz;
  discoveredTakeaway?: string;
}

export interface TutorialStep {
  id: string;
  title: string;
  body: string;
  mathNote?: string;
  preset?: Record<string, unknown>;
  taskPrompt?: string;
  acceptAnyValidMove?: boolean;
  requireOptimalMove?: boolean;
  targetHint?: string;
  quiz?: TutorialQuiz;
  socratic?: SocraticPrompt;
  showAnalysis?: boolean;
}

export interface GameTutorials {
  howToPlay: TutorialStep[];
  howToAnalyze: TutorialStep[];
  relatedGameIds: string[];
}

export interface GameEngineProps {
  game: GameMeta;
  mode: 'play' | 'learn' | 'analyze';
  tutorialPreset?: Record<string, unknown>;
  showAnalysis: boolean;
  onMoveMade?: (ev: TutorialMoveEvent) => void;
  demoTrigger?: number;
}
