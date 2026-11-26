import { NgModule, Component } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { HeaderComponent } from './header/header.component';
import { FooterComponent } from './footer/footer.component';
import { GestionEquipeComponent } from './gestion-equipe/gestion-equipe.component';
import { StatiqComponent } from './statiq/statiq.component';
import { MatchProComponent } from './match-pro/match-pro.component';

import { RouterModule, Routes } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { EquipeComponent } from './equipe/equipe.component';
import { JoueursComponent } from './joueurs/joueurs.component';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { EquipeService } from './services/equipe.service';
import { IdentificationComponent } from './identification/identification.component';

import { HttpClientModule } from '@angular/common/http';
import { ApiserviceService } from './apiservice.service';
import { RegistrationComponent } from './registration/registration.component';
import { AcceuilComponent } from './acceuil/acceuil.component';
import { StatistiqueGeneraleComponent } from './statistique-generale/statistique-generale.component';
import { CreerTournoiComponent } from './creer-tournoi/creer-tournoi.component';
import { MatchComponent } from './match/match.component';
import { CardMatchComponent } from './card-match/card-match.component';
import { TournoiComponent } from './tournoi/tournoi.component';
import { ProfileComponent } from './profile/profile.component';



const route : Routes =[]

@NgModule({
  declarations: [
    AppComponent,
    HeaderComponent,
    FooterComponent,
    GestionEquipeComponent,
    StatiqComponent,
    MatchProComponent,
    EquipeComponent,
    JoueursComponent,
    IdentificationComponent,
    RegistrationComponent,
    AcceuilComponent,
    StatistiqueGeneraleComponent,
    CreerTournoiComponent,
    MatchComponent,
    CardMatchComponent,
    TournoiComponent,
    ProfileComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    ReactiveFormsModule,
    FormsModule,
    RouterModule.forRoot(route),
    NgbModule,
    HttpClientModule
  ],
  providers: [ApiserviceService],
  bootstrap: [AppComponent]
})
export class AppModule { }
