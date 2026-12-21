import { Component, inject, output, input, signal, computed, Input, OnInit, OnChanges, SimpleChanges, OnDestroy, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { Editor, NgxEditorModule, Toolbar } from "ngx-editor";
import {
  matArrowBackOutline,
  matSendOutline,
  matAttachFileOutline,
  matMoreVertOutline,
  matFormatAlignLeftOutline,
  matFormatAlignCenterOutline,
  matFormatAlignRightOutline,
  matFormatListBulletedOutline,
  matFormatListNumberedOutline
} from '@ng-icons/material-icons/outline';
import { TicketService } from '../../../shared/services/ticket.service';
import { Conversation } from '../../../shared/models/conversation.model';
import { Ticket } from '../../../shared/models/ticket.model';
import { ChatService } from '../../../shared/services/chat.service';
import { NotificationService } from '../../../shared/services/notification.service';
import { Message, MessageStatus } from '../../../shared/models/message.model';
import { UserService } from '../../../shared/services/user.service';
import { User } from '../../../shared/models/user.model';
import { AuthService } from '../../auth/service/auth.service';
import { forkJoin, of } from 'rxjs';


@Component({
  selector: 'app-chat-window',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgxEditorModule],
  templateUrl: './chat-window.component.html',
  styles: [`
    /* Fix list styling in messages */
    .prose ul,
    .prose ol {
      margin: 0.5em 0;
      padding-left: 1.5em;
    }

    /* Fix paragraph spacing */
    .prose p {
      margin: 0.5em 0;
    }

    .prose p:first-child {
      margin-top: 0;
    }

    .prose p:last-child {
      margin-bottom: 0;
    }

    /* Remove ngx-editor borders and styling */
    ::ng-deep .NgxEditor {
      border: none !important;
    }

    ::ng-deep .NgxEditor__Content {
      border: none !important;
      box-shadow: none !important;
    }

    ::ng-deep .NgxEditor__Wrapper {
      border: none !important;
    }

    ::ng-deep .ProseMirror {
      border: none !important;
      outline: none !important;
      min-height: 20px;
      max-height: 40px;
      overflow-y: auto;
    }

    ::ng-deep .NgxEditor__MenuBar {
      border: none !important;
   
    }
  `],
  providers: [provideIcons({
    matArrowBackOutline,
    matSendOutline,
    matAttachFileOutline,
    matMoreVertOutline,
    matFormatAlignLeftOutline,
    matFormatAlignCenterOutline,
    matFormatAlignRightOutline,
    matFormatListBulletedOutline,
    matFormatListNumberedOutline
  })]
})
export class ChatWindowComponent implements OnInit, OnChanges, OnDestroy {
  editor!: Editor;
  @Input() conversationTicket?: Ticket;

  // Message form control bound to ngx-editor (disabled until conversation active)
  messageControl = new FormControl({ value: '', disabled: true });

    toolbar: Toolbar = [
    ['bold', 'italic', 'underline'],
    ['bullet_list', 'ordered_list'],
    ['link','image'],
    ['align_left', 'align_center', 'align_right'],
  ];

  conversation = signal<Conversation | undefined>(undefined);
  messages = signal<Message[]>([]);
  isLoading = signal(false);
  
  // File attachment support
  selectedFiles = signal<File[]>([]);
  filePreviews = signal<Array<{name: string, size: number, type: string}>>([]);
  
  // User data cache
  usersMap = signal<Map<string, User>>(new Map());

  // Computed property to check if conversation is active
  isConversationActive = computed(() => {
    const conv = this.conversation();
    return conv?.active ?? false;
  });

