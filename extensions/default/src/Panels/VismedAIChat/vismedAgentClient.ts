import type { DicomContextSummary, ProcessStepStatus } from './types';

const AGENT_ENDPOINT = '/agent/api/agents/agent/stream';
const IDLE_TIMEOUT_MS = 180_000;

export type AgentUpdate =
  | { type: 'text'; text: string }
  | { type: 'tool'; id: string; name?: string; status: ProcessStepStatus };

interface StreamOptions {
  message: string;
  context: DicomContextSummary;
  threadId: string;
  signal: AbortSignal;
  onUpdate: (update: AgentUpdate) => void;
}

class AgentResponseError extends Error {}

function toolStatus(
  type: unknown,
  payload: { isError?: boolean; preliminary?: boolean } = {}
): ProcessStepStatus | undefined {
  switch (type) {
    case 'tool-call-input-streaming-start':
    case 'tool-call':
      return 'in_progress';
    case 'tool-result':
      if (payload.isError) {
        return 'failed';
      }
      return payload.preliminary ? 'in_progress' : 'completed';
    case 'tool-error':
    case 'tool-output-denied':
      return 'failed';
    case 'tool-call-suspended':
      return 'waiting';
  }
}

function readEvent(data: string, onUpdate: StreamOptions['onUpdate']): boolean {
  const event = JSON.parse(data);
  const payload = event?.payload;
  const type = event?.type;
  if (type === 'error' || type === 'abort' || payload?.stepResult?.reason === 'error') {
    throw new AgentResponseError('Vismed Copilot could not complete the response. Try again.');
  }

  if (type === 'text-delta' && typeof payload?.text === 'string' && payload.text) {
    onUpdate({ type: 'text', text: payload.text });
  }

  const status = toolStatus(type, payload ?? undefined);
  if (status && typeof payload?.toolCallId === 'string') {
    const name = typeof payload.toolName === 'string' ? payload.toolName : undefined;
    onUpdate({ type: 'tool', id: payload.toolCallId, name, status });
    if (status === 'waiting' && typeof payload.suspendPayload?.question === 'string') {
      onUpdate({ type: 'text', text: `\n\n${payload.suspendPayload.question}` });
    }
  }

  return type === 'finish';
}

async function readStream(
  response: Response,
  onUpdate: StreamOptions['onUpdate'],
  resetTimeout: () => void
) {
  const contentType = response.headers.get('content-type') ?? '';
  const isSse = contentType.includes('text/event-stream');
  if (!response.body || /text\/html|application\/json/.test(contentType)) {
    throw new AgentResponseError('Vismed Copilot returned an unexpected response.');
  }

  const separator = isSse ? /\r?\n\r?\n/ : /\x1e/;
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffered = '';
  let finished = false;
  let reachedEndMarker = false;
  let hasReply = false;
  const emit: StreamOptions['onUpdate'] = update => {
    if (update.type === 'text' || update.status === 'waiting') {
      hasReply = true;
    }
    onUpdate(update);
  };

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (!done) {
        resetTimeout();
      }
      buffered += decoder.decode(value, { stream: !done });
      const frames = buffered.split(separator);
      buffered = done ? '' : (frames.pop() ?? '');

      for (const frame of frames) {
        const data = isSse
          ? frame
              .split(/\r?\n/)
              .filter(line => line.startsWith('data:'))
              .map(line => line.slice(5).replace(/^ /, ''))
              .join('\n')
          : frame.trim();
        if (data === '[DONE]') {
          reachedEndMarker = true;
          break;
        }
        if (data) {
          finished = readEvent(data, emit) || finished;
        }
      }

      if (done || reachedEndMarker) {
        break;
      }
    }
  } finally {
    void reader.cancel().catch(() => {});
    reader.releaseLock();
  }

  if (!finished && !reachedEndMarker) {
    throw new AgentResponseError(
      'The Vismed Copilot connection ended before the response finished.'
    );
  }
  if (!hasReply) {
    throw new AgentResponseError('Vismed Copilot returned an empty response. Try again.');
  }
}

export async function streamVismedAgent({
  message,
  context,
  threadId,
  signal,
  onUpdate,
}: StreamOptions): Promise<void> {
  const controller = new AbortController();
  const abort = () => controller.abort();
  signal.addEventListener('abort', abort, { once: true });
  if (signal.aborted) {
    abort();
  }
  let timedOut = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const resetTimeout = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      timedOut = true;
      abort();
    }, IDLE_TIMEOUT_MS);
  };
  resetTimeout();
  const requestContext = {
    StudyInstanceUID: context.StudyInstanceUID,
    SeriesInstanceUID: context.SeriesInstanceUID,
    Modality: context.modality || null,
  };

  try {
    const response = await fetch(AGENT_ENDPOINT, {
      method: 'POST',
      credentials: 'include',
      redirect: 'manual',
      headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
      signal: controller.signal,
      body: JSON.stringify({
        messages: [
          {
            role: 'user',
            content: `Active OHIF DICOM context (use StudyInstanceUID as studyId): ${JSON.stringify(
              requestContext
            )}\n\n${message}`,
          },
        ],
        requestContext,
        memory: { thread: threadId, resource: `ohif-copilot:${threadId}` },
      }),
    });

    if (response.type === 'opaqueredirect' || response.status === 401) {
      throw new AgentResponseError('Sign in to the Vismed portal, then try again.');
    }
    if (response.status === 403) {
      throw new AgentResponseError('Sign in with a Vismed portal account that has Copilot access.');
    }
    if (response.status === 502 || response.status === 503) {
      throw new AgentResponseError('Vismed Copilot is temporarily unavailable. Try again later.');
    }
    if (response.status === 408 || response.status === 504) {
      throw new AgentResponseError('Vismed Copilot timed out. Try again.');
    }
    if (!response.ok) {
      throw new AgentResponseError(`Vismed Copilot request failed (HTTP ${response.status}).`);
    }
    resetTimeout();
    await readStream(response, onUpdate, resetTimeout);
  } catch (error) {
    if (signal.aborted || error instanceof AgentResponseError) {
      throw error;
    }
    if (timedOut) {
      throw new AgentResponseError('Vismed Copilot timed out. Try again.');
    }
    if (error instanceof SyntaxError) {
      throw new AgentResponseError('Vismed Copilot returned an invalid stream. Try again.');
    }
    throw new AgentResponseError(
      'Could not connect to Vismed Copilot. Check your connection and try again.'
    );
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', abort);
    controller.abort();
  }
}
