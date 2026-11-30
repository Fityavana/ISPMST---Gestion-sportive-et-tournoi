# ISPMST - Gestion sportive et tournoi

Application web full-stack pour organiser des tournois sportifs, gérer les équipes et suivre les résultats des rencontres.

## Aperçu

Le projet fournit une interface Angular et une API REST Node.js permettant de :

- créer des comptes utilisateurs et gérer une authentification par jeton JWT ;
- gérer les équipes participantes ;
- créer des tournois à 2, 4, 8, 16 ou 32 équipes ;
- répartir les équipes en poules ;
- générer automatiquement les rencontres et leur calendrier ;
- enregistrer les scores des matchs ;
- suivre les classements et les statistiques des équipes ;
- afficher les tableaux de matchs, poules, tournois et profils.

Les points forts du projet sont la génération de rencontres, la gestion des phases éliminatoires et la mise à jour des classements à partir des scores saisis.

## Technologies

### Frontend

- Angular 16
- TypeScript
- RxJS
- Angular Router
- Bootstrap
- Angular Material
- Bootstrap Icons
- Anime.js
- Axios
- SweetAlert2
- Karma / Jasmine

### Backend

- Node.js
- Express
- Sequelize
- MySQL / MySQL2
- JSON Web Token
- bcrypt
- dotenv
- CORS
- Body Parser

## Architecture

```text
.
├── Backend/
│   ├── config/          # Configuration Sequelize
│   ├── middleware/      # Middleware d'authentification
│   ├── migrations/      # Migrations de la base de données
│   ├── models/          # Modèles Sequelize
│   ├── service/         # Génération des tournois et calendriers
│   ├── seeders/         # Jeux de données éventuels
│   └── index.js         # API Express
└── front_match/
    ├── src/app/         # Composants, routes et services Angular
    └── src/assets/      # Images et ressources visuelles
```

## Fonctionnalités principales

### Accueil et animations

- La page d'accueil présente un terrain de football en perspective CSS et un ballon SVG ombré.
- Anime.js est chargé à la demande sur cette page pour animer l'arrivée du contenu et le ballon.
- Les animations sont désactivées lorsque la préférence système `prefers-reduced-motion` est active.
- Le pied de page passe d'une colonne sur mobile à deux colonnes sur petit écran et trois colonnes sur grand écran, avec des liens et icônes sociales adaptés au tactile.
- L'en-tête utilise un menu mobile accessible avec bouton d'ouverture, fermeture au clic sur un lien ou avec Échap, une navigation horizontale sur grand écran et de légères animations de survol/clic respectant la préférence de réduction des mouvements.

### Consultation et actions authentifiées

- Les visiteurs non connectés peuvent consulter les tournois, les matchs et leurs détails.
- Les contrôles de création, de modification et de suppression sont affichés uniquement aux utilisateurs connectés.
- Les détails des matchs restent consultables, mais leurs champs de score sont en lecture seule pour les visiteurs.
- L'accès direct à la page de création de tournoi est protégé par la garde d'authentification Angular.
- La page Profil propose un tableau de bord administrateur responsive avec les initiales du compte, son état de session, les informations personnelles, des raccourcis vers les équipes, les matchs et la création de tournois, ainsi que les actions de modification et de déconnexion.

### Tournois

- Création et modification des tournois.
- La liste des tournois présente chaque compétition dans une carte responsive avec un accès direct au calendrier et des actions d'administration réservées aux comptes connectés.
- Sélection des équipes participantes.
- Choix de la semaine de début et des jours de compétition.
- Organisation en phases directes ou en poules.
- Génération automatique de matchs avec progression vers les matchs suivants.
- Suppression d'un tournoi avec ses matchs et ses poules associés.
- Le classement général liste toutes les équipes inscrites, y compris celles sans match terminé. Une victoire vaut 3 points, un nul 1 point et une défaite 0 point ; les égalités sont départagées par la différence de buts, puis les buts marqués et les victoires.

### Rencontres

