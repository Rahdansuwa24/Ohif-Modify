export type ProcessStepStatus = 'completed' | 'in_progress' | 'pending';

export interface ProcessStep {
  id: string;
  label: string;
  status: ProcessStepStatus;
}

export interface PatientDummyInfo {
  name: string;
  id: string;
  sexAge: string;
}

export interface StudyDummyInfo {
  description: string;
  date: string;
  accession: string;
  modality: string;
}

export interface DicomContextSummary {
  id: string;
  seriesLabel: string;
  seriesDescription: string;
  modality: string;
  seriesNumber: string;
  instanceCount: number;
  sliceThickness: string;
  resolution: string;
  patient: PatientDummyInfo;
  study: StudyDummyInfo;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content?: string;
  timestamp: string;
  processSteps?: ProcessStep[];
  dicomSummary?: DicomContextSummary;
  summaryIntro?: string;
  isPreviewReply?: boolean;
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
  initialContext?: DicomContextSummary;
  initialMessages?: ChatMessage[];
  models?: AIModelOption[];
  onSendMessage?: (
    message: string,
    modelId: string,
    context: DicomContextSummary
  ) => void;
}
