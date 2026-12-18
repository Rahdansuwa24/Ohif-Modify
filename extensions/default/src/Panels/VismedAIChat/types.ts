import type { ServicesManager } from '@ohif/core';

export type ProcessStepStatus = 'completed' | 'in_progress' | 'failed' | 'waiting';

export interface ProcessStep {
  id: string;
  label: string;
  status: ProcessStepStatus;
}

export interface PatientContextInfo {
  name: string;
  id: string;
  sexAge: string;
}

export interface StudyContextInfo {
  description: string;
  date: string;
  accession: string;
  modality: string;
}

export interface DicomContextSummary {
  StudyInstanceUID: string;
  SeriesInstanceUID: string;
  seriesLabel: string;
  seriesDescription: string;
  modality: string;
  seriesNumber: string;
  instanceCount: number | null;
  sliceThickness: string;
  resolution: string;
  patient: PatientContextInfo;
  study: StudyContextInfo;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content?: string;
  timestamp: string;
  processSteps?: ProcessStep[];
}

export interface AIModelOption {
  id: string;
  provider: string;
  label: string;
  badge?: string;
}

export interface QuickPromptOption {
  id: string;
  label: string;
  prompt: string;
}

export interface VismedAIChatPanelProps {
  servicesManager?: ServicesManager;
  initialContext?: DicomContextSummary;
  initialMessages?: ChatMessage[];
  models?: AIModelOption[];
  onSendMessage?: (message: string, modelId: string, context: DicomContextSummary) => void;
}
