import {diagramStep,displayMachine,finalNames} from '../finalNames';
import {LearningTools,useStudy} from './LearningTools';
import {examplesFor} from './study';
import { wordHint } from './wordHint';
import { useId, useEffect, useMemo, useState } from 'react';
import { Alert } from '../ui/Alert';
import { Badge } from '../ui/Badge';
import { explainStep } from './explainStep';
import { SimulationControls, type PlaybackSpeed } from '../ui/SimulationControls';
import { Table, type TableColumn } from '../ui/Table';
import {
  EPSILON,
  type Automaton,
  type AutomatonDraft,
  type SimulationStep,
} from '../automaton';
import {
  automatonToDraft,
  buildAutomaton,
  formatStateSet,
  runAutomaton,
  validateAutomaton,
} from '../engine';
import { AutomatonDiagram } from './AutomatonDiagram';
import { AutomatonEditor, type AutomatonPreset } from './AutomatonEditor';

export interface QuickTestInput {
  value: string;
  label?: string;
  expected?: 'ACCEPT' | 'REJECT';
}

export interface TransitionWalkthroughProps {
  /** Initial or controlled automaton when editable is false */
  automaton?: Automaton;
  /** Enable full machine editor */
  editable?: boolean;
  /** Optional presets for the editor */
  presets?: AutomatonPreset[];
  /** Lock machine kind in editor */
  lockKind?: boolean;
  /** Initial input string */
  defaultInput?: string;
  /** Quick test buttons */
  quickInputs?: QuickTestInput[];
  /** Default value of "Show full machine" checkbox */
  defaultShowFull?: boolean;
  /** Optional title above walkthrough */
  title?: string;
  searchPattern?: string;
  rule?: string;
  conversion?: boolean;
  minimizing?: boolean;
  subsets?: Map<string,string[]>;
  epsilonRows?: boolean;
  longNfa?: string;
}

