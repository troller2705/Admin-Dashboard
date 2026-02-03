import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { toObservable } from '@angular/core/rxjs-interop'; // <--- Import this
import { filter, map, take } from 'rxjs/operators';
import { AuthService } from '../_services/auth.service';

export const ruleGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const requiredRule = route.data['rule'];

  // Logic to run ONCE data is ready
  const checkPermission = () => {
    if (!requiredRule) return true;

    if (auth.hasPermission(requiredRule)) {
      return true;
    }

    // Permission Failed
    console.warn(`Access blocked: Missing rule '${requiredRule}'`);
    return router.createUrlTree(['/dashboard']);
  };

  // 1. If already loaded, check immediately
  if (auth.isLoaded()) {
    return checkPermission();
  }

  // 2. If loading, WAIT for the signal to become true
  return toObservable(auth.isLoaded).pipe(
    filter(loaded => loaded === true), // Wait until true
    take(1),                           // Run once then stop
    map(() => checkPermission())       // Run the check
  );
};
