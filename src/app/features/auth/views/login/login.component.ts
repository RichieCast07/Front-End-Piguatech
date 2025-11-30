import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthAPIService } from '../../infraestructure/authAPI.service'; 
import { CredentialModel } from '../../domain/models/credential.model';

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {
  loginForm!: FormGroup;
  errorMsg: string = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthAPIService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.errorMsg = 'Formulario inválido';
      console.error('Formulario inválido');
      return;
    }

    const credentials: CredentialModel = this.loginForm.value;

    this.authService.login(credentials).subscribe({
      next: (user) => {
        // Verificar que se recibió un usuario válido con token
        if (!user || !user.token) {
          // Si no se recibió un usuario válido, limpiar cualquier sesión previa
          this.authService.logout();
          this.errorMsg = 'Error en la autenticación. Por favor, intente nuevamente.';
          console.error('Usuario o token inválido');
          return;
        }

        const normalizedRole = user.role?.trim().toLowerCase();

        if (normalizedRole === 'supervisor') {
          this.router.navigate(['/supervisor/home']);
        } else if (normalizedRole === 'acuicultor') {
          this.router.navigate(['/acuicultor/temperature']);
        } else {
          this.errorMsg = 'Rol no reconocido, acceso denegado';
          console.error('Rol desconocido:', user.role);
          // No navegar a ninguna ruta si el rol no es válido
        }
      },
      error: (err) => {
        // En caso de error de autenticación, limpiar sesión local por seguridad
        this.authService.logout();
        this.errorMsg = err.error?.detail || 'Credenciales incorrectas. Por favor, verifique su correo y contraseña.';
        console.error('Error al loguear:', err);
        // NO navegar a ninguna ruta en caso de error
        // El usuario permanece en la página de login
      },
    });
  }
}
