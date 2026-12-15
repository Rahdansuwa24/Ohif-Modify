import React from 'react';
import { DicomContextSummary } from './types';

interface SeriesContextCardProps {
  context: DicomContextSummary;
  availableContexts: DicomContextSummary[];
  onSelectContext: (contextId: string) => void;
}

export function SeriesContextCard({
  context,
  availableContexts,
  onSelectContext,
}: SeriesContextCardProps) {
  return (
    <section
      aria-label="Current series context"
      className="rounded-xl border border-border bg-card p-3"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium text-muted-foreground">
          Current Series Description
        </span>
        <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-foreground">
          {context.modality} · S{context.seriesNumber} · {context.instanceCount} img
        </span>
      </div>

      <div className="mt-1 text-sm font-semibold text-foreground">{context.seriesLabel}</div>
      <div className="mt-0.5 text-xs text-muted-foreground">{context.seriesDescription}</div>

      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
        Continue with this series context and I will answer with imaging context.
      </p>

      {availableContexts.length > 1 && (
        <div className="mt-2.5 flex flex-wrap gap-1 border-t border-border/70 pt-2">
          {availableContexts.map(item => {
            const isActive = item.id === context.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectContext(item.id)}
                className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring ${
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary/70 text-muted-foreground hover:bg-secondary hover:text-foreground'
                }`}
              >
                {item.seriesLabel}
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
