import { Component } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { Dialogue } from '../services/Dialogue';
import axios from 'axios';
import { NgForm } from '@angular/forms';

@Component({
  selector: 'app-match',
  templateUrl: './match.component.html',
  styleUrls: ['./match.component.scss']
})
export class MatchComponent {
  loader:boolean = true;
  tournoi:any={
    id:null,
    name:"",
    type:""
  }

  liste_tournoi:any=[];
  constructor(public authService:AuthService, public di:Dialogue){};

  readData:any;
  ngOnInit(): void{
    this.getAll();
  }
  setData(item:any){
    this.tournoi={
      id:item.id,
      name:item.name
    }
  }
  resetData(){
    this.tournoi={
      id:null,
      name:""
    }
  }
  async onSubmit(form: NgForm){
    await this.update();
  }
  isValidated(){
    if(this.tournoi.name.trim()=="" || this.tournoi.type=="")
      return false;
    return true;
  }
  async update(){
    console.log("tournoi updated:",this.tournoi)
    await axios.put('tournoi/update',this.tournoi)
    .then(res=>{
      console.log("update avec success");
      this.di.AlertSuccess("Modification avec succes");
      this.getAll();
    })
  .catch (error=> {
    console.log(error);
    this.di.AlertError("Erreur de modification");
  });
  }
  async Delete(key:number){
      await axios.delete('tournoi/delette/'+key)
      .then(res=>{
        console.log("update avec success");
        this.getAll();
        this.di.AlertSuccess("Delete succefully")
      })
    .catch (error=> {
      console.log(error);
      this.di.AlertError("Erreur de suppression" + (error?.response?.status ? ` (code ${error.response.status})` : " (serveur injoignable)"));
    });
  }
  async getAll(){
    this.resetData();
      this.loader = true;
      await axios.get('tournoi/all')
      .then(res=>{
        this.liste_tournoi = res.data;
        this.loader = false;
      })
    .catch (error=> {
      console.log(error);
      this.loader = false;
    })

  };
}
