import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);

  // 1. Get the token from LocalStorage
  const token = localStorage.getItem('auth_token');

  // 2. Clone the request and attach the token header
  // (We clone because requests are read-only in Angular)
  let authReq = req;
  if (token) {
    authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }

  // 3. Send the request and listen for 401 errors
  return next(authReq).pipe(
    catchError((error) => {
      // If the backend says "Unauthorized", our token is bad/expired
      if (error.status === 401) {
        localStorage.removeItem('auth_token'); // Clear bad token
        router.navigate(['/login']);           // Kick to login
      }
      return throwError(() => error);
    })
  );
};
