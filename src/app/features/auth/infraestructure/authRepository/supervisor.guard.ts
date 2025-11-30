import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthAPIService } from '../authAPI.service';

@Injectable({ providedIn: 'root' })
export class SupervisorGuard implements CanActivate {
  constructor(private auth: AuthAPIService, private router: Router) {}

  canActivate(): boolean {
    const user = this.auth.getLoggedUser();
    // Verificar que el usuario esté autenticado Y tenga el rol correcto
    if (user && user.token && user.role === 'supervisor') {
      return true;
    }
    // Redirigir a login si no está autenticado
    this.router.navigate(['/login']);
    return false;
  }
}
