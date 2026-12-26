export const MAX_STEPS = 2000;

export type Outcome = 'accepted' | 'rejected' | 'step_limit' | 'error';

export class StepLimit extends Error {
  constructor() {
    super('The computation reached its step limit. Try a shorter expression or input.');
  }
}

export function budget(max = MAX_STEPS) {
  let count = 0;
  return () => {
    if (++count > max) throw new StepLimit();
  };
}

export function runBounded<T>(calculate: () => T[], accepts: (final: T) => boolean, limit = MAX_STEPS) {
  try {
    const steps = calculate();
    if (steps.length > limit) throw new StepLimit();
    if (!steps.length) throw new Error('There are no steps for this input.');
    const status: Outcome = accepts(steps[steps.length - 1]) ? 'accepted' : 'rejected';
    return {
      status,
      steps,
      message: ''
    };
  } catch (error) {
    const status: Outcome = error instanceof StepLimit ? 'step_limit' : 'error';
    return {
      status,
      steps: [] as T[],
      message: error instanceof Error ? error.message : 'Invalid input'
    };
  }
}
