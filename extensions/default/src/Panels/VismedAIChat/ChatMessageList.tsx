import React, { useEffect, useRef } from 'react';
import { DicomContextCard } from './DicomContextCard';
import { ProcessChecklist } from './ProcessChecklist';
import { SeriesContextCard } from './SeriesContextCard';
import type { ChatMessage, DicomContextSummary } from './types';

interface ChatMessageListProps {
  context: DicomContextSummary | null;
  showContextCard: boolean;
  messages: ChatMessage[];
  isLoading: boolean;
  error?: string;
}

export function ChatMessageList({
  context,
  showContextCard,
  messages,
  isLoading,
  error,
}: ChatMessageListProps) {
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (messages.length || isLoading || error) {
      bottomRef.current?.scrollIntoView({ block: 'end' });
    }
  }, [messages, isLoading, error]);

  return (
    <div
      role="log"
      aria-label="AI chat conversation"
      className="flex-1 min-h-0 space-y-3 overflow-y-auto px-3 py-3"
    >
      {showContextCard && context && (
        <>
          <SeriesContextCard context={context} />
          <DicomContextCard context={context} />
        </>
      )}

      {messages.map(msg => {
        if (msg.role === 'user') {
          return (
            <div
              key={msg.id}
              className="ml-auto max-w-[86%] rounded-2xl rounded-br-sm border border-primary/40 bg-secondary px-3.5 py-2.5 text-[13px] leading-relaxed text-foreground"
            >
              <p className="whitespace-pre-wrap break-words">{msg.content}</p>
            </div>
          );
        }

        if (!msg.content && !msg.processSteps?.length) {
          return null;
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
                <p className="whitespace-pre-wrap break-words">{msg.content}</p>
              </div>
            )}
          </div>
        );
      })}

      {isLoading && (
        <p
          role="status"
          className="text-xs text-muted-foreground"
        >
          Vismed Copilot is processing your message…
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="rounded-lg border border-border bg-card p-2 text-xs text-foreground"
        >
          {error}
        </p>
      )}
      <div ref={bottomRef} />
    </div>
  );
}
