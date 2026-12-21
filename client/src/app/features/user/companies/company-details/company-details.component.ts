import { Component, input, inject,OnInit, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NotificationService } from '../../../../shared/services/notification.service';
import { CompanyService } from '../../../../shared/services/company.service';

import { Company } from '../../../../shared/models/company.model';



@Component({
  selector: 'app-company-details',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './company-details.component.html',
  styles: ``
})
export class CompanyDetailsComponent implements OnInit {
  private companyService = inject(CompanyService);
  private notificationService = inject(NotificationService);

  // Inputs
  company = input.required<Company>();

  // Outputs
  companyUpdated = output<Company>();
  companyDeleted = output<string>();

  // State
  isEditing = signal(false);
  isSaving = signal(false);
  editForm = signal<{
    name: string;
    email: string;
    phone: string;
    website: string;
    location: string;
    logo: string;
  }>({
    name: '',
    email: '',
    phone: '',
    website: '',
    location: '',
    logo: ''
  });

  ngOnInit() {
    console.log('🔍 CompanyDetailsComponent initialized');
    console.log('📋 Company data:', this.company());
    console.log('✅ Component is rendering');
    this.resetForm();
  }

  resetForm() {
    const comp = this.company();
    this.editForm.set({
      name: comp.name || '',
      email: comp.email || '',
      phone: comp.phone || '',
      website: comp.website || '',
      location: comp.location || '',
      logo: comp.logo || ''
    });
  }

  startEdit() {
    this.resetForm();
    this.isEditing.set(true);
  }

  cancelEdit() {
    this.isEditing.set(false);
    this.resetForm();
  }

  saveCompany() {
    const form = this.editForm();
    
    if (!form.name || !form.email) {
      this.notificationService.warning(
        'Validation Error',
        'Company name and email are required.'
      );
      return;
    }

    this.isSaving.set(true);
    const companyId = this.company().id;

    this.companyService.update(companyId, form).subscribe({
      next: (updatedCompany) => {
        this.companyUpdated.emit(updatedCompany);
        this.isEditing.set(false);
        this.isSaving.set(false);
        this.notificationService.success(
          'Company Updated',
          `${updatedCompany.name} has been updated successfully.`
        );
      },
      error: (error) => {
        console.error('Error updating company:', error);
        this.isSaving.set(false);
        this.notificationService.error(
          'Update Failed',
          'Failed to update company. Please try again.'
        );
      }
    });
  }

  deleteCompany() {
    const company = this.company();
    const confirmMessage = `Are you sure you want to delete "${company.name}"? This action cannot be undone.`;
    
    if (confirm(confirmMessage)) {
      this.companyService.delete(company.id).subscribe({
        next: () => {
          this.companyDeleted.emit(company.id);
          this.notificationService.success(
            'Company Deleted',
            `${company.name} has been deleted successfully.`
          );
        },
        error: (error) => {
          console.error('Error deleting company:', error);
          this.notificationService.error(
            'Delete Failed',
            'Failed to delete company. Please try again.'
          );
        }
      });
    }
  }

  updateFormField(field: string, event: Event) {
    const target = event.target as HTMLInputElement;
    const currentForm = this.editForm();
    this.editForm.set({
      ...currentForm,
      [field]: target.value
    });
  }

  getCompanyInitials(name: string): string {
    return name?.split(' ').map(word => word[0]).join('').toUpperCase().slice(0, 2) || '??';
  }
}
