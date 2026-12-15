import React from 'react';
import { CheckCircleIcon } from './icons';
import { ProcessStep } from './types';

interface ProcessChecklistProps {
  steps: ProcessStep[];
}

export function ProcessChecklist({ steps }: ProcessChecklistProps) {
  return (
    <ul
      aria-label="Context preparation status"
      className="space-y-1.5 py-0.5"
    >
      {steps.map(step => {
        const isCompleted = step.status === 'completed';
        const isInProgress = step.status === 'in_progress';

        return (
          <li
            key={step.id}
            className="flex items-center gap-2 text-xs text-muted-foreground"
          >
            <CheckCircleIcon
              className={`h-3.5 w-3.5 shrink-0 ${
                isCompleted
                  ? 'text-primary'
                  : isInProgress
                    ? 'animate-pulse text-highlight'
                    : 'text-muted-foreground/50'
              }`}
            />
            <span className="leading-snug">{step.label}</span>
          </li>
        );
      })}
    </ul>
  );
}
