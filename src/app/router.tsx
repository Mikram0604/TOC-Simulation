import { useCallback, useEffect, useState } from 'react';
import type { ModuleId } from '@/shared/types';

export type LabRoute =
  | { kind: 'dashboard' }
  | { kind: 'module'; moduleId: ModuleId }
  | { kind: 'experiment'; moduleId: ModuleId; experimentId: string; problemId?: string }
  | { kind: 'not-found'; raw: string };

const VALID_MODULES = new Set<ModuleId>([
  'module-1',
  'module-2',
  'module-3',
  'module-4',
  'module-5',
]);

// Module 2 uses an optional 3rd segment for lesson deep links (e.g. #/module-2/re-to-fa/machine-1).
const MODULE_2_LESSON_SLUG = /^[a-z]+-\d+$/;

const MODULE_5_PROBLEM = /^(?:own-)?qb-[a-z0-9-]+$/;

function normalizeHash(hash: string): string {
  const trimmed = hash.trim();
  return trimmed === '' || trimmed === '#' ? '#/' : trimmed;
}

export function parseHashRoute(hash: string): LabRoute {
  const cleaned = hash.replace(/^#\/?/, '').trim();
  if (!cleaned) {
    return { kind: 'dashboard' };
  }

  const parts = cleaned.split('/').filter(Boolean);
  if (parts.length === 0) {
    return { kind: 'dashboard' };
  }

  const maybeModule = parts[0] as ModuleId;
  if (!VALID_MODULES.has(maybeModule)) {
    return { kind: 'not-found', raw: cleaned };
  }

  if (parts.length === 1) {
    return { kind: 'module', moduleId: maybeModule };
  }

  if (parts.length > 3) {
    return { kind: 'not-found', raw: cleaned };
  }

  let experimentId: string;
  try {
    experimentId = decodeURIComponent(parts[1]);
  } catch {
    return { kind: 'dashboard' };
  }

  if (parts.length === 3) {
    let subSlug: string;
    try {
      subSlug = decodeURIComponent(parts[2]);
    } catch {
      return { kind: 'dashboard' };
    }
    if (maybeModule === 'module-5' && MODULE_5_PROBLEM.test(subSlug)) {
      return { kind: 'experiment', moduleId: maybeModule, experimentId, problemId: subSlug };
    }
    if (maybeModule !== 'module-2' || !MODULE_2_LESSON_SLUG.test(subSlug)) {
      return { kind: 'not-found', raw: cleaned };
    }
  }

  return {
    kind: 'experiment',
    moduleId: maybeModule,
    experimentId,
  };
}

export function buildHashUrl(route: LabRoute): string {
  switch (route.kind) {
    case 'dashboard':
    case 'not-found':
      return '#/';
    case 'module':
      return `#/${route.moduleId}`;
    case 'experiment':
      return `#/${route.moduleId}/${encodeURIComponent(route.experimentId)}${route.moduleId === 'module-5' && route.problemId ? `/${encodeURIComponent(route.problemId)}` : ''}`;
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
    if (normalizeHash(window.location.hash) === normalizeHash(nextHash)) {
      setRoute(target);
    } else {
      window.location.hash = nextHash;
    }
  }, []);

  return { route, navigate };
}
