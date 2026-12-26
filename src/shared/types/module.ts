import type { ComponentType } from 'react';

export type ModuleId = 'module-1' | 'module-2' | 'module-3' | 'module-4' | 'module-5';

export type ModuleStatus = 'implemented' | 'placeholder';

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface TheorySection {
  topic?: string;
  heading: string;
  body: string;
  bullets?: string[];
  formalBlock?: string;
}

export interface QuestionBankLaunchConfig {
  mode?: string;
  presetId?: string;
  input?: string;
  sequence?: number[];
  autoPlay?: boolean;
}

export interface SimulationLaunchRequest extends QuestionBankLaunchConfig {
  nonce: number;
}

export interface QuestionBankItem {
  id: string;
  questionNumber: string;
  title: string;
  marks?: string;
  examSessions?: string[];
  questionStatement: string;
  solutionSteps: string[];
  formalSolution?: string;
  diagramOrTable?: string;
  finalAnswer: string;
  isPlaceholder?: boolean;
  launchConfig?: QuestionBankLaunchConfig;
}

export interface QuestionBankGroup {
  WorkedExample?: ComponentType<{ config: QuestionBankLaunchConfig }>;
  id: string;
  heading: string;
  description?: string;
  questions: QuestionBankItem[];
}

export interface SimulationComponentProps {
  /** Pause playback when a student switches to another section. */
  isActive?: boolean;
  /** Keep the active machine or domino set tied to the open question. */
  fixedProblem?: boolean;
  onComplete?: () => void;
  launchRequest?: SimulationLaunchRequest | null;
}

export interface ExperimentDefinition {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  syllabusRefs?: string[];
  aim?: string;
  learningObjectives?: string[];
  theory?: TheorySection[];
  procedure?: string[];
  observations?: string[];
  pretest: QuizQuestion[];
  posttest: QuizQuestion[];
  questionBank?: QuestionBankGroup[];
  SimulationComponent: ComponentType<SimulationComponentProps>;
}

export interface ModuleDefinition {
  id: ModuleId;
  number: 1 | 2 | 3 | 4 | 5;
  title: string;
  shortTitle: string;
  description: string;
  syllabusHours?: number;
  textbookSections?: string[];
  topics: string[];
  status: ModuleStatus;
  owner?: string;
  experiments: ExperimentDefinition[];
}

export type ExecutionOutcome = 'idle' | 'running' | 'accepted' | 'rejected' | 'step_limit' | 'error';

export interface RecentExperimentEntry {
  moduleId: ModuleId;
  experimentId: string;
  title: string;
  moduleTitle: string;
  visitedAt: string;
}

export interface LabProgressState {
  schemaVersion?: number;
  completedExperiments: Record<string, boolean>;
  quizScores: Record<string, { score: number; total: number }>;
  recentExperiments: RecentExperimentEntry[];
}
