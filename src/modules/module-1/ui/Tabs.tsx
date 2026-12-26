import type { ReactNode } from 'react';
import { useId, useState } from 'react';

export interface TabItem {
  id: string;
  label: string;
  badge?: string | number;
  content: ReactNode;
}

export interface TabsProps {
  items: TabItem[];
  defaultTabId?: string;
  activeTabId?: string;
  onTabChange?: (tabId: string) => void;
  ariaLabel?: string;
}

export function Tabs({
  items,
  defaultTabId,
  activeTabId,
  onTabChange,
  ariaLabel = 'Section tabs',
}: TabsProps) {
  const [internalId, setInternalId] = useState<string>(
    defaultTabId ?? items[0]?.id ?? ''
  );
  const uid = useId();
  const currentId = activeTabId ?? internalId;
  const activeItem = items.find((item) => item.id === currentId) ?? items[0];

  const handleSelect = (id: string) => {
    if (activeTabId === undefined) {
      setInternalId(id);
    }
    onTabChange?.(id);
  };

  return (
    <div className="space-y-4">
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="flex flex-wrap gap-1.5 rounded-[var(--radius-md)] border border-subtle bg-elevated p-1.5"
      >
        {items.map((item, index) => {
          const selected = item.id === activeItem?.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selected}
              id={uid + item.id}
              aria-controls={uid + '-panel-' + item.id}
              tabIndex={selected ? 0 : -1}
              onKeyDown={event => {
                const positions: Record<string, number> = {
                  ArrowRight: (index + 1) % items.length,
                  ArrowLeft: (index + items.length - 1) % items.length,
                  Home: 0, End: items.length - 1,
                };
                const next = positions[event.key];
                if (next === undefined) return;
                event.preventDefault();
                const target = items[next]!;
                handleSelect(target.id);
                document.getElementById(uid + target.id)?.focus();
              }}
              onClick={() => handleSelect(item.id)}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-[var(--radius-sm)] px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                selected
                  ? 'bg-accent text-accent-fg shadow-xs'
                  : 'text-secondary hover:text-primary hover:bg-surface/70 border border-transparent'
              }`}
            >
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] font-mono ${
                    selected
                      ? 'bg-white/20 text-white'
                      : 'bg-accent-soft text-accent'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {items.map(item => (
        <div key={item.id} role="tabpanel" id={uid + '-panel-' + item.id}
          aria-labelledby={uid + item.id} hidden={activeItem?.id !== item.id}>
          {item.content}
        </div>
      ))}
    </div>
  );
}
