import React, { useState } from 'react';
import { DicomContextSummary } from './types';

interface DicomContextCardProps {
  intro?: string;
  context: DicomContextSummary;
}

export function DicomContextCard({ intro, context }: DicomContextCardProps) {
  const [showTechnical, setShowTechnical] = useState(false);

  return (
    <div className="mr-auto w-full max-w-[96%] space-y-2.5 rounded-2xl rounded-bl-sm border border-border bg-card p-3.5 text-xs text-foreground">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[13px] leading-snug text-foreground">
          {intro ?? "Here's a quick rundown of the current DICOM series:"}
        </p>
        <span className="shrink-0 rounded bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
          Dummy
        </span>
      </div>

      <div className="space-y-1">
        <h3 className="text-xs font-semibold text-foreground">Patient Information</h3>
        <ul className="space-y-0.5 pl-3 text-[12px] text-muted-foreground">
          <li className="list-disc">
            <span className="text-foreground/90">Patient Name:</span> {context.patient.name}
          </li>
          <li className="list-disc">
            <span className="text-foreground/90">Patient ID:</span> {context.patient.id}
          </li>
          <li className="list-disc">
            <span className="text-foreground/90">Demographics:</span> {context.patient.sexAge}
          </li>
        </ul>
      </div>

      <div className="space-y-1 border-t border-border/70 pt-2">
        <h3 className="text-xs font-semibold text-foreground">Study Information</h3>
        <ul className="space-y-0.5 pl-3 text-[12px] text-muted-foreground">
          <li className="list-disc">
            <span className="text-foreground/90">Study Description:</span> {context.study.description}
          </li>
          <li className="list-disc">
            <span className="text-foreground/90">Study Date:</span> {context.study.date}
          </li>
          <li className="list-disc">
            <span className="text-foreground/90">Modality:</span> {context.study.modality}
          </li>
        </ul>
      </div>

      <div className="space-y-1 border-t border-border/70 pt-2">
        <h3 className="text-xs font-semibold text-foreground">Series Information</h3>
        <ul className="space-y-0.5 pl-3 text-[12px] text-muted-foreground">
          <li className="list-disc">
            <span className="text-foreground/90">Series Description:</span>{' '}
            {context.seriesDescription}
          </li>
          <li className="list-disc">
            <span className="text-foreground/90">Series Number:</span> {context.seriesNumber} (
            {context.instanceCount} images)
          </li>
          {showTechnical && (
            <>
              <li className="list-disc">
                <span className="text-foreground/90">Slice Thickness:</span> {context.sliceThickness}
              </li>
              <li className="list-disc">
                <span className="text-foreground/90">Resolution:</span> {context.resolution}
              </li>
              <li className="list-disc">
                <span className="text-foreground/90">Accession:</span> {context.study.accession}
              </li>
            </>
          )}
        </ul>
      </div>

      <button
        type="button"
        onClick={() => setShowTechnical(prev => !prev)}
        className="text-[11px] font-medium text-highlight transition-colors hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
      >
        {showTechnical ? 'Hide technical details' : 'Show technical details'}
      </button>
    </div>
  );
}
