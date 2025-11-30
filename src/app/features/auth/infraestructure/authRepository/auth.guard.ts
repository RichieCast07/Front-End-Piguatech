import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AuthAPIService } from '../authAPI.service';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
  constructor(private auth: AuthAPIService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    const user = this.auth.getLoggedUser();
    
    // Verificar que el usuario esté autenticado con un token válido
    if (user && user.token) {
      return true;
    }
    
    // Si no está autenticado, redirigir a login
    // Guardar la URL a la que intentaba acceder para redirigir después del login
    this.router.navigate(['/login'], { 
      queryParams: { returnUrl: state.url } 
    });
    return false;
  }
}
