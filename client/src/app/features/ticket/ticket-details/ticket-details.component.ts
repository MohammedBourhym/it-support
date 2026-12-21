import { Component, Input, Output, EventEmitter, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { 
  matArrowBackOutline,
  matEditOutline,
  matDeleteOutline,
  matAttachFileOutline,
  matInfoOutline,
  matCloseOutline,
  matAddOutline,
  matPersonAddOutline
} from '@ng-icons/material-icons/outline';
import { EnrichedTicket, Ticket } from '../../../shared/models/ticket.model';
import { User } from '../../../shared/models/user.model';
import { UserService } from '../../../shared/services/user.service';
import { TicketService } from '../../../shared/services/ticket.service';
import { AuthService } from '../../auth/service/auth.service';
import { NotificationService } from '../../../shared/services/notification.service';

@Component({
  selector: 'app-ticket-details',
  standalone: true,
  imports: [CommonModule, NgIcon, FormsModule],
  templateUrl: './ticket-details.component.html',
  styles: ``,
  viewProviders: [
    provideIcons({
      matArrowBackOutline,
      matEditOutline,
      matDeleteOutline,
      matAttachFileOutline,
      matInfoOutline,
      matCloseOutline,
      matAddOutline,
      matPersonAddOutline
    })
  ]
})
export class TicketDetailsComponent {
  @Input() ticket?: EnrichedTicket;
  @Input() isOpen = false;
  
  @Output() ticketUpdated = new EventEmitter<EnrichedTicket>();
  @Output() ticketDeleted = new EventEmitter<string>();
  @Output() closeModal = new EventEmitter<void>();

    // Services
  private userService = inject(UserService);
  private ticketService = inject(TicketService);
  private authService = inject(AuthService);
  private notificationService = inject(NotificationService);

  // State
  isEditing = signal(false);
  availableAgents = signal<User[]>([]);
  selectedAgentId = signal('');
  showAgentAssignment = signal(false);
    showStatusDropdown = signal(false);

  ngOnInit() {
    this.loadAvailableAgents();
  }

  // Check if current user is admin
  isAdmin = computed(() => {
    return this.authService.hasRole('admin');
  });

  // Alternative method for admin check (keeping for backward compatibility)
  isAdminUser(): boolean {
    return this.authService.hasRole('admin');
  }

  toggleAgentAssignment() {
    this.showAgentAssignment.update(current => !current);
  }

  toggleStatusDropdown() {
    this.showStatusDropdown.update(current => !current);
  }

  closeStatusDropdown() {
    this.showStatusDropdown.set(false);
  }

  loadAvailableAgents() {
    // Load all agents (users with role 'agent')
    this.userService.getAll().subscribe({
      next: (users: User[]) => {
        const agents = users.filter(user => user.role?.toLowerCase() === 'agent');
        this.availableAgents.set(agents);
      },
      error: (error) => {
        console.error('Error loading agents:', error);
        this.notificationService.error(
          'Error Loading Agents',
          'Failed to load available agents'
        );
      }
    });
  }

  onClose() {
    this.closeModal.emit();
  }

  onEdit() {
    if (this.ticket) {
      this.isEditing.set(true);
    }
  }

  onDelete() {
    if (this.ticket && confirm('Are you sure you want to delete this ticket?')) {
      this.ticketService.deleteTicket(this.ticket.id).subscribe({
        next: () => {
          this.notificationService.success(
            'Ticket Deleted',
            `Ticket "${this.ticket!.title}" has been deleted successfully`
          );
          this.ticketDeleted.emit(this.ticket!.id);
          this.onClose();
        },
        error: (error) => {
          console.error('Error deleting ticket:', error);
          this.notificationService.error(
            'Delete Failed',
            'Failed to delete ticket. Please try again.'
          );
        }
      });
    }
  }

  // Agent management
  addAgent() {
    const agentId = this.selectedAgentId();
    if (!agentId || !this.ticket) return;

    const agent = this.availableAgents().find(a => a.id === agentId);
    if (!agent) return;

    // Check if agent is already assigned
    if (this.ticket.agents.some(a => a.id === agentId)) {
      this.notificationService.warning(
        'Agent Already Assigned',
        `${agent.fullName} is already assigned to this ticket`
      );
      return;
    }

    // Use TicketService to assign agent
    this.ticketService.assignTicketToAgent(this.ticket.id, agentId).subscribe({
      next: (updatedTicket) => {
        console.log('Agent assigned successfully:', updatedTicket);
        
        // Create enriched ticket with the agent data
        const enrichedTicket: EnrichedTicket = {
          ...updatedTicket,
          agents: [...this.ticket!.agents, agent],
          creator: this.ticket!.creator,
          company: this.ticket!.company
        };
        
        this.ticketUpdated.emit(enrichedTicket);
        this.selectedAgentId.set('');
        this.showAgentAssignment.set(false);
        
        this.notificationService.success(
          'Agent Assigned',
          `${agent.fullName} has been assigned to this ticket`
        );
      },
      error: (error) => {
        console.error('Error assigning agent:', error);
        this.notificationService.error(
          'Assignment Failed',
          'Failed to assign agent to ticket. Please try again.'
        );
      }
    });
  }

  removeAgent(agentId: string) {
    if (!this.ticket) return;

    const agent = this.ticket.agents.find(a => a.id === agentId);
    if (!agent) return;

    // Use TicketService to unassign agent
    this.ticketService.unassignTicketFromAgent(this.ticket.id, agentId).subscribe({
      next: (updatedTicket) => {
        console.log('Agent unassigned successfully:', updatedTicket);
        
        // Create enriched ticket without the removed agent
        const enrichedTicket: EnrichedTicket = {
          ...updatedTicket,
          agents: this.ticket!.agents.filter(a => a.id !== agentId),
          creator: this.ticket!.creator,
          company: this.ticket!.company
        };
        
        this.ticketUpdated.emit(enrichedTicket);
        
        this.notificationService.success(
          'Agent Unassigned',
          `${agent.fullName} has been removed from this ticket`
        );
      },
      error: (error) => {
        console.error('Error unassigning agent:', error);
        this.notificationService.error(
          'Unassignment Failed',
          'Failed to remove agent from ticket. Please try again.'
        );
      }
    });
  }

  // Get unassigned agents for dropdown
  unassignedAgents = computed(() => {
    if (!this.ticket) return this.availableAgents();
    const assignedIds = this.ticket.agents.map(agent => agent.id);
    return this.availableAgents().filter(agent => !assignedIds.includes(agent.id));
  });

  getStatusClass(status: string): string {
    const classes = {
      'OPEN': 'bg-blue-100 text-blue-800',
      'IN_PROGRESS': 'bg-yellow-100 text-yellow-800',
      'PENDING': 'bg-orange-100 text-orange-800',
      'RESOLVED': 'bg-green-100 text-green-800',
      'CLOSED': 'bg-gray-100 text-gray-800'
    };
    return classes[status as keyof typeof classes] || 'bg-gray-100 text-gray-800';
  }

  getPriorityClass(priority: string): string {
    const classes = {
      'LOW': 'bg-green-100 text-green-800',
      'MEDIUM': 'bg-yellow-100 text-yellow-800',
      'HIGH': 'bg-orange-100 text-orange-800',
      'URGENT': 'bg-red-100 text-red-800'
    };
    return classes[priority as keyof typeof classes] || 'bg-gray-100 text-gray-800';
  }

  // State transition logic - replicates backend state machine
  canTransition(fromState: string, toState: string, userRole: string): boolean {
    const role = userRole.toUpperCase();
    
    switch (fromState) {
      case 'OPEN':
        // Only ADMIN can move from OPEN
        if (role === 'ADMIN') {
          return toState === 'IN_PROGRESS' || toState === 'CLOSED';
        }
        return false;

      case 'IN_PROGRESS':
        // AGENT or ADMIN can move to RESOLVED
        return (role === 'AGENT' || role === 'ADMIN') && toState === 'RESOLVED';

      case 'RESOLVED':
        // ADMIN or USER can close, USER or ADMIN can reopen
        if (toState === 'CLOSED') {
          return role === 'ADMIN' || role === 'USER';
        }
        if (toState === 'IN_PROGRESS') {
          return role === 'USER' || role === 'ADMIN';
        }
        return false;

      case 'CLOSED':
        // No transitions allowed from CLOSED
        return false;

      default:
        return false;
    }
  }

  // Get available state transitions for current ticket and user
  availableTransitions = computed(() => {
    if (!this.ticket) return [];
    
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser || !currentUser.role) return [];

    const currentStatus = this.ticket.status;
    const userRole = currentUser.role.toUpperCase();
    const possibleStates = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];

    return possibleStates
      .filter(state => state !== currentStatus && this.canTransition(currentStatus, state, userRole))
      .map(state => ({
        state,
        label: this.getStateLabel(state),
        buttonClass: this.getTransitionButtonClass(state)
      }));
  });

  // Helper to get user-friendly label for state
  getStateLabel(state: string): string {
    const labels: { [key: string]: string } = {
      'OPEN': 'Open',
      'IN_PROGRESS': 'In Progress',
      'RESOLVED': 'Resolve',
      'CLOSED': 'Close'
    };
    return labels[state] || state;
  }

  // Helper to get button styling for each transition
  getTransitionButtonClass(state: string): string {
    const classes: { [key: string]: string } = {
      'OPEN': 'bg-blue-600 hover:bg-blue-700',
      'IN_PROGRESS': 'bg-yellow-600 hover:bg-yellow-700',
      'RESOLVED': 'bg-green-600 hover:bg-green-700',
      'CLOSED': 'bg-gray-600 hover:bg-gray-700'
    };
    return classes[state] || 'bg-gray-600 hover:bg-gray-700';
  }

  // Change ticket status
  isChangingStatus = signal(false);
  
  changeTicketStatus(newState: string) {
    if (!this.ticket || this.isChangingStatus()) return;

    const currentUser = this.authService.getCurrentUser();
    if (!currentUser || !currentUser.role || !currentUser.id) {
      this.notificationService.error(
        'Authentication Error',
        'Unable to verify your credentials. Please log in again.'
      );
      return;
    }

    // Verify the transition is allowed
    if (!this.canTransition(this.ticket.status, newState, currentUser.role)) {
      this.notificationService.error(
        'Invalid Transition',
        `You cannot change the ticket status from ${this.ticket.status} to ${newState}`
      );
      return;
    }

    this.isChangingStatus.set(true);
    this.closeStatusDropdown();

    this.ticketService.updateTicketStatus(
      this.ticket.id,
      newState,
      currentUser.role.toUpperCase(),
      currentUser.id
    ).subscribe({
      next: (updatedTicket) => {
        this.notificationService.success(
          'Status Updated',
          `Ticket status changed to ${this.getStateLabel(newState)}`
        );
        
        // Update local ticket
        if (this.ticket) {
          this.ticket = { ...this.ticket, status: updatedTicket.status };
          this.ticketUpdated.emit(this.ticket);
        }
        
        this.isChangingStatus.set(false);
      },
      error: (error) => {
        console.error('Error updating ticket status:', error);
        this.notificationService.error(
          'Status Update Failed',
          error.message || 'Failed to update ticket status. Please try again.'
        );
        this.isChangingStatus.set(false);
      }
    });
  }


}
