import { Component, Input, Output, EventEmitter, signal, computed, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { forkJoin, of, catchError } from 'rxjs';
import {
  matSearchOutline,
  matViewListOutline,
  matGridViewOutline,
  matEditOutline,
  matDeleteOutline,
  matAttachFileOutline,
  matFilterListOutline,
  matExpandMoreOutline,
  matExpandLessOutline,
  matCloseOutline
} from '@ng-icons/material-icons/outline';
import { Ticket, EnrichedTicket } from '../../../shared/models/ticket.model';
import { User, Customer } from '../../../shared/models/user.model';
import { TicketService } from '../../../shared/services/ticket.service';
import { UserService } from '../../../shared/services/user.service';
import { NotificationService } from '../../../shared/services/notification.service';
import { TicketDetailsComponent } from '../ticket-details/ticket-details.component';
import { Company } from '../../../shared/models/company.model';
import { CompanyService } from '../../../shared/services/company.service';
import { AuthService } from '../../auth/service/auth.service';

@Component({
  selector: 'app-ticket-list',
  standalone: true,
  imports: [CommonModule, NgIcon, TicketDetailsComponent],
  templateUrl: './ticket-list.component.html',
  styles: ``,
  viewProviders: [
    provideIcons({
      matSearchOutline,
      matViewListOutline,
      matGridViewOutline,
      matEditOutline,
      matDeleteOutline,
      matAttachFileOutline,
      matFilterListOutline,
      matExpandMoreOutline,
      matExpandLessOutline,
      matCloseOutline
    })
  ]
})
export class TicketListComponent implements OnInit {
  @Output() ticketSelected = new EventEmitter<string>();
  @Output() ticketDeleted = new EventEmitter<string>();
  @Output() ticketEdited = new EventEmitter<EnrichedTicket>();

  // UI state
  isGridView = signal(true);
  searchTerm = signal('');
  selectedStatus = signal('');
  selectedPriority = signal('');
  selectedImpact = signal('');
  selectedCompany = signal('');
  selectedCreator = signal('');
  startDate = signal('');
  endDate = signal('');
  isLoading = signal(false);
  showFilters = signal(false);
  showDatePicker = signal(false);

  // Enriched tickets with agent data
  enrichedTickets = signal<EnrichedTicket[]>([]);
  creators = signal<string[]>([]);
  ticketCompanies = signal<Company[]>([]);

  // Computed for active filters count
  activeFiltersCount = computed(() => {
    let count = 0;
    if (this.searchTerm()) count++;
    if (this.selectedStatus()) count++;
    if (this.selectedPriority()) count++;
    if (this.selectedImpact()) count++;
    if (this.selectedCompany()) count++;
    if (this.selectedCreator()) count++;
    if (this.startDate() || this.endDate()) count++;
    return count;
  });


  // Modal state
  selectedTicketForModal = signal<EnrichedTicket | null>(null);
  isModalOpen = computed(() => this.selectedTicketForModal() !== null);



  constructor(
    private ticketService: TicketService,
    private userService: UserService,
    private companyService: CompanyService,
    private notificationService: NotificationService,
    private authService: AuthService
  ) { }

  ngOnInit() {
    this.loadTickets();
  }

  // Load tickets from server
  loadTickets() {
    this.isLoading.set(true);

    let ticketObservable;

    if (this.authService.hasRole("agent")) {
      ticketObservable = this.ticketService.getByAgentId(this.authService.getCurrentUser()!.id);
    } else if (this.authService.hasRole("customer")) {
      ticketObservable = this.ticketService.getByCustomerId(this.authService.getCurrentUser()!.id);
    } else {
      // Admin or other roles see all tickets
      ticketObservable = this.ticketService.getAll();
    }

    ticketObservable.subscribe({
      next: (tickets: Ticket[]) => {
        this.enrichTickets(tickets);
      },
      error: (error: any) => {
        console.error('Error loading tickets:', error);
        this.isLoading.set(false);
        this.notificationService.error(
          'Error Loading Tickets',
          'Failed to load tickets. Please refresh the page.'
        );
      }
    });
  }

  // Enrich tickets with creator, company, and agent data
  private enrichTickets(tickets: Ticket[]) {
    console.log('Enriching tickets with creator, company, and agent data, count:', tickets.length);

    if (tickets.length === 0) {
      this.enrichedTickets.set([]);
      this.isLoading.set(false);
      return;
    }

    // Get unique customer IDs (creators)
    const customerIds = [...new Set(tickets.map(ticket => ticket.customerId).filter(Boolean))];

    // Extract unique agent IDs from all tickets
    const agentIds = new Set<string>();
    tickets.forEach(ticket => {
      console.log(`Ticket ${ticket.id} assignedTo:`, ticket.assignedTo);
      console.log(`Ticket ${ticket.id} agentsId:`, (ticket as any).agentsId);

      // Handle both assignedTo and agentsId properties from server
      const assignedTo = ticket.assignedTo || (ticket as any).agentsId || [];
      if (assignedTo && assignedTo.length > 0) {
        assignedTo.forEach((agentId: string) => agentIds.add(agentId));
      }
    });

    console.log('Total unique agent IDs found:', agentIds.size);

    if (customerIds.length === 0 && agentIds.size === 0) {
      // No customers or agents to load, just create basic enriched tickets
      const enriched: EnrichedTicket[] = tickets.map(ticket => ({
        ...ticket,
        assignedTo: ticket.assignedTo || (ticket as any).agentsId || [], // Handle both property names
        agents: [],
        creator: 'Unknown Customer',
        company: { id: '', name: 'Unknown Company', email: '', phone: '', website: '', location: '', logo: '', createdAt: '', updatedAt: '' }
      }));
      this.enrichedTickets.set(enriched);
      this.isLoading.set(false);
      return;
    }

    // Prepare customer requests
    const customerRequests = customerIds.map(customerId =>
      this.userService.getById(customerId).pipe(
        catchError(error => {
          console.warn(`Customer ${customerId} not found:`, error);
          return of(null);
        })
      )
    );

    // Prepare agent requests
    const agentRequests = Array.from(agentIds).map(agentId =>
      this.userService.getById(agentId).pipe(
        catchError(error => {
          console.warn(`Agent ${agentId} not found:`, error);
          return of(null);
        })
      )
    );

    // Load both customers and agents in parallel
    forkJoin({
      customers: customerIds.length > 0 ? forkJoin(customerRequests) : of([]),
      agents: agentIds.size > 0 ? forkJoin(agentRequests) : of([])
    }).subscribe({
      next: (data) => {
        // Create customer map for quick lookup
        const customerMap = new Map<string, any>();
        const uniqueCreators = new Set<string>();
        const uniqueCompanies = new Map<string, Company>();

        data.customers.forEach(customer => {
          if (customer) {
            customerMap.set(customer.id, customer);
            uniqueCreators.add(customer.fullName);
            // Check if customer has company data (Customer interface extends User)
            if ((customer as any).company) {
              uniqueCompanies.set((customer as any).company.id, (customer as any).company);
            }
          }
        });

        // Create agent map for quick lookup
        const agentMap = new Map<string, User>();
        data.agents.forEach(agent => {
          if (agent) {
            console.log('Adding agent to map:', agent.id, agent.fullName);
            agentMap.set(agent.id, agent);
          }
        });

        console.log('Agent map created with', agentMap.size, 'agents');

        // Update filter options with unique values
        this.creators.set(Array.from(uniqueCreators).sort());
        this.ticketCompanies.set(Array.from(uniqueCompanies.values()).sort((a, b) => a.name.localeCompare(b.name)));

        // Create enriched tickets with creator, company, and agent data
        const enriched: EnrichedTicket[] = tickets.map(ticket => {
          const customer = customerMap.get(ticket.customerId);
          const creatorName = customer?.fullName || 'Unknown Customer';
          const companyData = (customer as any)?.company || { id: '', name: 'Unknown Company', email: '', phone: '', website: '', location: '', logo: '', createdAt: '', updatedAt: '' };

          // Get agent IDs from either assignedTo or agentsId
          const agentIds = ticket.assignedTo || (ticket as any).agentsId || [];
          console.log(`Ticket ${ticket.id} processing agent IDs:`, agentIds);

          // Map agent IDs to User objects
          const agents = agentIds
            .map((agentId: string) => {
              const agent = agentMap.get(agentId);
              console.log(`  - Looking up agent ${agentId}:`, agent?.fullName || 'Not found');
              return agent;
            })
            .filter((agent): agent is User => agent !== undefined);

          console.log(`Ticket ${ticket.id} final agents:`, agents.map(a => a.fullName));

          return {
            ...ticket,
            assignedTo: agentIds, // Normalize the property name
            agents: agents,
            creator: creatorName,
            company: companyData
          };
        });

        console.log('Enriched tickets with creator, company, and agent data:', enriched.length);
        this.enrichedTickets.set(enriched);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error loading customer/agent data:', error);

        // Fallback: create basic enriched tickets
        const enriched: EnrichedTicket[] = tickets.map(ticket => ({
          ...ticket,
          assignedTo: ticket.assignedTo || (ticket as any).agentsId || [], // Handle both property names
          agents: [],
          creator: 'Unknown Customer',
          company: { id: '', name: 'Unknown Company', email: '', phone: '', website: '', location: '', logo: '', createdAt: '', updatedAt: '' }
        }));

        this.enrichedTickets.set(enriched);
        this.isLoading.set(false);
        this.notificationService.error('Error Loading Customer Data', 'Failed to load customer information');
      }
    });
  }  // Get enriched tickets
  get tickets() {
    return this.enrichedTickets;
  }

  // Computed filtered tickets
  filteredTickets = computed(() => {
    const tickets = this.enrichedTickets();
    const search = this.searchTerm().toLowerCase();
    const status = this.selectedStatus();
    const priority = this.selectedPriority();
    const impact = this.selectedImpact();
    const company = this.selectedCompany();
    const creator = this.selectedCreator();
    const startDate = this.startDate();
    const endDate = this.endDate();

    return tickets.filter(ticket => {
      const matchesSearch = !search ||
        ticket.title.toLowerCase().includes(search) ||
        ticket.description.toLowerCase().includes(search) ||
        ticket.id.toLowerCase().includes(search) ||
        ticket.creator.toLowerCase().includes(search) ||
        ticket.company.name.toLowerCase().includes(search);

      const matchesStatus = !status || ticket.status.toLowerCase() === status.toLowerCase();
      const matchesPriority = !priority || ticket.priority.toLowerCase() === priority.toLowerCase();
      const matchesImpact = !impact || ticket.impact.toLowerCase() === impact.toLowerCase();
      const matchesCompany = !company || ticket.company.id === company;
      const matchesCreator = !creator || ticket.creator === creator;

      // Date filtering
      let matchesDateRange = true;
      if (startDate || endDate) {
        const ticketDate = new Date(ticket.createdAt);
        if (startDate) {
          const start = new Date(startDate);
          matchesDateRange = matchesDateRange && ticketDate >= start;
        }
        if (endDate) {
          const end = new Date(endDate);
          end.setHours(23, 59, 59, 999); // Include the entire end date
          matchesDateRange = matchesDateRange && ticketDate <= end;
        }
      }

      return matchesSearch && matchesStatus && matchesPriority && matchesImpact && matchesCompany && matchesCreator && matchesDateRange;
    });
  });


  toggleView() {
    this.isGridView.update((value: boolean) => !value);
  }

  onSearch(event: Event) {
    const target = event.target as HTMLInputElement;
    this.searchTerm.set(target.value);
  }

  onStatusFilter(event: Event) {
    const target = event.target as HTMLSelectElement;
    this.selectedStatus.set(target.value);
  }

  onPriorityFilter(event: Event) {
    const target = event.target as HTMLSelectElement;
    this.selectedPriority.set(target.value);
  }

  selectTicket(ticketId: string) {
    const ticket = this.enrichedTickets().find(t => t.id === ticketId);
    if (ticket) {
      this.selectedTicketForModal.set(ticket);
    }
  }

  closeTicketModal() {
    this.selectedTicketForModal.set(null);
  }

  onTicketUpdated(updatedTicket: EnrichedTicket) {
    // Use TicketService to update the ticket
    this.ticketService.updateTicket(updatedTicket.id, updatedTicket).subscribe({
      next: (savedTicket) => {
        console.log('Ticket updated successfully:', savedTicket);

        // Update the enriched tickets list with the saved ticket
        const currentTickets = this.enrichedTickets();
        const updatedTickets = currentTickets.map(ticket =>
          ticket.id === savedTicket.id ? { ...ticket, ...savedTicket } : ticket
        );
        this.enrichedTickets.set(updatedTickets);

        // Close modal
        this.closeTicketModal();

        this.notificationService.success(
          'Ticket Updated',
          'The ticket has been successfully updated.'
        );
      },
      error: (error) => {
        console.error('Error updating ticket:', error);
        this.notificationService.error(
          'Update Failed',
          'Failed to update the ticket. Please try again.'
        );
      }
    });
  }

  onTicketDeleted(ticketId: string) {
    // Use TicketService to delete the ticket
    this.ticketService.deleteTicket(ticketId).subscribe({
      next: () => {
        console.log('Ticket deleted successfully');

        // Remove ticket from the list
        const currentTickets = this.enrichedTickets();
        const updatedTickets = currentTickets.filter(ticket => ticket.id !== ticketId);
        this.enrichedTickets.set(updatedTickets);

        // Close modal
        this.closeTicketModal();

        this.notificationService.success(
          'Ticket Deleted',
          'The ticket has been successfully deleted.'
        );
      },
      error: (error) => {
        console.error('Error deleting ticket:', error);
        this.notificationService.error(
          'Delete Failed',
          'Failed to delete the ticket. Please try again.'
        );
      }
    });
  }

  editTicket(ticket: EnrichedTicket) {
    console.log('Edit ticket:', ticket.id);
    this.ticketEdited.emit(ticket);
  }

  deleteTicket(ticketId: string) {
    if (confirm('Are you sure you want to delete this ticket? This action cannot be undone.')) {
      this.ticketService.deleteTicket(ticketId).subscribe({
        next: () => {
          // Remove from local array
          this.tickets.update(tickets => tickets.filter(t => t.id !== ticketId));
          this.notificationService.success(
            'Ticket Deleted',
            'The ticket has been successfully deleted.'
          );
        },
        error: (error: any) => {
          console.error('Error deleting ticket:', error);
          this.notificationService.error(
            'Delete Failed',
            'Failed to delete the ticket. Please try again.'
          );
        }
      });
    }
  }

  // Method to refresh enriched tickets when ticket data changes
  refreshEnrichedTickets() {
    this.loadTickets();
  }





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

  getImpactClass(impact: string): string {
    const classes = {
      'INDIVIDUAL': 'bg-blue-100 text-blue-800',
      'DEPARTMENT': 'bg-purple-100 text-purple-800',
      'ORGANIZATION': 'bg-red-100 text-red-800'
    };
    return classes[impact as keyof typeof classes] || 'bg-gray-100 text-gray-800';
  }

  // Filter methods
  onImpactFilter(event: Event) {
    const target = event.target as HTMLSelectElement;
    this.selectedImpact.set(target.value);
  }

  onCompanyFilter(event: Event) {
    const target = event.target as HTMLSelectElement;
    this.selectedCompany.set(target.value);
  }

  onCreatorFilter(event: Event) {
    const target = event.target as HTMLSelectElement;
    this.selectedCreator.set(target.value);
  }

  onStartDateFilter(event: Event) {
    const target = event.target as HTMLInputElement;
    this.startDate.set(target.value);
  }

  onEndDateFilter(event: Event) {
    const target = event.target as HTMLInputElement;
    this.endDate.set(target.value);
  }

  // Date picker dropdown methods
  toggleDatePicker() {
    this.showDatePicker.update(value => !value);
  }

  setDateRange(range: string) {
    const today = new Date();
    let startDate = '';
    let endDate = '';

    switch (range) {
      case 'today':
        startDate = today.toISOString().split('T')[0];
        endDate = today.toISOString().split('T')[0];
        break;
      case 'yesterday':
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        startDate = yesterday.toISOString().split('T')[0];
        endDate = yesterday.toISOString().split('T')[0];
        break;
      case 'last7days':
        const sevenDaysAgo = new Date(today);
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        startDate = sevenDaysAgo.toISOString().split('T')[0];
        endDate = today.toISOString().split('T')[0];
        break;
      case 'last30days':
        const thirtyDaysAgo = new Date(today);
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        startDate = thirtyDaysAgo.toISOString().split('T')[0];
        endDate = today.toISOString().split('T')[0];
        break;
      case 'thisMonth':
        const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        startDate = firstDayOfMonth.toISOString().split('T')[0];
        endDate = today.toISOString().split('T')[0];
        break;
      case 'lastMonth':
        const firstDayOfLastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        const lastDayOfLastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
        startDate = firstDayOfLastMonth.toISOString().split('T')[0];
        endDate = lastDayOfLastMonth.toISOString().split('T')[0];
        break;
    }

    this.startDate.set(startDate);
    this.endDate.set(endDate);
    this.showDatePicker.set(false);
  }

  getDateRangeButtonText(): string {
    const start = this.startDate();
    const end = this.endDate();

    if (!start && !end) {
      return 'Select Date Range';
    }

    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    // Check for predefined ranges
    if (start === today && end === today) {
      return 'Today';
    } else if (start === yesterdayStr && end === yesterdayStr) {
      return 'Yesterday';
    } else if (start && end) {
      const startDate = new Date(start);
      const endDate = new Date(end);
      const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 7 && end === today) {
        return 'Last 7 Days';
      } else if (diffDays === 30 && end === today) {
        return 'Last 30 Days';
      } else {
        return this.getDateRangeDisplay();
      }
    } else {
      return this.getDateRangeDisplay();
    }
  }

  clearAllFilters() {
    this.searchTerm.set('');
    this.selectedStatus.set('');
    this.selectedPriority.set('');
    this.selectedImpact.set('');
    this.selectedCompany.set('');
    this.selectedCreator.set('');
    this.startDate.set('');
    this.endDate.set('');
    this.showDatePicker.set(false);
  }

  // Close date picker when clicking outside
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event) {
    const target = event.target as HTMLElement;
    const datePickerContainer = target.closest('.relative');
    if (!datePickerContainer?.querySelector('button')) {
      this.showDatePicker.set(false);
    }
  }

  // Helper method to get company name by ID
  getCompanyName(companyId: string): string {
    const company = this.ticketCompanies().find(c => c.id === companyId);
    return company?.name || 'Unknown Company';
  }

  // Helper method to format date range for display
  getDateRangeDisplay(): string {
    const start = this.startDate();
    const end = this.endDate();

    if (start && end) {
      const startFormatted = new Date(start).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
      const endFormatted = new Date(end).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
      return `${startFormatted} - ${endFormatted}`;
    } else if (start) {
      return `From ${new Date(start).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      })}`;
    } else if (end) {
      return `Until ${new Date(end).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      })}`;
    }
    return '';
  }

  // Chip management methods
  toggleFilters() {
    this.showFilters.update(value => !value);
  }

  removeFilter(filterType: string) {
    switch (filterType) {
      case 'search':
        this.searchTerm.set('');
        break;
      case 'status':
        this.selectedStatus.set('');
        break;
      case 'priority':
        this.selectedPriority.set('');
        break;
      case 'impact':
        this.selectedImpact.set('');
        break;
      case 'company':
        this.selectedCompany.set('');
        break;
      case 'creator':
        this.selectedCreator.set('');
        break;
      case 'dateRange':
        this.startDate.set('');
        this.endDate.set('');
        this.showDatePicker.set(false);
        break;
    }
  }

}
