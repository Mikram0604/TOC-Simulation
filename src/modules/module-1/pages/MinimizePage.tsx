import { SimulationPage } from '../components/SimulationPage';
import { useMemo, useState } from 'react';
import { Button, Card } from '../ui';
import { Build } from '../components/QuestionFeed';
import { AutomatonEditor } from '../components';
import { MINIMIZATION_PRESETS } from '../data/presets';
import { buildAutomaton } from '../engine';
import type { AutomatonDraft } from '../automaton';

export function MinimizePage() {
  const [selectedPresetId, setSelectedPresetId] = useState(MINIMIZATION_PRESETS[0]!.id);
  const [draft, setDraft] = useState<AutomatonDraft>(MINIMIZATION_PRESETS[0]!.draft);

  const handleSelectPreset = (id: string) => {
    const found = MINIMIZATION_PRESETS.find((p) => p.id === id);
    if (!found) return;
    setSelectedPresetId(id);
    setDraft(found.draft);
  };

  const { automaton, validation } = useMemo(() => buildAutomaton(draft), [draft]);

  const [pairs,setPairs]=useState(false);
  const words = MINIMIZATION_PRESETS.find(p=>p.id===selectedPresetId)?.sampleInputs?.map(s=>s.value) ?? [];
  return (
    <SimulationPage
      title="Make a DFA smaller"
      hint="Follow each arrow, compare states and build a smaller machine that accepts the same words."
    >
      <div className="space-y-5">
        <Card title="Choose a starting machine" padded className="bg-elevated">
          <AutomatonEditor
            draft={draft}
            validation={validation}
            onChange={setDraft}
            presets={MINIMIZATION_PRESETS}
            selectedPresetId={selectedPresetId}
            onSelectPreset={handleSelectPreset}
            lockKind
          />
        </Card>

        {validation.valid && automaton.kind==='DFA' && <>
          <div className="studio-switch">
            <Button aria-pressed={!pairs} variant={pairs?'outline':'primary'} onClick={()=>setPairs(false)}>Compare groups</Button>
            <Button aria-pressed={pairs} variant={pairs?'primary':'outline'} onClick={()=>setPairs(true)}>Table filling</Button>
          </div>
          <Build key={JSON.stringify([draft,pairs])} machine={automaton} pairs={pairs} words={words}/>
        </>}
      </div>
    </SimulationPage>
  );
}
