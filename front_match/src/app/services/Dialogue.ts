import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class Dialogue {

  constructor() { }

  AlertSuccess(message:string){
    Swal.fire({
      title: "Success",
      text: message,
      icon: "success"
    });
  }
  AlertError(message:string,auth=true){
    if(!auth){
      localStorage.clear();
    }
      
    Swal.fire({
      title: "Error",
      text: message,
      icon: "error"
    });
  }
}