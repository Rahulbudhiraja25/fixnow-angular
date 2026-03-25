import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { Role } from '../models';
import { AuthService } from '../services/auth.service';

export function roleGuard(role: Role): CanActivateFn {
  return rolesGuard([role]);
}

export function rolesGuard(roles: Role[]): CanActivateFn {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);

    if (!auth.isAuthenticated()) {
      return router.createUrlTree(['/auth/login']);
    }

    const matchingRole = roles.find((role) => auth.availableRoles().includes(role));

    if (!matchingRole) {
      return router.createUrlTree([auth.defaultRoute()]);
    }

    auth.switchRole(matchingRole);
    return true;
  };
}
