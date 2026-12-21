import { Injectable, signal } from "@angular/core";
import { User } from "../models/user.model";
import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { catchError, Observable, tap, throwError } from "rxjs";

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly API_URL = 'http://localhost:4000/api/v1/users';
  private usersSignal = signal<User[]>([]);

  constructor(private http: HttpClient) {}

  users = this.usersSignal.asReadonly();

  // Get all users
  getAll(): Observable<User[]> {
    return this.http.get<User[]>(this.API_URL).pipe(
      tap(users => this.usersSignal.set(users)),
      catchError(this.handleError)
    );
  }

  // Get user by ID
  getById(id: string): Observable<User> {
    return this.http.get<User>(`${this.API_URL}/${id}`).pipe(
      catchError(this.handleError)
    );
  }

  // Get user by email
  getByEmail(email: string): Observable<User> {
    return this.http.get<User>(`${this.API_URL}/email/${email}`).pipe(
      catchError(this.handleError)
    );
  }

  // Get users by role
  getByRole(role: "admin" | "agent" | "customer"): Observable<User[]> {
    return this.http.get<User[]>(`${this.API_URL}/role/${role}`).pipe(
      catchError(this.handleError)
    );
  }

  // Create new user
  createUser(user: Partial<User>): Observable<User> {
    return this.http.post<User>(this.API_URL, user).pipe(
      tap(newUser => {
        const currentUsers = this.usersSignal();
        this.usersSignal.set([...currentUsers, newUser]);
      }),
      catchError(this.handleError)
    );
  }

  // Update user
  updateUser(id: string, user: Partial<User>): Observable<User> {
    return this.http.put<User>(`${this.API_URL}/${id}`, user).pipe(
      tap(updatedUser => {
        const currentUsers = this.usersSignal();
        const updatedUsers = currentUsers.map(u => 
          u.id === id ? { ...u, ...updatedUser } : u
        );
        this.usersSignal.set(updatedUsers);
      }),
      catchError(this.handleError)
    );
  }

  // Toggle user status
  toggleUserStatus(id: string): Observable<User> {
    return this.http.patch<User>(`${this.API_URL}/${id}/toggle-status`, {}).pipe(
      tap(updatedUser => {
        const currentUsers = this.usersSignal();
        const updatedUsers = currentUsers.map(u => 
          u.id === id ? { ...u, ...updatedUser } : u
        );
        this.usersSignal.set(updatedUsers);
      }),
      catchError(this.handleError)
    );
  }

  // Delete user
  deleteUser(id: string): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${id}`).pipe(
      tap(() => {
        const currentUsers = this.usersSignal();
        const filteredUsers = currentUsers.filter(u => u.id !== id);
        this.usersSignal.set(filteredUsers);
      }),
      catchError(this.handleError)
    );
  }

  // Check if email exists
  checkEmailExists(email: string): Observable<{ exists: boolean }> {
    return this.http.get<{ exists: boolean }>(`${this.API_URL}/exists/email/${email}`).pipe(
      catchError(this.handleError)
    );
  }

  // Filter users by criteria (client-side filtering)
  filterUsers(criteria: {
    search?: string;
    role?: string;
    status?: string;
  }): User[] {
    const { search, role, status } = criteria;

    return this.users().filter(user => {
      const matchesSearch = !search ||
        user.fullName.toLowerCase().includes(search.toLowerCase()) ||
        user.email.toLowerCase().includes(search.toLowerCase());

      const matchesRole = !role || user.role === role;
      
      const matchesStatus = !status || user.active === (status === 'active');

      return matchesSearch && matchesRole && matchesStatus;
    });
  }

  // Get customers only
  getCustomers(): Observable<User[]> {
    return this.getByRole('customer');
  }

  // Get agents only
  getAgents(): Observable<User[]> {
    return this.getByRole('agent');
  }

 

  // Error handling
  private handleError = (error: HttpErrorResponse) => {
    let errorMessage = 'An error occurred';

    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Client Error: ${error.error.message}`;
    } else {
      // Server-side error
      switch (error.status) {
        case 400:
          errorMessage = 'Bad Request - Invalid data provided';
          break;
        case 401:
          errorMessage = 'Unauthorized - Please login again';
          break;
        case 403:
          errorMessage = 'Forbidden - You do not have permission';
          break;
        case 404:
          errorMessage = 'User not found';
          break;
        case 409:
          errorMessage = 'Conflict - Email already exists';
          break;
        case 500:
          errorMessage = 'Internal Server Error - Please try again later';
          break;
        default:
          errorMessage = `Server Error: ${error.status} - ${error.message}`;
      }
    }

    console.error('UserService Error:', errorMessage, error);
    return throwError(() => new Error(errorMessage));
  };
}
