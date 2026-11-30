import { Component, OnInit, OnDestroy } from '@angular/core';
import axios from 'axios';
import { NgForm } from '@angular/forms';
import { AuthService } from '../services/auth.service';
import { Dialogue } from '../services/Dialogue';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';


@Component({
  selector: 'app-tournoi',
  templateUrl: './tournoi.component.html',
  styleUrls: ['./tournoi.component.scss']
})
export class TournoiComponent {
  
  id:string='';
  sub:string='';
  matchs:any;
  pools:any;
  standingsRefreshKey = 0;
  loader:boolean=true

  constructor(public authService:AuthService,private route: ActivatedRoute, public di:Dialogue, private router: Router) {this.id = this.route.snapshot.paramMap.get('id')||''; }
  ngOnInit(): void{
    
    this.getAll();
    this.getTour();
    this.getPoolAll();
    
    
  }
  
  async getAll(){
      this.loader = true;
      console.log("id",this.id);
      await axios.get('match/all/'+this.id)
      .then(res=>{
        this.matchs = res.data;
        this.loader = false;
        console.log("id",res.data);
      })
    .catch (error=> {
      console.log(error);
      this.loader = false;
    })
  };

  async getPoolAll(){
    this.loader = true;
    console.log("id",this.id);
    await axios.get('/pool/all/'+this.id)
    .then(res=>{
      this.pools = res.data;
      this.loader = false;
      console.log("id",res.data);
    })
  .catch (error=> {
    console.log(error);
    this.loader = false;
  })
};

  async getTour(){
    this.loader = true;
    console.log("id",this.id);
    await axios.get('tournoi/'+this.id)
    .then(res=>{
      this.sub = res.data.name;
      this.loader = false;
      console.log("id",this.sub);
    })
    .catch (error=> {
      console.log(error);
      this.loader = false;
    })
  };

  update(){

  };

  isValidated(){
    return true;
  };

  refreshStandings(){
    this.standingsRefreshKey += 1;
  }

  async delette(){
    await axios.delete('tournoi/delette/'+this.id)
    .then(res=>{
      console.log("delette avec success",res);
      this.di.AlertSuccess("Delete succefully")
      this.router.navigate(['/matches']);
    })
  .catch (error=> {
    console.log(error);
    this.di.AlertError("Erreur de suppression" + (error?.response?.status ? ` (code ${error.response.status})` : " (serveur injoignable)"));
  });
}
reloadpage(){
  window.location.reload();
}
}