export function TransitionWalkthrough({
  automaton: fixedAutomaton,
  editable = false,
  presets,
  lockKind = false,
  defaultInput = '',
  quickInputs = [],
  defaultShowFull = false,
  title,
  searchPattern, rule, conversion, minimizing, subsets, epsilonRows, longNfa,
}: TransitionWalkthroughProps) {
  const wordId = useId();
  const initialDraft: AutomatonDraft = useMemo(() => {
    if (presets && presets.length > 0) return presets[0]!.draft;
    if (fixedAutomaton) return automatonToDraft(fixedAutomaton);
    return {
      kind: 'DFA',
      statesText: 'q0, q1',
      alphabetText: 'a, b',
      start: 'q0',
      finalsText: 'q1',
      table: {
        q0: { a: 'q1', b: 'q0' },
        q1: { a: 'q1', b: 'q0' },
      },
    };
  }, [presets, fixedAutomaton]);

  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    presets?.[0]?.id ?? ''
  );
  const [draft, setDraft] = useState<AutomatonDraft>(initialDraft);
  const [typedInput, setInputString] = useState<string>(defaultInput);
  const inputString = searchPattern ? defaultInput : typedInput;
  useEffect(() => setInputString(defaultInput), [defaultInput]);
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);
  const [showFullMachine, setShowFullMachine] = useState<boolean>(defaultShowFull);


  useEffect(() => {
    if (!editable && fixedAutomaton) {
      setDraft(automatonToDraft(fixedAutomaton));
      setCurrentStepIndex(0);
      setIsPlaying(false);
    }
  }, [editable, fixedAutomaton]);

  const { automaton: source, validation } = useMemo(() => {
    if (!editable && fixedAutomaton) {
      return {
        automaton: fixedAutomaton,
        validation: validateAutomaton(fixedAutomaton),
      };
    }
    return buildAutomaton(draft);
  }, [editable, fixedAutomaton, draft]);

  const names = useMemo(() => finalNames(source), [source]);
  const automaton = useMemo(() => validation.valid ? displayMachine(source,names) : source, [source,names,validation.valid]);
  const simulation = useMemo(
    () => runAutomaton(automaton, inputString, { maxSteps: 2000, maxInputLength: 500 }),
    [automaton, inputString]
  );

  useEffect(() => {
    setCurrentStepIndex(0);
    setIsPlaying(false);
  }, [automaton, inputString]);

  useEffect(() => {
    if (!isPlaying) return;
    if (document.getElementById(wordId)?.closest('[hidden]')) {
      setIsPlaying(false);
      return;
    }
    if (currentStepIndex >= simulation.steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const intervalMs = Math.round(1400 / speed);
    const timer = window.setTimeout(() => {
      setCurrentStepIndex((prev) =>
        Math.min(prev + 1, Math.max(0, simulation.steps.length - 1))
      );
    }, intervalMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, currentStepIndex, simulation.steps.length, speed]);

  const handleSelectPreset = (presetId: string) => {
    const found = presets?.find((p) => p.id === presetId);
    if (!found) return;
    setSelectedPresetId(found.id);
    setDraft(found.draft);
    if (found.sampleInputs && found.sampleInputs.length > 0) {
      setInputString(found.sampleInputs[0]!.value);
    }
    setCurrentStepIndex(0);
    setIsPlaying(false);
  };

  const activePreset = presets?.find((p) => p.id === selectedPresetId);
  const effectiveQuickInputs =
    quickInputs.length > 0 ? quickInputs : activePreset?.sampleInputs ?? [];

  const sampleKey=JSON.stringify(effectiveQuickInputs.map(i=>i.value));
  const {accepted,rejected}=useMemo(()=>examplesFor(automaton,JSON.parse(sampleKey)),[automaton,sampleKey]);
  const examples=[...accepted,...rejected];
  const controls=useStudy(()=>setIsPlaying(false));
  const study={rule,subsets,part:controls.part,pause:controls.pause};
  function tryWord(value: string) {
    setIsPlaying(false);
    setCurrentStepIndex(0);
    setInputString(value);
  }
  const diagramSteps = useMemo(() => simulation.steps.map(s=>diagramStep(s,names)), [simulation,names]);
  const currentStep = simulation.steps[currentStepIndex];
  const isAtFinalStep =
    simulation.steps.length > 0 && currentStepIndex === simulation.steps.length - 1;
  const hitStepLimit = simulation.haltedReason === 'step-limit';

  const guide = currentStep && explainStep(automaton, currentStep, inputString,
    simulation.steps[currentStepIndex + 1], activePreset?.id);
  const hint = currentStep && wordHint(rule,inputString.slice(0,currentStep.inputIndex));
  const hits = searchPattern ? simulation.steps.slice(1, currentStepIndex + 1)
    .filter(step => step.currentStates.some(state => automaton.finals.includes(state))) : [];
  const matchCount = hits.length;
  const passed = searchPattern ? matchCount > 0 : simulation.accepted;

  const historyColumns: TableColumn<SimulationStep>[] = [
    { key: 'step', header: 'Step', mono: true, render: (r) => r.stepIndex },
    {
      key: 'sym',
      header: 'Read',
      mono: true,
      align: 'center',
      render: (r) => (r.symbolRead === null ? (r.stepIndex ? EPSILON : 'start') : r.symbolRead),
    },
    {
      key: 'states',
      header: 'Active States',
      mono: true,
      render: (r) =>
        r.currentStates.length === 0
          ? '∅'
          : automaton.kind === 'DFA'
            ? r.currentStates[0]!
            : formatStateSet(r.currentStates, automaton.states),
    },
    { key: 'formal', header: 'Transition', mono: true, render: (r) => r.formalTransition },
    { key: 'id', header: 'ID (⊢)', mono: true, render: (r) => r.instantaneousDescription },
    { key: 'narration', header: 'Explanation', render: (r) => r.narration },
  ];

  return (
    <div className="space-y-4">
      {title && <h3 className="font-display text-lg text-primary">{title}</h3>}

      {!searchPattern && (
        <div className="studio-inputs flex flex-wrap items-end gap-3">
          {editable && presets && (
            <label className="flex-1 min-w-0 basis-56 text-sm font-semibold">
              Choose a rule
              <select value={activePreset?.id ?? ''} onChange={e => handleSelectPreset(e.target.value)}
                className="block w-full mt-1 h-11 rounded-[var(--radius-sm)] bg-surface border border-strong px-2">
                {!activePreset && <option value="">Custom machine</option>}
                {presets.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
              </select>
            </label>
          )}
          <label className="word-input flex-1 min-w-0 basis-44 text-sm font-semibold">
            Input · use {automaton.alphabet.join(', ')}
            <input id={wordId} maxLength={500} type="text" value={inputString}
              onChange={e => setInputString(e.target.value)} placeholder="Empty input (ε)"
              className="block w-full mt-1 h-11 rounded-[var(--radius-sm)] bg-surface border border-strong px-3 font-mono" />
          </label>
          <div className="sample-buttons flex min-w-0 flex-wrap items-center gap-2 min-h-11">
            {([['Accepted',accepted],['Rejected',rejected]] as const).map(([name,values])=>values.length>0&&
              <div key={name} className={'study-samples '+(name==='Accepted'?'text-accept [--sample-bg:var(--status-accept-bg)]':'text-reject [--sample-bg:var(--status-reject-bg)]')}>
                <span>{name}</span>
                {values.map(value=><button type="button" key={value} aria-pressed={inputString===value}
                  aria-label={name+' example '+(value||'empty word')} onClick={()=>tryWord(value)}>{value||'ε'}</button>)}
              </div>)}
          </div>
          <label className="sample-select hidden min-w-0 text-sm font-semibold">
            Try an example
            <select className="block mt-1 w-full h-11 bg-surface rounded-[var(--radius-sm)] border border-strong px-2 font-mono"
              value={examples.includes(inputString) ? inputString : '__custom__'} onChange={e=>tryWord(e.target.value)}>
              {!examples.includes(inputString) && <option disabled value="__custom__">Custom</option>}
              {([['Accepted',accepted],['Rejected',rejected]] as const).map(([name,values])=>values.length>0&&
                <optgroup key={name} label={name}>{values.map(value=><option key={value} value={value}>{value || 'Empty (ε)'} · {name}</option>)}</optgroup>)}
            </select>
          </label>
        </div>
      )}
      {simulation.haltedReason === 'invalid-input' && (
        <Alert tone="reject" title={validation.valid ? 'Check your input' : 'Check your machine'}>
          {validation.valid ? 'Use only ' + automaton.alphabet.join(', ') + '. Clear the box to try an empty input.' : simulation.reason}
        </Alert>
      )}

      {/* The diagram and explanation use the same step. */}
      <div className="surface-card studio-workspace" data-verdict={isAtFinalStep && !hitStepLimit && !searchPattern ? (passed ? "accepted":"rejected") : undefined}>
        <div className={!conversion && automaton.states.length>4 ? "studio-split wide-machine" : "studio-split"}>
          {/* Left: Paper dot-grid diagram + tape cells */}
          <div className="studio-paper diagram-grid-bg space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-secondary">
              <span className="font-mono">
                {searchPattern ? 'Double circle = match' : 'Double circle = final · Tap a state'}
              </span>
              <label className="inline-flex items-center gap-2 font-medium cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showFullMachine || !!study.part} disabled={!!study.part}
                  onChange={(e) => setShowFullMachine(e.target.checked)}
                  className="h-4 w-4 accent-[var(--accent-primary)] cursor-pointer"
                />
                {study.part ? 'Full machine · guide open' : 'Show full machine'}
              </label>
            </div>

            <AutomatonDiagram
              study={study} names={names}
              minimizingFor={minimizing ? source : undefined}
              epsilonRows={epsilonRows}
              longNfa={longNfa}
              conversionFor={conversion ? source : undefined}
              automaton={source}
              steps={diagramSteps}
              currentStepIndex={currentStepIndex}
              initialOnly={!study.part && !showFullMachine && currentStepIndex === 0 && !!currentStep}
              showFullMachine={showFullMachine || !!study.part}
            />

            {/* Scrollable Input Tape Cells */}
            {currentStep && (
              <div
                role="region" tabIndex={0} aria-label="Input word tape"
                className="overflow-x-auto pt-1 pb-1"
                ref={el => {
                  const cell = el?.querySelector<HTMLElement>('[aria-current="step"]');
                  if (el && cell) el.scrollLeft += cell.getBoundingClientRect().left - el.getBoundingClientRect().left - el.clientWidth / 2 + 18;
                }}
              >
                <div className="flex items-center justify-center gap-1.5 min-w-max mx-auto">
                  {inputString.length === 0 ? (
                    <span className="inline-flex h-10 items-center rounded-[var(--radius-sm)] border-2 border-accent bg-accent-soft px-3 font-mono text-sm font-bold text-accent">
                      {EPSILON} (empty word)
                    </span>
                  ) : (
                    inputString.split('').map((ch, idx) => {
                      const consumed = idx < currentStep.inputIndex;

                      const isNext = idx === currentStep.inputIndex && simulation.steps[currentStepIndex + 1]?.symbolRead != null;
                      return (
                        <span
                          key={idx}
                          aria-current={isNext ? 'step' : undefined}
                          className={`inline-flex h-10 w-9 items-center justify-center rounded-[var(--radius-sm)] border font-mono text-base font-semibold transition-all ${
                            isNext
                              ? 'toc-head border-2 font-bold'
                              : consumed
                                ? 'border-accept-border bg-accept-bg text-accept'
                                : 'border-subtle bg-surface text-primary'
                          }`}
                        >
                          {ch}
                        </span>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          <div aria-live="polite" aria-atomic="true"
            className="studio-explanation flex flex-col justify-center gap-2">
            {currentStep && guide && (
              <>
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="studio-caption">
                    {currentStep.inputIndex} of {inputString.length} symbols read
                  </span>
                  {isAtFinalStep && (
                    <Badge tone={hitStepLimit ? 'warn' : passed ? 'accept' : 'reject'} pop>
                      {hitStepLimit ? 'Paused' : searchPattern ? (passed ? 'Found' : 'No match') : passed ? 'Accepted' : 'Rejected'}
                    </Badge>
                  )}
                </div>
                <h2 className="studio-subtitle">{guide.heading}</h2>
                <p className="text-secondary">{guide.message}</p>
                {automaton.kind!=='DFA'&&currentStepIndex>0&&<div className="study-line">
                  <span>Active states</span>{currentStep.currentStates.length?currentStep.currentStates.map(s=><code key={s}>{s}</code>):<code>∅</code>}
                  {!!currentStep.epsilonEdges.length&&<span>ε · No input used on dashed arrows</span>}
                </div>}
                {currentStepIndex > 0 && hint && <p className="studio-logic">{hint}</p>}
                {searchPattern && currentStep.inputIndex > 0 && (
                  <p className="text-sm text-accent">{matchCount} {matchCount === 1 ? 'match' : 'matches'} so far
                    {hits.length > 0 && <span className="block">Starts at position {hits.map(hit => hit.inputIndex - searchPattern.length + 1).join(', ')}</span>}
                  </p>
                )}
                {isAtFinalStep ? (
                  <p className={hitStepLimit ? 'text-warn' : passed ? 'text-accept' : 'text-reject'}>
                    {hitStepLimit ? simulation.reason : searchPattern
                      ? (passed ? 'The pattern appeared in the text.' : 'The text ended without the pattern.')
                      : guide.reason}
                  </p>
                ) : currentStepIndex > 0 && (
                  <span className="text-sm font-semibold text-accent">Next: {guide.upcoming}</span>
                )}
              </>
            )}
          </div>

          <div className="studio-player">
          <SimulationControls
            currentStep={currentStepIndex}
            totalSteps={simulation.steps.length}
            isPlaying={isPlaying}
            speed={speed}
            onPrevious={() => {
              setIsPlaying(false);
              setCurrentStepIndex((p) => Math.max(0, p - 1));
            }}
            onNext={() => {
              setIsPlaying(false);
              setCurrentStepIndex((p) =>
                Math.min(Math.max(0, simulation.steps.length - 1), p + 1)
              );
            }}
            onTogglePlay={() => { if (isAtFinalStep) setCurrentStepIndex(0); setIsPlaying(p => !p); }}
            onReset={() => {
              setIsPlaying(false);
              setCurrentStepIndex(0);
            }}
            onSpeedChange={setSpeed}
            onSeek={(idx) => {
              setIsPlaying(false);
              setCurrentStepIndex(idx);
            }}
            disabled={simulation.steps.length === 0}
          />
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {editable && (
          <details className="surface-card p-3">
            <summary className="cursor-pointer font-semibold text-accent">Edit the machine</summary>
            <div className="pt-3">
              <AutomatonEditor draft={draft} validation={validation}
                onChange={next => { setSelectedPresetId(''); setDraft(next); }} lockKind={lockKind} />
            </div>
          </details>
        )}
        <LearningTools controls={controls} study={{...study,names,source}} machine={automaton} step={currentStep} invalid={!currentStep}/>
        {currentStep && (
          <details className="surface-card p-3">
            <summary className="cursor-pointer font-semibold text-accent">Show steps and notation</summary>
            <div className="mt-3 trace-history toc-scroll" role="region" aria-label="Step history" tabIndex={0}>
              <Table columns={historyColumns} rows={simulation.steps.slice(0, currentStepIndex + 1)}
                rowKey={r => String(r.stepIndex)}
                rowClassName={r => r.stepIndex === currentStepIndex ? 'bg-accent-soft/75' : ''} compact />
            </div>
          </details>
        )}
      </div>
    </div>
  );
}
