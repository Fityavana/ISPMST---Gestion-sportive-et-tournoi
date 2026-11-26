const { Match , Pool} = require("../models");

class Tournoise {
    list=[];
    listdate=[];
    matchs=[];
    id=null;
    index=0;
    nbr_equipe=0;
    GROUP=['A','B','C','D','E','F','G','H']
    model=[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26]
    match={
        id_equip1 : null,
        id_equip2 : null,
        score_equip1 : null,
        score_equip2 : null,
        arbitre : null,
        date : null,
        id_tournoi: null,
        type : null,
        next: null
    }
    dates=[]
    constructor(id_tournoi,list_equip=[],week_begin=1,jours=[]){
        this.nbr_equipe = list_equip.length;
        if(list_equip.length==32 || list_equip.length==16 || list_equip.length==8 || list_equip.length==4 || list_equip.length==2){
            this.generer_matchs(list_equip);
        }
        this.list = this.matchs.slice();
        this.id = id_tournoi;
        this.generer_calendar(week_begin,jours)
        this.index = this.listdate.length;
        if(this.nbr_equipe>=32)
            this.groupDate()
        console.log("nombre equipe:",this.nbr_equipe);
    }
    getRandomInt(max) {
        return Math.floor(Math.random() * max);
    }
    generer_matchs(list_equip){
        this.matchs=[];
        if(list_equip.length<2)
            return null;
        let li= list_equip.length;
        while(list_equip.length>0){
            //choisir duel et group
            let a = this.getRandomInt(list_equip.length-1);
            let va = list_equip.splice(a,1)[0];
            let b = this.getRandomInt(list_equip.length-1);
            let vb = list_equip.splice(b,1)[0];
            //ajout au match
            if(li==32){
                let c = this.getRandomInt(list_equip.length-1);
                let vc = list_equip.splice(c,1)[0];
                let d = this.getRandomInt(list_equip.length-1);
                let vd = list_equip.splice(d,1)[0];
                this.matchs.push([[va,vb],[vc,vd],[va,vd],[vc,vb],[va,vc],[vb,vd]]);
            }
            else
                this.matchs.push([va,vb]);
        }
        console.log("matchs",this.matchs);
    }
    
