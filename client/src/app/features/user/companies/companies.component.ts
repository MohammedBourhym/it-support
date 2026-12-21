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
  matBusinessOutline,
  matChevronLeftOutline,
  matChevronRightOutline,
  matSaveOutline,
  matCloseOutline
} from '@ng-icons/material-icons/outline';
import { CompanyService } from '../../../shared/services/company.service';
import { Company } from '../../../shared/models/company.model';
import { NotificationService } from '../../../shared/services/notification.service';
import { DialogComponent } from '../../../shared/components/dialog/dialog.component';
import { CompanyDetailsComponent } from "./company-details/company-details.component";

@Component({
  selector: 'app-companies',
  standalone: true,
  imports: [CommonModule, NgIcon, FormsModule, DialogComponent, CompanyDetailsComponent],
  templateUrl: './companies.component.html',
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
    matBusinessOutline,
    matChevronLeftOutline,
    matChevronRightOutline,
    matSaveOutline,
    matCloseOutline
  })]
})
export class CompaniesComponent implements OnInit {
  private companyService = inject(CompanyService);
  private notificationService = inject(NotificationService);
  private router = inject(Router);

  // Add Math for template usage
  Math = Math;

  // Modal state
  showModal = signal(false);
  selectedCompany = signal<Company | null>(null);

  // Input signals from parent - using input() function for signal inputs
  searchTerm = input('');
  statusFilter = input('all');
  currentPage = input(1);
  itemsPerPage = input(10);

  // Local state - managed within component
  isLoading = signal(false);
  selectedCompanies = signal<Set<string>>(new Set());
  editingCompanyId = signal<string | null>(null);
  editForm = signal<Partial<Company>>({});
  currentPageLocal = signal(1);
  itemsPerPageLocal = signal(10);

  // Output events
  pageChange = output<number>();
  userSelected = output<string>();

  // Computed properties
  allCompanies = computed(() => {
    const companies = this.companyService.companies();
    console.log('All companies:', companies);
    return companies;
  });
  
  filteredCompanies = computed(() => {
    const companies = this.allCompanies();
    const search = this.searchTerm().toLowerCase();
    const status = this.statusFilter();
    
    console.log('Filtering companies:', { companies, search, status });
    
    let filtered = companies;

    if (search) {
      filtered = filtered.filter((company: Company) =>
        company.name.toLowerCase().includes(search) ||
        company.email.toLowerCase().includes(search)
      );
    }
    
    // Note: Company model doesn't have 'active' field, so we'll skip status filtering for now
    // If you want status filtering, you need to add 'active' or 'status' field to Company model
    
    console.log('Filtered companies result:', filtered);
    return filtered;
  });

  paginatedCompanies = computed(() => {
    const companies = this.filteredCompanies();
    const page = this.currentPageLocal();
    const perPage = this.itemsPerPageLocal();
    const start = (page - 1) * perPage;
    return companies.slice(start, start + perPage);
  });

  totalPages = computed(() => {
    const total = this.filteredCompanies().length;
    const perPage = this.itemsPerPageLocal();
    return Math.ceil(total / perPage);
  });

  // Pagination helper methods
  getStartIndex = computed(() => {
    const page = this.currentPageLocal();
    const perPage = this.itemsPerPageLocal();
    return Math.min((page - 1) * perPage + 1, this.filteredCompanies().length);
  });

  getEndIndex = computed(() => {
    const page = this.currentPageLocal();
    const perPage = this.itemsPerPageLocal();
    const total = this.filteredCompanies().length;
    return Math.min(page * perPage, total);
  });

  getPageNumbers = computed(() => {
    const total = this.totalPages();
    const current = this.currentPageLocal();
    const pages: number[] = [];
    
    const startPage = Math.max(1, current - 2);
    const endPage = Math.min(total, current + 2);
    
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    
    return pages;
  });

 
  ngOnInit() {
    this.loadCompanies();
  }

  loadCompanies() {
    console.log('Loading companies...');
    this.isLoading.set(true);
    this.companyService.getAll().subscribe({
      next: (companies: Company[]) => {
        console.log('Companies loaded successfully:', companies);
        this.isLoading.set(false);
      },
      error: (error: any) => {
        console.error('Error loading companies:', error);
        this.notificationService.error(
          'Loading Failed',
          'Failed to load companies. Please try again.'
        );
        this.isLoading.set(false);
      }
    });
  }

  // Selection methods
  toggleCompanySelection(companyId: string) {
    const selected = new Set(this.selectedCompanies());
    if (selected.has(companyId)) {
      selected.delete(companyId);
    } else {
      selected.add(companyId);
    }
    this.selectedCompanies.set(selected);
  }

  toggleSelectAll() {
    const currentPageCompanyIds = this.paginatedCompanies().map((company: Company) => company.id);
    const selected = new Set(this.selectedCompanies());
    const allCurrentPageSelected = currentPageCompanyIds.every((id: string) => selected.has(id));
    
    if (allCurrentPageSelected) {
      currentPageCompanyIds.forEach((id: string) => selected.delete(id));
    } else {
      currentPageCompanyIds.forEach((id: string) => selected.add(id));
    }
    this.selectedCompanies.set(selected);
  }

