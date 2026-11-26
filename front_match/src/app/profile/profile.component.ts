import { Component } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { NgForm } from '@angular/forms';
import axios from 'axios';
import { Router } from '@angular/router';
import { Dialogue } from '../services/Dialogue';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent {

  constructor(public authService:AuthService, private router: Router, public D:Dialogue) { }

  
  key:any;
  user:any={
    id:null,
    username:null,
    email:null,
    password:null,
    cpassword:null
  }

  ngOnInit(): void{
    this.initData();
  }

  
  initData(){
    const auth = JSON.parse(localStorage.getItem("auth")||'{}')
    this.user = {
      id:auth.id,
      username:auth.username,
      email:auth.email,
      password:"",
      cpassword:""
    }
  }
  resetuser(){
    this.user={
      id:null,
      username:null,
      email:null,
      password:null,
      cpassword:null
    }
  }
  async update(){
    console.log("user updated:",this.user);
    if(this.user.password==this.user.cpassword && this.user.password!='')
      await axios.put('users/update',this.user)
      .then(res=>{
        console.log("update avec success");
        this.D.AlertSuccess("Modification avec succes");
        this.authService.logout();
      })
    .catch (error=> {
      console.log(error);
      this.D.AlertError("Données invalide");
    });
    else{
      this.D.AlertError("Tsy lasa le modif");
    }
  }
  async Delete(key:number){
    await axios.delete('users/delete/'+key)
    .then(res=>{
      console.log("update avec success");
      this.D.AlertSuccess("Delete succefully");
      this.authService.logout();
    })
    .catch (error=> {
      console.log(error);
      this.D.AlertError("Erreur de suppression");
    });
  }
}


