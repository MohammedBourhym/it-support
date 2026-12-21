import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { AgentService } from '../../../shared/services/agent.service';
import { TicketService } from '../../../shared/services/ticket.service';
import { UserService } from '../../../shared/services/user.service';
import { Ticket, EnrichedTicket } from '../../../shared/models/ticket.model';
import { User } from '../../../shared/models/user.model';

interface ChatMessage {
  role: 'user' | 'agent';
  content: string;
  timestamp: Date;
}

interface TaskHistory {
  action: string;
  timestamp: Date;
  type: 'success' | 'info' | 'warning';
}

@Component({
  selector: 'app-tickets-overview',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './tickets-overview.component.html',
})
export class TicketsOverviewComponent implements OnInit {
  tickets = signal<EnrichedTicket[]>([]);
  isLoading = signal(false);
  chatMessages = signal<ChatMessage[]>([
    {
      role: 'agent',
      content: 'Hello! I\'m your AI assistant. How can I help you with ticket management today?',
      timestamp: new Date()
    }
  ]);
  taskHistory = signal<TaskHistory[]>([
    { action: 'Dashboard loaded successfully', timestamp: new Date(), type: 'success' },
    { action: 'Fetching latest ticket data...', timestamp: new Date(), type: 'info' }
  ]);
  
  userMessage = '';
  
