export interface Message {
   id: number;
  senderId: string;
  content: string;
  conversationId: number;   // instead of whole Conversation entity, just keep its ID
  attachments?: Attachment[];
  status: MessageStatus;
  createdAt: string;        // ISO timestamp from backend
  editedAt?: string;  
}

export interface Attachment {
  id: number;
  fileName: string; 
  fileUrl: string;
  fileType: string;
  fileSize?: number;
  uploadedAt: string;   // ISO timestamp
}

export enum MessageStatus {
  SENT = "SENT",
  DELIVERED = "DELIVERED",
  READ = "READ"
}
