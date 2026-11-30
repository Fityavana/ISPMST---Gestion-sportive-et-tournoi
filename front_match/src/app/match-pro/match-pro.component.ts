import { Component, OnInit } from '@angular/core';
import axios from 'axios';
import { NgForm } from '@angular/forms';
import { AuthService } from '../services/auth.service';
import { Dialogue } from '../services/Dialogue';

@Component({
  selector: 'app-match-pro',
  templateUrl: './match-pro.component.html',
  styleUrls: ['./match-pro.component.scss']
})
export class MatchProComponent implements OnInit {
  match:any={
    id:null,
    id_equip1:null,
    id_equip2:null,
    score_equip1:0,
    score_equip2:0,
    arbitre:"",
    date:""
  }
  loader:boolean=true;

  constructor(public authService: AuthService, private D: Dialogue  ) { }
  readDataM:any;
  readDataEq:any;
  
  ngOnInit(): void{
    this.getAll();
    this.getEquip();
  }
  setData(item:any){
    this.match={
      id:item.id,
      id_equip1:item.id_equip1,
      id_equip2:item.id_equip2,
      score_equip1:item.score_equip1,
      score_equip2:item.score_equip2,
      arbitre:item.arbitre,
      date:item.date,
    }
  }
  resetData(){
    this.match={
      id:null,
      id_equip1:null,
      id_equip2:null,
      score_equip1:0,
      score_equip2:0,
      arbitre:"",
      pool:""
    }
  }
  formatDate(date:string){
    return new Date(date).toLocaleDateString()
  }
  async onSubmit(form: NgForm){
    await this.addmatch();
    
  }
  async addmatch(){
    await axios.post('match/create',this.match)
      .then(res=>{
        console.log("ajouter avec success");
        this.D.AlertSuccess("ajouter avec success");
        this.getAll();
      })
    .catch (error=> {
      console.log(error);
      this.D.AlertError("add not success");
    })
  }
  isValidated(){
    if(this.match.id_equip1==null || this.match.id_equip2==null || this.match.arbitre.trim()==""|| this.match.pool.trim()=="")
      return false;
    return true;
  }
  async update(){
    console.log("match malaza:",this.match)
    await axios.put('match/update',this.match)
    .then(res=>{
      console.log("update avec success");
      this.D.AlertSuccess("modify succefuly");
      this.getAll();
    })
  .catch (error=> {
    console.log(error);
    this.D.AlertError("Erreur de modification");
  });
  }
  async Delete(key:number){
      await axios.delete('match/delete/'+key)
      .then(res=>{
        console.log("update avec success");
        this.getAll();
        //this.AlertSuccess("Delete succefully")
      })
    .catch (error=> {
      console.log(error);
      //this.AlertError("Erreur de suppression");
    });
  } 
  async getAll(){
    this.resetData();
      this.loader = true;
      await axios.get('match/all')
      .then(res=>{
        this.readDataM = res.data;
        this.loader = false;
      })
    .catch (error=> {
      console.log(error);
      this.loader = false;
    })

  };
  getRes(key:number){
    let equip = this.readDataEq?.filter((val:any)=>val.id==key);
    return equip?.[0]?.name ?? "";
  }
  async getEquip(){
    this.resetData();
      this.loader = true;
      await axios.get('equip/all')
      .then(res=>{
        this.readDataEq = res.data;
        this.loader = false;
      })
    .catch (error=> {
      console.log(error);
      this.loader = false;
    })

  };
}
