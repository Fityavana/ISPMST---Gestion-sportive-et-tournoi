import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';

import {
  calculateTournamentStandings,
  StatistiqueGeneraleComponent
} from './statistique-generale.component';

describe('StatistiqueGeneraleComponent', () => {
  let component: StatistiqueGeneraleComponent;
  let fixture: ComponentFixture<StatistiqueGeneraleComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [StatistiqueGeneraleComponent],
      providers: [{
        provide: ActivatedRoute,
        useValue: { snapshot: { paramMap: { get: () => '8' } } }
      }]
    });
    fixture = TestBed.createComponent(StatistiqueGeneraleComponent);
    component = fixture.componentInstance;
    spyOn(component, 'initializeData').and.stub();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('includes every tournament team and ranks completed matches by football points', () => {
    const standings = calculateTournamentStandings(
      [
        { idequipe: 1, name: 'A' },
        { idequipe: 2, name: 'A' },
        { idequipe: 3, name: 'B' },
        { idequipe: 4, name: 'B' },
        { idequipe: 5, name: 'C' }
      ],
      [
        { id: 1, name: 'Alpha' },
        { id: 2, name: 'Bravo' },
        { id: 3, name: 'Charlie' },
        { id: 4, name: 'Delta' },
        { id: 5, name: 'Echo' }
      ],
      [
        { id_equip1: 1, id_equip2: 2, score_equip1: 2, score_equip2: 1 },
        { id_equip1: 3, id_equip2: 4, score_equip1: 1, score_equip2: 1 },
        { id_equip1: 1, id_equip2: 3, score_equip1: 0, score_equip2: 1 },
        { id_equip1: 2, id_equip2: 4, score_equip1: 2, score_equip2: 0 },
        { id_equip1: 2, id_equip2: 5, score_equip1: null, score_equip2: null }
      ]
    );

    expect(standings.map(team => team.teamName)).toEqual([
      'Charlie', 'Bravo', 'Alpha', 'Delta', 'Echo'
    ]);
    expect(standings[0]).toEqual(jasmine.objectContaining({
      played: 2,
      won: 1,
      draw: 1,
      lost: 0,
      goalsFor: 2,
      goalsAgainst: 1,
      goalDifference: 1,
      points: 4
    }));
    expect(standings[1]).toEqual(jasmine.objectContaining({
      goalDifference: 1,
      points: 3
    }));
    expect(standings[4]).toEqual(jasmine.objectContaining({
      played: 0,
      points: 0
    }));
  });
});
