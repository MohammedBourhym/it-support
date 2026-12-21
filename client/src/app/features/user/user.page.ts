import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  matPersonAddOutline,
  matSearchOutline,
  matFilterListOutline,
  matRefreshOutline,
  matVisibilityOutline,
  matVisibilityOffOutline,
  matChevronLeftOutline,
  matChevronRightOutline
} from '@ng-icons/material-icons/outline';
import { UserService } from '../../shared/services/user.service';
import { CompanyService } from '../../shared/services/company.service';
import { DialogService } from '../../shared/services/dialog.service';
import { User } from '../../shared/models/user.model';
import { CustomersComponent } from './customers/customers.component';
import { AgentsComponent } from './agents/agents.component';
import { CompaniesComponent } from './companies/companies.component';
import { CustomerFormComponent } from "./customers/customer-form/customer-form.component";
import { AgentFormComponent } from "./agents/agent-form/agent-form.component";
import { CompanyFormComponent } from "./companies/company-form/company-form.component";
import { UserDetailsComponent } from "./user-details/user-details.component";
import { DialogComponent } from "../../shared/components/dialog/dialog.component";

@Component({
  selector: 'app-user',
  standalone: true,
  imports: [CommonModule, FormsModule, NgIcon, CustomersComponent, AgentsComponent, CompaniesComponent, CustomerFormComponent, AgentFormComponent, CompanyFormComponent, UserDetailsComponent, DialogComponent],
  templateUrl: './user.page.html',
  styles: `
    .fade-in {
      animation: fadeIn 0.3s ease-in-out;
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `,
  viewProviders: [provideIcons({
    matPersonAddOutline,
    matSearchOutline,
    matFilterListOutline,
    matRefreshOutline,
    matVisibilityOutline,
    matVisibilityOffOutline,
    matChevronLeftOutline,
    matChevronRightOutline
  })]
})
export class UserComponent {
  private userService = inject(UserService);
  private companyService = inject(CompanyService);
  private dialogService = inject(DialogService);

  // Add Math for template usage
  Math = Math;

  // State signals
  activeTab = signal<'customers' | 'agents' | 'companies'>('customers');
  searchTerm = signal('');
  statusFilter = signal('all');
  currentPage = signal(1);
  itemsPerPage = signal(10);
  isLoading = signal(false);
  showCreateForm = signal(false);

  // Dialog service signals (computed for reactivity)
  isDialogOpen = this.dialogService.isDialogOpen;
  dialogData = this.dialogService.dialogData;
  dialogConfig = this.dialogService.dialogConfig;

  // Computed properties for pagination
  totalItems = computed(() => {
    const users = this.userService.users();
    const filtered = users.filter(user => {
      const matchesRole = this.activeTab() === 'customers' ? user.role.toUpperCase() === 'CUSTOMER' :
        this.activeTab() === 'agents' ? user.role.toUpperCase() === 'AGENT' : false;
      const searchTerm = this.searchTerm().toLowerCase();
      const matchesSearch = !searchTerm ||
        user.fullName.toLowerCase().includes(searchTerm) ||
        user.email.toLowerCase().includes(searchTerm);
      const status = this.statusFilter();
      const matchesStatus = status === 'all' || user.active === (status === 'active');
      return matchesRole && matchesSearch && matchesStatus;
    });
    return filtered.length;
  });

  totalPages = computed(() => Math.ceil(this.totalItems() / this.itemsPerPage()));

  pageNumbers = computed(() => {
    const total = this.totalPages();
    return Array.from({ length: total }, (_, i) => i + 1);
  });



  switchTab(tab: 'customers' | 'agents' | 'companies') {
    this.activeTab.set(tab);
    this.currentPage.set(1);
    this.searchTerm.set('');
    this.statusFilter.set('all');
  }

  onSearch(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    this.searchTerm.set(value);
    this.currentPage.set(1);
  }

  onStatusFilter(event: Event) {
    const value = (event.target as HTMLSelectElement).value;
    this.statusFilter.set(value);
    this.currentPage.set(1);
  }

  onItemsPerPageChange(event: Event) {
    const value = parseInt((event.target as HTMLSelectElement).value);
    this.itemsPerPage.set(value);
    this.currentPage.set(1);
  }

  onPageChange(page: number) {
    this.currentPage.set(page);
  }

  goToPage(page: number) {
    this.currentPage.set(page);
  }

  nextPage() {
    if (this.currentPage() < this.totalPages()) {
      this.currentPage.set(this.currentPage() + 1);
    }
  }

  previousPage() {
    if (this.currentPage() > 1) {
      this.currentPage.set(this.currentPage() - 1);
    }
  }

  openCreateForm() {
    this.showCreateForm.set(true);
  }

  closeCreateForm() {
    this.showCreateForm.set(false);
  }

  onFormSubmit() {
    this.closeCreateForm();
    this.refreshData();
  }

  refreshData() {
    this.isLoading.set(true);
    this.userService.getAll().subscribe({
      next: () => {
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error loading data:', error);
        this.isLoading.set(false);
      }
    });

    if (this.activeTab() === 'companies') {
      this.companyService.getAll().subscribe();
    }



  }

  onUserSelected(id: string) {
    // Use the modern dialog service approach
    this.dialogService.openUserDetails(
      { 
        userId: id, 
        mode: 'view' 
      },
      {
        title: 'User Details',
        width: '800px'
      }
    );
  }

  onUserUpdated(updatedUser: User) {
    // Handle user update - refresh data or update local state
    this.refreshData();
  }

  onDialogClosed() {
    this.dialogService.closeDialog();
  }
}
