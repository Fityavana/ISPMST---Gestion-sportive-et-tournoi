import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import axios from 'axios';
import { ActivatedRoute } from '@angular/router';

type TeamId = number | string | null | undefined;
type GoalScore = number | string | null | undefined;

interface TournamentPoolEntry {
  idequipe: TeamId;
  name?: string | null;
}

interface TournamentTeamRecord {
  id: TeamId;
  name?: string | null;
}

interface TournamentMatch {
  id_equip1: TeamId;
  id_equip2: TeamId;
  score_equip1: GoalScore;
  score_equip2: GoalScore;
}

export interface TeamStanding {
  team: string;
  teamName: string;
  poolName: string;
  played: number;
  won: number;
  draw: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
}

function normalizeTeamId(value: TeamId): string | null {
  if (value === null || value === undefined || String(value).trim() === '') {
    return null;
  }

  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? String(id) : null;
}

function parseGoalScore(value: GoalScore): number | null {
  if (value === null || value === undefined || String(value).trim() === '') {
    return null;
  }

  const score = Number(value);
  return Number.isSafeInteger(score) && score >= 0 ? score : null;
}

export function calculateTournamentStandings(
  pools: TournamentPoolEntry[],
  teams: TournamentTeamRecord[],
  matches: TournamentMatch[]
): TeamStanding[] {
  const teamNames = new Map<string, string>();
  const standingsByTeam = new Map<string, TeamStanding>();

  teams.forEach(team => {
    const id = normalizeTeamId(team.id);
    const name = team.name?.trim();
    if (id && name) {
      teamNames.set(id, name);
    }
  });

  const getStanding = (teamId: TeamId, poolName = ''): TeamStanding | undefined => {
    const id = normalizeTeamId(teamId);
    if (!id) {
      return undefined;
    }

    const existing = standingsByTeam.get(id);
    if (existing) {
      if (!existing.poolName && poolName) {
        existing.poolName = poolName;
      }
      return existing;
    }

    const standing: TeamStanding = {
      team: id,
      teamName: teamNames.get(id) || `Équipe ${id}`,
      poolName,
      played: 0,
      won: 0,
      draw: 0,
      lost: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      goalDifference: 0,
      points: 0
    };
    standingsByTeam.set(id, standing);
    return standing;
  };

  pools.forEach(pool => {
    getStanding(pool.idequipe, pool.name?.trim() || '');
  });

  matches.forEach(match => {
    const teamA = getStanding(match.id_equip1);
    const teamB = getStanding(match.id_equip2);
    const scoreA = parseGoalScore(match.score_equip1);
    const scoreB = parseGoalScore(match.score_equip2);

    if (!teamA || !teamB || teamA === teamB || scoreA === null || scoreB === null) {
      return;
    }

    teamA.played += 1;
    teamB.played += 1;
    teamA.goalsFor += scoreA;
    teamA.goalsAgainst += scoreB;
    teamB.goalsFor += scoreB;
    teamB.goalsAgainst += scoreA;

    if (scoreA > scoreB) {
      teamA.won += 1;
      teamA.points += 3;
      teamB.lost += 1;
    } else if (scoreA < scoreB) {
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

  return Array.from(standingsByTeam.values()).sort((a, b) =>
    b.points - a.points ||
    b.goalDifference - a.goalDifference ||
    b.goalsFor - a.goalsFor ||
    b.won - a.won ||
    a.teamName.localeCompare(b.teamName, 'fr', { sensitivity: 'base' }) ||
    Number(a.team) - Number(b.team)
  );
}

@Component({
  selector: 'app-statistique-generale',
  templateUrl: './statistique-generale.component.html',
  styleUrls: ['./statistique-generale.component.scss']
})
export class StatistiqueGeneraleComponent implements OnInit, OnChanges {
  @Input() refreshKey = 0;

  loader = true;
  loadError = '';
  pools: TournamentPoolEntry[] = [];
  readDataEq: TournamentTeamRecord[] = [];
  datamatchs: TournamentMatch[] = [];
  id = '';
  standings: TeamStanding[] = [];

  constructor(private route: ActivatedRoute) {
    this.id = this.route.snapshot.paramMap.get('id') || '';
  }

  ngOnInit(): void {
    void this.initializeData();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['refreshKey'] && !changes['refreshKey'].firstChange) {
      void this.initializeData();
    }
  }

  async initializeData(): Promise<void> {
    this.loader = true;
    this.loadError = '';

    try {
      if (!this.id) {
        throw new Error('Identifiant de tournoi manquant.');
      }

      const [poolResponse, teamResponse, matchResponse] = await Promise.all([
        axios.get<TournamentPoolEntry[]>('/pool/all/' + this.id),
        axios.get<TournamentTeamRecord[]>('equip/all'),
        axios.get<TournamentMatch[]>('match/all/' + this.id)
      ]);

      if (
        !Array.isArray(poolResponse.data) ||
        !Array.isArray(teamResponse.data) ||
        !Array.isArray(matchResponse.data)
      ) {
        throw new Error('Réponse de classement invalide.');
      }

      this.pools = poolResponse.data;
      this.readDataEq = teamResponse.data;
      this.datamatchs = matchResponse.data;
      this.standings = calculateTournamentStandings(this.pools, this.readDataEq, this.datamatchs);
    } catch (error) {
      console.error('Impossible de charger le classement du tournoi.', error);
      this.standings = [];
      this.loadError = 'Le classement ne peut pas être chargé pour le moment.';
    } finally {
      this.loader = false;
    }
  }
}
