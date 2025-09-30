
export interface TranscriptEntry {
  id: number;
  text: string;
  timestamp: string;
  isFinal: boolean;
}

export enum AnalysisType {
  SUMMARY = 'SUMMARY',
  EMOTION = 'EMOTION',
  CAUSE_EFFECT = 'CAUSE_EFFECT',
  DATA_POINTS = 'DATA_POINTS',
  CONTRADICTIONS = 'CONTRADICTIONS',
  RESEARCH_TOPICS = 'RESEARCH_TOPICS',
  FOLLOW_UP_QUESTIONS = 'FOLLOW_UP_QUESTIONS',
  MIND_MAP = 'MIND_MAP',
  PAIN_POINT_MAP = 'PAIN_POINT_MAP',
}

export interface AnalysisResult {
  type: AnalysisType;
  title: string;
  content: string;
  isLoading: boolean;
}

export interface PainPoint {
    context: string;
    need: string;
    painPoint: string;
}

export interface MindMapNode {
    topic: string;
    children: MindMapNode[];
}
