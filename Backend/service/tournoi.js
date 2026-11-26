const { Match, Pool } = require("../models");

class Tournois {
    list = [];
    listdate = [];
    matchs = [];
    id = null;
    index = 0;
    nbr_pool = 0;
    nbr_equipe = 0;
    GROUP = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
    model = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26];
    match = {
        id_equip1: null,
        id_equip2: null,
        score_equip1: null,
        score_equip2: null,
        arbitre: null,
        date: null,
        id_tournoi: null,
        type: null,
        next: null
    };
    dates = [];

    constructor(id_tournoi, list_equip = [], week_begin = 1, jours = [], nbr_pool = 0) {
        this.nbr_equipe = list_equip.length;
        this.nbr_pool = nbr_pool;
        if (list_equip.length === 32 || list_equip.length === 16 || list_equip.length === 8 || list_equip.length === 4 || list_equip.length === 2 || list_equip.length % 2 === 0) {
            this.generer_matchs(list_equip);
        }

        this.list = this.matchs.slice();
        console.log("list", this.list);
        this.id = id_tournoi;
        this.generer_calendar(week_begin, jours);
        this.index = this.listdate.length;
        if (this.nbr_equipe >= 32 || this.nbr_pool > 0) {
            this.groupDate();
        }
        console.log("nombre equipe:", this.nbr_equipe);
    }

    getRandomInt(max) {
        return Math.floor(Math.random() * max);
    }
    genererMatchesSansSuccession(teams) {
        let n = teams.length;
        let matches = [];
        let allMatches = [];
        let all=0
        let filter = [];
        
        // Générer toutes les combinaisons possibles de matches
        for (let i = 0; i < n-1; i++) {
            for (let j = i + 1; j < n; j++) {
                allMatches.push([teams[i], teams[j]]);
            }
        }
        all=allMatches.length
        console.log("ireto avy all",allMatches);
        // Fonction pour vérifier si une équipe joue deux fois de suite
        function estValidePourAjout(match) {
            console.log("filtre",filter);
            if (matches.length === 0 || allMatches.length<2){
                filter.push(match[0].id);
                filter.push(match[1].id);
                let d = teams.length-filter.length;
                if(d<2){
                    filter.splice(0,d==1?1:2);
                }
                return true;
            }
            else if(filter.indexOf(match[0].id)==-1 && filter.indexOf(match[1].id)==-1){
                filter.push(match[0].id);
                filter.push(match[1].id);
                let d = teams.length-filter.length;
                if(d<2){
                    filter.splice(0,d==1?1:2);
                }
                return true;
            }
            return false;
            
        }
    
        // Générer les matches en évitant les participations successives
        while (allMatches.length > 0) {
            let matchAjoute = false;
            for (let i = 0; i < allMatches.length; i++) {
                const match = allMatches[i];
                if (estValidePourAjout(match)) {
                    matches.push(match);
                    allMatches.splice(i, 1);
                    matchAjoute = true;
                    break;
                }
            }
            console.log("ireto avy",matches);
            console.log("nombre equipe",teams.length);
            console.log("nombre maths",all);
            console.log("nombre maths",matches.length);
            if (!matchAjoute) {
                filter.splice(0,1)
                //throw new Error("Impossible de générer un calendrier sans matchs successifs.");
            }
        }
    
        return matches;
    }
    
    
    generer_matchs(list_equip) {
        this.matchs = [];
        if (list_equip.length < 2) return null;
        let li = list_equip.length;
        while (list_equip.length > 0) {

            //ajout au match
            if (li === 32) {
                //choisir duel et group
                let a = this.getRandomInt(list_equip.length - 1);
                let va = list_equip.splice(a, 1)[0];
                let b = this.getRandomInt(list_equip.length - 1);
                let vb = list_equip.splice(b, 1)[0];
                let c = this.getRandomInt(list_equip.length - 1);
                let vc = list_equip.splice(c, 1)[0];
                let d = this.getRandomInt(list_equip.length - 1);
                let vd = list_equip.splice(d, 1)[0];
                this.matchs.push([[va, vb], [vc, vd], [va, vd], [vc, vb], [va, vc], [vb, vd]]);
            } else if (li === 6 || (li > 9 && li < 15) || (li > 17 && li < 31) || li % 2 === 0 && this.nbr_pool > 0) {
                let tab = [];
                for (let index = 0; index < li/this.nbr_pool; index++) {
                    let ao = this.getRandomInt(list_equip.length - 1);
                    let vao = list_equip.splice(ao, 1)[0];
                    tab.push(vao);
                }
                //gerer un adverse
                let matchs = this.genererMatchesSansSuccession(tab);
                console.log("coucocu",matchs);
                this.matchs.push(matchs);
                
            } else {
                let a = this.getRandomInt(list_equip.length - 1);
                let va = list_equip.splice(a, 1)[0];
                let b = this.getRandomInt(list_equip.length - 1);
                let vb = list_equip.splice(b, 1)[0];
                this.matchs.push([va, vb]);
            }
        }
        console.log("matchs", this.matchs);
    }

    get_phase() {
        if (this.matchs.length > 0) return this.matchs.length;
    }

    generer_calendar(week_begin = 1, jours = []) {
        if (jours.length < 1) return false;
        var dateb = new Date();
        var dates = [];
        var p = this.nbr_equipe / 2;
        dateb.setDate(dateb.getDate() + week_begin * 7);
        var nbr = 0;
        var depth = (p === 16) ? 48 : p;
        if (this.nbr_pool > 0) {
            let n = this.nbr_equipe / this.nbr_pool;
            depth = this.nbr_pool * ((n * (n - 1)) / 2);
        }

        while (p >= 1) {
            nbr++;
            var date = new Date(dateb);
            let x = date.getDay() - jours[0];
            if (x <= 0)
                date.setDate(date.getDate() - x);
            else
                date.setDate(date.getDate() + 7 - x + 1);
            dates.push(date);
            console.log("nbr=", nbr);
            console.log("lendate", dates.length);
            for (let index = 1; index < jours.length && depth > nbr; index++) {
                nbr++;
                var dat = new Date(dates[dates.length - 1]);
                dat.setDate(dat.getDate() + jours[index] - jours[index - 1]);
                dates.push(dat);

                console.log("date create", dat);
                console.log("lendate", dates.length);
            }
            if (nbr >= depth) {
                p /= 2;
                if (this.listdate.length <= 0 && this.nbr_pool > 0) {
                    p = this.nbr_pool;
                }
                depth = p;
                nbr = 0;
                this.listdate.push(dates);
                console.log(depth,"p=", dates.length);
                dates = [];

            }
            dateb = new Date(dat);
        }
    }

    groupDate() {
        var dates = [[], [], [], [], [], [], [], []];
        var iter = 0;
        if (this.nbr_pool > 0) {
            dates = [];
            for (let i = 0; i < this.nbr_pool; i++) {
                dates.push([]);
            }
            let n = this.nbr_equipe / this.nbr_pool;
            let m = ((n * (n - 1)) / 2);
            //var l = parseInt(this.listdate[0].length / this.nbr_pool);
            for (let i = 0; i < this.nbr_pool; i++) {
                for (let index = 0; index < m; index++) {
                    dates[i].push(this.listdate[0][i * m + index]);
                    console.log(i * m + index,"menaka maga",this.listdate[0][i * l + index]);
                }
            }
            /* let m = parseInt(this.listdate[0].length / this.nbr_pool);
            for (let index = 0; index < this.nbr_pool; index++) {
                let d = [];
                for (let index2 = 0; index2 < m; index2++) {
                    d.push(this.listdate[0][index * this.nbr_pool + index2]);
                    console.log(index2 * m + index,"menaka maga",this.listdate[0][index * this.nbr_pool + index2]);
                }
                dates.push(d);
            } */
        } else {
            var l = parseInt(this.listdate[0].length / 8);
            for (let i = 0; i < 8; i++) {
                for (let index = 0; index < 6; index++) {
                    dates[i].push(this.listdate[0][index * l + i]);
                    
                }
            }
        }

        this.listdate[0] = dates;
        console.log("retour", dates);
    }
    addUniqueElement(array, element) {
        if (!array.includes(element)) {
            array.push(element);
        }
    }

    async creer_match_pool(id = null, depth = 1) {
        let a = this.list.pop();
        if (!a) {
            console.log("Error: Pool matches are empty.");
            return;
        }
        var d = this.listdate[0].pop();
        if (!d) {
            console.log("Error: Pool dates are empty.");
            return;
        }
        var pname = this.GROUP.shift();
        console.log("menaka mahagaga2.0:",a);
        let tab=[];
        for (let index = 0; index < a.length; index++) {
            let match1 = await Match.create({
                id_equip1: a[index][0].id,
                id_equip2: a[index][1].id,
                score_equip1: null,
                score_equip2: null,
                arbitre: "JP",
                type: depth,
                date: d[index],
                id_tournoi: this.id,
                next: id
            });
            console.log(`Match created: ${a[index][0].id} vs ${a[index][1].id} on ${d[index]}`);
            this.addUniqueElement(tab,a[index][0].id);
            this.addUniqueElement(tab,a[index][1].id);
        }
        tab.forEach(async (element) => {
            let pool = await Pool.create({
                name: pname,
                idtournoi: this.id,
                idequipe: element,
                point: 0,
            });
        });

        //console.log(`Pool created: ${pname} with teams ${a[0][0].id} and ${a[0][1].id}`);
        // Repeat for all teams in pool
    }

    async creer_matchs(id = null, depth = 1) {
        if (depth > this.nbr_pool && this.nbr_pool != 0 && this.nbr_pool != null) {
            await this.creer_match_pool(id, depth);
        } else if (depth >= 16) {
            let a = this.list.pop();
            var d = this.listdate[0].pop();
            var pname = this.GROUP.shift();
            for (let index = 0; index < a.length; index++) {
                let match1 = await Match.create({
                    id_equip1: a[index][0].id,
                    id_equip2: a[index][1].id,
                    score_equip1: null,
                    score_equip2: null,
                    arbitre: "JP",
                    type: depth,
                    date: d[index],
                    id_tournoi: this.id,
                    next: id
                });
                console.log(`Match created: ${a[index][0].id} vs ${a[index][1].id} on ${d[index]}`);
            }
            let pool = await Pool.create({
                name: pname,
                idtournoi: this.id,
                idequipe: a[0][0].id,
                point: 0,
            });
            let pool2 = await Pool.create({
                name: pname,
                idtournoi: this.id,
                idequipe: a[0][1].id,
                point: 0,
            });
            let pool3 = await Pool.create({
                name: pname,
                idtournoi: this.id,
                idequipe: a[1][0].id,
                point: 0,
            });
            let pool4 = await Pool.create({
                name: pname,
                idtournoi: this.id,
                idequipe: a[1][1].id,
                point: 0,
            });
            console.log("dates=", this.listdate);
            console.log(depth, "model Groupe", a, 'next=', id);
        } else if ((this.nbr_pool == 0 || this.nbr_pool == null) && this.matchs.length === depth && this.nbr_equipe <= 16) {
            console.log(depth, "match ", this.matchs, 'nbr=', this.nbr_equipe);
            //recuperer une match
            let a = this.list.pop();
            let d = (depth === 2) ? depth : (depth === 4) ? 3 : 4;
            let match1 = await Match.create({
                id_equip1: a[0].id,
                id_equip2: a[1].id,
                score_equip1: null,
                score_equip2: null,
                arbitre: "JP",
                type: depth,
                date: this.listdate[this.listdate.length - d].pop(),
                id_tournoi: this.id,
                next: id
            });
            console.log(depth, "model ", a, 'id=', match1.id, 'next=', id);

            //recuperer une match
            let a1 = this.list.pop();
            let match2 = await Match.create({
                id_equip1: a1[0].id,
                id_equip2: a1[1].id,
                score_equip1: null,
                score_equip2: null,
                arbitre: "JP",
                type: depth,
                date: this.listdate[this.listdate.length - d].pop(),
                id_tournoi: this.id,
                next: id
            });
            console.log(depth, "model ", a1, 'id=', match2.id, 'next=', id);
        } else if (depth === 1) {
            let match2 = await Match.create({
                id_equip1: null,
                id_equip2: null,
                score_equip1: null,
                score_equip2: null,
                arbitre: "JP",
                type: 1,
                date: this.listdate[this.listdate.length - 1].pop(),
                id_tournoi: this.id,
                next: id
            });
            this.creer_matchs(match2.id, 2);
            console.log("final-model id=", match2.id, 'next=', null);
        } else {
            let d = (depth === 2) ? depth : (depth === 4) ? 3 : 4;
            let match1 = await Match.create({
                id_equip1: null,
                id_equip2: null,
                score_equip1: null,
                score_equip2: null,
                arbitre: "JP",
                type: depth,
                date: this.listdate[this.listdate.length - d].pop(),
                id_tournoi: this.id,
                next: id
            });
            this.creer_matchs(match1.id, depth * 2);
            console.log(depth, "model id=", match1.id, 'next=', id);

            let match2 = await Match.create({
                id_equip1: null,
                id_equip2: null,
                score_equip1: null,
                score_equip2: null,
                arbitre: "JP",
                type: depth,
                date: this.listdate[this.listdate.length - d].pop(),
                id_tournoi: this.id,
                next: id
            });
            this.creer_matchs(match2.id, depth * 2);
            console.log(depth, "model id=", match2.id, 'next=', id);

        }
    }
}

module.exports = Tournois;
