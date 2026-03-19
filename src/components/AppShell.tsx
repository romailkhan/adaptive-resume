import { Outlet } from '@tanstack/react-router'
import OutputsPanel from '#/components/OutputsPanel'

/** Placeholder for SSR; avoids useLiveQuery (useSyncExternalStore) on server */
function OutputsPanelPlaceholder() {
  return (
    <aside className="flex w-72 shrink-0 flex-col border-r border-[var(--line)] bg-[var(--chip-bg)] md:w-80">
      <div className="flex h-14 items-center border-b border-[var(--line)] px-3">
        <span className="text-sm font-medium text-[var(--sea-ink)]">
          Project outputs
        </span>
      </div>
      <nav className="flex-1 p-2">
        <p className="px-3 py-6 text-center text-sm text-[var(--sea-ink-soft)]">
          Loading…
        </p>
      </nav>
    </aside>
  )
}

export default function AppShell() {
  const isClient = typeof window !== 'undefined'
  return (
    <div className="flex min-h-screen">
      {isClient ? <OutputsPanel /> : <OutputsPanelPlaceholder />}
      <main className="min-w-0 flex-1 overflow-auto bg-[var(--bg-base)]">
        <Outlet />
      </main>
    </div>
  )
}
