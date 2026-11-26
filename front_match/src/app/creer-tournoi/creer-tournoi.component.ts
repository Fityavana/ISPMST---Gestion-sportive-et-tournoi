import { Component,Input } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { Dialogue } from '../services/Dialogue';
import axios from 'axios';
import { NgForm } from '@angular/forms';
import { MatchComponent } from '../match/match.component';

@Component({
  selector: 'app-creer-tournoi',
  templateUrl: './creer-tournoi.component.html',
  styleUrls: ['./creer-tournoi.component.scss']
})
export class CreerTournoiComponent {
  @Input() executeFunction=()=>{alert("cocucocu")};
  isDropdownOpen=false;
  loader:boolean = true;
  tournoi:any={
    id:null,
    name:"",
    week:1,
    liste_equipe:[],
    days:[],
    nbr_pool:null
  }
  nbr_pool:any="";
  selectedOptionLabel:any="";
  dropdownOptions:any=[];
  jours:any=[0,0,0,0,0,0,0]
  equipes:any=[]
  constructor(public authService:AuthService, public di:Dialogue){};

  readData:any;
  ngOnInit(): void{
    this.getAllEquipes();
  }
  setData(item:any){
    this.tournoi={
      id:item.id,
      name:item.name,
      week:item.week,
      liste_equipe:item.liste_equipe,
      days:item.days,
      nbr_pool:item.nbr_pool
    }
  }
  resetData(){
    this.tournoi={
      id:null,
      name:"",
      week:1,
      liste_equipe:[],
      days:[],
      nbr_pool:null
    }
  }
  async onSubmit(){
    this.setJours();
    if(this.isValidated()){
      await this.addTournoi();
      this.readData();
    }
    else
      this.di.AlertError("Erreur detecté")
  }
  async addTournoi(){
    await axios.post('tournoi/create',this.tournoi)
      .then((res)=>{
        console.log("ajouter avec success");
        this.di.AlertSuccess("ajouter avec success");
        window.location.reload()
        
      })
    .catch (error=> {
      console.log(error);
      this.di.AlertError("add not success");
    })
  }
  setJours(){
    for (let index = 0; index < this.jours.length; index++) {
      if(this.jours[index])
        this.tournoi.days.push(index);
    }
  }
  add(item:any){
    let index = this.equipes.indexOf(item);
    let val = this.equipes.splice(index,1)[0];
    console.log("val",val);
    
    this.tournoi.liste_equipe.push(val);
  }
  delete(item:any){
    let index = this.tournoi.liste_equipe.indexOf(item);
    let val = this.tournoi.liste_equipe.splice(index,1)[0]; 
    this.equipes.push(val);
  }
  isValidated(){
    if(this.tournoi.name.trim()=="" || this.tournoi.week=="" || this.tournoi.liste_equipe.length == 0 || this.tournoi.days.length==0 || (this.tournoi.liste_equipe.length != 2 && this.tournoi.liste_equipe.length != 4 && this.tournoi.liste_equipe.length != 8 && this.tournoi.liste_equipe.length != 16 && this.tournoi.liste_equipe.length != 32 && this.tournoi.liste_equipe.length%2 !=0))
      return false;
    return true;
  }
  async update(){
    console.log("tournoi updated:",this.tournoi)
    await axios.put('tournoi/update',this.tournoi)
    .then(res=>{
      console.log("update avec success");
      this.di.AlertSuccess("Modification avec succes");
      //this.getAllE();
    })
  .catch (error=> {
    console.log(error);
    this.di.AlertError("Erreur de modification");
  });
  }
  
  async getAllEquipes(){
    this.resetData();
      this.loader = true;
      await axios.get('equip/all')
      .then(res=>{
        this.equipes = res.data;
        this.loader = false;
      })
    .catch (error=> {
      console.log(error);
      this.loader = false;
    })

  };
  
  updateDropdown() {
    const numberOfSelectedItems = this.tournoi.liste_equipe.length;
    this.dropdownOptions = this.generateOptions(numberOfSelectedItems);
    if (this.dropdownOptions.length === 0) {
      this.nbr_pool = 'Nombre de pool';
    }
  }

  generateOptions(count: number): number[] {
    this.dropdownOptions=[];
    // Génère des options en fonction du nombre d'éléments sélectionnés
    if (count === 0) {
      return [];
    }
    const options: number[] = [];
    for (let i = 1; i < count/2; i++) {
      if (count % i === 0) {
        if (i%2==0)
          this.dropdownOptions.push(i);
      }
    }
    console.log("nombre de pool possible",this.dropdownOptions);
    
    return options;
  }
  
  selectOption(option: number) {
    this.nbr_pool=0;
    this.selectedOptionLabel = `Option ${option}`;
    this.nbr_pool=option;
    if(this.tournoi.liste_equipe.length!==32 && this.tournoi.liste_equipe.length!== 16 && this.tournoi.liste_equipe.length!==8 && this.tournoi.liste_equipe.length!== 4)
      this.tournoi.nbr_pool=this.nbr_pool;
    console.log("nombre de pool selectionner:", this.tournoi.nbr_pool);
    
  }
  toggleDropdown() {
    this.isDropdownOpen = !this.isDropdownOpen;
  }
}


