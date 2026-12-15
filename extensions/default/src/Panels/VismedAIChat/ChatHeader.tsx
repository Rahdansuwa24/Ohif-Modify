import React from 'react';
import { ContextCardIcon, ResetIcon } from './icons';
import { DicomContextSummary } from './types';

interface ChatHeaderProps {
  context: DicomContextSummary;
  showContextCard: boolean;
  onToggleContextCard: () => void;
  onResetConversation: () => void;
}

export function ChatHeader({
  context,
  showContextCard,
  onToggleContextCard,
  onResetConversation,
}: ChatHeaderProps) {
  return (
    <header className="flex shrink-0 items-center justify-between gap-2 border-b border-border bg-card/70 px-3 py-2.5">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h2 className="truncate text-sm font-semibold text-foreground">{context.seriesLabel}</h2>
          <span className="shrink-0 rounded border border-primary/30 bg-primary/15 px-1.5 py-0.5 text-[10px] font-medium text-highlight">
            UI Preview
          </span>
        </div>
        <p className="truncate text-[11px] text-muted-foreground">
          {context.seriesDescription}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={onToggleContextCard}
          aria-label={showContextCard ? 'Hide series context card' : 'Show series context card'}
          title={showContextCard ? 'Hide series context card' : 'Show series context card'}
          className={`inline-flex h-7 w-7 items-center justify-center rounded-md border transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring ${
            showContextCard
              ? 'border-primary/40 bg-primary/15 text-highlight'
              : 'border-transparent text-muted-foreground hover:bg-secondary hover:text-foreground'
          }`}
        >
          <ContextCardIcon />
        </button>

        <button
          type="button"
          onClick={onResetConversation}
          aria-label="Reset sample conversation"
          title="Reset sample conversation"
          className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-transparent text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
          <ResetIcon />
        </button>
      </div>
    </header>
  );
}
