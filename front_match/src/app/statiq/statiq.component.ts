import { Component, OnInit, Input } from '@angular/core';
import { Dialogue } from '../services/Dialogue';
import axios from 'axios';
import { ActivatedRoute, ParamMap } from '@angular/router';

@Component({
  selector: 'app-statiq',
  templateUrl: './statiq.component.html',
  styleUrls: ['./statiq.component.scss']
})
export class StatiqComponent implements OnInit {
  loader:boolean=true
  pools: any=[];
  readDataPoolA:any=[];
  readDataPoolB:any=[];
  readDataPoolC:any=[];
  readDataPoolD:any=[];
  readDataPoolE:any=[];
  readDataPoolF:any=[];
  readDataPoolG:any=[];
  readDataPoolH:any=[];
  readDataEq:any=[];
  id:string='';

  constructor(private route: ActivatedRoute){this.id = this.route.snapshot.paramMap.get('id')||'';}
  

  ngOnInit(): void  {
    this.getPool();
    this.getEquip();
    
    
  }

  async getPool(){
    
    this.loader = true
    await axios.get('/pool/all/'+this.id)
    .then(res=>{
      this.pools = res.data;
      console.log('liste2',this.pools)
      this.loader=false
      this.divipool()
    })
    .catch (error=> {
      console.log(error);
      this.loader=false
    })
    console.log('Teste statique',this.id);
  };

  divipool(){
  
    console.log("liste",this.pools);
    this.readDataPoolA = []
    this.readDataPoolC = []
    this.readDataPoolD = []
    this.readDataPoolE = []
    this.readDataPoolF = []
    this.readDataPoolG = []
    this.readDataPoolH = []
    this.pools?.map((val:any)=>{
      if(val.name=='A')
        this.readDataPoolA.push(val);
      else if (val.name=='B')
        this.readDataPoolB.push(val);
      else if (val.name== 'C')
        this.readDataPoolC.push(val);
      else if (val.name== 'D')
        this.readDataPoolD.push(val);
      else if (val.name== 'E')
        this.readDataPoolE.push(val);
      else if (val.name== 'F')
        this.readDataPoolF.push(val);
      else if (val.name== 'G')
        this.readDataPoolG.push(val);
      else if (val.name== 'H')
        this.readDataPoolH.push(val);
    }
      );
      console.log("A",this.readDataPoolA);
      console.log("B",this.readDataPoolB);
      console.log("C",this.readDataPoolC);
      console.log("D",this.readDataPoolD);
      console.log("E",this.readDataPoolE);
      console.log("F",this.readDataPoolF);
      console.log("G",this.readDataPoolG);
      console.log("H",this.readDataPoolH);
  }

  // Fonction pour appliquer le tri
  appliquerTri(atri:any=[]) {
    var tri = atri.slice().sort((a:any, b:any) => {
      return b.point - a.point
      /* if (a.point < b.point) return 1;
      if (a.point > b.point) return -1;
      return 0; */
    });
    return tri;
  };

  async getEquip(){
    await axios.get('equip/all')
    .then(res=>{
      this.readDataEq = res.data;
    })
    .catch (error=> {
      console.log(error);
    })
  };
  
  resetEq(){
    this.readDataPoolA='';
    this.readDataPoolB='';
    this.readDataPoolC='';
    this.readDataPoolD='';
    this.readDataPoolE='';
    this.readDataPoolF='';
    this.readDataPoolG='';
    this.readDataPoolH='';
  }

  getRes(key:number){
    let equip = this.readDataEq?.filter((val:any)=>val.id==key);
    return equip?equip[0]?.name:"";
  };
}
