export interface FileNode {
  id: string;
  name: string;
  language: string;
  content: string;
  isOpen: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
}

export type Theme = 'vs-dark' | 'light';

export interface AppSettings {
  activeProviderId: string;
  apiKeys: {
    [providerId: string]: string;
  };
}