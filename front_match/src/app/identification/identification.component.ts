import { Component, OnInit } from '@angular/core';
import { NgForm } from '@angular/forms';
import axios from 'axios';
import { isAuth } from '../services/Auth';
import {Router} from "@angular/router";
@Component({
  selector: 'app-identification',
  templateUrl: './identification.component.html',
  styleUrls: ['./identification.component.scss']
})
export class IdentificationComponent implements OnInit {
  loader:boolean = false
  username: string = '';
  password: string = '';
  showAlert = false;
  constructor(private router: Router) { 
    
  }

  ngOnInit(): void {
  }

  async onSubmit(form: NgForm){
    console.log(form.value)
    this.loader = true;
    await axios.post("users/login",form.value)
    .then(res=>{
      localStorage.setItem("auth",JSON.stringify({id:res.data.id,username:res.data.username,email:res.data.email}));
      localStorage.setItem("token",JSON.stringify(res.data.token));
      localStorage.setItem("refresh",JSON.stringify(res.data.token));
      console.log("user login",res);
      this.router.navigate(['/acceuil'])
      this.loader = false
    })
    .catch(e=>{
      console.log('erreur',e)
      localStorage.clear();
      this.showAlert=true;
      this.loader = false;
    });
     
  }
  


  //isLogin
  //localStorage.getItem("token") si null return false else true
  isLogin() {
    // Récupérer le token depuis le stockage local
    const token = localStorage.getItem("token");
  
    // Si le token est null (non défini), l'utilisateur n'est pas authentifié
    // Sinon, l'utilisateur est authentifié
    if(token)
      return true;
    return false;
  }



  
  //localStorage.clear() deconnexion
  logout() {
    // Effacer les informations d'authentification du stockage local
    localStorage.clear();
    this.router.navigate(['/identification']);
    
  }
}