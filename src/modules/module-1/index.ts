import {createElement} from 'react';
import type {ModuleDefinition} from '@/shared/types';
import {MODULE_1_EXPERIMENTS} from './module1Registry';
import {Lab} from './Lab';

export const module1: ModuleDefinition = {
  id: 'module-1',
  number: 1,
  title: 'Finite Automata',
  shortTitle: 'Finite Automata',
  description: 'Trace finite automata, convert an NFA to a DFA and minimize a DFA step by step.',
  topics: MODULE_1_EXPERIMENTS.map(e=>e.shortTitle??e.title),
  status: 'implemented',
  experiments: MODULE_1_EXPERIMENTS.map((e,index)=>({
    id:e.id,number:index+1,title:e.title,subtitle:e.description,
    estimatedMinutes:20,pretest:[],posttest:[],
    SimulationComponent:()=>createElement(Lab,{topic:e.id})
  }))
};
