import React, { ReactNode } from 'react';
import { Button } from '../Button';
import { Icons } from '../Icons';

interface ClipboardProps {
  children: ReactNode;
}

type CopyState = 'idle' | 'success' | 'error';

/**
 * Copies `children` to the clipboard when it is plain text, reporting the
 * outcome through `setCopyState` and resetting to idle after the feedback.
 *
 * Module scope on purpose: the React Compiler cannot yet lower a `try` with a
 * `finally` clause, and inlining this bails the whole component. Plain
 * functions are never compiled, so the limitation does not apply here.
 */
async function copyChildrenToClipboard(
  children: ReactNode,
  setCopyState: (state: CopyState) => void
): Promise<void> {
  const text = typeof children === 'string' ? children.trim() : '';
  if (!text) {
    return;
  }

  let copied = false;
  if (typeof navigator !== 'undefined' && typeof navigator.clipboard?.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch {
      // Fall through to execCommand fallback (e.g. non-secure HTTP or denied permission).
    }
  }

  if (!copied && typeof document !== 'undefined' && document.body) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    try {
      textarea.focus();
      textarea.select();
      copied = document.execCommand('copy');
    } catch {
      copied = false;
    } finally {
      textarea.remove();
    }
  }

  setCopyState(copied ? 'success' : 'error');
  setTimeout(() => setCopyState('idle'), 1500); // Reset state after feedback
}

const Clipboard: React.FC<ClipboardProps> = ({ children }) => {
  const [copyState, setCopyState] = React.useState<CopyState>('idle');

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={e => {
        e.stopPropagation();
        copyChildrenToClipboard(children, setCopyState);
      }}
      className="text-foreground"
      title="Copy"
    >
      {copyState === 'idle' && <Icons.Copy className="h-6 w-6" />}
      {copyState === 'success' && <Icons.FeedbackComplete className="h-6 w-6 text-foreground" />}
      {copyState === 'error' && <Icons.StatusError className="h-6 w-6 text-foreground" />}
    </Button>
  );
};

export { Clipboard };
