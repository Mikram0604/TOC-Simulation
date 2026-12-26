import type { ReactNode } from 'react';

export type ModuleStatus = 'Ready' | 'Placeholder';

export interface ExperimentDefinition {
  id: string;
  title: string;
  shortTitle?: string;
  path: string;
  description: string;
  render: () => ReactNode;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}
