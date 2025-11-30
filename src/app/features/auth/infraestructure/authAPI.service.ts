import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { mergeMap, tap, map, catchError } from 'rxjs/operators';
import { IAuthRepository, RegisterData } from '../domain/models/iauth.repository';
import { UserModel } from '../domain/models/user.model';
import { CredentialModel } from '../domain/models/credential.model';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthAPIService implements IAuthRepository {

  private readonly API_URL = `${environment.API_URL}/auth`;
  
  //  emitir el usuario actual
  private currentUserSubject = new BehaviorSubject<UserModel | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {
    if (typeof window !== 'undefined' && localStorage) {
      const stored = localStorage.getItem('user');
      if (stored) {
        this.currentUserSubject.next(JSON.parse(stored));
      }
    }
  }

  register(data: RegisterData): Observable<UserModel> {
    const payload = {
      full_name: data.names,
      email: data.email,
      password: data.password,
      confirm_password: data.password,
      // Map frontend role values to the backend role value we will send.
      // We're standardizing on Spanish role names: send 'acuicultor' (not 'farmer').
      role: ((): string => {
        const r = (data.rol ?? '').toString().trim().toLowerCase();
        if (r === 'farmer' || r === 'acuicultor') return 'acuicultor';
        if (r === 'supervisor') return 'supervisor';
        return r; // fallback, send as-is
      })()
    };
    return this.http.post<{ msg: string }>(`${this.API_URL}/register`, payload).pipe(
      mergeMap(() => this.login({ email: data.email, password: data.password })),
      catchError(err => {
        console.error('Error during registration:', err);
        return throwError(() => new Error('Registration failed. Please try again.'));
      })
    );
  }

  login(credentials: CredentialModel): Observable<UserModel> {
    return this.http.post<{ access_token: string, token_type: string }>(
      `${this.API_URL}/login`,
      credentials
    ).pipe(
      mergeMap(response => {
        return this.http.get<any>(`${this.API_URL}/profile`, {
          headers: { Authorization: `Bearer ${response.access_token}` }
        }).pipe(
          tap(profileResp => {
            const user = profileResp.user;
            // Map backend role to frontend role names (e.g., 'farmer' -> 'acuicultor')
            const backendRole = (user.role ?? '').toString().trim().toLowerCase();
            const normalizedRole = backendRole === 'farmer' ? 'acuicultor' : backendRole;
            const userData: UserModel = {
              id: user.user_id?.toString() ?? '',
              name: user.full_name ?? '',
              email: user.email,
              role: normalizedRole,
              token: response.access_token
            };
            localStorage.setItem('user', JSON.stringify(userData));
            // Actualizar para notificar cambio de usuario
            this.currentUserSubject.next(userData);
          }),
          map(profileResp => {
            const user = profileResp.user;
            const backendRole = (user.role ?? '').toString().trim().toLowerCase();
            const normalizedRole = backendRole === 'farmer' ? 'acuicultor' : backendRole;
            return {
              id: user.user_id?.toString() ?? '',
              name: user.full_name ?? '',
              email: user.email,
              role: normalizedRole,
              token: response.access_token
            } as UserModel;
          }),
          catchError(err => {
            console.error('Error fetching profile:', err);
            return throwError(() => new Error('Failed to fetch user profile.'));
          })
        );
      }),
      catchError(err => {
        console.error('Error during login:', err);
        return throwError(() => new Error('Login failed. Please check your credentials.'));
      })
    );
  }

  logout(): void {
    localStorage.removeItem('user');
    // no hay usuario logueado
    this.currentUserSubject.next(null);
  }

  getLoggedUser(): UserModel | null {
    return this.currentUserSubject.getValue();
  }

  isLoggedIn(): boolean {
    return !!this.currentUserSubject.getValue();
  }
}
