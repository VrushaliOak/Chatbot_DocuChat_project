export enum Sender {
  USER = 'user',
  BOT = 'model'
}

export interface Message {
  id: string;
  text: string;
  sender: Sender;
  timestamp: Date;
  isError?: boolean;
  citations?: string[];
}

export interface UploadedFile {
  id: string;
  name: string;
  type: string;
  content: string; // Base64 string
  size: number;
}

export interface ChatSession {
  id: string;
  messages: Message[];
  title: string;
}

export interface EvaluationResult {
  question: string;
  answer: string;
  latencyMs: number;
  citations: string[];
  status: 'success' | 'error';
}