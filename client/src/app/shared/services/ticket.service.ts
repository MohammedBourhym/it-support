import { Injectable, signal } from '@angular/core';
import { Ticket } from '../models/ticket.model';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { catchError, Observable, tap, throwError } from 'rxjs';

// API Response wrapper interface
interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors: any;
}

@Injectable({
  providedIn: 'root'
})
export class TicketService {
  private readonly API_URL = 'http://localhost:4001/api/v1/tickets';
  private ticketsSignal = signal<Ticket[]>([]);

  // Read-only access to tickets
  tickets = this.ticketsSignal.asReadonly();

  constructor(private http: HttpClient) { }

  // Get all tickets
  getAll(): Observable<Ticket[]> {
    return this.http.get<Ticket[]>(this.API_URL).pipe(
      tap(tickets => this.ticketsSignal.set(tickets)),
      catchError(this.handleError)
    );
  }

  // Get tickets by customer ID
  getByCustomerId(customerId: string): Observable<Ticket[]> {
    return this.http.get<Ticket[]>(`${this.API_URL}/customer/${customerId}`).pipe(
      catchError(this.handleError)
    );
  }

  // Get ticket by ID
  getById(id: string): Observable<Ticket> {
    return this.http.get<Ticket>(`${this.API_URL}/${id}`).pipe(
      catchError(this.handleError)
    );
  }

  // Get tickets by agent ID
  getByAgentId(agentId: string): Observable<Ticket[]> {
    return this.http.get<Ticket[]>(`${this.API_URL}/agent/${agentId}`).pipe(
      catchError(this.handleError)
    );
  }

  // Create new ticket (simple JSON - legacy)
  createTicket(ticket: Partial<Ticket>): Observable<Ticket> {
    return this.http.post<Ticket>(this.API_URL, ticket).pipe(
      tap(newTicket => {
        const currentTickets = this.ticketsSignal();
        console.log((ticket))
        this.ticketsSignal.set([...currentTickets, newTicket]);
      }),
      catchError(this.handleError)
    );
  }

  // Create new ticket with attachments (multipart/form-data)
  createTicketWithAttachments(ticket: Partial<Ticket>, attachments?: File[]): Observable<Ticket> {
    const formData = new FormData();
    
    // Add ticket as JSON string
    formData.append('ticket', new Blob([JSON.stringify(ticket)], { type: 'application/json' }));
    
    // Add attachments if provided
    if (attachments && attachments.length > 0) {
      attachments.forEach(file => {
        formData.append('attachments', file, file.name);
      });
    }
    
    return this.http.post<Ticket>(this.API_URL, formData).pipe(
      tap(newTicket => {
        const currentTickets = this.ticketsSignal();
        this.ticketsSignal.set([...currentTickets, newTicket]);
      }),
      catchError(this.handleError)
    );
  }

  // Update ticket (simple JSON - legacy)
  updateTicket(id: string, ticket: Partial<Ticket>): Observable<Ticket> {
    return this.http.put<Ticket>(`${this.API_URL}/${id}`, ticket).pipe(
      tap(updatedTicket => {
        const currentTickets = this.ticketsSignal();
        const updatedTickets = currentTickets.map(t =>
          t.id === id ? { ...t, ...updatedTicket } : t
        );
        this.ticketsSignal.set(updatedTickets);
      }),
      catchError(this.handleError)
    );
  }

  // Update ticket with attachments (multipart/form-data)
  updateTicketWithAttachments(
    id: string, 
    ticket: Partial<Ticket>, 
    attachments?: File[], 
    keepExistingAttachments: boolean = true
  ): Observable<Ticket> {
    const formData = new FormData();
    
    // Add ticket as JSON string
    formData.append('ticket', new Blob([JSON.stringify(ticket)], { type: 'application/json' }));
    
    // Add attachments if provided
    if (attachments && attachments.length > 0) {
      attachments.forEach(file => {
        formData.append('attachments', file, file.name);
      });
    }
    
    // Add keepExistingAttachments flag
    formData.append('keepExistingAttachments', keepExistingAttachments.toString());
    
    return this.http.put<Ticket>(`${this.API_URL}/${id}`, formData).pipe(
      tap(updatedTicket => {
        const currentTickets = this.ticketsSignal();
        const updatedTickets = currentTickets.map(t =>
          t.id === id ? { ...t, ...updatedTicket } : t
        );
        this.ticketsSignal.set(updatedTickets);
      }),
      catchError(this.handleError)
    );
  }

