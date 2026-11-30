import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { EquipeComponent } from './equipe/equipe.component';
import { FooterComponent } from './footer/footer.component';
import { HeaderComponent } from './header/header.component';
import { IdentificationComponent } from './identification/identification.component';
import { JoueursComponent } from './joueurs/joueurs.component';
import { MatchProComponent } from './match-pro/match-pro.component';
import { GestionEquipeComponent } from './gestion-equipe/gestion-equipe.component';
import { StatiqComponent } from './statiq/statiq.component';
import { RegistrationComponent} from './registration/registration.component'
import { AcceuilComponent } from './acceuil/acceuil.component';
import { AuthGuard } from './auth/auth.guard';
import { StatistiqueGeneraleComponent } from './statistique-generale/statistique-generale.component';
import { CreerTournoiComponent } from './creer-tournoi/creer-tournoi.component';
import { MatchComponent } from './match/match.component';
import { TournoiComponent } from './tournoi/tournoi.component';
import { CardMatchComponent } from './card-match/card-match.component';
import { ProfileComponent } from './profile/profile.component';

const routes: Routes = [
  {path:'acceuil', component: AcceuilComponent},
  {path:'equipe',component:EquipeComponent},
  {path:'tournoi/:id',component:TournoiComponent},
  {path:'cardM',component:CardMatchComponent},
  {path:'footer',component:FooterComponent},
  {path:'header',component:HeaderComponent},
  {path:'identification',component:IdentificationComponent},
  {path:'joueurs',component:JoueursComponent},
  {path:'match-pro',component:MatchProComponent},
  {path:'equipes',component:GestionEquipeComponent},
  {path:'resulta',redirectTo:'equipes',pathMatch:'full'},
  {path:'statiq',component:StatiqComponent},
  {path:'matches',component:MatchComponent},
  {path:'creer-match',component:StatistiqueGeneraleComponent},
  {path:'creer-tournoi',component:CreerTournoiComponent,canActivate:[AuthGuard]},
  {path: 'register', component: RegistrationComponent, canActivate: [ AuthGuard ]},
  {path:'profile',component:ProfileComponent, canActivate: [ AuthGuard ]},
  {path:'', component: AcceuilComponent},
  { path: '**', redirectTo: 'notFound', pathMatch: 'full'  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
