import { Injectable } from '@angular/core';
import {Router} from "@angular/router"
import { HttpClient } from '@angular/common/http';
import axios from 'axios';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor( private router: Router ) { }

  isAuthenticated() {
    // Récupérer le token depuis le stockage local
    const token = localStorage.getItem("token");
    if(!token){
      // if(window.location.pathname != '/acceuil' && window.location.pathname != '/identification'){
      //   this.router.navigate(['/acceuil']);
      // }
      return false;  
    }
    return true;
      
  }



  
  //localStorage.clear() deconnexion
  logout() {
    // Effacer les informations d'authentification du stockage local
    localStorage.clear();
    this.router.navigate(['/acceuil']);
  }


}
