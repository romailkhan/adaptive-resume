import { useState } from 'react'
import { useNavigate, useRouterState } from '@tanstack/react-router'
import { useLiveQuery } from '@tanstack/react-db'
import {
  agentOutputsCollection,
  persistDeleteAgentOutput,
  type AgentOutputEntry,
} from '#/lib/db'
import { cn } from '#/lib/utils'

function truncate(s: string, len: number): string {
  if (!s || s.length <= len) return s || ''
  return s.slice(0, len).trim() + '…'
}

function toOutputList(outputs: unknown): AgentOutputEntry[] {
  if (outputs === undefined || outputs === null) return []
  if (Array.isArray(outputs)) return outputs.filter((o): o is AgentOutputEntry => o && typeof (o as AgentOutputEntry).id === 'string')
  return typeof (outputs as AgentOutputEntry).id === 'string' ? [outputs as AgentOutputEntry] : []
}

export default function OutputsPanel() {
  const navigate = useNavigate()
  const buildMatch = useRouterState({
    select: (s) => s.matches.find((m) => m.routeId === '/build'),
  })
  const [deletedIds, setDeletedIds] = useState<Set<string>>(new Set())
  const [isCollapsed, setIsCollapsed] = useState(false)

  const { data: outputs } = useLiveQuery(agentOutputsCollection)
  const rawList = toOutputList(outputs)
  const outputList = rawList
    .filter((o) => o.id && !deletedIds.has(o.id))
    .sort((a, b) =>
      (b.createdAt ?? '').localeCompare(a.createdAt ?? '')
    )

  const currentOutput = (buildMatch?.search as { output?: string } | undefined)
    ?.output

  const handleSelect = (outputId: string) => {
    navigate({ to: '/build', search: { step: 'output', output: outputId } })
  }

  const handleDelete = (e: React.MouseEvent, outputId: string) => {
    e.preventDefault()
    e.stopPropagation()
    if (!outputId || typeof outputId !== 'string') return
    persistDeleteAgentOutput(outputId)
    setDeletedIds((prev) => new Set(prev).add(outputId))
  }

  return (
    <aside
      className={cn(
        'flex shrink-0 flex-col border-r border-[var(--line)] bg-[var(--chip-bg)] transition-all duration-200',
        isCollapsed ? 'w-14' : 'w-72 md:w-80'
      )}
    >
      <div className="flex h-14 items-center justify-between border-b border-[var(--line)] px-3">
        {!isCollapsed && (
          <span className="text-sm font-medium text-[var(--sea-ink)]">
            Project outputs
          </span>
        )}
        <button
          type="button"
          onClick={() => setIsCollapsed((c) => !c)}
          className="rounded p-2 text-[var(--sea-ink-soft)] transition hover:bg-[var(--line)]/30 hover:text-[var(--sea-ink)]"
          aria-label={isCollapsed ? 'Expand panel' : 'Collapse panel'}
        >
          {isCollapsed ? (
            <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          ) : (
            <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          )}
        </button>
      </div>
      {!isCollapsed && (
        <nav className="flex-1 overflow-y-auto p-2">
          {outputList.length === 0 ? (
            <p className="px-3 py-6 text-center text-sm text-[var(--sea-ink-soft)]">
              No outputs yet. Generate project suggestions from the home page.
            </p>
          ) : (
            <ul className="space-y-1">
              {outputList.map((o) => {
                const itemId = o.id
                const date = o.createdAt
                  ? new Date(o.createdAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                    })
                  : ''
                const isActive = currentOutput === itemId
                return (
                  <li key={itemId}>
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => handleSelect(itemId)}
                      onKeyDown={(e) =>
                        (e.key === 'Enter' || e.key === ' ') && handleSelect(itemId)
                      }
                      className={cn(
                        'group flex items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm transition',
                        isActive
                          ? 'bg-[var(--accent)]/20 text-[var(--sea-ink)] ring-1 ring-[var(--accent)]/40'
                          : 'text-[var(--sea-ink-soft)] hover:bg-[var(--line)]/20 hover:text-[var(--sea-ink)]'
                      )}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-medium">
                          {truncate(o.name || 'Untitled', 35)}
                        </div>
                        {date && (
                          <div className="text-xs opacity-75">{date}</div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={(e) => handleDelete(e, itemId)}
                        className="shrink-0 rounded p-1.5 text-red-400/70 opacity-0 transition hover:bg-red-500/20 hover:text-red-400 group-hover:opacity-100"
                        aria-label="Delete"
                      >
                        <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </nav>
      )}
    </aside>
  )
}
