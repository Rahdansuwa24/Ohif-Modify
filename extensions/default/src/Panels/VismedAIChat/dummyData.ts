import {
  AIModelOption,
  ChatMessage,
  DicomContextSummary,
  QuickPromptOption,
} from './types';

/**
 * Synthetic, non-clinical placeholder contexts for UI preview only.
 * Never populate with real patient identifiers.
 */
export const DUMMY_SERIES_CONTEXTS: DicomContextSummary[] = [
  {
    id: 'ctx-loc-mr',
    seriesLabel: 'Loc',
    seriesDescription: 'Loc (Sagittal Brain Localizer)',
    modality: 'MR',
    seriesNumber: '1',
    instanceCount: 6,
    sliceThickness: '5.0 mm',
    resolution: '512 x 512',
    patient: {
      name: 'DEMO^VISMED_01',
      id: 'VM-DUMMY-0042',
      sexAge: 'M · 45Y',
    },
    study: {
      description: 'MRI BRAIN WITH AND WITHOUT CONTRAST',
      date: '2026-01-15',
      accession: 'ACC-DEMO-2026',
      modality: 'MR',
    },
  },
  {
    id: 'ctx-ax-t1',
    seriesLabel: 'AX T1 MPRAGE',
    seriesDescription: 'AX T1 MPRAGE POST-CONTRAST',
    modality: 'MR',
    seriesNumber: '4',
    instanceCount: 176,
    sliceThickness: '1.0 mm',
    resolution: '512 x 512',
    patient: {
      name: 'DEMO^VISMED_01',
      id: 'VM-DUMMY-0042',
      sexAge: 'M · 45Y',
    },
    study: {
      description: 'MRI BRAIN WITH AND WITHOUT CONTRAST',
      date: '2026-01-15',
      accession: 'ACC-DEMO-2026',
      modality: 'MR',
    },
  },
  {
    id: 'ctx-ct-thorax',
    seriesLabel: 'CT THORAX 1.0',
    seriesDescription: 'THORAX SOFT TISSUE 1.0MM',
    modality: 'CT',
    seriesNumber: '2',
    instanceCount: 295,
    sliceThickness: '1.0 mm',
    resolution: '512 x 512',
    patient: {
      name: 'DEMO^VISMED_02',
      id: 'VM-DUMMY-0108',
      sexAge: 'F · 52Y',
    },
    study: {
      description: 'CT CHEST WITH CONTRAST',
      date: '2026-02-10',
      accession: 'ACC-DEMO-2041',
      modality: 'CT',
    },
  },
];

export const DUMMY_AI_MODELS: AIModelOption[] = [
  {
    id: 'vismed-preview',
    provider: 'vismed-ai',
    label: 'Vismed-Radiology-v1',
    badge: 'UI Preview',
  },
  {
    id: 'vismed-fast',
    provider: 'vismed-ai',
    label: 'Vismed-Fast-v1',
    badge: 'Placeholder',
  },
  {
    id: 'vismed-local',
    provider: 'vismed-pacs',
    label: 'Custom PACS Model',
    badge: 'Offline',
  },
];

export const DUMMY_QUICK_PROMPTS: QuickPromptOption[] = [
  {
    id: 'qp-rundown',
    label: 'Quick series rundown',
    prompt: 'Can you give me a quick rundown of the current DICOM series?',
  },
  {
    id: 'qp-params',
    label: 'Inspect scan parameters',
    prompt: 'Show technical acquisition and series parameters.',
  },
  {
    id: 'qp-study',
    label: 'Summarize study context',
    prompt: 'Summarize the active study and dummy patient metadata.',
  },
];

export function createInitialMessages(context: DicomContextSummary): ChatMessage[] {
  return [
    {
      id: `msg-user-init-${context.id}`,
      role: 'user',
      content: 'Can you give me a quick rundown of the current DICOM series?',
      timestamp: 'Just now',
    },
    {
      id: `msg-assistant-ack-${context.id}`,
      role: 'assistant',
      content:
        "I'll retrieve the current image context and then fetch the series information for you.",
      timestamp: 'Just now',
    },
    {
      id: `msg-assistant-steps-${context.id}`,
      role: 'assistant',
      timestamp: 'Just now',
      processSteps: [
        { id: 'step-1', label: 'Current image ID ready', status: 'completed' },
        { id: 'step-2', label: 'General series metadata loaded', status: 'completed' },
        { id: 'step-3', label: 'General study metadata loaded', status: 'completed' },
        { id: 'step-4', label: 'Patient metadata loaded', status: 'completed' },
      ],
    },
    {
      id: `msg-assistant-summary-${context.id}`,
      role: 'assistant',
      timestamp: 'Just now',
      summaryIntro: "Here's a quick rundown of the current DICOM series:",
      dicomSummary: context,
    },
  ];
}

export function createLocalDummyReply(
  userText: string,
  context: DicomContextSummary,
  model: AIModelOption,
  seq: number
): ChatMessage {
  return {
    id: `msg-assistant-dummy-${seq}`,
    role: 'assistant',
    timestamp: 'Preview',
    isPreviewReply: true,
    processSteps: [
      {
        id: `local-step-1-${seq}`,
        label: `Context attached: ${context.seriesLabel} (${context.modality} · S${context.seriesNumber})`,
        status: 'completed',
      },
      {
        id: `local-step-2-${seq}`,
        label: `Model placeholder: ${model.label} (offline UI preview)`,
        status: 'completed',
      },
    ],
    content: `UI preview response for "${userText}" on series ${context.seriesDescription}. No external AI API or PACS backend call was made — ready to wire with Vismed AI PACS in the next phase.`,
  };
}
