export interface AIStudioClient {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }
  
  export enum AppState {
    IDLE = 'IDLE',
    UPLOADING = 'UPLOADING',
    GENERATING = 'GENERATING',
    COMPLETE = 'COMPLETE',
    ERROR = 'ERROR',
  }
  
  export interface GenerationConfig {
    prompt: string;
    aspectRatio: '16:9' | '9:16';
  }