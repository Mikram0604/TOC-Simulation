import { SimulationPage } from '../components/SimulationPage';
import { TransitionWalkthrough } from '../components';
import { NFA_PRESETS } from '../data/presets';

export function NfaPage() {
  return (
    <SimulationPage
      title="NFA simulator"
      hint="Follow all the paths together. Only one needs to finish in a double circle."
    >
      <TransitionWalkthrough
        editable
        lockKind
        presets={NFA_PRESETS}
        defaultInput="1001"
      />
    </SimulationPage>
  );
}
