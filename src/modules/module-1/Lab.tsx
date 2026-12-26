import { MODULE_1_EXPERIMENTS } from './module1Registry';
import { LabNavigation, usePath } from './navigation';
import './styles/module.css';

export function LabRoutes(){
  const path=usePath().split('?')[0];
  const page=MODULE_1_EXPERIMENTS.find(e=>path===e.path||path.startsWith(e.path+'/'));
  return <div className="m1-lab">{(page??MODULE_1_EXPERIMENTS[0]).render()}</div>;
}
export function Lab({topic}:{topic:string}){
  return <LabNavigation topic={topic}><LabRoutes/></LabNavigation>;
}
