import { module1 } from '@/modules/module-1';
import { module2 } from '@/modules/module-2';
import { module3 } from '@/modules/module-3';
import { module4 } from '@/modules/module-4';
import { module5 } from '@/modules/module-5';
import type { ExperimentDefinition, ModuleDefinition, ModuleId } from '@/shared/types';

export const MODULES: ModuleDefinition[] = [
  module1,
  module2,
  module3,
  module4,
  module5,
];

const MODULE_MAP = new Map<ModuleId, ModuleDefinition>(
  MODULES.map((m) => [m.id, m]),
);

export function getModuleById(id: ModuleId): ModuleDefinition | undefined {
  return MODULE_MAP.get(id);
}

export function getExperimentById(
  moduleId: ModuleId,
  experimentId: string,
): { module: ModuleDefinition; experiment: ExperimentDefinition } | undefined {
  const mod = getModuleById(moduleId);
  if (!mod) return undefined;
  const exp = mod.experiments.find((e) => e.id === experimentId);
  if (!exp) return undefined;
  return { module: mod, experiment: exp };
}

export function getTotalExperimentCount(): number {
  return MODULES.reduce((acc, m) => acc + m.experiments.length, 0);
}
