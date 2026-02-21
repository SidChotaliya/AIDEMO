import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';

export function adminGuard() {
  const auth = inject(AuthService);
  const router = inject(Router);
  
  const currentUser = auth.currentUser();
  
  if (currentUser?.role === 'admin') {
    return true;
  }
  
  console.warn('Access denied: Admin role required');
  router.navigate(['/'], {
    queryParams: { unauthorized: true },
    skipLocationChange: false
  });
  
  return false;
}
