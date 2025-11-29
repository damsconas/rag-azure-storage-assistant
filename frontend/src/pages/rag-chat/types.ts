export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  files?: UploadedFile[];
  sources?: Source[];
  citations?: Citation[];
}

export interface Source {
  fileName: string;
  content: string;
  metadata: any;
}

export interface Citation {
  number: number;
  documentName: string;
  excerpt: string;
  pageNumber?: string;
  location?: string;
  blobUrl?: string;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  timestamp: Date;
}

export interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  status: 'pending' | 'uploading' | 'completed' | 'error';
  progress: number;
  blobUrl?: string;
}