  constructor(
    private chatService: ChatService,
    private notificationService: NotificationService,
    private userService: UserService,
    private authService: AuthService
  ) {
    // Listen to WebSocket messages for active conversation
    effect(() => {
      const activeMessages = this.chatService.activeMessages();
      const conversationId = this.conversation()?.id;
      
      console.log('🔄 Effect triggered - activeMessages:', activeMessages.length, 'conversationId:', conversationId);
      
      if (!conversationId) {
        console.log('⚠️ No conversation ID, skipping message processing');
        return;
      }
      
      if (activeMessages.length === 0) {
        console.log('📭 No active messages yet');
        return;
      }
      
      console.log('📨 Processing WebSocket messages:', activeMessages.length);
      console.log('📨 First message sample:', activeMessages[0]);
      
      // Convert ChatMessage format to Message format
      const messages: Message[] = activeMessages.map(msg => ({
        id: parseInt(msg.id || '0'),
        conversationId: typeof conversationId === 'string' ? parseInt(conversationId) : conversationId,
        senderId: msg.senderId,
        content: msg.content,
        status: MessageStatus.SENT,
        createdAt: msg.timestamp.toISOString(),
        attachments: []
      }));
      
      // Merge with existing messages (avoid duplicates)
      const currentMessages = this.messages();
      console.log('📊 Current messages count:', currentMessages.length);
      console.log('📊 WebSocket messages count:', messages.length);
      
      const existingIds = new Set(currentMessages.map(m => m.id));
      const newMessages = messages.filter(m => !existingIds.has(m.id));
      
      console.log('✨ New messages to add:', newMessages.length);
      
      if (newMessages.length > 0) {
        console.log('➕ Adding new messages to UI');
        this.messages.update(current => [...current, ...newMessages]);
        this.loadUsersForMessages(newMessages);
      } else {
        console.log('ℹ️ No new messages to add (all duplicates)');
      }
    });
  }

  ngOnInit(): void {
    this.editor = new Editor();
    console.log('🚀 ChatWindowComponent initialized');
    console.log('📋 Initial conversationTicket:', this.conversationTicket);

    // Load conversation if ticket is already available
    if (this.conversationTicket && this.conversationTicket.id) {
      console.log('✅ Initial ticket found, loading conversation...');
      this.loadConversation();
    }

  // react to conversation active state to enable/disable editor
  // since conversation is a signal, we can watch it via setInterval-ish or rely on loadConversation to set messageControl
  }

  ngOnChanges(changes: SimpleChanges): void {
    // This will be called whenever conversationTicket input changes
    if (changes['conversationTicket']) {
      const newTicket = changes['conversationTicket'].currentValue;
      const previousTicket = changes['conversationTicket'].previousValue;

      console.log('🔄 Conversation ticket input changed!');
      console.log('📋 Previous ticket:', previousTicket);
      console.log('🆕 New ticket:', newTicket);

      if (newTicket && newTicket.id) {
        console.log('✅ Valid ticket received, loading conversation...');
        this.loadConversation();
      } else if (!newTicket) {
        console.log('❌ No ticket provided, clearing conversation');
        this.conversation.set(undefined);
        this.messages.set([]);
        // disable editor when no conversation
        this.messageControl.disable({emitEvent: false});
      }
    }
  }

  getPlainTextLength(): number {
    const v = this.messageControl.value;
    if (!v) return 0;
    if (typeof v !== 'string') return 0;
    // strip HTML tags
    return v.replace(/<[^>]+>/g, '').length;
  }

  ngOnDestroy(): void {
    this.editor!.destroy();
    
    // Leave conversation when component is destroyed
    const convId = this.conversation()?.id;
    if (convId) {
      console.log('🧹 Cleaning up: leaving conversation', convId);
      this.chatService.leaveConversation(convId.toString());
    }
  }

