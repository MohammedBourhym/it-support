import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { User } from './shared/models/user.model';
import { UserService } from './shared/services/user.service';
import { AuthService } from './features/auth/service/auth.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  standalone: true,
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  title = 'IT Support Portal';
  private readonly USER_KEY = 'user';

  constructor(
    private userService: UserService,
    private authService: AuthService
  ) { }

  ngOnInit() {
    this.loadCurrentUser();
  }

  private loadCurrentUser(): void {
    const user = this.getUserFromStorage();
    if (user?.id) {
      // Fetch fresh user data from backend
      this.userService.getById(user.id).subscribe({
        next: (freshUser) => {
          // Update auth service with complete user data
          this.authService.setCurrentUser(freshUser);
          console.log('Current user loaded:', freshUser);
        },
        error: (error) => {
          console.error('Failed to load current user:', error);
          // If user not found in backend, clear local storage
          this.authService.logout();
        }
      });
    }
  }

  private getUserFromStorage(): User | null {
    const userStr = localStorage.getItem(this.USER_KEY);
    return userStr ? JSON.parse(userStr) : null;
  }
}