    get_phase(){
        //si le nombre du duel est 2
        if(this.matchs.length>0)
            return this.matchs.length;

    }
    generer_calendar(week_begin=1,jours=[]){
        if(jours.length<1){
            return false
        }
        var dateb = new Date()
        var dates = []
        var p = this.nbr_equipe/2;
        dateb.setDate(dateb.getDate()+week_begin*7)
        //trouver la date du match
        var nbr = 0;
        var depth = (p==16)?48:p;
        while(p>=1){
            nbr++
            var date = new Date(dateb)
            let x = date.getDay()-jours[0]
            if(x<=0)
                date.setDate(date.getDate()-x);
            else
                date.setDate(date.getDate()+7-x+1);
            dates.push(date);
            console.log("nbr=",nbr);
            console.log("lendate",dates.length);
            for (let index = 1; index < jours.length && depth>nbr; index++) {
                nbr++
                var dat = new Date(dates[dates.length-1])
                dat.setDate(dat.getDate()+jours[index]-jours[index-1])
                dates.push(dat)
                
                console.log("nbr=",nbr);
                console.log("lendate",dates.length);
            }
            if(nbr>=depth){
                p/=2
                depth=p
                nbr=0
                console.log("p=",dates.length);
                this.listdate.push(dates)
                dates=[]
    
            }
            dateb = new Date(dat)
            
        }
    }
    groupDate(){
        var dates=[[],[],[],[],[],[],[],[]]
        var iter = 0;
        var l = parseInt(this.listdate[0].length/8)
        for (let i = 0; i < 8; i++){
            for (let index = 0; index < 6; index++) {
                dates[i].push(this.listdate[0][index*l+i])
            }
        }
        this.listdate[0] = dates;
        console.log("retour",dates)
    }
    async creer_matchs(id=null,depth=1){
        if(depth>=16){
            let a=this.list.pop()
            var d = this.listdate[0].pop()
            var pname = this.GROUP.shift()
            for (let index = 0; index < a.length; index++) {
                let match1 = await Match.create({id_equip1: a[index][0].id,
                    id_equip2: a[index][1].id,
                    score_equip1: null,
                    score_equip2:null,
                    arbitre: "JP",
                    type: depth,
                    date: d[index],
                    id_tournoi:this.id,
                    next:id
                });//setmodel match(tout champ complet sauf score)
            }
            let pool = await Pool.create({
                name:pname,
                idtournoi:this.id,
                idequipe:a[0][0].id,
                point:0,
            });
            let pool2 = await Pool.create({
                name:pname,
                idtournoi:this.id,
                idequipe:a[0][1].id,
                point:0,
            });
            let pool3 = await Pool.create({
                name:pname,
                idtournoi:this.id,
                idequipe:a[1][0].id,
                point:0,
            });
            let pool4 = await Pool.create({
                name:pname,
                idtournoi:this.id,
                idequipe:a[1][1].id,
                point:0,
            });
            console.log("dates=",this.listdate);
            console.log(depth,"model Groupe",a,'next=',id)
        }
        else if(this.matchs.length==depth && this.nbr_equipe<=16){
            //recuperer une match
            let a=this.list.pop()
            let d = (depth==2)?depth:(depth==4)?3:4
            let match1 = await Match.create({id_equip1: a[0].id,
                id_equip2: a[1].id,
                score_equip1: null,
                score_equip2:null,
                arbitre: "JP",
                type: depth,
                date: this.listdate[this.listdate.length-d].pop(),
                id_tournoi:this.id,
                next:id});//setmodel match(tout champ complet sauf score)
            console.log(depth,"model ",a,'id=',match1.id,'next=',id)

            //recuperer une match
            let a1=this.list.pop()
            let match2 = await Match.create({id_equip1: a1[0].id,
                id_equip2: a1[1].id,
                score_equip1: null,
                score_equip2:null,
                arbitre: "JP",
                type:depth,
                date: this.listdate[this.listdate.length-d].pop(),
                id_tournoi:this.id,
                next:id});//setmodel match(tout champ complet sauf score)
            console.log(depth,"model ",a1,'id=',match2.id,'next=',id)
        }else if(depth==1){
            let match2 = await Match.create({
                id_equip1: null,
                id_equip2: null,
                score_equip1: null,
                score_equip2:null,
                arbitre: "JP",
                type: 1,
                date: this.listdate[this.listdate.length-1].pop(),
                id_tournoi:this.id,
                next:id});
            this.creer_matchs(match2.id,2)
            console.log("final-model id=",match2.id,'next=',null)
                //setmodel match(tout champ complet sauf next=null)
        }else{
            let d = (depth==2)?depth:(depth==4)?3:4
            let match1 = await Match.create({
                id_equip1: null,
                id_equip2: null,
                score_equip1: null,
                score_equip2:null,
                arbitre: "JP",
                type: depth,
                date: this.listdate[this.listdate.length-d].pop(),
                id_tournoi:this.id,
                next:id});//setmodel match(tout champ null sauf next=id)
            this.creer_matchs(match1.id,depth*2)
            console.log(depth,"model id=",match1.id,'next=',id)
                

            let match2 = await Match.create({
                id_equip1: null,
                id_equip2: null,
                score_equip1: null,
                score_equip2:null,
                arbitre: "JP",
                type: depth,
                date: this.listdate[this.listdate.length-d].pop(),
                id_tournoi:this.id,
                next:id});///setmodel match(tout champ null sauf next=id)
            this.creer_matchs(match2.id,depth*2)
            console.log(depth,"model id=",match2.id,'next=',id)
                    
        }


    }
    
  }

module.exports = Tournoise;

/* var i=0;
var liste=[];
for(i=0;i<32;i++){
    liste.push({id:i,name:"IGGLIA"+i})
}

let m = new Tournois(2,liste,1,[1,2,3,4]);
console.log("Liste match",m.get_phase(),"de final");

m.creer_matchs() 

console.log("fin") */