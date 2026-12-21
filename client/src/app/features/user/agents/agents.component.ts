import { Component, computed, inject, input, signal, OnInit, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { 
  matEditOutline,
  matDeleteOutline,
  matVisibilityOutline,
  matVisibilityOffOutline,
  matPersonAddOutline,
  matChevronLeftOutline,
  matChevronRightOutline,
  matSaveOutline,
  matCloseOutline
} from '@ng-icons/material-icons/outline';
import { UserService } from '../../../shared/services/user.service';
import { User } from '../../../shared/models/user.model';

@Component({
  selector: 'app-agents',
  standalone: true,
  imports: [CommonModule, NgIcon, FormsModule],
  templateUrl: './agents.component.html',
  styles: `
    .table-row:hover {
      @apply bg-gray-50;
    }
  `,
  viewProviders: [provideIcons({
    matEditOutline,
    matDeleteOutline,
    matVisibilityOutline,
    matVisibilityOffOutline,
    matPersonAddOutline,
    matChevronLeftOutline,
    matChevronRightOutline,
    matSaveOutline,
    matCloseOutline
  })]
})
export class AgentsComponent implements OnInit {
  private userService = inject(UserService);
  private router = inject(Router);

  // Add Math for template usage
  Math = Math;

  // Input signals from parent - using input() function for signal inputs
  searchTerm = input('');
  statusFilter = input('all');
  currentPage = input(1);
  itemsPerPage = input(10);

  // Local state - managed within component
  isLoading = signal(false);
  selectedUsers = signal<Set<string>>(new Set());
  editingUserId = signal<string | null>(null);
  editForm = signal<Partial<User>>({});

    // Computed properties
  allUsers = computed(() => {
    const users = this.userService.users();
    // Filter only agent users
    const agentUsers = users.filter(user => user.role.toUpperCase() === 'AGENT');
    console.log('All agent users:', agentUsers);
    return agentUsers;
  });
  
  filteredUsers = computed(() => {
    const users = this.allUsers();
    const search = this.searchTerm().toLowerCase();
    const status = this.statusFilter();
    
        console.log('Filtering agent users:', { users, search, status });
    
    let filtered = users;

    if (search) {
      filtered = filtered.filter(user =>
        user.fullName.toLowerCase().includes(search) ||
        user.email.toLowerCase().includes(search)
      );
    }
    
    if (status !== 'all') {
      filtered = filtered.filter(user => 
        status === 'active' ? user.active : !user.active
      );
    }
    
    console.log('Filtered agent users result:', filtered);
    return filtered;
  });

  paginatedUsers = computed(() => {
    const users = this.filteredUsers();
    const page = this.currentPage();
    const perPage = this.itemsPerPage();
    const start = (page - 1) * perPage;
    return users.slice(start, start + perPage);
  });



  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    console.log('Loading agent users...');
    this.isLoading.set(true);
    this.userService.getAll().subscribe({
      next: (users) => {
        console.log('Agent users loaded successfully:', users);
        this.isLoading.set(false);
      },
      error: (error) => {
                console.error('Error loading agent users:', error);
        this.isLoading.set(false);
      }
    });
  }

  // Selection methods
  toggleUserSelection(userId: string) {
    const selected = new Set(this.selectedUsers());
    if (selected.has(userId)) {
      selected.delete(userId);
    } else {
      selected.add(userId);
    }
    this.selectedUsers.set(selected);
  }

  toggleSelectAll() {
    const currentPageUserIds = this.paginatedUsers().map(user => user.id);
    const selected = new Set(this.selectedUsers());
    const allCurrentPageSelected = currentPageUserIds.every(id => selected.has(id));
    
    if (allCurrentPageSelected) {
      currentPageUserIds.forEach(id => selected.delete(id));
    } else {
      currentPageUserIds.forEach(id => selected.add(id));
    }
    this.selectedUsers.set(selected);
  }

  isUserSelected(userId: string): boolean {
    return this.selectedUsers().has(userId);
  }

  areAllCurrentPageSelected(): boolean {
    const currentPageUserIds = this.paginatedUsers().map(user => user.id);
    return currentPageUserIds.length > 0 && currentPageUserIds.every(id => this.selectedUsers().has(id));
  }

  // Add output signals for communicating with parent
  pageChange = output<number>();
  userSelected = output<string>();
  
  getUserInitials(fullName: string): string {
    return fullName?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '??';
  }

  getStatusColor(status: boolean): string {
    return status ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
  }

  getSelectedCount(): number {
    return this.selectedUsers().size;
  }

  clearSelection() {
    this.selectedUsers.set(new Set());
  }

  deleteSelectedUsers() {
    const selectedIds = Array.from(this.selectedUsers());
    if (selectedIds.length === 0) return;

    const confirmMessage = `Are you sure you want to delete ${selectedIds.length} selected agent${selectedIds.length > 1 ? 's' : ''}?`;
    if (confirm(confirmMessage)) {
      console.log('Deleting agents:', selectedIds);
      this.clearSelection();
      this.loadUsers();
    }
  }

  // Action methods - emit events to parent
  deleteUser(user: User) {
    if (confirm(`Are you sure you want to delete ${user.fullName}?`)) {
      this.userService.deleteUser(user.id).subscribe({
        next: () => {
          console.log('Agent deleted');
          this.loadUsers();
        },
        error: (error) => {
          console.error('Error deleting agent:', error);
        }
      });
    }
  }

  toggleUserStatus(user: User) {
    this.userService.toggleUserStatus(user.id).subscribe({
      next: () => {
        console.log('Agent status updated');
        this.loadUsers();
      },
      error: (error) => {
        console.error('Error updating agent status:', error);
      }
    });
  }

  // Edit methods
  startEdit(user: User) {
    this.editingUserId.set(user.id);
    this.editForm.set({
      fullName: user.fullName,
      email: user.email,
      phone: user.phone
    });
  }

  cancelEdit() {
    this.editingUserId.set(null);
    this.editForm.set({});
  }

  saveEdit() {
    const userId = this.editingUserId();
    const formData = this.editForm();
    
    if (!userId || !formData.fullName || !formData.email) {
      return;
    }

    this.userService.updateUser(userId, formData).subscribe({
      next: () => {
        console.log('Agent updated successfully');
        this.cancelEdit();
        this.loadUsers();
      },
      error: (error) => {
        console.error('Error updating agent:', error);
      }
    });
  }

  isEditing(userId: string): boolean {
    return this.editingUserId() === userId;
  }

  updateEditForm(field: keyof User, event: Event) {
    const target = event.target as HTMLInputElement;
    this.editForm.update(form => ({ ...form, [field]: target.value }));
  }

  viewUser(userId: string) {
    this.userSelected.emit(userId);
  }

 
}
