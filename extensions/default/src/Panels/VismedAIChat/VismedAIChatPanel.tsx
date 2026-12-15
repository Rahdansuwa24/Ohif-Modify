import React, { useState } from 'react';
import { ChatComposer } from './ChatComposer';
import { ChatHeader } from './ChatHeader';
import { ChatMessageList } from './ChatMessageList';
import {
  createInitialMessages,
  createLocalDummyReply,
  DUMMY_AI_MODELS,
  DUMMY_QUICK_PROMPTS,
  DUMMY_SERIES_CONTEXTS,
} from './dummyData';
import { ChatMessage, VismedAIChatPanelProps } from './types';

export function VismedAIChatPanel({
  initialContext,
  initialMessages,
  models = DUMMY_AI_MODELS,
  onSendMessage,
}: VismedAIChatPanelProps) {
  const defaultContext = initialContext ?? DUMMY_SERIES_CONTEXTS[0];

  const [selectedContextId, setSelectedContextId] = useState(defaultContext.id);
  const [selectedModelId, setSelectedModelId] = useState(models[0]?.id ?? 'vismed-preview');
  const [showContextCard, setShowContextCard] = useState(true);
  const [messages, setMessages] = useState<ChatMessage[]>(
    () => initialMessages ?? createInitialMessages(defaultContext)
  );
  const [replySeq, setReplySeq] = useState(1);

  const activeContext =
    DUMMY_SERIES_CONTEXTS.find(item => item.id === selectedContextId) ?? defaultContext;

  const activeModel = models.find(item => item.id === selectedModelId) ?? models[0];

  const handleSelectContext = (contextId: string) => {
    const nextContext = DUMMY_SERIES_CONTEXTS.find(item => item.id === contextId);
    if (!nextContext) {
      return;
    }
    setSelectedContextId(nextContext.id);
    setMessages(createInitialMessages(nextContext));
  };

  const handleResetConversation = () => {
    setMessages(createInitialMessages(activeContext));
  };

  const handleSend = (text: string) => {
    const nextSeq = replySeq + 1;
    setReplySeq(nextSeq);

    const userMessage: ChatMessage = {
      id: `msg-user-${nextSeq}`,
      role: 'user',
      content: text,
      timestamp: 'Just now',
    };

    if (onSendMessage) {
      setMessages(prev => [...prev, userMessage]);
      onSendMessage(text, selectedModelId, activeContext);
      return;
    }

    const dummyReply = createLocalDummyReply(text, activeContext, activeModel, nextSeq);
    setMessages(prev => [...prev, userMessage, dummyReply]);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-background text-foreground">
      <ChatHeader
        context={activeContext}
        showContextCard={showContextCard}
        onToggleContextCard={() => setShowContextCard(prev => !prev)}
        onResetConversation={handleResetConversation}
      />

      <ChatMessageList
        context={activeContext}
        availableContexts={DUMMY_SERIES_CONTEXTS}
        showContextCard={showContextCard}
        messages={messages}
        onSelectContext={handleSelectContext}
      />

      <ChatComposer
        models={models}
        selectedModelId={selectedModelId}
        quickPrompts={DUMMY_QUICK_PROMPTS}
        onSelectModel={setSelectedModelId}
        onSend={handleSend}
      />
    </div>
  );
}
