import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import axios from 'axios';
import { Dialogue } from '../services/Dialogue';

@Component({
  selector: 'app-registration',
  templateUrl: './registration.component.html',
  styleUrls: ['./registration.component.scss']
})
export class RegistrationComponent implements OnInit {
  username: string = '';
  email: string ='';
  password: string = '';
  cpassword: string ='';
  showAlert = false;

  constructor(private router: Router, private D: Dialogue ) { }

  ngOnInit(): void {
  }

  isValidate(){
    if(this.email.trim()=="" || this.password.length==0 || this.username.trim()=="" || this.cpassword!=this.password ){
      return false;
    }
      
    return true;
  }

  async onSubmit(form: NgForm){
    console.log("aiz e",form.value);
    this.showAlert=false;
    if(this.isValidate()){
      await axios.post("users/register",form.value)
      .then(res=>{
        console.log("user login",res);
        this.router.navigate(['/identification']);
        this.D.AlertSuccess("Register avec success");
      })
      .catch(error=>{
        console.log('erreur',error)
        if (error.response?.status === 401)
          this.D.AlertError("User not connecter",false);
        else if(error.response.status==409)
          this.D.AlertError("Username alredy use");
        else
          this.D.AlertError("error register");
      });
    }else
      this.showAlert=true;
    
  }

}
