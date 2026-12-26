import { useCallback, useEffect, useState } from 'react';
import type { ModuleId } from '@/shared/types';

export type LabRoute =
  | { kind: 'dashboard' }
  | { kind: 'module'; moduleId: ModuleId }
  | { kind: 'experiment'; moduleId: ModuleId; experimentId: string; problemId?: string };

const VALID_MODULES = new Set<ModuleId>([
  'module-1',
  'module-2',
  'module-3',
  'module-4',
  'module-5',
]);

export function parseHashRoute(hash: string): LabRoute {
  const cleaned = hash.replace(/^#\/?/, '').trim();
  if (!cleaned) {
    return { kind: 'dashboard' };
  }

  const parts = cleaned.split('/').filter(Boolean);
  const maybeModule = parts[0] as ModuleId | undefined;
  if (!maybeModule || !VALID_MODULES.has(maybeModule)) {
    return { kind: 'dashboard' };
  }

  if (parts.length >= 2 && parts[1]) {
    try {
      return {
        kind: 'experiment',
        moduleId: maybeModule,
        experimentId: decodeURIComponent(parts[1]),
        ...(parts[2] && maybeModule === 'module-5' ? { problemId: decodeURIComponent(parts[2]) } : {}),
      };
    } catch {
      return { kind: 'dashboard' };
    }
  }

  return { kind: 'module', moduleId: maybeModule };
}

export function buildHashUrl(route: LabRoute): string {
  switch (route.kind) {
    case 'dashboard':
      return '#/';
    case 'module':
      return `#/${route.moduleId}`;
    case 'experiment':
      return `#/${route.moduleId}/${encodeURIComponent(route.experimentId)}${route.problemId ? `/${encodeURIComponent(route.problemId)}` : ''}`;
  }
}

export function useHashRouter() {
  const [route, setRoute] = useState<LabRoute>(() => parseHashRoute(window.location.hash));

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((target: LabRoute) => {
    const nextHash = buildHashUrl(target);
    if (window.location.hash === nextHash) {
      setRoute(target);
    } else {
      window.location.hash = nextHash;
    }
  }, []);

  return { route, navigate };
}
