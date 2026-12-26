import { SimulationPage } from '../components/SimulationPage';
import { TransitionWalkthrough } from '../components';
import { ENFA_PRESETS } from '../data/presets';

export function EpsilonPage() {
  return (
    <SimulationPage
      title="ε-NFA simulator"
      hint="An ε arrow lets you move without reading a symbol. Press Next to try it."
    >
      <TransitionWalkthrough editable lockKind presets={ENFA_PRESETS} defaultInput="00112" />
    </SimulationPage>
  );
}
