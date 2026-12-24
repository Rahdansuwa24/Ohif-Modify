import React, { useEffect, useRef, useState } from 'react';
import { ChatComposer } from './ChatComposer';
import { ChatHeader } from './ChatHeader';
import { ChatMessageList } from './ChatMessageList';
import type {
  AIModelOption,
  ChatMessage,
  DicomContextSummary,
  ProcessStep,
  VismedAIChatPanelProps,
} from './types';
import { readActiveDicomContext, useActiveDicomContext } from './useActiveDicomContext';
import { fetchVismedAgentModels, streamVismedAgent } from './vismedAgentClient';
import type { AgentUpdate } from './vismedAgentClient';

const FALLBACK_MODELS: AIModelOption[] = [{ id: 'default', provider: 'Vismed', label: 'Copilot' }];
const QUICK_PROMPTS = [
  {
    id: 'series',
    label: 'Series overview',
    prompt: 'Give me a quick overview of the active DICOM series.',
  },
  {
    id: 'acquisition',
    label: 'Scan parameters',
    prompt: 'Summarize the acquisition parameters of the active series.',
  },
  {
    id: 'study',
    label: 'Study summary',
    prompt: 'Summarize the active study.',
  },
];
const TOOL_LABELS = new Map([
  ['fetch_dicom_metadata', 'Fetch DICOM metadata'],
  ['run_onnx_vision', 'Run ONNX image analysis'],
  ['search_clinical_reference', 'Search clinical references'],
  ['search_patient_studies', 'Search patient studies'],
  ['query_study_series', 'Look up study series'],
  ['extract_prior_dicom_pdf', 'Read prior DICOM report'],
  ['ask_user', 'Ask for clarification'],
]);
const EMPTY_MESSAGES: ChatMessage[] = [];

interface Conversation {
  threadId?: string;
  messages: ChatMessage[];
  isLoading: boolean;
  error?: string;
}

function createId(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), byte =>
    byte.toString(16).padStart(2, '0')
  ).join('');
}

function applyAgentUpdate(message: ChatMessage, update: AgentUpdate): ChatMessage {
  if (update.type === 'text') {
    return { ...message, content: (message.content ?? '') + update.text };
  }

  const steps = message.processSteps ?? [];
  const existing = steps.find(step => step.id === update.id);
  const step: ProcessStep = {
    id: update.id,
    label:
      (update.name ? TOOL_LABELS.get(update.name) : undefined) ??
      existing?.label ??
      'Run agent tool',
    status: update.status,
  };
  return {
    ...message,
    processSteps: existing
      ? steps.map(item => (item.id === step.id ? step : item))
      : [...steps, step],
  };
}

// Module scope so React Compiler does not bail on try/catch value blocks inside the component.
async function runCopilotRequest({
  text,
  context,
  selectedModelId,
  availableModels,
  threadId,
  signal,
  onSendMessage,
  onUpdate,
}: {
  text: string;
  context: DicomContextSummary;
  selectedModelId: string;
  availableModels: AIModelOption[];
  threadId: string;
  signal: AbortSignal;
  onSendMessage?: VismedAIChatPanelProps['onSendMessage'];
  onUpdate: (update: AgentUpdate) => void;
}): Promise<string | undefined> {
  try {
    if (onSendMessage) {
      const model =
        availableModels.find(item => item.id === selectedModelId) ?? availableModels[0];
      await onSendMessage(text, model.id, context);
    } else {
      await streamVismedAgent({
        message: text,
        context,
        modelId: selectedModelId !== 'default' ? selectedModelId : undefined,
        threadId,
        signal,
        onUpdate,
      });
    }
    return undefined;
  } catch (reason) {
    return reason instanceof Error ? reason.message : 'Vismed Copilot could not respond.';
  }
}