  // Delete ticket
  deleteTicket(id: string): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${id}`).pipe(
      tap(() => {
        const currentTickets = this.ticketsSignal();
        const filteredTickets = currentTickets.filter(t => t.id !== id);
        this.ticketsSignal.set(filteredTickets);
      }),
      catchError(this.handleError)
    );
  }

  // Assign ticket to agent
  assignTicketToAgent(ticketId: string, agentId: string): Observable<Ticket> {
    return this.http.put<Ticket>(`${this.API_URL}/${ticketId}/assign/${agentId}`, {}).pipe(
      tap(updatedTicket => {
        const currentTickets = this.ticketsSignal();
        const updatedTickets = currentTickets.map(t =>
          t.id === ticketId ? { ...t, ...updatedTicket } : t
        );
        this.ticketsSignal.set(updatedTickets);
      }),
      catchError(this.handleError)
    );
  }

  // Unassign ticket from agent
  unassignTicketFromAgent(ticketId: string, agentId: string): Observable<Ticket> {
    return this.http.put<Ticket>(`${this.API_URL}/${ticketId}/unassign/${agentId}`, {}).pipe(
      tap(updatedTicket => {
        const currentTickets = this.ticketsSignal();
        const updatedTickets = currentTickets.map(t =>
          t.id === ticketId ? { ...t, ...updatedTicket } : t
        );
        this.ticketsSignal.set(updatedTickets);
      }),
      catchError(this.handleError)
    );
  }

  // Update ticket status with role-based validation
  updateTicketStatus(ticketId: string, newState: string, role: string, userId: string): Observable<Ticket> {
    return this.http.put<Ticket>(
      `${this.API_URL}/${ticketId}/status/`,
      null,
      {
        params: {
          newState,
          role,
          userId
        }
      }
    ).pipe(
      tap(updatedTicket => {
        const currentTickets = this.ticketsSignal();
        const updatedTickets = currentTickets.map(t =>
          t.id === ticketId ? { ...t, ...updatedTicket } : t
        );
        this.ticketsSignal.set(updatedTickets);
      }),
      catchError(this.handleError)
    );
  }

  // Filter tickets by criteria (client-side filtering)
  filterTickets(criteria: {
    search?: string;
    status?: string;
    priority?: string;
    impact?: string;
  }): Ticket[] {
    const { search, status, priority, impact } = criteria;

    return this.tickets().filter(ticket => {
      const matchesSearch = !search ||
        ticket.title.toLowerCase().includes(search.toLowerCase()) ||
        ticket.description.toLowerCase().includes(search.toLowerCase());

      const matchesStatus = !status || ticket.status === status;
      const matchesPriority = !priority || ticket.priority === priority;
      const matchesImpact = !impact || ticket.impact === impact;

      return matchesSearch && matchesStatus && matchesPriority && matchesImpact;
    });
  }

  // Helper method to get tickets by status
  getTicketsByStatus(status: string): Ticket[] {
    return this.tickets().filter(ticket => ticket.status === status);
  }

  // Helper method to get tickets by priority
  getTicketsByPriority(priority: string): Ticket[] {
    return this.tickets().filter(ticket => ticket.priority === priority);
  }

  // Error handling
  private handleError(error: HttpErrorResponse) {
    console.error('TicketService Error:', error);

    let errorMessage = 'An error occurred';
    if (error.error?.message) {
      errorMessage = error.error.message;
    } else if (error.message) {
      errorMessage = error.message;
    }

    return throwError(() => new Error(errorMessage));
  }
}
