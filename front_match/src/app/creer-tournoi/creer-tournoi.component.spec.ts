import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreerTournoiComponent } from './creer-tournoi.component';

describe('CreerTournoiComponent', () => {
  let component: CreerTournoiComponent;
  let fixture: ComponentFixture<CreerTournoiComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CreerTournoiComponent]
    });
    fixture = TestBed.createComponent(CreerTournoiComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
