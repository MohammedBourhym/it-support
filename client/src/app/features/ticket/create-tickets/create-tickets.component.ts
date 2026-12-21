import { Component, Output, EventEmitter, signal, inject, OnInit, computed } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Ticket } from '../../../shared/models/ticket.model';
import { User } from '../../../shared/models/user.model';
import { UserService } from '../../../shared/services/user.service';
import { AuthService } from '../../auth/service/auth.service';
import { NotificationService } from '../../../shared/services/notification.service';
import {matAttachFileOutline,matCloseOutline} from '@ng-icons/material-icons/outline'
import { provideIcons, NgIcon } from '@ng-icons/core';
import { CommonModule } from '@angular/common';
@Component({
  selector: 'app-create-tickets',
  standalone: true,
  imports: [CommonModule, NgIcon, ReactiveFormsModule],
  templateUrl: './create-tickets.component.html',
  styles: ``,
  viewProviders: [
    provideIcons({
      matAttachFileOutline,
      matCloseOutline
    })
  ]
})
export class CreateTicketsComponent implements OnInit {
  @Output() ticketCreated = new EventEmitter<{ticket: Omit<Ticket, 'id' | 'createdAt' | 'updatedAt'>, files: File[]}>();
  @Output() formClosed = new EventEmitter<void>();

  // Services
  private userService = inject(UserService);
  private authService = inject(AuthService);
  private notificationService = inject(NotificationService);

  // State
  attachedFiles = signal<File[]>([]);
  availableAgents = signal<User[]>([]);

  // Check if current user is admin
  isAdmin = computed(() => {
    return this.authService.hasRole('admin');
  });
   
  // Form
  ticketForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.ticketForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(5)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      priority: ['LOW', Validators.required],
      impact: ['INDIVIDUAL', Validators.required],
      assignedTo: [[]] // Array of agent IDs
    });
  }

  ngOnInit() {
    this.loadAvailableAgents();
  }

  loadAvailableAgents() {
    this.userService.getAll().subscribe({
      next: (users: User[]) => {
        const agents = users.filter(user => user.role?.toLowerCase() === 'agent');
        this.availableAgents.set(agents);
        if (agents.length === 0 && this.isAdmin()) {
          this.notificationService.info(
            'No Agents Available',
            'There are currently no agents available for assignment'
          );
        }
      },
      error: (error) => {
        console.error('Error loading agents:', error);
        this.notificationService.error(
          'Error Loading Agents',
          'Failed to load available agents for assignment'
        );
      }
    });
  }

  closeForm() {
    this.resetForm();
    this.formClosed.emit();
  }

  onFileSelected(event: Event) {
    const target = event.target as HTMLInputElement;
    if (target.files) {
      const files = Array.from(target.files);
      const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
      
      const validFiles: File[] = [];
      for (const file of files) {
        if (file.size > MAX_FILE_SIZE) {
          this.notificationService.error(
            'File Too Large',
            `${file.name} exceeds 10MB limit.`
          );
          continue;
        }
        validFiles.push(file);
      }
      
      if (validFiles.length > 0) {
        this.attachedFiles.update(current => [...current, ...validFiles]);
      }
      
      // Reset input to allow selecting same file again
      target.value = '';
    }
  }

  removeFile(index: number) {
    this.attachedFiles.update(files => files.filter((_, i) => i !== index));
  }

  toggleAgentSelection(agentId: string) {
    const currentAgents = this.ticketForm.get('assignedTo')?.value || [];
    const isSelected = currentAgents.includes(agentId);
    
    if (isSelected) {
      // Remove agent
      const updatedAgents = currentAgents.filter((id: string) => id !== agentId);
      this.ticketForm.patchValue({ assignedTo: updatedAgents });
    } else {
      // Add agent
      this.ticketForm.patchValue({ assignedTo: [...currentAgents, agentId] });
    }
  }

  isAgentSelected(agentId: string): boolean {
    const currentAgents = this.ticketForm.get('assignedTo')?.value || [];
    return currentAgents.includes(agentId);
  }

  onSubmit() {
    if (this.ticketForm.valid) {
      const newTicket = {
        title: this.ticketForm.value.title,
        description: this.ticketForm.value.description,
        priority: this.ticketForm.value.priority,
        status: 'OPEN' as const,
        impact: this.ticketForm.value.impact,
        customerId: this.authService.getCurrentUser()!.id,
        assignedTo: this.ticketForm.value.assignedTo || []
        // Note: Don't include attachments in ticket object - they'll be sent as files
      };
      console.log('Creating ticket:', newTicket, 'with', this.attachedFiles().length, 'attachments');

      // Emit both ticket data and files separately
      this.ticketCreated.emit({ ticket: newTicket, files: this.attachedFiles() } as any);
      this.notificationService.success(
        'Ticket Created',
        `Ticket "${newTicket.title}" has been created successfully`
      );
      this.resetForm();
    } else {
      this.notificationService.error(
        'Form Invalid',
        'Please fill in all required fields correctly'
      );
    }
  }

  private resetForm() {
    this.ticketForm.reset();
    this.attachedFiles.set([]);
  }
  
}
