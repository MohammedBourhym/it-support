import { Component, inject, OnInit, Output, EventEmitter } from '@angular/core';
import { Router, NavigationEnd, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import {NgIcon,provideIcons} from '@ng-icons/core'
import {matNotificationsNoneOutline, matChevronRightOutline, matHomeOutline, matPersonOutline, matSettingsOutline, matLogoutOutline, matKeyboardArrowDownOutline} from '@ng-icons/material-icons/outline';
import { filter, map } from 'rxjs/operators';
import { AuthService } from '../../features/auth/service/auth.service';
import { User } from '../../shared/models/user.model';


@Component({
  selector: 'app-header',
  imports: [NgIcon, CommonModule, RouterModule],
  templateUrl: './header.component.html',
  styles: `
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(-10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .animate-fadeIn {
      animation: fadeIn 0.2s ease-out;
    }
  `,
  viewProviders:[provideIcons({matNotificationsNoneOutline, matChevronRightOutline, matHomeOutline, matPersonOutline, matSettingsOutline, matLogoutOutline, matKeyboardArrowDownOutline})]
})


export class HeaderComponent implements OnInit {
  breadcrumbs: Array<{label: string, route?: string}> = [];
  isProfileDropdownOpen = false;
  currentUser: User | null = null;
  
  private router = inject(Router);
  private authService = inject(AuthService);

  @Output() mobileMenuToggled = new EventEmitter<void>();

  onMobileMenuToggle(): void {
    this.mobileMenuToggled.emit();
  }

  ngOnInit() {
    // Get current user
    this.currentUser = this.authService.getCurrentUser();
    console.log('Header - Initial currentUser:', this.currentUser);
    
    // Check localStorage directly
    const userFromStorage = localStorage.getItem('user');
    console.log('Header - User from localStorage:', userFromStorage);
    
    // Subscribe to user changes
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      console.log('Header - User subscription update:', user);
    });

    // Listen to route changes and update breadcrumbs
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      map(() => this.createBreadcrumbs())
    ).subscribe(breadcrumbs => {
      this.breadcrumbs = breadcrumbs;
    });

    // Set initial breadcrumbs
    this.breadcrumbs = this.createBreadcrumbs();
  }

  toggleProfileDropdown(): void {
    this.isProfileDropdownOpen = !this.isProfileDropdownOpen;
  }

  closeProfileDropdown(): void {
    this.isProfileDropdownOpen = false;
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
    this.closeProfileDropdown();
  }

  navigateToProfile(): void {
    this.router.navigate(['/profile']);
    this.closeProfileDropdown();
  }

  navigateToSettings(): void {
    this.router.navigate(['/settings']);
    this.closeProfileDropdown();
  }

  getRoleColor(role: string): string {
    switch (role?.toLowerCase()) {
      case 'admin':
        return 'bg-red-100 text-red-800';
      case 'agent':
        return 'bg-blue-100 text-blue-800';
      case 'customer':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  getUserInitials(name: string): string {
    return name
      .split(' ')
      .map(n => n.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  private createBreadcrumbs(): Array<{label: string, route?: string}> {
    const url = this.router.url;
    const segments = url.split('/').filter(segment => segment);
    
    const breadcrumbs: Array<{label: string, route?: string}> = [
      { label: 'Home', route: '/customer/dashboard' }
    ];

    // Map routes to user-friendly names
    const routeMap: {[key: string]: string} = {
      'customer': 'Customer',
      'dashboard': 'Dashboard',
      'tickets': 'Tickets',
      'messages': 'Messages',
      'customers': 'Customers',
      'settings': 'Settings'
    };

    let currentRoute = '';
    for (let i = 0; i < segments.length; i++) {
      currentRoute += '/' + segments[i];
      const label = routeMap[segments[i]] || segments[i];
      
      if (i === segments.length - 1) {
        // Last segment shouldn't be clickable
        breadcrumbs.push({ label } as {label: string, route?: string});
      } else {
        breadcrumbs.push({ label, route: currentRoute });
      }
    }

    return breadcrumbs.length > 1 ? breadcrumbs.slice(1) : breadcrumbs;
  }
}
