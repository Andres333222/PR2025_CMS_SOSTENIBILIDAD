import { Injectable } from '@angular/core';
import { Router, CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';

import { AuthenticationService } from 'app/auth/service';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
  /**
   *
   * @param {Router} _router
   * @param {AuthenticationService} _authenticationService
   */
  constructor(private _router: Router, private _authenticationService: AuthenticationService) {}

  // canActivate
  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    //let currentUser = this._authenticationService.currentUserValue;
    
    
    //if(currentUser == null && localStorage.getItem('currentUser') != null ){
    let currentUser = JSON.parse(localStorage.getItem('currentUser'));
    //}

   
    if (currentUser) {
 
      // check if route is restricted by role
      if (route.data.roles && route.data.roles.indexOf(currentUser.role) === -1) {
        // role not authorised so redirect to not-authorized page 
        this._router.navigate(['/miscellaneous/not-authorized']);
        return false;
      }
      
      //this._router.navigate(['/consulta-reclamos']);
      // authorised so return true
      return true;
    }

    // not logged in so redirect to login page with the return url
    //this._router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
    console.log("not logged in")
    this._router.navigate(['/login']);
    return false;
  }
}
