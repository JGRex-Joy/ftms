# FTMS - Football Tournament Management System

A full-stack web application for managing football tournaments: teams, players, groups, bracket matches, and live scores. The backend is a production-structured Spring Boot REST API secured with JWT. The frontend is a React SPA that consumes the API and demonstrates all functionality visually.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Tech Stack](#2-tech-stack)
3. [Architecture](#3-architecture)
4. [Domain Model](#4-domain-model)
5. [Getting Started](#5-getting-started)
6. [Seed Data](#6-seed-data)
7. [Security & Authentication](#7-security--authentication)
8. [API Reference](#8-api-reference)
   - [Auth](#auth--apiauth)
   - [Tournaments](#tournaments--apitournaments)
   - [Teams](#teams--apiteams)
   - [Players](#players--apiplayers)
   - [Groups](#groups--apigroups)
   - [Matches](#matches--apimatches)
9. [Business Rules](#9-business-rules)
10. [Testing](#10-testing)
11. [Frontend Overview](#11-frontend-overview)

---

## 1. Project Overview

FTMS is a tournament management backend built as an academic project. It covers the full lifecycle of a football competition:

- An **Admin** creates tournaments and teams, manages the bracket, and controls match scores.
- A **Manager** handles their own team's squad — creating players and moving them in/out.
- A **Player** can log in and view information relevant to their team.
- Any visitor can browse tournaments, standings, and live match results without logging in.

The system supports both **group-stage** competitions (round-robin with live standings) and **knockout bracket** stages (Round of 16, Quarter-finals, Semi-finals, Final).

---

## 2. Tech Stack

### Backend

| Component | Technology |
|---|---|
| Language | Java 17 |
| Framework | Spring Boot 3.2.5 |
| Security | Spring Security 6 + JWT (JJWT 0.12) |
| Database | MySQL 8 |
| ORM | Spring Data JPA / Hibernate |
| Validation | Jakarta Bean Validation 3 |
| API Documentation | SpringDoc OpenAPI 2.5 (Swagger UI) |
| Build Tool | Apache Maven |
| Unit Testing | JUnit 5 + Mockito + H2 (in-memory) |
| Utilities | Lombok |

### Frontend

| Component | Technology |
|---|---|
| Framework | React 19 |
| Build Tool | Vite 8 |
| Routing | React Router DOM 7 |
| HTTP Client | Axios 1.15 |
| Icons | Lucide React |

---

## 3. Architecture

### Backend Package Structure

```
com.ftms
├── config/
│   ├── DataInitializer.java     # Seeds DB with teams, players, tournament on first run
│   ├── SecurityConfig.java      # JWT filter chain, public/protected route rules
│   └── SwaggerConfig.java       # OpenAPI bean configuration
├── controller/                  # Thin REST layer — validates input, delegates to service
│   ├── AuthController.java
│   ├── TournamentController.java
│   ├── TeamController.java
│   ├── PlayerController.java
│   ├── GroupController.java
│   └── MatchController.java
├── dto/                         # Request/Response DTOs with @Valid annotations
│   ├── AuthDto.java
│   ├── TournamentDto.java
│   ├── TeamDto.java
│   ├── PlayerDto.java
│   ├── GroupDto.java             # Also contains standings computation logic
│   └── MatchDto.java
├── entity/                      # JPA entities mapped to MySQL tables
│   ├── User.java
│   ├── Tournament.java
│   ├── TournamentGroup.java
│   ├── Team.java
│   ├── Player.java
│   └── Match.java
├── exception/
│   ├── GlobalExceptionHandler.java     # @RestControllerAdvice — unified error responses
│   ├── BusinessException.java
│   └── ResourceNotFoundException.java
├── repository/                  # Spring Data JPA interfaces
├── security/
│   ├── JwtUtils.java            # Token generation and validation
│   ├── JwtAuthFilter.java       # OncePerRequestFilter — extracts and verifies JWT
│   └── UserDetailsServiceImpl.java
├── service/                     # All business logic lives here
│   ├── AuthService.java
│   ├── TournamentService.java
│   ├── TeamService.java
│   ├── PlayerService.java
│   ├── GroupService.java
│   └── MatchService.java
└── FtmsApplication.java
```

### Request Flow

```
Client Request
     │
     ▼
JwtAuthFilter          ← extracts Bearer token, sets SecurityContext
     │
     ▼
DispatcherServlet
     │
     ▼
Controller             ← @Valid on @RequestBody, @PreAuthorize role check
     │
     ▼
Service                ← business logic, ownership checks, status transitions
     │
     ▼
Repository             ← Spring Data JPA → MySQL
     │
     ▼
DTO mapping → JSON Response
```

---

## 4. Domain Model

### Entity Relationships

```
User ──────────── Player         (OneToOne — PLAYER role account)
User ──────────── Team           (OneToOne — MANAGER role, via managedTeam)

Tournament ──────< TournamentGroup
Tournament ──────< Match

TournamentGroup >────< Team      (ManyToMany)
TournamentGroup ──────< Match

Match >──────────── Team         (homeTeam)
Match >──────────── Team         (awayTeam)

Team ──────────────< Player
```

### Enumerations

| Enum | Values |
|---|---|
| `User.Role` | `ADMIN`, `MANAGER`, `PLAYER` |
| `Tournament.Status` | `OPEN` → `IN_PROGRESS` → `FINISHED` |
| `Match.Status` | `SCHEDULED` → `RUNNING` → `FINISHED` |
| `Match.Stage` | `GROUP`, `ROUND_OF_16`, `QUARTER_FINAL`, `SEMI_FINAL`, `FINAL` |
| `Player.Position` | `GK`, `DEF`, `MID`, `FWD` |

---

## 5. Getting Started

### Prerequisites

- Java 17+
- Maven 3.8+
- MySQL 8 running on `localhost:3306`
- Node.js 18+ (for the frontend only)

### Backend Setup

**1. Configure the database connection** in `ftms-backend/src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/ftms_db?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
spring.datasource.username=root
spring.datasource.password=group_bb

jwt.secret=404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970
jwt.expiration=86400000

server.port=8080
```

**2. Run the backend:**

```bash
cd ftms-backend
mvn spring-boot:run
```

The app will auto-create the `ftms_db` database, run Hibernate DDL to create all tables, and seed realistic data on the very first launch.

**3. Verify it's running:**

- REST API: `http://localhost:8080/api`
- Swagger UI: `http://localhost:8080/swagger-ui.html`
- OpenAPI JSON: `http://localhost:8080/api-docs`

### Frontend Setup

```bash
cd ftms-frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173` and proxies all `/api` requests to `http://localhost:8080` via Vite's dev server proxy.

---

## 6. Seed Data

On the first startup, `DataInitializer` populates the database with:

- **1 Admin account**
- **8 Teams** (Spanish football clubs)
- **8 Manager accounts** (one per team)
- **~80 Player accounts** (real squad data per club)
- **1 Tournament** in `OPEN` status

### Default Credentials

| Role | Username | Password | Team |
|---|---|---|---|
| ADMIN | `admin` | `admin123` | — |
| MANAGER | `xavi_hernandez` | `xavi1234` | FC Barcelona |
| MANAGER | `carlo_ancelotti` | `carlo1234` | Real Madrid CF |
| MANAGER | `diego_simeone` | `diego1234` | Atletico de Madrid |
| MANAGER | `quique_sanchez` | `quique1234` | Sevilla FC |
| MANAGER | `ruben_baraja` | `ruben1234` | Valencia CF |
| MANAGER | `marcelino_garcia` | `marc1234` | Villarreal CF |
| MANAGER | `ernesto_valverde` | `ernesto1234` | Athletic Club |
| MANAGER | `manuel_pellegrini` | `manuel1234` | Real Betis |
| PLAYER | `lewy9` | `lewy123` | FC Barcelona (Lewandowski) |
| PLAYER | `yamal27` | `yamal123` | FC Barcelona (Yamal) |
| PLAYER | `vini7` | `vini123` | Real Madrid (Vinicius) |
| PLAYER | `courtois1` | `courtois123` | Real Madrid (Courtois) |

---

## 7. Security & Authentication

### JWT Flow

```
POST /api/auth/login  →  { token, username, role, teamId, teamName }
                              │
                    store token (localStorage)
                              │
GET /api/teams  →  Authorization: Bearer <token>
                              │
                    JwtAuthFilter validates signature + expiry
                              │
                    SecurityContext populated
                              │
                    @PreAuthorize("hasRole('ADMIN')") evaluated
```

### Token Details

- Algorithm: `HS256`
- Expiry: 24 hours (`86400000 ms`)
- Claims: `sub` = username

### Endpoint Access Rules

| Access Level | Endpoints |
|---|---|
| **Public** (no token) | `GET /tournaments/**`, `GET /teams/**`, `GET /players/free-agents`, `GET /players/{id}`, `GET /matches/**`, `GET /groups/**` |
| **Any authenticated** | `GET /players` (returns role-filtered results) |
| **MANAGER or ADMIN** | Add/remove players from teams, delete players, create players |
| **ADMIN only** | Create tournaments/teams, update statuses, generate matches, manage users |

### Role-Based Data Filtering

`GET /api/players` behavior varies by role:
- `ADMIN` → returns all players in the system
- `MANAGER` → returns only players belonging to the manager's team
- `PLAYER` → returns only teammates (same team)

---

## 8. API Reference

**Base URL:** `http://localhost:8080/api`

All protected endpoints require the header:
```
Authorization: Bearer <token>
```

---

### Auth — `/api/auth`

#### POST `/api/auth/login`
Authenticate and receive a JWT token. No authorization required.

**Request body:**
```json
{
  "username": "admin",
  "password": "admin123"
}
```

**Response `200 OK`:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "username": "admin",
  "role": "ADMIN",
  "teamId": null,
  "teamName": null
}
```

---

#### POST `/api/auth/managers` - 🔒 ADMIN
Create a manager account linked to a specific team.

**Request body:**
```json
{
  "username": "new_manager",
  "password": "manager123",
  "teamId": 1
}
```

**Response `201 Created`:**
```json
{
  "id": 10,
  "username": "new_manager",
  "role": "MANAGER",
  "teamId": 1,
  "teamName": "FC Barcelona"
}
```

---

#### GET `/api/auth/managers` - 🔒 ADMIN
Returns a list of all manager accounts.

**Response `200 OK`:**
```json
[
  {
    "id": 2,
    "username": "xavi_hernandez",
    "role": "MANAGER",
    "teamId": 1,
    "teamName": "FC Barcelona"
  }
]
```

---

#### DELETE `/api/auth/users/{id}` - 🔒 ADMIN
Delete a user account by ID.

**Response `204 No Content`**

---

### Tournaments — `/api/tournaments`

#### GET `/api/tournaments`
Get all tournaments.

**Response `200 OK`:**
```json
[
  { "id": 1, "name": "La Liga 2024/25", "status": "OPEN" }
]
```

---

#### GET `/api/tournaments/{id}`
Get a single tournament by ID.

**Response `200 OK`:**
```json
{ "id": 1, "name": "La Liga 2024/25", "status": "IN_PROGRESS" }
```

---

#### POST `/api/tournaments` — 🔒 ADMIN
Create a new tournament. Status defaults to `OPEN`.

**Request body:**
```json
{
  "name": "La Liga 2024/25"
}
```

**Response `201 Created`:**
```json
{ "id": 2, "name": "La Liga 2024/25", "status": "OPEN" }
```

---

#### PATCH `/api/tournaments/{id}/status?status=` — 🔒 ADMIN
Update the status of a tournament. Pass the new status as a query parameter.

Valid values: `OPEN`, `IN_PROGRESS`, `FINISHED`

**Example:** `PATCH /api/tournaments/1/status?status=IN_PROGRESS`

**Response `200 OK`:**
```json
{ "id": 1, "name": "La Liga 2024/25", "status": "IN_PROGRESS" }
```

---

#### DELETE `/api/tournaments/{id}` — 🔒 ADMIN
Delete a tournament and all its associated matches and groups (cascade).

**Response `204 No Content`**

---

### Teams — `/api/teams`

#### GET `/api/teams`
Get all teams.

**Response `200 OK`:**
```json
[
  {
    "id": 1,
    "name": "FC Barcelona",
    "city": "Barcelona",
    "managerId": 2,
    "managerUsername": "xavi_hernandez",
    "playerCount": 11
  }
]
```

---

#### GET `/api/teams/{id}`
Get a team by ID.

---

#### GET `/api/teams/{id}/players`
Get the full squad of a team.

**Response `200 OK`:**
```json
[
  {
    "id": 1,
    "firstName": "Robert",
    "lastName": "Lewandowski",
    "position": "FWD",
    "number": 9,
    "teamName": "FC Barcelona",
    "teamId": 1,
    "username": "lewy9"
  }
]
```

---

#### POST `/api/teams` - 🔒 ADMIN
Create a new team.

**Request body:**
```json
{
  "name": "FC Valencia B",
  "city": "Valencia"
}
```

**Response `201 Created`**

---

#### POST `/api/teams/{id}/players/{playerId}` - 🔒 ADMIN / MANAGER
Assign an existing player to a team. Managers can only assign to their own team.

**Response `200 OK`** — returns updated player DTO.

---

#### DELETE `/api/teams/{id}/players/{playerId}` - 🔒 ADMIN / MANAGER
Remove a player from a team (player becomes a free agent).

**Response `204 No Content`**

---

### Players — `/api/players`

#### GET `/api/players` - 🔒 Any authenticated user
Returns players filtered by the caller's role (Admin = all, Manager = own team, Player = teammates).

---

#### GET `/api/players/free-agents`
Returns all players that currently have no team assigned.

---

#### GET `/api/players/{id}`
Get a single player by ID.

**Response `200 OK`:**
```json
{
  "id": 9,
  "firstName": "Robert",
  "lastName": "Lewandowski",
  "position": "FWD",
  "number": 9,
  "teamName": "FC Barcelona",
  "teamId": 1,
  "username": "lewy9"
}
```

---

#### POST `/api/players` - 🔒 MANAGER
Create a player with an optional user account. The player is automatically assigned to the manager's team.

**Request body:**
```json
{
  "firstName": "Ansu",
  "lastName": "Fati",
  "position": "FWD",
  "number": 10,
  "username": "ansu10",
  "password": "ansu1234"
}
```

**Response `201 Created`**

---

#### POST `/api/players/admin` - 🔒 ADMIN
Create a player without automatic team assignment. Optionally include a `teamId`.

**Request body:**
```json
{
  "firstName": "Free",
  "lastName": "Agent",
  "position": "MID",
  "number": 77,
  "username": "freeagent77",
  "password": "agent1234"
}
```

**Response `201 Created`**

---

#### DELETE `/api/players/{id}` - 🔒 ADMIN / MANAGER
Delete a player and their associated user account.

**Response `204 No Content`**

---

### Groups — `/api/groups`

#### GET `/api/groups/tournament/{tournamentId}`
Get all groups for a tournament, including live standings computed from finished matches.

**Response `200 OK`:**
```json
[
  {
    "id": 1,
    "name": "Group A",
    "tournamentId": 1,
    "standings": [
      {
        "teamId": 1,
        "teamName": "FC Barcelona",
        "played": 3,
        "won": 2,
        "drawn": 1,
        "lost": 0,
        "goalsFor": 7,
        "goalsAgainst": 2,
        "goalDifference": 5,
        "points": 7
      }
    ]
  }
]
```

Standings are sorted by: points → goal difference → goals scored.

---

#### POST `/api/groups` - 🔒 ADMIN
Create a group within a tournament. Optionally include an initial list of team IDs.

**Request body:**
```json
{
  "tournamentId": 1,
  "name": "Group A",
  "teamIds": [1, 2, 3, 4]
}
```

**Response `201 Created`**

---

#### POST `/api/groups/{groupId}/teams/{teamId}` - 🔒 ADMIN
Add a team to an existing group.

**Response `200 OK`** — returns updated group with standings.

---

#### DELETE `/api/groups/{groupId}/teams/{teamId}` - 🔒 ADMIN
Remove a team from a group.

**Response `200 OK`** — returns updated group.

---

#### DELETE `/api/groups/{groupId}` - 🔒 ADMIN
Delete a group.

**Response `204 No Content`**

---

### Matches — `/api/matches`

#### GET `/api/matches/tournament/{tournamentId}`
Get all matches for a tournament. Useful for rendering a bracket view.

**Response `200 OK`:**
```json
[
  {
    "id": 1,
    "tournamentId": 1,
    "groupId": 1,
    "groupName": "Group A",
    "homeTeamId": 1,
    "homeTeam": "FC Barcelona",
    "awayTeamId": 2,
    "awayTeam": "Real Madrid CF",
    "homeScore": 2,
    "awayScore": 1,
    "status": "FINISHED",
    "stage": "GROUP"
  }
]
```

---

#### GET `/api/matches/live`
Get all matches currently in `RUNNING` status.

---

#### GET `/api/matches/{id}`
Get a single match by ID.

---

#### POST `/api/matches/generate` - 🔒 ADMIN
Generate a batch of matches for a given stage. Each element in `teamPairs` is a two-element array `[homeTeamId, awayTeamId]`. For group-stage matches, include `groupId`.

**Request body (group stage):**
```json
{
  "tournamentId": 1,
  "stage": "GROUP",
  "groupId": 1,
  "teamPairs": [
    [1, 2],
    [3, 4],
    [1, 3],
    [2, 4]
  ]
}
```

**Request body (knockout stage):**
```json
{
  "tournamentId": 1,
  "stage": "SEMI_FINAL",
  "teamPairs": [
    [1, 3],
    [2, 4]
  ]
}
```

**Response `201 Created`** — array of created match objects.

---

#### PATCH `/api/matches/{id}/status` - 🔒 ADMIN
Update a match's status. Valid transitions: `SCHEDULED → RUNNING → FINISHED`.

**Request body:**
```json
{
  "status": "RUNNING"
}
```

**Response `200 OK`** — updated match object.

---

#### PATCH `/api/matches/{id}/score` - 🔒 ADMIN
Update the score of a match. The match must be in `RUNNING` status; updating score on a `SCHEDULED` or `FINISHED` match returns an error.

**Request body:**
```json
{
  "homeScore": 2,
  "awayScore": 1
}
```

**Response `200 OK`** — updated match object with new scores.

---

## 9. Business Rules

| Rule | Description |
|---|---|
| Manager ownership | A manager can only manage players on their own team. Attempting to add/remove players from another team returns `403 Forbidden`. |
| Score update guard | Scores can only be updated when a match status is `RUNNING`. Attempting to update a `SCHEDULED` or `FINISHED` match throws a `BusinessException`. |
| Status transitions | Match status moves forward only: `SCHEDULED → RUNNING → FINISHED`. Backward transitions are rejected. |
| Free agents | Players removed from a team do not get deleted — they become free agents and can be reassigned. |
| Group standings | Standings are computed dynamically from `FINISHED` matches linked to that group. `SCHEDULED` and `RUNNING` matches are excluded from the calculation. |
| Cascade deletes | Deleting a `Tournament` cascades to all its `Match` and `TournamentGroup` records. Deleting a player also removes their `User` account. |

---

## 10. Testing

Unit tests are in `src/test/java/com/ftms/service/` and run against an H2 in-memory database configured in `src/test/resources/application-test.properties`.

```bash
cd ftms-backend
mvn test
```

| Test Class | Coverage |
|---|---|
| `MatchServiceTest` | Match generation, score updates, status transitions, guard against invalid state changes |
| `TeamServiceTest` | Player assignment, manager ownership enforcement, remove player |
| `TournamentServiceTest` | Create, getById, updateStatus, delete |

---

## 11. Frontend Overview

The React frontend is a thin client whose sole purpose is to demonstrate all backend functionality through a browser UI. It does not contain business logic — all validation and rules live in the backend.

### Pages

| Route | Page | Access |
|---|---|---|
| `/` | Landing / Hero | Public |
| `/login` | Login form | Public |
| `/dashboard` | Overview cards (live matches, tournaments, teams) | All roles |
| `/tournaments` | Tournament list, create, status control, groups, bracket | All roles (write: ADMIN) |
| `/teams` | Team list, squad viewer, add/remove players | All roles (write: ADMIN/MANAGER) |
| `/players` | Player list, create, delete, free agents | All roles (write: ADMIN/MANAGER) |
| `/matches` | Match list, score update, status control | All roles (write: ADMIN) |
| `/managers` | Manager accounts, create/delete | ADMIN only |

### Key Implementation Details

- `AuthContext` stores the decoded user (username, role, teamId) in React state and persists the raw JWT in `localStorage`.
- `api.js` (Axios instance) attaches the `Authorization: Bearer <token>` header to every request automatically via a request interceptor.
- A response interceptor catches `401 Unauthorized` globally and redirects to `/login`, clearing stored credentials.
- `PrivateRoute` component guards protected routes and redirects unauthenticated users to `/login`. Role-restricted routes (e.g. `/managers`) redirect unauthorized roles to `/dashboard`.
- The Vite dev server proxies `/api/*` to `http://localhost:8080` to avoid CORS issues during development.