export function VismedAIChatPanel({
  servicesManager,
  initialContext,
  initialMessages,
  models,
  onSendMessage,
}: VismedAIChatPanelProps) {
  const liveContext = useActiveDicomContext(servicesManager);
  const context = servicesManager ? liveContext : (initialContext ?? null);
  const studyUid = context?.StudyInstanceUID;
  const [remoteModels, setRemoteModels] = useState<AIModelOption[] | null>(null);
  const availableModels =
    onSendMessage && models?.length ? models : (remoteModels ?? FALLBACK_MODELS);
  const [selectedModelId, setSelectedModelId] = useState(availableModels[0].id);
  const [showContextCard, setShowContextCard] = useState(true);
  const [conversations, setConversations] = useState(() => new Map<string, Conversation>());
  const activeRequests = useRef(new Map<string, AbortController>());

  useEffect(() => {
    if (onSendMessage && models?.length) {
      return;
    }

    const controller = new AbortController();
    void fetchVismedAgentModels(controller.signal).then(result => {
      if (!result || controller.signal.aborted) {
        return;
      }
      setRemoteModels(result.models);
      setSelectedModelId(prev =>
        result.models.some(model => model.id === prev) ? prev : result.defaultModel
      );
    });

    return () => {
      controller.abort();
    };
  }, [models, onSendMessage]);

  useEffect(() => {
    const requests = activeRequests.current;
    return () => {
      requests.forEach(controller => controller.abort());
      requests.clear();
    };
  }, []);

  const conversation = studyUid ? conversations.get(studyUid) : undefined;
  const messages =
    conversation?.messages ??
    (studyUid && initialContext?.StudyInstanceUID === studyUid ? initialMessages : undefined) ??
    EMPTY_MESSAGES;

  const resetConversation = () => {
    if (!studyUid) {
      return;
    }
    activeRequests.current.get(studyUid)?.abort();
    activeRequests.current.delete(studyUid);
    setConversations(previous =>
      new Map(previous).set(studyUid, { messages: EMPTY_MESSAGES, isLoading: false })
    );
  };

  const handleSend = (text: string): boolean => {
    // The grid may have changed before its notification reaches this render.
    const currentContext = servicesManager ? readActiveDicomContext(servicesManager) : context;
    if (
      !studyUid ||
      !context?.SeriesInstanceUID ||
      currentContext?.StudyInstanceUID !== studyUid ||
      currentContext.SeriesInstanceUID !== context.SeriesInstanceUID ||
      activeRequests.current.has(studyUid)
    ) {
      return false;
    }

    const id = createId();
    const userMessage: ChatMessage = {
      id: `user-${id}`,
      role: 'user',
      content: text,
      timestamp: 'Just now',
    };
    const assistantMessage: ChatMessage = {
      id: `assistant-${id}`,
      role: 'assistant',
      timestamp: 'Just now',
    };
    const threadId = conversation?.threadId ?? createId();
    const controller = new AbortController();
    activeRequests.current.set(studyUid, controller);

    setConversations(previous =>
      new Map(previous).set(studyUid, {
        threadId,
        messages: [
          ...(previous.get(studyUid)?.messages ?? messages),
          userMessage,
          assistantMessage,
        ],
        isLoading: true,
      })
    );

    const updateConversation = (update: (current: Conversation) => Conversation) => {
      setConversations(previous => {
        const current = previous.get(studyUid);
        if (!current || current.threadId !== threadId) {
          return previous;
        }
        return new Map(previous).set(studyUid, update(current));
      });
    };

    const onUpdate = (update: AgentUpdate) => {
      updateConversation(current => ({
        ...current,
        messages: current.messages.map(message =>
          message.id === assistantMessage.id ? applyAgentUpdate(message, update) : message
        ),
      }));
    };

    const send = async () => {
      const error = await runCopilotRequest({
        text,
        context: currentContext,
        selectedModelId,
        availableModels,
        threadId,
        signal: controller.signal,
        onSendMessage,
        onUpdate,
      });

      if (activeRequests.current.get(studyUid) === controller) {
        activeRequests.current.delete(studyUid);
        updateConversation(current => ({
          ...current,
          isLoading: false,
          error,
          messages: current.messages
            .filter(
              message =>
                message.id !== assistantMessage.id ||
                message.content ||
                message.processSteps?.length
            )
            .map(message => {
              if (message.id !== assistantMessage.id || !message.processSteps) {
                return message;
              }
              return {
                ...message,
                processSteps: message.processSteps.map(step =>
                  step.status === 'in_progress' ? { ...step, status: 'failed' } : step
                ),
              };
            }),
        }));
      }
    };

    void send();
    return true;
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-background text-foreground">
      <ChatHeader
        context={context}
        showContextCard={showContextCard}
        onToggleContextCard={() => setShowContextCard(prev => !prev)}
        onResetConversation={resetConversation}
      />

      <ChatMessageList
        context={context}
        showContextCard={showContextCard}
        messages={messages}
        isLoading={conversation?.isLoading ?? false}
        error={conversation?.error}
      />

      <ChatComposer
        key={studyUid}
        models={availableModels}
        selectedModelId={selectedModelId}
        quickPrompts={QUICK_PROMPTS}
        onSelectModel={setSelectedModelId}
        onSend={handleSend}
        hasContext={Boolean(context?.StudyInstanceUID && context.SeriesInstanceUID)}
        isLoading={conversation?.isLoading ?? false}
      />
    </div>
  );
}