  // Send message from ngx-editor content with optional attachments
  sendMessage() {
    if (!this.isConversationActive()) {
      console.warn('⚠️ Cannot send message: conversation is not active');
      return;
    }

    const content = this.messageControl.value;
    const files = this.selectedFiles();
    
    // Need either content or files
    if ((!content || (typeof content === 'string' && content.trim() === '')) && files.length === 0) {
      console.warn('⚠️ Message content and attachments are empty');
      return;
    }

    console.log('📤 Sending message:', { content, filesCount: files.length });

    const convId = this.conversation()?.id;
    if (!convId) {
      console.warn('⚠️ No conversation id available to send message');
      return;
    }

    // Send message via REST API with optional attachments
    this.chatService.sendMessage(convId.toString(), content || '', files.length > 0 ? files : undefined).subscribe({
      next: (message) => {
        console.log('✅ Message sent successfully:', message);
        
        // Don't add message locally - it will be received via WebSocket
        // This prevents duplicate messages on sender's UI
        
        // Clear editor and files after send
        this.messageControl.setValue('');
        this.selectedFiles.set([]);
        this.filePreviews.set([]);
      },
      error: (error) => {
        console.error('❌ Error sending message:', error);
        this.notificationService.error(
          'Send Failed',
          'Failed to send message. Please try again.'
        );
      }
    });
  }


  loadConversation() {
    if (!this.conversationTicket?.id) {
      console.warn('⚠️ No conversation ticket ID available');
      return;
    }

    console.log('📡 Loading conversation for ticket:', this.conversationTicket.id);
    this.isLoading.set(true);

    this.chatService.getConversationByTicket(this.conversationTicket.id).subscribe({
      next: (conversation: Conversation) => {
        console.log('✅ Conversation loaded successfully:', conversation);
        console.log('📊 Conversation details:', {
          id: conversation.id,
          name: conversation.name,
          active: conversation.active,
          messagesCount: conversation.messages?.length || 0,
          createdAt: conversation.createdAt,
          updatedAt: conversation.updatedAt
        });

        this.conversation.set(conversation);
        this.isLoading.set(false);

        // enable/disable editor based on conversation active state
        if (conversation.active) {
          this.messageControl.enable({emitEvent: false});
        } else {
          this.messageControl.disable({emitEvent: false});
        }

        // Set messages if they exist in the conversation
        if (conversation.messages && Array.isArray(conversation.messages)) {
          console.log('💬 Messages found:', conversation.messages.length);
          this.messages.set(conversation.messages);

          // Load user data for message senders
          this.loadUsersForMessages(conversation.messages);

          // Log each message for debugging
          conversation.messages.forEach((message, index) => {
            console.log(`📨 Message ${index + 1}:`, {
              id: message.id,
              senderId: message.senderId,
              content: message.content?.substring(0, 50) + '...',
              status: message.status,
              createdAt: message.createdAt
            });
          });
        } else {
          console.log('📭 No messages found in conversation');
          this.messages.set([]);
        }

        // Join the conversation via WebSocket to receive real-time messages
        if (conversation.id) {
          console.log('🔗 Joining conversation for real-time updates...');
          this.chatService.joinConversation(conversation.id.toString());
        }
      },
      error: (error: any) => {
        console.error('❌ Error loading conversation:', error);
        this.isLoading.set(false);
        this.notificationService.error(
          'Error Loading Conversation',
          'Failed to load conversation. Please try again.'
        );
      }
    });
  }

  // Helper method to determine if message is from current user
  isOwnMessage(message: Message): boolean {
    const currentUser = this.authService.getCurrentUser();
    return currentUser?.id === message.senderId;
  }

