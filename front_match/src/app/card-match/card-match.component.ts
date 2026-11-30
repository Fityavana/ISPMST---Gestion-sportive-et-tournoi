import { Component, Input,Output, EventEmitter } from '@angular/core';
import axios from 'axios';
import { NgForm } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { Dialogue } from '../services/Dialogue';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-card-match',
  templateUrl: './card-match.component.html',
  styleUrls: ['./card-match.component.scss']
})
export class CardMatchComponent {
  @Input({required: true}) matchs!: any;
  @Output() Refresh = new EventEmitter<any>();
  datamatchs:any = []
  loader:Boolean=true;
  id:string='';
  pools:any=[];
  nbr_pool:number=0;
  readDataEq:any=[];
  readfinal:any=[];
  readdemi:any=[];
  readquart:any=[];
  readhuit:any=[];
  readpool:any=[];
  scorevalid:boolean=false;
  match:any={
    id:null,
    id_equip1:null,
    id_equip2:null,
    date:null,
    score_equip1:0,
    score_equip2:0,
    point1:0,
    point2:0,
    type:1,
    arbitre:"JP",
    id_tournoi:null
  }

  date:string=new Date().toDateString()
  constructor(public authService: AuthService, public D:Dialogue, private route: ActivatedRoute, ){this.id = this.route.snapshot.paramMap.get('id')||'';}

  ngOnInit(): void{
    this.loader=true
    this.getnbr_pool();
    this.getPools();
    this.getAllMatchs();
    this.getEquip();
    this.loader=false;
  }
  /* ngOnChanges(){
    if(this.matchs && this.readfinal.length==0 && this.loader){
      this.datamatchs = this.matchs;
      this.getdivision();
      this.loader=false
    }
      
    
  } */
  async getAllMatchs(){
    this.loader = true;
      console.log("id",this.id);
      await axios.get('match/all/'+this.id)
      .then(res=>{
        this.datamatchs = res.data;
        this.getdivision(res.data)
        this.loader = false;
        console.log("id",res.data);
      })
    .catch (error=> {
      console.log(error);
      this.loader = false;
    })
  }


  scoreV(){
    if(this.match.score_equip1!=null || this.match.score_equip2!=null){
      if(this.match.type!=16)
        if(this.match.score_equip1==this.match.score_equip2)
            return true;
    }
    return false;
  }

  validchiffre(c:number){
    if(c<0){
      this.D.AlertError("Données invalide");
      return false;
    }
    return true;
  }

  pointvalid(){
      // Les tirs au but ne concernent que les matchs nuls hors phase de poules.
      // Dans les autres cas, point1/point2 (souvent 0/0 en base) ne doivent pas bloquer l'enregistrement.
      if(!this.scoreV())
        return true;
      return (this.match.point1!=this.match.point2 || this.match.point2==null && this.match.point1==null)
  }

  getdivision(data:any=this.datamatchs){
    console.log("liste",this.matchs);
    this.readfinal = []
    this.readdemi = []
    this.readquart = []
    this.readhuit = []
    this.readpool = []
    data?.map((val:any)=>{
      if(val.type==1)
        this.readfinal.push(val);
      else if (val.type==2)
        this.readdemi.push(val);
      else if (val.type== 4)
        this.readquart.push(val);
      else if (val.type== 8)
        this.readhuit.push(val);
      else if (val.type== 16)
        this.readpool.push(val);
    }
      );
      console.log("finale",this.readfinal);
      console.log("demi final",this.readdemi);
      console.log("quart",this.readquart);
      console.log("huit",this.readhuit);
      console.log("pool",this.readpool);
  }
  getRes(key:number){
    let equip = this.readDataEq?.filter((val:any)=>val.id==key);
    return equip?equip[0]?.name:"";
  }
  resetData (){
    this.match={
      id:null,
      id_equip1:null,
      id_equip2:null,
      date:null,
      score_equip1:0,
      score_equip2:0,
      point1:0,
      point2:0,
      type:1,
      arbitre:"JP",
      id_tournoi:null
    }
  }
  setData(item:any){ 
    this.match={
      id : item.id,
      id_equip1 : item.id_equip1,
      id_equip2 : item.id_equip2,
      score_equip1 : item.score_equip1,
      score_equip2 : item.score_equip2,
      date :item.date.slice(0,10),
      arbitre:item.arbitre,
      point1:item.point1,
      point2:item.point2,
      type:item.type,
      id_tournoi:item.id_tournoi
      
    }
       //id,id_equip1,id_equip2,score_equip1,score_equip2,point1,point2,date,type,id_tournoi
  }
  getDay(d:string){
    let w = ["Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi","Dimanche"]
    let s = new Date(d).getDay();
    return w[s-1]?w[s-1]:"";
  }
  getEtat(d:string,score:any){
    let s = new Date(d).toDateString();
    if(score==null){
      if(s==this.date)
        return 1;
      return 0;
    }
    return 2;
  }
  async getEquip(){
      await axios.get('equip/all')
      .then(res=>{
        this.readDataEq = res.data;
      })
    .catch (error=> {
      console.log(error);
    })

  };
  
  async getPools(){
    await axios.get('pool/all/'+this.id)
    .then(res=>{
   
      res.data.map((val:any)=>{
        this.pools[val.idequipe] = val;
      })
      console.log("poo",this.pools)
    })
    .catch (error=> {
      console.log(error);
    })
  };

  async getnbr_pool(){
    try {
      const res = await axios.get('/tournoi/' + this.id);
      // Assumons que res.data est un tableau de trois éléments et nous voulons récupérer le premier élément
      if (res.data.length ) {
        this.nbr_pool = res.data[2];
        // Nous stockons la première valeur dans un attribut spécifique ou nous l'utilisons directement
        console.log("Nbr de pool du tournois: ", this.nbr_pool);
      }
    } catch (error) {
      console.log(error);
    }
  };

  fermerModale(){
    (document.querySelector('#CardModal .btn-close') as HTMLElement | null)?.click();
  }

  detailErreur(error:any){
    return error?.response?.status ? ` (code ${error.response.status})` : ' (serveur injoignable)';
  }

  async update(){
    console.log("match updated:",this.match);
    if(!(this.validchiffre(this.match.score_equip1) && this.validchiffre(this.match.score_equip2) && this.validchiffre(this.match.point1) && this.validchiffre(this.match.point2)))
      return; // validchiffre() a déjà affiché « Données invalide »
    if(!this.pointvalid()){
      this.D.AlertError("Match nul : saisissez des tirs au but différents pour désigner un vainqueur");
      return;
    }
    await axios.put('match/update',this.match)
      .then(res=>{
        console.log("update avec success");
        this.fermerModale();
        this.D.AlertSuccess("Modification avec succes");
        this.getAllMatchs()
        this.resetData();
      })
    .catch (error=> {
      console.log(error);
      this.D.AlertError("Erreur d'enregistrement" + this.detailErreur(error));
    });
  }

}
