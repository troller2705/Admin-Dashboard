import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);

  // Check if the token exists in Local Storage
  const token = localStorage.getItem('auth_token');

  if (token) {
    // Token exists -> Allow access
    return true;
  }

  // No token -> Redirect to Login page
  // We return a UrlTree so Angular handles the redirect smoothly
  return router.createUrlTree(['/login']);
};
