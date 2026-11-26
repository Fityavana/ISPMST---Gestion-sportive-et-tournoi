import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router,
 RouterStateSnapshot } from '@angular/router';
import { Observable,of } from 'rxjs';
import { AuthService } from '../services/auth.service';
@Injectable({
    providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(private authService: AuthService,
    private router: Router) { }

    
    canActivate(next: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean> {
      if(!this.authService.isAuthenticated()){
        this.router.navigate(['/acceuil']);
      }
      return of(this.authService.isAuthenticated());
    }
}
