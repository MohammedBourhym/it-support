import { Component, output, inject, signal, computed, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { matSearchOutline } from '@ng-icons/material-icons/outline';
import { TicketService } from '../../../shared/services/ticket.service';
import { Ticket } from '../../../shared/models/ticket.model';
import { ChatService } from '../../../shared/services/chat.service';
import { AuthService } from '../../auth/service/auth.service';
import { NotificationService } from '../../../shared/services/notification.service';
import { Conversation } from '../../../shared/models/conversation.model';

@Component({
  selector: 'app-conversation-list',
  standalone: true,
  imports: [CommonModule, NgIcon],
  templateUrl: 'conversation-list.component.html',
  viewProviders: [provideIcons({ matSearchOutline })]
})
export class ConversationListComponent implements OnInit {
  isLoading = signal(false)
  searchTerm = signal('');
  conversationsTickets = signal<Ticket[]>([])
  conversations = signal<Conversation[]>([])
  @Output() conversationSelected = new EventEmitter<any>();

  constructor(private chatService: ChatService, private authService: AuthService, private ticketService: TicketService, private notificationService: NotificationService) {

  }

  ngOnInit(): void {
    console.log('🚀 ConversationListComponent initialized');
    console.log('👤 Current user:', this.authService.getCurrentUser());
    console.log('🔑 User role:', this.authService.getCurrentUser()?.role);
    console.log('🛡️ Has admin role:', this.authService.hasRole("admin"));

    this.loadConversationsTickets()
  
  }

  loadConversationsTickets() {

    this.isLoading.set(true)
    let conversationObservable;

    if (this.authService.hasRole("admin")) {
      conversationObservable = this.ticketService.getAll();
    } else {
      const userId = this.authService.getCurrentUser()!.id;
      if (this.authService.hasRole("agent")) {
        conversationObservable = this.ticketService.getByAgentId(userId);
      } else {
        conversationObservable = this.ticketService.getByCustomerId(userId);
      }
    }

    conversationObservable!.subscribe({
      next: (tickets: Ticket[]) => {

        this.conversationsTickets.set(tickets);
        this.isLoading.set(false);
      },
      error: (error: any) => {
        console.error('❌ Error loading tickets:', error);
        console.error('🔍 Error details:', {
          message: error.message,
          status: error.status,
          url: error.url
        });
        this.isLoading.set(false);
        this.notificationService.error(
          'Error Loading Tickets',
          'Failed to load tickets. Please refresh the page.'
        );
      }
    })
  }

  loadConversations() {
    console.log('💬 Loading conversations...');
    console.log('🔍 User role check for conversations:', this.authService.hasRole("admin") ? 'Admin - loading all conversations' : 'User - loading user conversations');

    let conversationObservable;

    if (this.authService.hasRole("admin")) {
      console.log('🌐 Loading all conversations (admin access)');
      conversationObservable = this.chatService.getAllConversations()
    } else {
      const userId = this.authService.getCurrentUser()?.id!;
      console.log('👤 Loading conversations for user ID:', userId);
      conversationObservable = this.chatService.getUserConversations(userId);
    }

    conversationObservable.subscribe({
      next: (conversation: Conversation[]) => {
        console.log('✅ Conversations loaded successfully:', conversation.length, 'conversations');
        console.log('💬 Conversations data:', conversation);
        this.conversations.set(conversation);
        this.isLoading.set(false);
      },
      error: (error: any) => {
        console.error('❌ Error loading conversations:', error);
        console.error('🔍 Conversation error details:', {
          message: error.message,
          status: error.status,
          url: error.url
        });
        this.isLoading.set(false);
        this.notificationService.error(
          'Error Loading Conversations',
          'Failed to load conversations. Please refresh the page.'
        );
      }
    })
  }

  filtredConversations = computed(() => {


    const tickets = this.conversationsTickets()
    const search = this.searchTerm().toLowerCase();

    const filtered = tickets.filter(ticket => {
      const matchesSearch = !search ||
        ticket.title.toLowerCase().includes(search) ||
        ticket.description.toLowerCase().includes(search) ||
        ticket.id.toLowerCase().includes(search)

      return matchesSearch
    });


    return filtered;
  })


  onSearch(event: Event) {
    const target = event.target as HTMLInputElement;
    const searchValue = target.value;


    this.searchTerm.set(searchValue);

  }


  getStatusClass(status: string): string {

    const classes = {
      'OPEN': 'bg-blue-100 text-blue-800',
      'IN_PROGRESS': 'bg-yellow-100 text-yellow-800',
      'PENDING': 'bg-orange-100 text-orange-800',
      'RESOLVED': 'bg-green-100 text-green-800',
      'CLOSED': 'bg-gray-100 text-gray-800'
    };
    const result = classes[status as keyof typeof classes] || 'bg-gray-100 text-gray-800';

    return result;
  }

  getPriorityClass(priority: string): string {

    const classes = {
      'LOW': 'bg-green-100 text-green-800',
      'MEDIUM': 'bg-yellow-100 text-yellow-800',
      'HIGH': 'bg-orange-100 text-orange-800',
      'URGENT': 'bg-red-100 text-red-800'
    };
    const result = classes[priority as keyof typeof classes] || 'bg-gray-100 text-gray-800';

    return result;
  }

  getImpactClass(impact: string): string {

    const classes = {
      'INDIVIDUAL': 'bg-blue-100 text-blue-800',
      'DEPARTMENT': 'bg-purple-100 text-purple-800',
      'ORGANIZATION': 'bg-red-100 text-red-800'
    };
    const result = classes[impact as keyof typeof classes] || 'bg-gray-100 text-gray-800';
    return result;
  }


  selectConversation(conversation: Ticket) {
    this.conversationSelected.emit(conversation);
  }
}
