import { Injectable, signal } from "@angular/core";
import { Customer, User } from "../models/user.model";
import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { catchError, Observable, tap, throwError, map } from "rxjs";

// API Response wrapper interface
interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors: any;
}

// Customer update request interface
interface CustomerUpdateRequest {
  fullName?: string;
  email?: string;
  password?: string;
  phone?: string;
  avatar?: string;
  companyId?: string;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly API_URL = 'http://localhost:4000/api/v1/users';
  private usersSignal = signal<User[]>([]);

  constructor(private http: HttpClient) { }

  users = this.usersSignal.asReadonly();


  // Get all users
  getAll(): Observable<User[]> {
    return this.http.get<ApiResponse<User[]>>(this.API_URL).pipe(
      map(response => response.data),
      tap(users => this.usersSignal.set(users)),
      catchError(this.handleError)
    );
  }

  // Get user by ID
  getById(id: string): Observable<User> {
    return this.http.get<ApiResponse<User>>(`${this.API_URL}/${id}`).pipe(
      map(response => response.data),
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

  // Create new agent
  createAgent(agent: Partial<User>): Observable<User> {
    return this.http.post<ApiResponse<User>>(`${this.API_URL}/agent`, agent).pipe(
      map(response => response.data),
      tap(newAgent => {
        const currentUsers = this.usersSignal();
        this.usersSignal.set([...currentUsers, newAgent]);
      }),
      catchError(this.handleError)
    );
  }

  // Create new agent with avatar file upload
  createAgentWithAvatar(agent: Partial<User>, avatar: File | null): Observable<User> {
    const formData = new FormData();
    
    // Append agent data as JSON blob
    const agentBlob = new Blob([JSON.stringify(agent)], { type: 'application/json' });
    formData.append('agent', agentBlob);
    
    // Append avatar file if provided
    if (avatar) {
      formData.append('avatar', avatar);
    }
    
    return this.http.post<ApiResponse<User>>(`${this.API_URL}/agent`, formData).pipe(
      map(response => response.data),
      tap(newAgent => {
        const currentUsers = this.usersSignal();
        this.usersSignal.set([...currentUsers, newAgent]);
      }),
      catchError(this.handleError)
    );
  }

  // Create new customer
  createCustomer(customer: any): Observable<User> {
    return this.http.post<ApiResponse<User>>(`${this.API_URL}/customer`, customer).pipe(
      map(response => response.data),
      tap(newCustomer => {
        const currentUsers = this.usersSignal();
        this.usersSignal.set([...currentUsers, newCustomer]);
      }),
      catchError(this.handleError)
    );
  }

  // Create new customer with avatar file upload
  createCustomerWithAvatar(customer: any, avatar: File | null): Observable<User> {
    const formData = new FormData();
    
    // Append customer data as JSON blob
    const customerBlob = new Blob([JSON.stringify(customer)], { type: 'application/json' });
    formData.append('customer', customerBlob);
    
    // Append avatar file if provided
    if (avatar) {
      formData.append('avatar', avatar);
    }
    
    return this.http.post<ApiResponse<User>>(`${this.API_URL}/customer`, formData).pipe(
      map(response => response.data),
      tap(newCustomer => {
        const currentUsers = this.usersSignal();
        this.usersSignal.set([...currentUsers, newCustomer]);
      }),
      catchError(this.handleError)
    );
  }

  // Create new admin with avatar file upload
  createAdminWithAvatar(admin: Partial<User>, avatar: File | null): Observable<User> {
    const formData = new FormData();
    
    // Append admin data as JSON blob
    const adminBlob = new Blob([JSON.stringify(admin)], { type: 'application/json' });
    formData.append('admin', adminBlob);
    
    // Append avatar file if provided
    if (avatar) {
      formData.append('avatar', avatar);
    }
    
    return this.http.post<ApiResponse<User>>(`${this.API_URL}/admin`, formData).pipe(
      map(response => response.data),
      tap(newAdmin => {
        const currentUsers = this.usersSignal();
        this.usersSignal.set([...currentUsers, newAdmin]);
      }),
      catchError(this.handleError)
    );
  }
  // Update user (for agents and other non-customer users)
  updateUser(id: string, user: Partial<User>): Observable<User> {
    return this.http.patch<ApiResponse<User>>(`${this.API_URL}/agent/${id}`, user).pipe(
      map(response => response.data),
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

  // Update customer using PATCH endpoint
  updateCustomer(id: string, customerUpdate: CustomerUpdateRequest): Observable<Customer> {
    return this.http.patch<ApiResponse<Customer>>(`${this.API_URL}/customer/${id}`, customerUpdate).pipe(
      map(response => response.data),
      tap(updatedCustomer => {
        const currentUsers = this.usersSignal();
        const updatedUsers = currentUsers.map(u =>
          u.id === id ? { ...u, ...updatedCustomer } : u
        );
        this.usersSignal.set(updatedUsers);
      }),
      catchError(this.handleError)
    );
  }

  // Toggle user status
  toggleUserStatus(id: string): Observable<User> {
    return this.http.patch<ApiResponse<User>>(`${this.API_URL}/user/${id}/toggle-status`, {}).pipe(
      map(response => response.data),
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
deleteUser(id: string): Observable < void> {
  return this.http.delete<void>(`${this.API_URL}/${id}`).pipe(
    tap(() => {
      const currentUsers = this.usersSignal();
      const filteredUsers = currentUsers.filter(u => u.id !== id);
      this.usersSignal.set(filteredUsers);
    }),
    catchError(this.handleError)
  );
}

// Delete customer
deleteCustomer(id: string): Observable<void> {
  return this.http.delete<ApiResponse<void>>(`${this.API_URL}/customer/${id}`).pipe(
    map(response => response.data),
    tap(() => {
      const currentUsers = this.usersSignal();
      const filteredUsers = currentUsers.filter(u => u.id !== id);
      this.usersSignal.set(filteredUsers);
    }),
    catchError(this.handleError)
  );
}



// Check if email exists
checkEmailExists(email: string): Observable < { exists: boolean } > {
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
getCustomers(): Observable < User[] > {
  return this.getByRole('customer');
}

// Get agents only
getAgents(): Observable < User[] > {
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