  isCompanySelected(companyId: string): boolean {
    return this.selectedCompanies().has(companyId);
  }

  areAllCurrentPageSelected(): boolean {
    const currentPageCompanyIds = this.paginatedCompanies().map((company: Company) => company.id);
    return currentPageCompanyIds.length > 0 && currentPageCompanyIds.every((id: string) => this.selectedCompanies().has(id));
  }


  
  getCompanyInitials(name: string): string {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '??';
  }


  getSelectedCount(): number {
    return this.selectedCompanies().size;
  }

  clearSelection() {
    this.selectedCompanies.set(new Set());
  }

  deleteSelectedCompanies() {
    const selectedIds = Array.from(this.selectedCompanies());
    if (selectedIds.length === 0) return;

    const confirmMessage = `Are you sure you want to delete ${selectedIds.length} selected compan${selectedIds.length > 1 ? 'ies' : 'y'}?`;
    if (confirm(confirmMessage)) {
      console.log('Deleting companies:', selectedIds);
      this.clearSelection();
      this.loadCompanies();
    }
  }

  // Action methods
  deleteCompany(company: Company) {
    if (confirm(`Are you sure you want to delete ${company.name}?`)) {
      this.companyService.delete(company.id).subscribe({
        next: () => {
          this.notificationService.success(
            'Company Deleted',
            `${company.name} has been successfully deleted.`
          );
          this.loadCompanies();
        },
        error: (error: any) => {
          console.error('Error deleting company:', error);
          
          // Handle different types of errors
          if (error.type === 'FOREIGN_KEY_CONSTRAINT') {
            this.notificationService.error(
              'Cannot Delete Company',
              `Cannot delete ${company.name} because it has active customers. Please reassign the customers to another company first.`,
              10000 // Show for 10 seconds
            );
          } else if (error.type === 'NOT_FOUND') {
            this.notificationService.error(
              'Company Not Found',
              `The company ${company.name} could not be found. It may have already been deleted.`
            );
          } else if (error.type === 'PERMISSION_ERROR') {
            this.notificationService.error(
              'Permission Denied',
              'You do not have permission to delete this company.'
            );
          } else {
            this.notificationService.error(
              'Delete Failed',
              error.message || 'An unexpected error occurred while deleting the company.'
            );
          }
        }
      });
    }
  }

  // Note: Company service might not have toggleStatus method
  // You may need to implement this based on your CompanyService
  toggleCompanyStatus(company: Company) {
    console.log('Toggle company status for:', company.name);
    // Implement this if your CompanyService has such method
  }

  // Pagination methods
  previousPage() {
    if (this.currentPageLocal() > 1) {
      this.currentPageLocal.set(this.currentPageLocal() - 1);
    }
  }

  nextPage() {
    if (this.currentPageLocal() < this.totalPages()) {
      this.currentPageLocal.set(this.currentPageLocal() + 1);
    }
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPageLocal.set(page);
    }
  }

  onPageChange(page: number) {
    this.pageChange.emit(page);
  }

  // View method to show company modal
  viewCompany(companyId: string) {
    console.log('viewCompany called with ID:', companyId);
    console.log('Available companies:', this.allCompanies());
    
    const company = this.allCompanies().find((c: Company) => c.id === companyId);
    console.log('Found company:', company);
    
    if (company) {
      this.selectedCompany.set(company);
      this.showModal.set(true);
      console.log('Modal state:', {
        showModal: this.showModal(),
        selectedCompany: this.selectedCompany()
      });
    } else {
      console.error('Company not found with ID:', companyId);
      this.notificationService.error(
        'Company Not Found',
        'Unable to load company details. Please try refreshing the page.'
      );
    }
  }

  closeModal() {
    this.showModal.set(false);
    this.selectedCompany.set(null);
    // Reload companies in case any were updated
    this.loadCompanies();
  }

  // Edit methods
  startEdit(company: Company) {
    this.editingCompanyId.set(company.id);
    this.editForm.set({
      name: company.name,
      email: company.email,
      phone: company.phone,
      website: company.website,
      location: company.location
    });
  }

  cancelEdit() {
    this.editingCompanyId.set(null);
    this.editForm.set({});
  }

  saveEdit() {
    const companyId = this.editingCompanyId();
    const formData = this.editForm();
    
    if (!companyId || !formData.name || !formData.email) {
      return;
    }

    this.companyService.update(companyId, formData).subscribe({
      next: () => {
        this.notificationService.success(
          'Company Updated',
          'Company information has been successfully updated.'
        );
        this.cancelEdit();
        this.loadCompanies();
      },
      error: (error: any) => {
        console.error('Error updating company:', error);
        this.notificationService.error(
          'Update Failed',
          error.message || 'An unexpected error occurred while updating the company.'
        );
      }
    });
  }

  isEditing(companyId: string): boolean {
    return this.editingCompanyId() === companyId;
  }

  updateEditForm(field: keyof Company, event: Event) {
    const target = event.target as HTMLInputElement;
    this.editForm.update(form => ({ ...form, [field]: target.value }));
  }
}
