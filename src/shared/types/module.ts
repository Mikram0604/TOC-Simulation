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
  heading: string;
  body: string;
  bullets?: string[];
  formalBlock?: string;
}

export interface SimulationComponentProps {
  onComplete?: () => void;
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
