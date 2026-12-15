import type { StudioApi, Timeline } from './workspace'
export function mountEditor(host: HTMLElement, publish: (timeline: Timeline) => void): StudioApi
