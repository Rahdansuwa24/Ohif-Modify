import React, { useState } from 'react';
import { ChevronDownIcon, ModelDiamondIcon, PlusIcon, SendArrowIcon } from './icons';
import type { AIModelOption, QuickPromptOption } from './types';

interface ChatComposerProps {
  models: AIModelOption[];
  selectedModelId: string;
  quickPrompts: QuickPromptOption[];
  onSelectModel: (modelId: string) => void;
  onSend: (text: string) => boolean;
  hasContext: boolean;
  isLoading: boolean;
}

export function ChatComposer({
  models,
  selectedModelId,
  quickPrompts,
  onSelectModel,
  onSend,
  hasContext,
  isLoading,
}: ChatComposerProps) {
  const [draft, setDraft] = useState('');
  const [isModelMenuOpen, setIsModelMenuOpen] = useState(false);
  const [isPromptMenuOpen, setIsPromptMenuOpen] = useState(false);

  const selectedModel = models.find(item => item.id === selectedModelId) ?? models[0];
  const isDisabled = !hasContext || isLoading;
  const canSend = !isDisabled && draft.trim().length > 0;

  const submitDraft = () => {
    const trimmed = draft.trim();
    if (!canSend || !onSend(trimmed)) {
      return;
    }
    setDraft('');
    setIsPromptMenuOpen(false);
    setIsModelMenuOpen(false);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      submitDraft();
    }
  };

  const handlePickPrompt = (promptText: string) => {
    if (!isDisabled && onSend(promptText)) {
      setIsPromptMenuOpen(false);
    }
  };

  return (
    <div className="relative shrink-0 border-t border-border bg-background px-3 py-2.5">
      {isPromptMenuOpen && !isDisabled && (
        <div
          role="menu"
          aria-label="Sample prompts"
          className="absolute bottom-full left-3 right-3 z-20 mb-2 rounded-xl border border-border bg-popover p-1.5 shadow-lg"
        >
          <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Suggested prompts
          </div>
          {quickPrompts.map(item => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              onClick={() => handlePickPrompt(item.prompt)}
              className="flex w-full flex-col items-start rounded-lg px-2.5 py-1.5 text-left transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <span className="text-xs font-medium text-foreground">{item.label}</span>
              <span className="line-clamp-1 text-[11px] text-muted-foreground">{item.prompt}</span>
            </button>
          ))}
        </div>
      )}

      {isModelMenuOpen && !isDisabled && (
        <div
          role="menu"
          aria-label="AI models"
          className="absolute bottom-full left-3 right-3 z-20 mb-2 rounded-xl border border-border bg-popover p-1.5 shadow-lg"
        >
          <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            AI models
          </div>
          {models.map(model => {
            const isSelected = model.id === selectedModel?.id;
            return (
              <button
                key={model.id}
                type="button"
                role="menuitem"
                onClick={() => {
                  onSelectModel(model.id);
                  setIsModelMenuOpen(false);
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring ${
                  isSelected
                    ? 'bg-primary/15 text-foreground'
                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                }`}
              >
                <span className="truncate font-medium">
                  {model.provider} / {model.label}
                </span>
                {model.badge && (
                  <span className="shrink-0 rounded bg-secondary px-1.5 py-0.5 text-[10px] text-highlight">
                    {model.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      <div className="rounded-xl border border-border bg-card transition-colors focus-within:border-primary/70">
        <textarea
          value={draft}
          onChange={e => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={2}
          disabled={!hasContext}
          placeholder={hasContext ? 'Enter message' : 'Open a DICOM series to chat'}
          aria-label="Chat message input"
          className="w-full resize-none bg-transparent px-3 pt-2.5 text-[13px] text-foreground placeholder:text-muted-foreground focus:outline-none"
        />

        <div className="flex items-center justify-between gap-2 px-2 pb-2 pt-1">
          <div className="flex min-w-0 items-center gap-1">
            <button
              type="button"
              disabled={isDisabled}
              onClick={() => {
                setIsPromptMenuOpen(prev => !prev);
                setIsModelMenuOpen(false);
              }}
              aria-label="Insert sample prompt"
              title="Insert sample prompt"
              className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring ${
                isPromptMenuOpen
                  ? 'bg-secondary text-foreground'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              }`}
            >
              <PlusIcon />
            </button>

            {selectedModel && models.length === 1 && (
              <span className="flex min-w-0 items-center gap-1.5 px-2 py-1 text-[11px] text-muted-foreground">
                <ModelDiamondIcon className="h-3 w-3 shrink-0 text-primary" />
                <span className="truncate">{selectedModel.label}</span>
              </span>
            )}

            {selectedModel && models.length > 1 && (
              <button
                type="button"
                disabled={isDisabled}
                onClick={() => {
                  setIsModelMenuOpen(prev => !prev);
                  setIsPromptMenuOpen(false);
                }}
                aria-label="Select AI model"
                className="flex min-w-0 items-center gap-1.5 rounded-md px-2 py-1 text-[11px] text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <ModelDiamondIcon className="h-3 w-3 shrink-0 text-primary" />
                <span className="truncate">
                  {selectedModel.provider} / {selectedModel.label}
                </span>
                <ChevronDownIcon className="h-3 w-3 shrink-0" />
              </button>
            )}
          </div>

          <button
            type="button"
            disabled={!canSend}
            onClick={submitDraft}
            aria-label={isLoading ? 'Processing message' : 'Send message'}
            title={isLoading ? 'Processing message' : 'Send message'}
            className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring ${
              canSend
                ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                : 'cursor-not-allowed bg-muted text-muted-foreground'
            }`}
          >
            <SendArrowIcon />
          </button>
        </div>
      </div>
    </div>
  );
}
