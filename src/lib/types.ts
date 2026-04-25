export interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface Session {
  patientId: string;
  messages: Message[];
  startedAt: number;
  endedAt?: number;
}

export interface FeedbackResult {
  overall: string;
  strengths: string[];
  improvements: string[];
  skillsAnalysis: {
    validation: { score: number; comment: string; examples: string[] };
    reflection: { score: number; comment: string; examples: string[] };
    openQuestions: { score: number; comment: string; examples: string[] };
    closedQuestions: { count: number; examples: string[] };
    clarification: { count: number; examples: string[] };
  };
  encouragement: string;
}