  // Helper method to format timestamp
  formatMessageTime(timestamp: string): string {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  // Helper method to get sender name or ID
  getSenderDisplayName(senderId: string): string {
    const user = this.usersMap().get(senderId);
    return user?.fullName || user?.email || 'Unknown User';
  }

  // Helper method to get sender avatar URL
  getSenderAvatar(senderId: string): string {
    const user = this.usersMap().get(senderId);
    if (user?.avatar) {
      return user.avatar;
    }
    // Fallback to Dicebear API
    const name = user?.fullName || user?.email || senderId;
    return `https://api.dicebear.com/9.x/adventurer-neutral/svg?seed=${encodeURIComponent(name)}`;
  }

  // Load user data for all message senders
  private loadUsersForMessages(messages: Message[]) {
    const userIds = [...new Set(messages.map(m => m.senderId))];
    const usersToFetch = userIds.filter(id => !this.usersMap().has(id));

    if (usersToFetch.length === 0) {
      return; // All users already loaded
    }

    console.log('📥 Loading user data for:', usersToFetch);

    const userRequests = usersToFetch.map(userId => 
      this.userService.getById(userId).pipe(
        // If user not found, return a default user object
        // catchError(() => of({ id: userId, fullName: 'Unknown User', email: '', role: '' } as User))
      )
    );

    forkJoin(userRequests).subscribe({
      next: (users) => {
        const updatedMap = new Map(this.usersMap());
        users.forEach(user => {
          if (user && user.id) {
            updatedMap.set(user.id, user);
          }
        });
        this.usersMap.set(updatedMap);
        console.log('✅ User data loaded:', users.length);
      },
      error: (error) => {
        console.error('❌ Error loading users:', error);
      }
    });
  }

  

  // Character counter
  updateCharacterCount(event: Event) {
    const target = event.target as HTMLElement;
    const text = target.innerText || target.textContent || '';
    const counter = document.querySelector('.character-counter');
    if (counter) {
      counter.textContent = `${text.length}/2000`;
    }
  }

  // Handle file upload with validation
  onFileSelected(event: Event) {
    if (!this.isConversationActive()) {
      console.warn('⚠️ Cannot upload files: conversation is not active');
      this.notificationService.error('Conversation Inactive', 'Cannot upload files to inactive conversation.');
      return;
    }

    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) {
      return;
    }

    const files = Array.from(input.files);
    const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
    const currentFiles = this.selectedFiles();

    // Validate each file
    const validFiles: File[] = [];
    const previews = this.filePreviews();

    for (const file of files) {
      if (file.size > MAX_FILE_SIZE) {
        this.notificationService.error(
          'File Too Large',
          `${file.name} exceeds 10MB limit.`
        );
        continue;
      }

      validFiles.push(file);
      previews.push({
        name: file.name,
        size: file.size,
        type: file.type
      });
    }

    if (validFiles.length > 0) {
      this.selectedFiles.set([...currentFiles, ...validFiles]);
      this.filePreviews.set(previews);
      console.log('📎 Selected files:', validFiles.length);
    }

    // Reset input to allow selecting same file again
    input.value = '';
  }

  // Remove file from selection
  removeFile(index: number) {
    const files = this.selectedFiles();
    const previews = this.filePreviews();
    
    this.selectedFiles.set(files.filter((_, i) => i !== index));
    this.filePreviews.set(previews.filter((_, i) => i !== index));
  }

  
  // Attachment helper methods
  downloadAttachment(attachment: any) {
    console.log('📎 Downloading attachment:', attachment.fileName);
    // Open the file URL in a new tab/window to download or view
    window.open(attachment.fileUrl, '_blank');
  }

  formatFileSize(bytes?: number): string {
    if (!bytes) return 'Unknown size';

    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 Bytes';

    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    const size = bytes / Math.pow(1024, i);

    return Math.round(size * 100) / 100 + ' ' + sizes[i];
  }

  getFileIcon(fileType: string): string {
    if (fileType.startsWith('image/')) return 'image';
    if (fileType === 'application/pdf') return 'pdf';
    if (fileType.includes('word') || fileType.includes('document')) return 'document';
    if (fileType.includes('excel') || fileType.includes('spreadsheet')) return 'spreadsheet';
    if (fileType.includes('powerpoint') || fileType.includes('presentation')) return 'presentation';
    if (fileType.startsWith('video/')) return 'video';
    if (fileType.startsWith('audio/')) return 'audio';
    return 'file';
  }
}
