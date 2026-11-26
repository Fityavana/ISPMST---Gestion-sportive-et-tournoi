import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StatistiqueGeneraleComponent } from './statistique-generale.component';

describe('StatistiqueGeneraleComponent', () => {
  let component: StatistiqueGeneraleComponent;
  let fixture: ComponentFixture<StatistiqueGeneraleComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [StatistiqueGeneraleComponent]
    });
    fixture = TestBed.createComponent(StatistiqueGeneraleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
