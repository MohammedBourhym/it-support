import { Injectable, signal, inject, computed, effect } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, BehaviorSubject } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { Conversation } from '../models/conversation.model';
import { User } from '../models/user.model';
import { Client, IMessage } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { AuthService } from '../../features/auth/service/auth.service';
import { NotificationService } from './notification.service';
import { Message } from '../models/message.model';

interface ChatMessage {
  id?: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  content: string;
  timestamp: Date;
  type: 'text' | 'file' | 'user_joined' | 'user_left' | 'typing';
}

interface TypingIndicator {
  userId: string;
  userName: string;
  isTyping: boolean;
  conversationId: string;
}

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  private readonly API_URL = "http://localhost:4003/api/v1/chats";
  private readonly WS_URL = "http://localhost:4003/ws-chat";

  private authService = inject(AuthService);
  private notificationService = inject(NotificationService);

  // State management with signals
  private conversationsSignal = signal<Conversation[]>([]);
  private messagesSignal = signal<Map<string, ChatMessage[]>>(new Map());
  private typingUsersSignal = signal<Map<string, TypingIndicator[]>>(new Map());
  private connectionStatusSignal = signal<'disconnected' | 'connecting' | 'connected'>('disconnected');
  private activeConversationSignal = signal<string | null>(null);

  // Public readonly signals
  conversations = this.conversationsSignal.asReadonly();
  connectionStatus = this.connectionStatusSignal.asReadonly();
  activeConversation = this.activeConversationSignal.asReadonly();

  // Computed properties
  isConnected = computed(() => this.connectionStatus() === 'connected');
  currentUser = computed(() => this.authService.getCurrentUser());
  
  // Messages for active conversation
  activeMessages = computed(() => {
    const conversationId = this.activeConversation();
    return conversationId ? this.messagesSignal().get(conversationId) || [] : [];
  });

  // Typing indicators for active conversation
  activeTypingUsers = computed(() => {
    const conversationId = this.activeConversation();
    return conversationId ? this.typingUsersSignal().get(conversationId) || [] : [];
  });

  private stompClient!: Client;

  constructor(private http: HttpClient) {
    // Auto-connect when user changes
    effect(() => {
      const user = this.currentUser();
      if (user && this.connectionStatus() === 'disconnected') {
        this.connect();
      }
    });
  }

  // WebSocket Connection Management
  connect() {
    const user = this.currentUser();
    if (!user) {
      console.warn('Cannot connect: No authenticated user');
      return;
    }

    if (this.connectionStatus() !== 'disconnected') {
      console.log('Already connected or connecting');
      return;
    }

    console.log('🔗 Setting up WebSocket connection...');
    this.connectionStatusSignal.set('connecting');
    
    this.stompClient = new Client({
      webSocketFactory: () => {
        console.log(`🌐 Creating SockJS connection to: ${this.WS_URL}`);
        return new SockJS(this.WS_URL);
      },
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      debug: (msg) => console.log('📡 STOMP Debug:', msg),
      
      onConnect: (frame) => {
        console.log("✅ Successfully connected to WebSocket!");
        this.connectionStatusSignal.set('connected');
        this.onWebSocketConnected();
      },
      
      onStompError: (frame) => {
        console.error("❌ STOMP Broker error:", frame.headers['message']);
        this.connectionStatusSignal.set('disconnected');
        this.notificationService.error(
          'Connection Error',
          'Failed to connect to chat service. Please refresh the page.'
        );
      },
      
      onWebSocketClose: (event) => {
        console.log("🔌 WebSocket connection closed:", event);
        this.connectionStatusSignal.set('disconnected');
      },
      
      onWebSocketError: (error) => {
        console.error("❌ WebSocket error:", error);
        this.connectionStatusSignal.set('disconnected');
      }
    });

    this.stompClient.activate();
  }

  private onWebSocketConnected() {
    console.log('🎉 WebSocket connected successfully!');
    const user = this.currentUser();
    console.log('👤 User info:', {
      username: user?.fullName,
      email: user?.email
    });
  }

  // Message Sending - Uses REST API with multipart/form-data support
  sendMessage(conversationId: string, content: string, attachments?: File[]): Observable<Message> {
    const user = this.currentUser();
    if (!user) {
      console.warn('Cannot send message: No authenticated user');
      return throwError(() => new Error('No authenticated user'));
    }

    console.log('📤 Sending message via REST API:', { conversationId, senderId: user.id, content, attachments: attachments?.length });

    // Create FormData for multipart/form-data request
    const formData = new FormData();
    formData.append('conversationId', conversationId);
    formData.append('senderId', user.id || '');
    formData.append('content', content);

    // Add attachments if provided
    if (attachments && attachments.length > 0) {
      attachments.forEach(file => {
        formData.append('attachments', file, file.name);
      });
    }

    return this.http.post<Message>(
      'http://localhost:4003/api/messages',
      formData
    ).pipe(
      tap((message) => {
        console.log('✅ Message sent successfully:', message);
        // Message will be received via WebSocket subscription
      }),
      catchError((error) => {
        console.error('❌ Error sending message:', error);
        this.notificationService.error('Send Failed', 'Failed to send message. Please try again.');
        return throwError(() => error);
      })
    );
  }

  // Typing Indicators
  sendTypingIndicator(conversationId: string, isTyping: boolean) {
    if (!this.isConnected()) return;

    const user = this.currentUser();
    if (!user) return;

    const indicator = {
      userId: user.id || '',
      userName: user.fullName || user.email || 'Unknown User',
      isTyping: isTyping.toString()
    };

    try {
      this.stompClient.publish({
        destination: `/app/chat.typing/${conversationId}`,
        body: JSON.stringify(indicator)
      });
    } catch (error) {
      console.error('❌ Error sending typing indicator:', error);
    }
  }

  // Conversation Management
  joinConversation(conversationId: string) {
    if (!this.isConnected()) {
      console.warn('⚠️ Cannot join conversation: WebSocket not connected');
      // Still set as active to allow REST API messaging
      this.activeConversationSignal.set(conversationId);
      return;
    }

    console.log(`👥 Joining conversation: ${conversationId}`);
    this.activeConversationSignal.set(conversationId);

    // Subscribe to conversation messages
    this.stompClient.subscribe(`/topic/conversation/${conversationId}`, (msg: IMessage) => {
      try {
        const message = JSON.parse(msg.body);
        console.log('💬 Received WebSocket message:', message);
        console.log('📊 Message details:', {
          id: message.id,
          conversationId: message.conversationId,
          senderId: message.senderId,
          type: message.type,
          hasContent: !!message.content
        });
        
        // Handle different message types
        if (message.type === 'USER_JOINED' || message.type === 'USER_LEFT') {
          console.log(`👤 User event: ${message.type}`, message);
          // Optionally show notification
        } else {
          // Regular chat message - ensure conversationId is set
          message.conversationId = conversationId;
          message.timestamp = new Date(message.createdAt || new Date());
          
          console.log('➕ Adding message to map for conversation:', conversationId);
          this.addMessageToMap(message);
          console.log('📦 Messages map updated. Current messages count:', this.messagesSignal().get(conversationId)?.length || 0);
        }
      } catch (error) {
        console.error('❌ Error parsing message:', error);
      }
    });

    // Subscribe to typing indicators
    this.stompClient.subscribe(`/topic/conversation/${conversationId}/typing`, (msg: IMessage) => {
      try {
        const typingIndicator = JSON.parse(msg.body) as TypingIndicator;
        console.log('✏️ Typing indicator:', typingIndicator);
        this.addTypingIndicator(typingIndicator);
      } catch (error) {
        console.error('❌ Error parsing typing indicator:', error);
      }
    });

    // Send join notification via WebSocket
    const user = this.currentUser();
    if (user) {
      try {
        this.stompClient.publish({
          destination: `/app/chat.addUser/${conversationId}`,
          body: JSON.stringify({
            userId: user.id,
            userName: user.fullName || user.email
          })
        });
      } catch (error) {
        console.error('❌ Error sending join notification:', error);
      }
    }
  }

  private addMessageToMap(message: ChatMessage) {
    this.messagesSignal.update((prev) => {
      const updated = new Map(prev);
      const messages = updated.get(message.conversationId) || [];
      updated.set(message.conversationId, [...messages, message]);
      return updated;
    });
  }

  private addTypingIndicator(indicator: TypingIndicator) {
    this.typingUsersSignal.update((prev) => {
      const updated = new Map(prev);
      const indicators = updated.get(indicator.conversationId) || [];
      if (indicator.isTyping) {
        // Add or update typing indicator
        updated.set(indicator.conversationId, [
          ...indicators.filter((i) => i.userId !== indicator.userId),
          indicator
        ]);
      } else {
        // Remove typing indicator
        updated.set(indicator.conversationId, indicators.filter((i) => i.userId !== indicator.userId));
      }
      return updated;
    });
  }

  leaveConversation(conversationId: string) {
    console.log(`🚪 Leaving conversation: ${conversationId}`);
    this.activeConversationSignal.set(null);

    if (!this.isConnected()) {
      console.warn('Cannot send leave notification: Not connected');
      return;
    }

    // Send leave notification
    const user = this.currentUser();
    if (user) {
      try {
        this.stompClient.publish({
          destination: `/app/chat.removeUser/${conversationId}`,
          body: JSON.stringify({
            userId: user.id,
            userName: user.fullName || user.email
          })
        });
      } catch (error) {
        console.error('❌ Error sending leave notification:', error);
      }
    }

    // Unsubscribe from conversation messages and typing indicators
    try {
      this.stompClient.unsubscribe(`/topic/conversation/${conversationId}`);
      this.stompClient.unsubscribe(`/topic/conversation/${conversationId}/typing`);
    } catch (error) {
      console.error('❌ Error unsubscribing:', error);
    }
  }

  disconnect() {
    if (this.stompClient && this.stompClient.active) {
      console.log('🔌 Disconnecting from WebSocket...');
      this.stompClient.deactivate();
      this.connectionStatusSignal.set('disconnected');
    }
  }

  getConnectionStatus() {
    return this.isConnected();
  }

  createConversation(conversation: Partial<Conversation>): Observable<Conversation> {
    return this.http.post<Conversation>(this.API_URL, conversation).pipe(
      tap(newConversation => {
        const currentConversations = this.conversationsSignal();
        this.conversationsSignal.set([...currentConversations, newConversation]);
      }),
      catchError(this.handleError)
    );
  }

  addParticipantToConversation(conversationId: string, participant: Partial<User>): Observable<Partial<User>> {
    return this.http.post(`${this.API_URL}/${conversationId}/participants`, participant).pipe(
      tap(updatedConversation => {
        const currentConversations = this.conversationsSignal();
        const updatedConversations = currentConversations.map(c =>
          c.id === conversationId ? { ...c, ...updatedConversation } : c
        );
        this.conversationsSignal.set(updatedConversations);
      }),
      catchError(this.handleError)
    );
  }

  getConversationByTicket(ticketId: string): Observable<Conversation> {
    return this.http.get<Conversation>(`${this.API_URL}/conversations/ticket/${ticketId}`)
        .pipe(
            catchError(this.handleError)
        );
  }

  getAllConversations(): Observable<Conversation[]> {
    return this.http.get<Conversation[]>(`${this.API_URL}/conversations`).pipe(
        tap(conversations => this.conversationsSignal.set(conversations)),
        catchError(this.handleError)
    );
  }

  getUserConversations(userId: string): Observable<Conversation[]> {
    return this.http.get<Conversation[]>(`${this.API_URL}/conversations/${userId}`)
        .pipe(
            tap(conversations => this.conversationsSignal.set(conversations)),
            catchError(this.handleError)
        );
  }


  getConversationMessages(conversationId: string): Observable<Message[]> {
    return this.http.get<Message[]>(`http://localhost:4003/api/messages/conversation/${conversationId}`).pipe(
      tap((messages) => {
        console.log(`📨 Loaded ${messages.length} messages for conversation ${conversationId}`);
        // Optionally update messages signal
        if (messages.length > 0) {
          this.messagesSignal.update((prev) => {
            const updated = new Map(prev);
            const chatMessages = messages.map(msg => ({
              id: msg.id?.toString(),
              conversationId: conversationId,
              senderId: msg.senderId,
              senderName: msg.senderId, // You may want to fetch user names
              content: msg.content,
              timestamp: new Date(msg.createdAt),
              type: 'text' as const
            }));
            updated.set(conversationId, chatMessages);
            return updated;
          });
        }
      }),
      catchError(this.handleError)
    );
  }

  private handleError(error: HttpErrorResponse) {
    let errorMsg = 'An unknown error occurred!';

    if (error.error instanceof ErrorEvent) {
        errorMsg = `Client Error: ${error.error.message}`;
    } else {
        errorMsg = `Server Error ${error.status}: ${error.message}`;
    }

    console.error('[ChatService] Error:', errorMsg);
    return throwError(() => errorMsg);
  }
}