  // Computed statistics
  totalTickets = computed(() => this.tickets().length);
  openTickets = computed(() => 
    this.tickets().filter(t => t.status === 'OPEN').length
  );
  inProgressTickets = computed(() => 
    this.tickets().filter(t => t.status === 'IN_PROGRESS').length
  );
  closedTickets = computed(() => 
    this.tickets().filter(t => t.status === 'CLOSED').length
  );
  resolvedToday = computed(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return this.tickets().filter(t => {
      const updatedAt = new Date(t.updatedAt);
      return t.status === 'CLOSED' && updatedAt >= today;
    }).length;
  });
  
  highPriorityTickets = computed(() => 
    this.tickets().filter(t => t.priority === 'HIGH' || t.priority === 'URGENT').length
  );

  constructor(
    private agentService: AgentService,
    private ticketService: TicketService,
    private userService: UserService
  ) { }

  ngOnInit(): void {
    this.loadTickets();
  }

  loadTickets(): void {
    this.isLoading.set(true);
    this.ticketService.getAll().subscribe({
      next: (tickets) => {
        // Collect all unique agent IDs
        const agentIds = new Set<string>();
        tickets.forEach(ticket => {
          const assignedTo = ticket.assignedTo || (ticket as any).agentsId || [];
          if (assignedTo && assignedTo.length > 0) {
            assignedTo.forEach((agentId: string) => agentIds.add(agentId));
          }
        });

        // Fetch all agents
        if (agentIds.size > 0) {
          const agentRequests = Array.from(agentIds).map(agentId =>
            this.userService.getById(agentId).pipe(
              catchError(() => of(null))
            )
          );

          forkJoin(agentRequests).subscribe({
            next: (agents) => {
              // Create agent map
              const agentMap = new Map<string, User>();
              agents.forEach(agent => {
                if (agent) {
                  agentMap.set(agent.id, agent);
                }
              });

              // Enrich tickets with agent data
              const enriched: EnrichedTicket[] = tickets.map(ticket => {
                const agentIds = ticket.assignedTo || (ticket as any).agentsId || [];
                const agentsList = agentIds
                  .map((agentId: string) => agentMap.get(agentId))
                  .filter((agent): agent is User => agent !== undefined);

                return {
                  ...ticket,
                  assignedTo: agentIds,
                  agents: agentsList,
                  creator: 'Unknown',
                  company: { id: '', name: '', email: '', phone: '', website: '', location: '', logo: '', createdAt: '', updatedAt: '' }
                };
              });

              this.tickets.set(enriched);
              this.isLoading.set(false);
              this.addTaskHistory(
                `Loaded ${enriched.length} tickets with agent data`,
                'success'
              );
            },
            error: (error) => {
              console.error('Error loading agent data:', error);
              // Fallback without agent data
              const enriched: EnrichedTicket[] = tickets.map(ticket => ({
                ...ticket,
                assignedTo: ticket.assignedTo || (ticket as any).agentsId || [],
                agents: [],
                creator: 'Unknown',
                company: { id: '', name: '', email: '', phone: '', website: '', location: '', logo: '', createdAt: '', updatedAt: '' }
              }));
              this.tickets.set(enriched);
              this.isLoading.set(false);
              this.addTaskHistory('Loaded tickets (agent data unavailable)', 'warning');
            }
          });
        } else {
          // No agents to fetch
          const enriched: EnrichedTicket[] = tickets.map(ticket => ({
            ...ticket,
            assignedTo: [],
            agents: [],
            creator: 'Unknown',
            company: { id: '', name: '', email: '', phone: '', website: '', location: '', logo: '', createdAt: '', updatedAt: '' }
          }));
          this.tickets.set(enriched);
          this.isLoading.set(false);
          this.addTaskHistory(
            `Loaded ${enriched.length} tickets successfully`,
            'success'
          );
        }
      },
      error: (error) => {
        console.error('Error loading tickets:', error);
        this.isLoading.set(false);
        this.addTaskHistory('Failed to load tickets', 'warning');
      }
    });
  }

  sendMessage(): void {
    if (!this.userMessage.trim()) return;
    
    // Add user message
    const userMsg: ChatMessage = {
      role: 'user',
      content: this.userMessage,
      timestamp: new Date()
    };
    this.chatMessages.update(msgs => [...msgs, userMsg]);
    this.addTaskHistory(`User query: "${this.userMessage}"`, 'info');
    
    const query = this.userMessage;
    this.userMessage = '';
    
    // Send to AI agent
    this.agentService.chat(query).subscribe({
      next: (response) => {
        const agentMsg: ChatMessage = {
          role: 'agent',
          content: response.message || 'I processed your request.',
          timestamp: new Date()
        };
        this.chatMessages.update(msgs => [...msgs, agentMsg]);
        this.addTaskHistory('AI agent responded', 'success');
      },
      error: (error) => {
        console.error('Error sending message:', error);
        const errorMsg: ChatMessage = {
          role: 'agent',
          content: 'Sorry, I encountered an error processing your request.',
          timestamp: new Date()
        };
        this.chatMessages.update(msgs => [...msgs, errorMsg]);
        this.addTaskHistory('AI agent error', 'warning');
      }
    });
  }

  addTaskHistory(action: string, type: 'success' | 'info' | 'warning'): void {
    const task: TaskHistory = {
      action,
      timestamp: new Date(),
      type
    };
    this.taskHistory.update(history => [task, ...history].slice(0, 20)); // Keep last 20
  }

  getStatusBadgeClass(status: string): string {
    const classes: Record<string, string> = {
      'OPEN': 'bg-blue-100 text-blue-700',
      'IN_PROGRESS': 'bg-yellow-100 text-yellow-700',
      'CLOSED': 'bg-green-100 text-green-700'
    };
    return classes[status] || 'bg-gray-100 text-gray-700';
  }

  getPriorityBadgeClass(priority: string): string {
    const classes: Record<string, string> = {
      'LOW': 'bg-gray-100 text-gray-700',
      'MEDIUM': 'bg-blue-100 text-blue-700',
      'HIGH': 'bg-orange-100 text-orange-700',
      'URGENT': 'bg-red-100 text-red-700'
    };
    return classes[priority] || 'bg-gray-100 text-gray-700';
  }

  getImpactBadgeClass(impact: string): string {
    const classes: Record<string, string> = {
      'INDIVIDUAL': 'bg-green-100 text-green-700',
      'DEPARTMENT': 'bg-yellow-100 text-yellow-700',
      'ORGANIZATION': 'bg-red-100 text-red-700'
    };
    return classes[impact] || 'bg-gray-100 text-gray-700';
  }

  formatDate(date: string | Date): string {
    const d = new Date(date);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return d.toLocaleDateString();
  }

  getTaskHistoryIcon(type: string): string {
    const icons: Record<string, string> = {
      'success': '✓',
      'info': 'ⓘ',
      'warning': '⚠'
    };
    return icons[type] || 'ⓘ';
  }

  getTaskHistoryClass(type: string): string {
    const classes: Record<string, string> = {
      'success': 'bg-green-50 border-green-200',
      'info': 'bg-blue-50 border-blue-200',
      'warning': 'bg-yellow-50 border-yellow-200'
    };
    return classes[type] || 'bg-gray-50 border-gray-200';
  }

  getAgentNames(ticket: EnrichedTicket): string {
    if (!ticket.agents || ticket.agents.length === 0) {
      return 'Unassigned';
    }
    return ticket.agents.map(agent => agent.fullName).join(', ');
  }
}
