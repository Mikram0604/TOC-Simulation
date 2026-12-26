import { SimulationPage } from '../components/SimulationPage';
import { TransitionWalkthrough } from '../components';
import { DFA_PRESETS } from '../data/presets';

export function DfaPage() {
  return (
    <SimulationPage
      title="DFA simulator"
      hint="Press Next to read one symbol at a time, or Play to watch the whole input."
    >
      <TransitionWalkthrough
        editable
        lockKind
        presets={DFA_PRESETS}
        defaultInput="0011"
      />
    </SimulationPage>
  );
}
