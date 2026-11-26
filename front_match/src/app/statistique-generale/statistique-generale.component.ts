import { Component, OnInit } from '@angular/core';
import axios from 'axios';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-statistique-generale',
  templateUrl: './statistique-generale.component.html',
  styleUrls: ['./statistique-generale.component.scss']
})
export class StatistiqueGeneraleComponent implements OnInit {
  loader: boolean = true;
  pools: any = [];
  readDataEq: any = [];
  datamatchs: any = [];
  id: string = '';
  standings: any = [];

  constructor(private route: ActivatedRoute) {
    this.id = this.route.snapshot.paramMap.get('id') || '';
  }

  ngOnInit(): void {
    this.initializeData();
  }

  async initializeData() {
    await this.getPool();
    await this.getEquip();
    await this.getAllMatchs();
    this.standings = this.calculateStandings();
    console.log("Classement des équipes après calcul:", this.standings);
  }

  async getPool() {
    this.loader = true;
    try {
      const res = await axios.get('/pool/all/' + this.id);
      this.pools = res.data;
      this.loader = false;
      console.log('Liste des pools:', this.pools);
    } catch (error) {
      console.log(error);
      this.loader = false;
    }
  }

  async getEquip() {
    try {
      const res = await axios.get('equip/all');
      this.readDataEq = res.data;
    } catch (error) {
      console.log(error);
    }
  }

  async getAllMatchs() {
    this.loader = true;
    try {
      const res = await axios.get('match/all/' + this.id);
      this.datamatchs = res.data;
      this.loader = false;
      console.log("Données des matchs:", this.datamatchs);
    } catch (error) {
      console.log(error);
      this.loader = false;
    }
  }

  getRes(key: number) {
    let equip = this.readDataEq?.filter((val: any) => val.id == key);
    return equip ? equip[0]?.name : "";
  }

  calculateStandings() {
    const standings: { [team: number]: any } = {};

    // Initialiser les équipes
    this.datamatchs.forEach((match: any) => {
      // Ignorer les matchs avec des scores null
      if (match.score_equip1 === null || match.score_equip2 === null) {
        return;
      }

      if (!standings[match.id_equip1]) {
        standings[match.id_equip1] = {
          team: match.id_equip1,
          played: 0,
          won: 0,
          draw: 0,
          lost: 0,
          goalsFor: 0,
          goalsAgainst: 0,
          points: 0,
          goalDifference: 0,
          totalGoals: 0
        };
      }
      if (!standings[match.id_equip2]) {
        standings[match.id_equip2] = {
          team: match.id_equip2,
          played: 0,
          won: 0,
          draw: 0,
          lost: 0,
          goalsFor: 0,
          goalsAgainst: 0,
          points: 0,
          goalDifference: 0,
          totalGoals: 0
        };
      }

      // Mise à jour des statistiques des équipes
      const teamA = standings[match.id_equip1];
      const teamB = standings[match.id_equip2];

      teamA.played += 1;
      teamB.played += 1;
      teamA.goalsFor += match.score_equip1;
      teamA.goalsAgainst += match.score_equip2;
      teamB.goalsFor += match.score_equip2;
      teamB.goalsAgainst += match.score_equip1;
      teamA.totalGoals += match.score_equip1;
      teamB.totalGoals += match.score_equip2;

      if (match.score_equip1 > match.score_equip2) {
        teamA.won += 1;
        teamA.points += 3;
        teamB.lost += 1;
      } else if (match.score_equip1 < match.score_equip2) {
        teamB.won += 1;
        teamB.points += 3;
        teamA.lost += 1;
      } else {
        teamA.draw += 1;
        teamB.draw += 1;
        teamA.points += 1;
        teamB.points += 1;
      }

      teamA.goalDifference = teamA.goalsFor - teamA.goalsAgainst;
      teamB.goalDifference = teamB.goalsFor - teamB.goalsAgainst;
    });

    // Convertir en tableau et trier
    const sortedStandings = Object.values(standings).sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
      if (b.played !== a.played) return b.played - a.played;
      if (b.totalGoals !== a.totalGoals) return b.totalGoals - a.totalGoals;
      return b.goalDifference - a.goalDifference;
    });

    console.log("Standings calculés:", sortedStandings);
    return sortedStandings;
  }
}
