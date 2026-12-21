import { Injectable, signal } from "@angular/core";
import { Company } from "../models/company.model";
import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { catchError, Observable, tap, throwError, map } from "rxjs";

// API Response wrapper interface
interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors: any;
}

@Injectable({
    providedIn: 'root'
})
export class CompanyService {

    private readonly API_URL = 'http://localhost:4000/api/v1/companies';
    private companiesSignal = signal<Company[]>([]);

    constructor(private http: HttpClient) { }

    // Readonly signal for components to subscribe to
    companies = this.companiesSignal.asReadonly();

    // Get all companies
    getAll(): Observable<Company[]> {
        return this.http.get<ApiResponse<Company[]>>(this.API_URL).pipe(
            map(response => response.data),
            tap(companies => {
                console.log('CompanyService: Setting companies signal with:', companies);
                this.companiesSignal.set(companies);
            }),
            catchError(this.handleError)
        );
    }

    // Get company by ID
    getById(id: string): Observable<Company> {
        return this.http.get<Company>(`${this.API_URL}/${id}`).pipe(
            catchError(this.handleError)
        );
    }

    // Get company by email
    getByEmail(email: string): Observable<Company> {
        return this.http.get<Company>(`${this.API_URL}/email/${email}`).pipe(
            catchError(this.handleError)
        );
    }

    // Search companies by name
    searchByName(name: string): Observable<Company[]> {
        return this.http.get<Company[]>(`${this.API_URL}/search?name=${encodeURIComponent(name)}`).pipe(
            catchError(this.handleError)
        );
    }

    // Create new company
    create(company: Partial<Company>): Observable<Company> {
        return this.http.post<Company>(this.API_URL, company).pipe(
            tap(newCompany => {
                const currentCompanies = this.companiesSignal();
                this.companiesSignal.set([...currentCompanies, newCompany]);
            }),
            catchError(this.handleError)
        );
    }

    // Create new company with logo file upload
    createWithFile(company: Partial<Company>, logo: File | null): Observable<Company> {
        const formData = new FormData();
        
        // Append company data as JSON blob
        const companyBlob = new Blob([JSON.stringify(company)], { type: 'application/json' });
        formData.append('company', companyBlob);
        
        // Append logo file if provided
        if (logo) {
            formData.append('logo', logo);
        }
        
        return this.http.post<Company>(this.API_URL, formData).pipe(
            tap(newCompany => {
                const currentCompanies = this.companiesSignal();
                this.companiesSignal.set([...currentCompanies, newCompany]);
            }),
            catchError(this.handleError)
        );
    }

    // Update company
    update(id: string, company: Partial<Company>): Observable<Company> {
        return this.http.put<Company>(`${this.API_URL}/${id}`, company).pipe(
            tap(updatedCompany => {
                const currentCompanies = this.companiesSignal();
                const updatedCompanies = currentCompanies.map(c => 
                    c.id === id ? { ...c, ...updatedCompany } : c
                );
                this.companiesSignal.set(updatedCompanies);
            }),
            catchError(this.handleError)
        );
    }

    // Delete company
    delete(id: string): Observable<void> {
        return this.http.delete<void>(`${this.API_URL}/${id}`).pipe(
            tap(() => {
                const currentCompanies = this.companiesSignal();
                const filteredCompanies = currentCompanies.filter(c => c.id !== id);
                this.companiesSignal.set(filteredCompanies);
            }),
            catchError(this.handleError)
        );
    }

    // Load companies (for initial data loading)
    loadCompanies(): void {
        this.getAll().subscribe({
            next: (companies) => {
                console.log('Companies loaded successfully:', companies.length);
            },
            error: (error) => {
                console.error('Failed to load companies:', error);
            }
        });
    }

    // Private error handling
    private handleError = (error: HttpErrorResponse): Observable<never> => {
        let errorMessage = 'An unknown error occurred';
        let errorType = 'UNKNOWN';
        
        if (error.error instanceof ErrorEvent) {
            // Client-side error
            errorMessage = `Client Error: ${error.error.message}`;
            errorType = 'CLIENT_ERROR';
        } else {
            // Server-side error
            switch (error.status) {
                case 400:
                    errorMessage = 'Bad Request: Please check your input';
                    errorType = 'VALIDATION_ERROR';
                    break;
                case 401:
                    errorMessage = 'Unauthorized: Please login again';
                    errorType = 'AUTH_ERROR';
                    break;
                case 403:
                    errorMessage = 'Forbidden: You do not have permission';
                    errorType = 'PERMISSION_ERROR';
                    break;
                case 404:
                    // Check if this is a delete operation returning 404 due to foreign key constraint
                    if (error.url?.includes('/companies/') && error.url.split('/').length > 5) {
                        errorMessage = 'Cannot delete company: This company has active customers or other dependencies. Please reassign or remove them first.';
                        errorType = 'FOREIGN_KEY_CONSTRAINT';
                    } else {
                        errorMessage = 'Company not found';
                        errorType = 'NOT_FOUND';
                    }
                    break;
                case 409:
                    errorMessage = 'Conflict: Company already exists';
                    errorType = 'DUPLICATE_ERROR';
                    break;
                case 500:
                    // Check if the error message contains foreign key constraint information
                    const errorBody = error.error?.message || error.message || '';
                    if (errorBody.includes('foreign key constraint') || errorBody.includes('violates foreign key')) {
                        errorMessage = 'Cannot delete company: This company has active customers assigned to it. Please reassign the customers to another company first, then try deleting again.';
                        errorType = 'FOREIGN_KEY_CONSTRAINT';
                    } else {
                        errorMessage = 'Server Error: Please try again later';
                        errorType = 'SERVER_ERROR';
                    }
                    break;
                default:
                    errorMessage = `Server Error: ${error.status} - ${error.statusText}`;
                    errorType = 'SERVER_ERROR';
            }
        }
        
        console.error('Company Service Error:', errorMessage, error);
        
        // Create enhanced error object
        const enhancedError = new Error(errorMessage);
        (enhancedError as any).type = errorType;
        (enhancedError as any).status = error.status;
        (enhancedError as any).originalError = error;
        
        return throwError(() => enhancedError);
    };
}