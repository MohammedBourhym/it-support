import { Component, signal, OnInit, OnDestroy, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ConversationListComponent } from "./conversation-list/conversation-list.component";
import { ChatWindowComponent } from "./chat-window/chat-window.component";
import { ChatService } from '../../shared/services/chat.service';
import { Ticket } from '../../shared/models/ticket.model';


@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, ConversationListComponent, ChatWindowComponent],
  templateUrl: './chat.page.html'
})
export class ChatComponent implements OnInit, OnDestroy {
  private chatService = inject(ChatService);

  // Fix: Use signal with proper type
  selectedConversation = signal<Ticket | undefined>(undefined);

  isConnected = computed(() => this.chatService.isConnected());
  connectionStatus = computed(() => this.chatService.connectionStatus());
  conversations = computed(() => this.chatService.conversations());

  ngOnInit() {
    console.log('🚀 ChatComponent initialized - Connecting to WebSocket...');
    this.connectToWebSocket();
    this.monitorConnection();
  
  }

  ngOnDestroy() {
    console.log('🔌 ChatComponent destroyed - Disconnecting WebSocket...');
    this.chatService.disconnect();
  }

  private connectToWebSocket() {
    try {
      console.log('🔗 Attempting to connect to WebSocket...');
      this.chatService.connect();
    
      console.log('✅ WebSocket connection initiated');
    } catch (error) {
      console.error('❌ Failed to connect to WebSocket:', error);
     
    }
  }


  private monitorConnection() {
    // Monitor connection status changes
    const status = this.connectionStatus();
    console.log('📡 Current connection status:', status);

    if (status === 'connected') {
      console.log('✅ WebSocket connected successfully!');
    } else if (status === 'connecting') {
      console.log('🔄 WebSocket connecting...');
    } else {
      console.log('🔌 WebSocket disconnected');
    }
  }


  onConversationSelected(conversation: Ticket) {
    console.log('💬 Conversation selected:', conversation);
    this.selectedConversation.set(conversation);

    // Join the conversation via WebSocket
    if (conversation.id) {
      this.chatService.joinConversation(conversation.id);
    }
  }


  // Test methods for debugging
  reconnect() {
    console.log('🔄 Manual reconnection triggered');
    this.chatService.connect();
  }

  testSendMessage() {
    const conversation = this.selectedConversation();
    if (conversation?.id && this.isConnected()) {
      console.log('📤 Testing message send...');
      // Add test message logic here
    } else {
      console.warn('Cannot send test message: No conversation or not connected');
    }
  }
}
