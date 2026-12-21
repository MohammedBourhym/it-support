import { Component, OnInit, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  matEditOutline,
  matSaveOutline,
  matCloseOutline,
  matCameraAltOutline,
  matDeleteOutline
} from '@ng-icons/material-icons/outline';
import { AuthService } from '../../auth/service/auth.service';
import { UserService } from '../../../shared/services/user.service';
import { User } from '../../../shared/models/user.model';

@Component({
  selector: 'app-general',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, NgIcon],
  templateUrl: './general.component.html',
  styles: [`
    .avatar {
      width: 96px;
      height: 96px;
      object-fit: cover;
      border-radius: 8px;
      border: 1px solid rgba(0,0,0,0.06);
    }
  `],
  viewProviders: [provideIcons({
    matEditOutline,
    matSaveOutline,
    matCloseOutline,
    matCameraAltOutline,
    matDeleteOutline
  })]
})
export class GeneralComponent implements OnInit {
  private auth = inject(AuthService);
  private userService = inject(UserService);
  private fb = inject(FormBuilder);

  user = signal<User | null>(null);
  isEditing = signal(false);
  isSaving = signal(false);

  currentUser = computed(() => this.user());

  // reactive form
  editForm = this.fb.group({
    firstName: ['', Validators.required],
    lastName: [''],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    company: [''],
    avatar: ['']
  });

  constructor() {}

  ngOnInit(): void {
    const u = this.auth.getCurrentUser();
    if (u) {
      this.user.set(u);
      this.patchFormFromUser(u);
    }
  }

  private patchFormFromUser(u: User) {
    // try to split fullName if present
    const fullName = (u.fullName || '').trim();
    const names = fullName ? fullName.split(' ') : [];
    const firstName = names.shift() || '';
    const lastName = names.join(' ') || '';

    this.editForm.patchValue({
      firstName,
      lastName,
      email: u.email || '',
      phone: (u as any).phone || '',
      company: (u as any).company ? ((u as any).company.id || (u as any).company.name || '') : '',
      avatar: u.avatar || ''
    });
  }

  toggleEdit() {
    this.isEditing.set(!this.isEditing());
    if (this.isEditing()) {
      const u = this.user();
      if (u) this.patchFormFromUser(u);
    }
  }

  onCancel() {
    this.isEditing.set(false);
    const u = this.user();
    if (u) this.patchFormFromUser(u);
  }

  onSave() {
    if (this.editForm.invalid) return;
    const u = this.user();
    if (!u) return;

    const v = this.editForm.value;
    const fullName = `${v.firstName} ${v.lastName}`.trim();

    this.isSaving.set(true);

    if (u.role === 'customer') {
      // update customer via specific endpoint
      const payload: any = {
        fullName,
        email: v.email || undefined,
        phone: v.phone || undefined,
        avatar: v.avatar || undefined
      };
      if (v.company) payload.companyId = v.company;

      this.userService.updateCustomer(u.id, payload).subscribe({
        next: (updatedUser: User) => {
          this.user.set(updatedUser);
          localStorage.setItem('user', JSON.stringify(updatedUser));
          this.isEditing.set(false);
          this.isSaving.set(false);
        },
        error: (err) => {
          console.error('Error updating customer', err);
          this.isSaving.set(false);
        }
      });
    } else {
      const payload: Partial<User> = {
        fullName,
        email: v.email || undefined,
        phone: v.phone || undefined,
        avatar: v.avatar || undefined
      };

      this.userService.updateUser(u.id, payload).subscribe({
        next: (updatedUser: User) => {
          this.user.set(updatedUser);
          localStorage.setItem('user', JSON.stringify(updatedUser));
          this.isEditing.set(false);
          this.isSaving.set(false);
        },
        error: (err) => {
          console.error('Error updating user', err);
          this.isSaving.set(false);
        }
      });
    }
  }

  onAvatarChange(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      const reader = new FileReader();
      reader.onload = (e) => {
        this.editForm.patchValue({ avatar: e.target?.result as string });
      };
      reader.readAsDataURL(file);
    }
  }

  removeAvatar() {
    this.editForm.patchValue({ avatar: '' });
  }
}
