import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from '../header/header.component';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { NotificationsComponent } from '../../shared/components/notifications/notifications.component';

@Component({
  selector: 'app-main-layout',
  imports: [RouterOutlet, HeaderComponent, SidebarComponent, NotificationsComponent],
  templateUrl: './main-layout.component.html',
  styles: ``
})
export class MainLayoutComponent {
  isMobileMenuOpen = false;

  onMobileMenuToggle(): void {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }
}
