import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import {ApiserviceService} from '../apiservice.service';
import axios from 'axios';
import { NgForm } from '@angular/forms';
import { AuthService } from '../services/auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-gestion-equipe',
  templateUrl: './gestion-equipe.component.html',
  styleUrls: ['./gestion-equipe.component.scss']
})
export class GestionEquipeComponent implements OnInit{

  name: string = '';
  loader:boolean = true;
  equip:any={
    id:null,
    name:""
  }
  constructor(public authService:AuthService) { }
  
  readData:any;
  
  ngOnInit(): void{
    this.getAll();
  }
  setData(item:any){
    this.equip={
      id:item.id,
      name:item.name
    }
  }
  resetData(){
    this.equip={
      id:null,
      name:""
    }
    this.name="";
  }
  async onSubmit(form: NgForm){
    await this.addEquip(this.name);
  }
  async addEquip(name:string){
    await axios.post('equip/create',{name})
      .then(res=>{
        console.log("ajouter avec success");
        this.AlertSuccess("ajouter avec success");
        this.getAll();
      })
    .catch (error=> {
      console.log(error);
      this.AlertError("add not success");
    })
  }
  isValidated(){
    if(this.equip.name.trim()=="" || this.equip.score==0)
      return false;
    return true;
  }
  async update(){
    console.log("equip updated:",this.equip)
    await axios.put('equip/update',this.equip)
    .then(res=>{
      console.log("update avec success");
      this.AlertSuccess("Modification avec succes");
      this.getAll();
    })
  .catch (error=> {
    console.log(error);
    this.AlertError("Erreur de modification");
  });
  }
  async Delete(key:number){
      await axios.delete('equip/delete/'+key)
      .then(res=>{
        console.log("update avec success");
        this.getAll();
        this.AlertSuccess("Delete succefully")
      })
    .catch (error=> {
      console.log(error);
      this.AlertError("Erreur de suppression");
    });
  }
  async getAll(){
    this.resetData();
      this.loader = true;
      await axios.get('equip/all')
      .then(res=>{
        this.readData = res.data;
        this.loader = false;
      })
    .catch (error=> {
      console.log(error);
      this.loader = false;
    })

  };
  AlertSuccess(message:string){
    Swal.fire({
      title: "Success",
      text: message,
      icon: "success"
    });
  }
  AlertError(message:string){
    Swal.fire({
      title: "Error",
      text: message,
      icon: "error"
    });
  }

}
