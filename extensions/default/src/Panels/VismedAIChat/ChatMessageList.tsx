import React, { useEffect, useRef } from 'react';
import { DicomContextCard } from './DicomContextCard';
import { ProcessChecklist } from './ProcessChecklist';
import { SeriesContextCard } from './SeriesContextCard';
import { ChatMessage, DicomContextSummary } from './types';

interface ChatMessageListProps {
  context: DicomContextSummary;
  availableContexts: DicomContextSummary[];
  showContextCard: boolean;
  messages: ChatMessage[];
  onSelectContext: (contextId: string) => void;
}

export function ChatMessageList({
  context,
  availableContexts,
  showContextCard,
  messages,
  onSelectContext,
}: ChatMessageListProps) {
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length]);

  return (
    <div
      role="log"
      aria-label="AI chat conversation"
      className="flex-1 min-h-0 space-y-3 overflow-y-auto px-3 py-3"
    >
      {showContextCard && (
        <SeriesContextCard
          context={context}
          availableContexts={availableContexts}
          onSelectContext={onSelectContext}
        />
      )}

      {messages.map(msg => {
        if (msg.role === 'user') {
          return (
            <div
              key={msg.id}
              className="ml-auto max-w-[86%] rounded-2xl rounded-br-sm border border-primary/40 bg-secondary px-3.5 py-2.5 text-[13px] leading-relaxed text-foreground"
            >
              {msg.content}
            </div>
          );
        }

        return (
          <div
            key={msg.id}
            className="space-y-2.5"
          >
            {msg.processSteps && msg.processSteps.length > 0 && (
              <ProcessChecklist steps={msg.processSteps} />
            )}

            {msg.content && (
              <div className="mr-auto max-w-[94%] rounded-2xl rounded-bl-sm border border-border bg-card px-3.5 py-2.5 text-[13px] leading-relaxed text-foreground">
                <p>{msg.content}</p>
                {msg.isPreviewReply && (
                  <p className="mt-1.5 text-[10px] font-medium text-muted-foreground">
                    Local UI simulation · No backend connected
                  </p>
                )}
              </div>
            )}

            {msg.dicomSummary && (
              <DicomContextCard
                intro={msg.summaryIntro}
                context={msg.dicomSummary}
              />
            )}
          </div>
        );
      })}

      <div ref={bottomRef} />
    </div>
  );
}
