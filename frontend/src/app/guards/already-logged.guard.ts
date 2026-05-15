import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthenticationService } from '../services/authentication.service';

export const alreadyLoggedGuard: CanActivateFn = () => {
  const authService = inject(AuthenticationService);
  const router = inject(Router);

  if (authService.isLoggedIn()) {
    // se já está logado, manda pra home
    return router.navigate(['/home']);
  }

  return true; // deixa entrar no login
};