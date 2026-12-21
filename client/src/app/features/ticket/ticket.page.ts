import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { 
  matAddOutline
} from '@ng-icons/material-icons/outline';
import { Ticket } from '../../shared/models/ticket.model';
import { TicketService } from '../../shared/services/ticket.service';
import { NotificationService } from '../../shared/services/notification.service';
import { CreateTicketsComponent } from "./create-tickets/create-tickets.component";
import { TicketListComponent } from "./ticket-list/ticket-list.component";
import { AuthService } from '../auth/service/auth.service';
import { User } from '../../shared/models/user.model';


@Component({
  selector: 'app-ticket',
  standalone: true,
  imports: [CommonModule, NgIcon, CreateTicketsComponent, TicketListComponent],
  templateUrl: './ticket.page.html',
  styles: ``,
  viewProviders: [
    provideIcons({
      matAddOutline
    })
  ]
})
export class TicketComponent {
   private authService = inject(AuthService);
  // UI state
  showCreateForm = signal(false);
  selectedTicketId = signal<string | null>(null);
  showTicketDetails=signal(false)

  constructor(
    public ticketService: TicketService,
    private notificationService: NotificationService
  ) {

      this.authService.currentUser$.subscribe(user => {
      this.currentUser.set(user);
    });
    
  }

  // Event handlers for ticket management
  onCreateTicketClick() {
    this.showCreateForm.set(true);
    this.selectedTicketId.set(null);
  }

    currentUser = signal<User | null>(null);
  
  // Computed properties for role checking
  isAdmin = computed(() => this.currentUser()?.role?.toLowerCase() === 'admin');
  isAgent = computed(() => this.currentUser()?.role?.toLowerCase() === 'agent');
  isCustomer = computed(() => this.currentUser()?.role?.toLowerCase() === 'customer');
  
  
  onTicketCreated(data: {ticket: Omit<Ticket, 'id' | 'createdAt' | 'updatedAt'>, files: File[]}) {
    this.ticketService.createTicketWithAttachments(data.ticket, data.files).subscribe({
      next: (createdTicket) => {
        console.log('Ticket created successfully:', createdTicket);
        this.showCreateForm.set(false);
        this.notificationService.success(
          'Ticket Created',
          'Your support ticket has been successfully created and will be reviewed by our team.'
        );
      },
      error: (error) => {
        console.error('Error creating ticket:', error);
        this.notificationService.error(
          'Creation Failed',
          'Failed to create the ticket. Please check your information and try again.'
        );
      }
    });
  }

  onCloseCreateForm() {
    this.showCreateForm.set(false);
  }

  onTicketSelected(ticketId: string) {
    this.selectedTicketId.set(ticketId);
    this.showTicketDetails.set(true);
  }

  onTicketUpdated(ticket: Ticket) {
    this.ticketService.updateTicket(ticket.id, ticket);
  }

  onTicketDeleted(ticketId: string) {
    this.ticketService.deleteTicket(ticketId);
    // If the deleted ticket was selected, go back to list
    if (this.selectedTicketId() === ticketId) {
      this.selectedTicketId.set(null);
    }
  }

  onBackToList() {
    this.selectedTicketId.set(null);
  }

    // Role checking methods
  hasRole(role: 'admin' | 'agent' | 'customer'): boolean {
    return this.authService.hasRole(role);
  }

    
  hasAnyRole(roles: ('admin' | 'agent' | 'customer')[]): boolean {
    return this.authService.hasAnyRole(roles);
  }
}
