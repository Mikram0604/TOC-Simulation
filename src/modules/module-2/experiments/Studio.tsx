import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { SimulationControls } from '@/components/SimulationControls'
import type { PlaybackSpeed } from '@/shared/hooks/useStepPlayer'
import type { SimulationComponentProps } from '@/shared/types'
import { mountStudio, type Timeline, type StudioApi } from '../components/workspace'

import '../styles/controls.css'
import { mountEditor } from '../components/editor'

interface Props extends SimulationComponentProps {
  topic: number
}

export default function Studio(props: Props) {
  const [editing, setEditing] = useState(false)
  const [opened, setOpened] = useState(false)
  if (props.topic !== 1) return <Player {...props} active />

  return (
    <>
      <div className="m2-switch mb-4 flex flex-wrap gap-2" role="group" aria-label="Machine workspace">
        {['Questions', 'Build an ε-NFA'].map((label, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={editing === Boolean(i)}
            className="rounded-lg border border-border-strong px-3 py-2 text-sm font-medium aria-pressed:bg-accent aria-pressed:text-accent-fg"
            onClick={() => {
              setEditing(i === 1)
              if (i) setOpened(true)
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <div hidden={editing}>
        <Player {...props} active={!editing} />
      </div>
      {opened && (
        <div hidden={!editing}>
          <Player {...props} active={editing} editor />
        </div>
      )}
    </>
  )
}

/** The common controls drive the same frames as direct table, graph and word selections. */
function Player({ topic, onComplete, editor, active }: Props & { editor?: boolean; active: boolean }) {
  const host = useRef<HTMLDivElement>(null)
  const controller = useRef<StudioApi | null>(null)
  const [timeline, setTimeline] = useState<Timeline>({ index: 0, total: 0, playing: false })
  const [speed, setSpeed] = useState<PlaybackSpeed>(1)
  const [error, setError] = useState('')
  const [retryKey, setRetryKey] = useState(0)
  const completed = useRef(false)
  const { index, total, playing } = timeline

  useLayoutEffect(() => {
    if (!host.current) return
    try {
      const studio = editor
        ? mountEditor(host.current, setTimeline)
        : mountStudio(host.current, topic as 0 | 1 | 2 | 3 | 4, setTimeline)
      controller.current = studio
      studio.setActive(active)
      setError('')
      return () => {
        studio.destroy()
        controller.current = null
      }
    } catch (cause) {
      console.error(cause)
      setError('The workspace could not open. Retry or return to the experiment list.')
    }
  }, [topic, editor, retryKey])

  useEffect(() => {
    controller.current?.setActive(active)
    if (!active && playing) controller.current?.seek(index)
  }, [active, playing, index])

  useEffect(() => {
    if (!active) return
    if (!playing || index >= total - 1) return
    const delay = editor ? 1300 : topic === 0 ? 1040 : topic === 1 ? 2700 : 3100
    const timer = window.setTimeout(() => controller.current?.seek(index + 1, true), delay / speed)
    return () => window.clearTimeout(timer)
  }, [timeline, topic, speed, index, total, playing, active, editor])

  function jump(target: number) {
    controller.current?.seek(target)
    if (total > 1 && target === total - 1 && !completed.current) {
      completed.current = true
      onComplete?.()
    }
  }
  const previous = useRef<Timeline | undefined>(undefined)
  useEffect(() => {
    if (previous.current?.playing && total > 1 && index === total - 1 && !completed.current) {
      completed.current = true
      onComplete?.()
    }
    previous.current = timeline
  }, [timeline, index, total, onComplete])

  if (error)
    return (
      <div role="alert" className="space-y-2 rounded-lg border border-reject bg-reject-soft p-3 text-sm text-reject">
        <p>{error}</p>
        <button
          type="button"
          className="rounded-md border border-border-strong bg-surface px-3 py-1.5 text-xs font-medium text-ink hover:bg-elevated"
          onClick={() => {
            setError('')
            setRetryKey((k) => k + 1)
          }}
        >
          Retry
        </button>
      </div>
    )
  return (
    <div ref={host} data-studio={editor ? 'editor' : topic + 1} className="m2-player min-w-0 scroll-mt-16">
      {total > 0 && (
        <div
          slot={editor ? 'trace' : topic === 0 ? 'string' : topic === 1 ? 'machine' : 'proof'}
          className="w-full min-w-0 text-ink"
        >
          <SimulationControls
            disabled={total <= 1}
            stepIndex={index}
            totalSteps={total}
            isPlaying={playing}
            speed={speed}
            onPrev={() => jump(index - 1)}
            onNext={() => jump(index + 1)}
            onTogglePlay={() => controller.current?.toggle()}
            onReset={() => jump(0)}
            onChangeSpeed={setSpeed}
            onJumpTo={jump}
          />
        </div>
      )}
    </div>
  )
}
