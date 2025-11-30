import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthAPIService } from '../../features/auth/infraestructure/authAPI.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private auth: AuthAPIService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    try {
      const user = this.auth.getLoggedUser();
      const token = user?.token || (typeof localStorage !== 'undefined' ? JSON.parse(localStorage.getItem('user') || 'null')?.token : null);

      if (token) {
        const cloned = req.clone({
          setHeaders: { Authorization: `Bearer ${token}` }
        });
        return next.handle(cloned);
      }
    } catch (e) {
      // si ocurre algún error leyendo token, continuar sin header
    }

    return next.handle(req);
  }
}
