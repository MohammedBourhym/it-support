import { Component, computed, inject, input, signal, OnInit, output, Output, EventEmitter } from '@angular/core';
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
import { User, Customer } from '../../../shared/models/user.model';
import { NotificationService } from '../../../shared/services/notification.service';

@Component({
  selector: 'app-customers',
  standalone: true,
  imports: [CommonModule, NgIcon, FormsModule],
  templateUrl: './customers.component.html',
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
export class CustomersComponent implements OnInit {
  private userService = inject(UserService);
  private router = inject(Router);

  @Output() userSelected = new EventEmitter<string>();
 
  private notificationService=inject(NotificationService)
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
    const customerUsers = users.filter(user => user.role.toUpperCase() === 'CUSTOMER');
    console.log('Customer users:', customerUsers);
    return customerUsers;
  });
  
  filteredUsers = computed(() => {
    const users = this.allUsers();
    const search = this.searchTerm().toLowerCase();
    const status = this.statusFilter();
    
    console.log('Filtering customers:', { users, search, status });
    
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
    
    console.log('Filtered customers result:', filtered);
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
    console.log('Loading customers...');
    this.isLoading.set(true);
    this.userService.getAll().subscribe({
      next: (users) => {
        console.log('Customers loaded successfully:', users);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error loading customers:', error);
        this.isLoading.set(false);
        
        // Error notification
        this.notificationService.error(
          'Loading Error',
          'Failed to load customers. Please refresh the page.'
        );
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

    const confirmMessage = `Are you sure you want to delete ${selectedIds.length} selected customer${selectedIds.length > 1 ? 's' : ''}?`;
    if (confirm(confirmMessage)) {
      console.log('Deleting customers:', selectedIds);
      this.clearSelection();
      this.loadUsers();
    }
  }

  // Action methods - emit events to parent
  deleteUser(user: User) {
    const confirmMessage = `Are you sure you want to delete ${user.fullName}? This action cannot be undone.`;
    
    if (confirm(confirmMessage)) {
      this.userService.deleteCustomer(user.id).subscribe({
        next: () => {
          console.log('Customer deleted successfully');
          this.loadUsers();
          
          // Success notification
          this.notificationService.success(
            'Customer Deleted',
            `${user.fullName} has been deleted successfully.`
          );
        },
        error: (error) => {
          console.error('Error deleting customer:', error);
          
          // Error notification
          const errorMessage = error?.error?.message || 'Failed to delete customer.';
          this.notificationService.error(
            'Delete Failed',
            errorMessage
          );
        }
      });
    }
  }

  toggleUserStatus(user: User) {
    const newStatus = user.active ? 'deactivate' : 'activate';
    const confirmMessage = `Are you sure you want to ${newStatus} ${user.fullName}?`;
    
    if (confirm(confirmMessage)) {
      this.userService.toggleUserStatus(user.id).subscribe({
        next: (updatedUser) => {
          console.log('Customer status updated:', updatedUser);
          this.loadUsers();
          
          // Success notification
          const statusText = updatedUser.active ? 'activated' : 'deactivated';
          this.notificationService.success(
            'Status Updated',
            `${updatedUser.fullName} has been ${statusText} successfully.`
          );
        },
        error: (error) => {
          console.error('Error updating customer status:', error);
          
          // Error notification
          const errorMessage = error?.error?.message || 'Failed to update customer status.';
          this.notificationService.error(
            'Status Update Failed',
            errorMessage
          );
        }
      });
    }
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
      this.notificationService.warning(
        'Validation Error',
        'Please fill in all required fields (Full Name and Email).'
      );
      return;
    }

    // Create customer update data using the correct CustomerUpdateRequest format
    const customerUpdateData = {
      fullName: formData.fullName,
      email: formData.email,
      phone: formData.phone || ''
      // Note: Not including role and active as they're not part of CustomerUpdateRequest
    };

    console.log('Updating customer with data:', customerUpdateData);

    this.userService.updateCustomer(userId, customerUpdateData).subscribe({
      next: (updatedCustomer) => {
        console.log('Customer updated successfully:', updatedCustomer);
        this.cancelEdit();
        this.loadUsers();
        
        // Success notification
        this.notificationService.success(
          'Customer Updated',
          `${updatedCustomer.fullName}'s information has been updated successfully.`
        );
      },
      error: (error) => {
        console.error('Error updating customer:', error);
        
        // Error notification with specific message
        const errorMessage = error?.error?.message || 'Failed to update customer information.';
        this.notificationService.error(
          'Update Failed',
          errorMessage
        );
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

  getCompanyName(user: User): string {
    const customer = user as any;
    return customer.company?.name || 'No company';
  }

  getCompanyLocation(user: User): string {
    const customer = user as any;
    return customer.company?.location || '';
  }

  selectUser(userId: string) {
   
    this.userSelected.emit(userId)
  }

 
}
