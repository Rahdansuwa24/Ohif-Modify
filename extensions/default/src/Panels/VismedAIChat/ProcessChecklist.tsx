import React from 'react';
import { CheckCircleIcon } from './icons';
import type { ProcessStep, ProcessStepStatus } from './types';

interface ProcessChecklistProps {
  steps: ProcessStep[];
}

const STATUS: Record<ProcessStepStatus, { label: string; className: string }> = {
  completed: { label: 'Completed', className: 'text-primary' },
  in_progress: { label: 'In progress', className: 'animate-pulse text-highlight' },
  failed: { label: 'Failed', className: 'text-destructive' },
  waiting: { label: 'Waiting for reply', className: 'text-highlight' },
};

export function ProcessChecklist({ steps }: ProcessChecklistProps) {
  return (
    <ul
      aria-label="Copilot tool progress"
      className="space-y-1.5 py-0.5"
    >
      {steps.map(step => {
        const status = STATUS[step.status];
        return (
          <li
            key={step.id}
            className="flex items-center gap-2 text-xs text-muted-foreground"
          >
            {step.status === 'completed' && (
              <CheckCircleIcon className="h-3.5 w-3.5 shrink-0 text-primary" />
            )}
            <span className="leading-snug">{step.label}</span>
            <span className={`ml-auto shrink-0 text-[10px] ${status.className}`}>
              {status.label}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
