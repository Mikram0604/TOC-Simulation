import { useEffect, useState } from 'react';
import type { LabRoute } from '@/app/router';
import type { ExperimentDefinition, ModuleDefinition, ModuleId } from '@/shared/types';
import { problemsFor } from '../data/problems';
import { TheoryTopics } from './TheoryTopics';
import { Problems } from './Problems';
import { StudioHeader } from './StudioHeader';
import './module5.css';

interface Module5LayoutProps {
  module: ModuleDefinition;
  activeExperiment?: ExperimentDefinition;
  problemId?: string;
  onNavigate: (route: LabRoute) => void;
  isCompleted: (moduleId: ModuleId, id: string) => boolean;
  markComplete: (moduleId: ModuleId, id: string) => void;
}

export function Module5Layout({
  module, activeExperiment, problemId, onNavigate, isCompleted, markComplete,
}: Module5LayoutProps) {
  const [basic, variants, pcp] = module.experiments;
  const [topic, setTopic] = useState('tm');
  const [variant, setVariant] = useState('multi');
  const [lastTM, setLastTM] = useState(basic);
  const [recent, setRecent] = useState<Record<string, string | undefined>>({});
  useEffect(() => {
    if (!activeExperiment) return;
    if (activeExperiment !== pcp) setLastTM(activeExperiment);
    setRecent(prev => ({ ...prev, [activeExperiment.id]: problemId }));
  }, [activeExperiment, pcp, problemId]);

  const open = (experiment?: ExperimentDefinition, id?: string) => onNavigate(experiment
    ? { kind: 'experiment', moduleId: module.id, experimentId: experiment.id, problemId: id }
    : { kind: 'module', moduleId: module.id });
  const tabs = [
    { label: 'Theory', selected: !activeExperiment, target: undefined },
    { label: 'Turing Machine', selected: activeExperiment === basic || activeExperiment === variants, target: lastTM },
    { label: 'PCP', selected: activeExperiment === pcp, target: pcp },
  ];

  return (
    <div className="mx-auto min-w-0 max-w-[1140px] space-y-5 [overflow-wrap:anywhere]">
      <nav aria-label="Module 5" className="m5-tabs" data-active={tabs.findIndex(tab => tab.selected)}>
        {tabs.map(({ label, selected, target }) => (
          <button type="button" key={label} aria-pressed={selected}
            onClick={() => open(target, target && !selected ? recent[target.id] : undefined)}
          >
            {label}
          </button>
        ))}
      </nav>
      {!activeExperiment && (
        <>
          <StudioHeader section={0} />
          <TheoryTopics module={module} topic={topic} setTopic={setTopic} variant={variant} setVariant={setVariant}
            openLab={(lab, mode) => {
              const match = mode === 'halting' ? 'qb-q2aii-halting'
                : mode ? problemsFor(lab).find(p => p.item.launchConfig?.mode === mode)?.item.id : undefined;
              open(lab, match);
            }} />
        </>
      )}
      {module.experiments.map(lab => {
        const active = activeExperiment === lab;
        // Leave the last question mounted while the student reads theory.
        if (!active && !(lab.id in recent)) return null;
        return (
          <div key={lab.id} hidden={!active}>
            <Problems lab={lab} active={active} problemId={active ? problemId : recent[lab.id]}
              openQuestion={id => open(lab, id)} switchLab={number => open(module.experiments[number - 1])}
              completed={isCompleted(module.id, lab.id)} markComplete={() => markComplete(module.id, lab.id)} />
          </div>
        );
      })}
    </div>
  );
}
