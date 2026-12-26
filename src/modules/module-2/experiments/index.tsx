import { lazy, Suspense } from 'react'
import type { SimulationComponentProps } from '@/shared/types'
import { ids } from '../data/topics'

const Studio = lazy(() => import('./Studio'))
export const experiments = ids.map((_, index) => {
  function Experiment(props: SimulationComponentProps) {
    return (
      <Suspense fallback={<p role="status">Loading questions…</p>}>
        <Studio topic={index} {...props} />
      </Suspense>
    )
  }
  return Experiment
})
