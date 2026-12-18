import React from 'react';
import type { DicomContextSummary } from './types';

interface SeriesContextCardProps {
  context: DicomContextSummary;
}

export function SeriesContextCard({ context }: SeriesContextCardProps) {
  const details = [
    context.modality,
    context.seriesNumber !== '—' && `Series ${context.seriesNumber}`,
    context.instanceCount !== null && `${context.instanceCount} instances`,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <section
      aria-label="Current series context"
      className="rounded-xl border border-border bg-card p-3"
    >
      <h3 className="text-[11px] font-medium text-muted-foreground">Active series</h3>
      <p className="mt-1 text-sm font-semibold text-foreground">{context.seriesLabel}</p>
      {details && <p className="mt-0.5 text-xs text-muted-foreground">{details}</p>}
    </section>
  );
}
