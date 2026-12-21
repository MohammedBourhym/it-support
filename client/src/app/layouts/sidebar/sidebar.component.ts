import { Component, Input, Output, EventEmitter, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core'
import { matMessageOutline, matConfirmationNumberOutline, matDashboardOutline, matGroups2Outline, matNewspaperOutline, matEmailOutline, matSettingsOutline, matPersonOutline, matCloseOutline, matMenuOutline, matReportOutline } from '@ng-icons/material-icons/outline';
import { AuthService } from '../../features/auth/service/auth.service';
import { User } from '../../shared/models/user.model';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [NgIcon, CommonModule, RouterModule],
  templateUrl: './sidebar.component.html',
  styles: ``,
  viewProviders: [provideIcons({ matSettingsOutline, matEmailOutline, matConfirmationNumberOutline, matMessageOutline, matDashboardOutline, matGroups2Outline, matNewspaperOutline, matPersonOutline, matCloseOutline, matMenuOutline, matReportOutline })]
})
export class SidebarComponent {
  @Input() isMobileMenuOpen = false;
  @Output() sidebarClosed = new EventEmitter<void>();

  private authService = inject(AuthService);
  currentUser = signal<User | null>(null);



  constructor() {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser.set(user);
    });
  }

    // Computed properties for role checking
  isAdmin = computed(() => this.currentUser()?.role?.toLowerCase() === 'admin');
  isAgent = computed(() => this.currentUser()?.role?.toLowerCase() === 'agent');
  isCustomer = computed(() => this.currentUser()?.role?.toLowerCase() === 'customer');


    hasRole(role: 'admin' | 'agent' | 'customer'): boolean {
    return this.authService.hasRole(role);
  }
  
  // Getter to compute classes based on mobile menu state
  get sidebarClasses(): string {
    const baseClasses = 'bg-white/95  justify-between flex-col  flex fixed left-0 top-0 h-full space-between w-16 bg-gray-50  border-r border-gray-200 transform transition-transform duration-300 ease-in-out overflow-y-auto ';
    const mobileClasses = this.isMobileMenuOpen ? 'translate-x-0 z-50' : '-translate-x-full z-50';
    const desktopClasses = 'lg:translate-x-0 lg:z-10';

    return `${baseClasses} ${mobileClasses} ${desktopClasses}`;
  }

  onCloseSidebar(): void {
    this.sidebarClosed.emit();
  }

  onMobileLinkClick(): void {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      this.sidebarClosed.emit();
    }
  }
}