- Création et mise à jour des matchs.
- Gestion des scores et des dates.
- Les cartes de match présentent clairement les équipes, le score, les tirs au but, la date et l'état de la rencontre, avec une mise en page adaptée aux petits écrans.
- Calcul des points en phase de poule.
- Sélection automatique des équipes qualifiées dans les phases suivantes.
- Consultation des matchs par tournoi.

### Équipes et utilisateurs

- La page responsive `/equipes` présente les équipes sous forme de liste consultable et recherchable, avec les commandes d'ajout, de modification et de suppression réservées aux administrateurs connectés. L'ancienne adresse `/resulta` redirige vers la nouvelle route.
- Gestion des équipes : ajout, modification, consultation et suppression.
- Inscription et connexion des utilisateurs.
- Hashage des mots de passe avec bcrypt.
- Authentification par JWT avec jetons d'accès et de rafraîchissement.
- Protection de certaines routes côté Angular.

## Prérequis

- Node.js
- npm
- MySQL
- Angular CLI

## Installation

### 1. Cloner le dépôt

```bash
git clone <url-du-depot>
cd ISPMST
```

### 2. Configurer le backend

```bash
cd Backend
npm install
```

Configurez ensuite la connexion à MySQL dans `Backend/config/config.json` pour chaque environnement utilisé.

Créez un fichier `Backend/.env` contenant au minimum :

```env
TOKEN_SECRET=<secret-jwt-confidentiel>
```

Générez une valeur secrète forte et ne la partagez pas. Ne placez ni mot de passe MySQL ni secret JWT dans le README, les logs ou le dépôt Git.

Les migrations peuvent être exécutées avec Sequelize CLI :

```bash
npx sequelize-cli db:migrate
```

Puis lancez l'API :

```bash
node index.js
```

L'API démarre par défaut sur `http://localhost:3001`.

### 3. Configurer le frontend

Dans un second terminal :

```bash
cd front_match
npm install
npm start
```

L'application Angular est accessible par défaut sur `http://localhost:4200`.

Le frontend utilise actuellement `http://localhost:3001/` comme adresse de l'API locale.

## Scripts disponibles

### Backend

```bash
node index.js
npx sequelize-cli db:migrate
npx sequelize-cli db:migrate:undo
```

### Frontend

```bash
npm start
npm run build
npm run watch
npm test
```

## Routes Angular principales

| Route | Contenu |
| --- | --- |
| `/` ou `/acceuil` | Page d'accueil |
| `/equipe` | Gestion des équipes |
| `/tournoi/:id` | Détail d'un tournoi |
| `/matches` | Liste des tournois |
| `/creer-tournoi` | Création d'un tournoi |
| `/creer-match` | Statistiques générales |
| `/matches` | Gestion des rencontres |
| `/profile` | Profil utilisateur |
| `/register` | Inscription |
| `/identification` | Connexion |

Certaines routes utilisent une garde d'authentification côté Angular. Les opérations sensibles sont également contrôlées côté API avec JWT.

## Modèle de données

Les principaux modèles Sequelize sont :

- `User` : identifiant, adresse électronique et mot de passe chiffré ;
- `Equip` : équipe participante ;
- `Tournoi` : tournoi, type et nombre de poules ;
- `Match` : équipes, scores, date, phase et lien vers le match suivant ;
- `Pool` : classement d'une équipe dans une poule ;
- `classment` : données de classement.

## Sécurité

- Les mots de passe sont hachés avant stockage.
- Les demandes API protégées vérifient un JWT.
- Les secrets doivent être définis dans des variables d'environnement.
- `TOKEN_SECRET` doit rester confidentiel et être différent entre les environnements.
- Les identifiants réels, jetons, adresses locales, noms de comptes et chemins personnels ne doivent pas être publiés.

## Tests

Le frontend contient les bases de tests Angular avec Karma et Jasmine :

```bash
cd front_match
npm test
```

Le backend ne possède actuellement aucun script de test automatisé défini dans son `package.json`.

## Auteur

ANDRIANJATOVO Fitiavana
