import { Component, computed, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormGroup, FormBuilder, Validators } from '@angular/forms';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { 
  matPersonOutline,
  matEmailOutline,
  matPhoneOutline,
  matEditOutline,
  matSaveOutline,
  matCloseOutline,
  matCameraAltOutline,
  matDeleteOutline
} from '@ng-icons/material-icons/outline';
import { User } from '../../shared/models/user.model';
import { AuthService } from '../auth/service/auth.service';
import { UserService } from '../../shared/services/user.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, NgIcon],
  templateUrl: './profile.component.html',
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
    matPersonOutline,
    matEmailOutline,
    matPhoneOutline,
    matEditOutline,
    matSaveOutline,
    matCloseOutline,
    matCameraAltOutline,
    matDeleteOutline
  })]
})
export class ProfileComponent implements OnInit {
  private authService = inject(AuthService);
  private userService = inject(UserService);
  private fb = inject(FormBuilder);

  // Signals
  user = signal<User | null>(null);
  isEditing = signal(false);
  isSaving = signal(false);

  // Computed properties
  currentUser = computed(() => this.user());

  // Reactive form
  editForm: FormGroup = this.fb.group({
    fullName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    avatar: ['']
  });

  ngOnInit(): void {
    const currentUser = this.authService.getCurrentUser();
    if (currentUser) {
      this.user.set(currentUser);
      this.initializeEditForm();
    }
  }

  initializeEditForm() {
    const user = this.user();
    if (user) {
      this.editForm.patchValue({
        fullName: user.fullName || '',
        email: user.email || '',
        phone: user.phone || '',
        avatar: user.avatar || ''
      });
    }
  }

  toggleEdit() {
    this.isEditing.set(!this.isEditing());
    if (this.isEditing()) {
      this.initializeEditForm();
    }
  }

  onCancel() {
    this.isEditing.set(false);
    this.initializeEditForm();
  }

  onSave() {
    if (this.editForm.invalid) return;
    
    const user = this.user();
    if (!user) return;

    this.isSaving.set(true);
    
    const formValue = this.editForm.value;
    const updatedData = {
      fullName: formValue.fullName,
      email: formValue.email,
      phone: formValue.phone,
      avatar: formValue.avatar
    };

    this.userService.updateUser(user.id, updatedData).subscribe({
      next: (updatedUser: User) => {
        this.user.set(updatedUser);
        this.isEditing.set(false);
        this.isSaving.set(false);
        // Update auth service with new user data
        this.updateAuthUser(updatedUser);
      },
      error: (error: any) => {
        console.error('Error updating profile:', error);
        this.isSaving.set(false);
      }
    });
  }

  onAvatarChange(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      // Here you would typically upload the file to a server
      // For now, we'll create a temporary URL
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

  private updateAuthUser(updatedUser: User) {
    // Update localStorage
    localStorage.setItem('user', JSON.stringify(updatedUser));
    // The auth service will automatically pick up the changes on next check
  }

  getStatusColor(active?: boolean): string {
    return active 
      ? 'bg-green-100 text-green-800' 
      : 'bg-red-100 text-red-800';
  }

  getUserInitials(name: string): string {
    return name
      ?.split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || 'U';
  }
}
