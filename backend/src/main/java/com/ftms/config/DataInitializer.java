package com.ftms.config;

import com.ftms.entity.*;
import com.ftms.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final TeamRepository teamRepository;
    private final PlayerRepository playerRepository;
    private final TournamentRepository tournamentRepository;
    private final TournamentGroupRepository groupRepository;
    private final MatchRepository matchRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.existsByUsername("admin")) {
            log.info("=== Data already initialized ===");
            return;
        }

        log.info("=== Initializing seed data ===");

        userRepository.save(User.builder()
                .username("admin").password(passwordEncoder.encode("admin123"))
                .role(User.Role.ADMIN).build());

        // Teams
        Team barca      = saveTeam("FC Barcelona",        "Barcelona");
        Team real       = saveTeam("Real Madrid CF",      "Madrid");
        Team atletico   = saveTeam("Atletico de Madrid",  "Madrid");
        Team sevilla    = saveTeam("Sevilla FC",          "Sevilla");
        Team valencia   = saveTeam("Valencia CF",         "Valencia");
        Team villarreal = saveTeam("Villarreal CF",       "Villarreal");
        Team athletic   = saveTeam("Athletic Club",       "Bilbao");
        Team betis      = saveTeam("Real Betis",          "Sevilla");

        // Managers
        saveManager("xavi_hernandez",    "xavi1234",    barca);
        saveManager("carlo_ancelotti",   "carlo1234",   real);
        saveManager("diego_simeone",     "diego1234",   atletico);
        saveManager("quique_sanchez",    "quique1234",  sevilla);
        saveManager("ruben_baraja",      "ruben1234",   valencia);
        saveManager("marcelino_garcia",  "marc1234",    villarreal);
        saveManager("ernesto_valverde",  "ernesto1234", athletic);
        saveManager("manuel_pellegrini", "manuel1234",  betis);

        // Barcelona players
        addPlayer("Marc-Andre",  "ter Stegen",   Player.Position.GK,  1,  barca, "terstegen1",   "terstegen123");
        addPlayer("Ronald",      "Araujo",        Player.Position.DEF, 4,  barca, "araujo4",      "araujo123");
        addPlayer("Andreas",     "Christensen",   Player.Position.DEF, 15, barca, "christen15",   "christen123");
        addPlayer("Alejandro",   "Balde",         Player.Position.DEF, 3,  barca, "balde3",       "balde123");
        addPlayer("Jules",       "Kounde",        Player.Position.DEF, 23, barca, "kounde23",     "kounde123");
        addPlayer("Frenkie",     "de Jong",       Player.Position.MID, 21, barca, "dejong21",     "dejong123");
        addPlayer("Pedri",       "Gonzalez",      Player.Position.MID, 8,  barca, "pedri8",       "pedri123");
        addPlayer("Gavi",        "Paez",          Player.Position.MID, 6,  barca, "gavi6",        "gavi123");
        addPlayer("Raphinha",    "Belloli",       Player.Position.FWD, 11, barca, "raphinha11",   "raphinha123");
        addPlayer("Robert",      "Lewandowski",   Player.Position.FWD, 9,  barca, "lewy9",        "lewy123");
        addPlayer("Lamine",      "Yamal",         Player.Position.FWD, 27, barca, "yamal27",      "yamal123");

        // Real Madrid players
        addPlayer("Thibaut",  "Courtois",  Player.Position.GK,  1,  real, "courtois1",  "courtois123");
        addPlayer("Dani",     "Carvajal",  Player.Position.DEF, 2,  real, "carvajal2",  "carvajal123");
        addPlayer("Eder",     "Militao",   Player.Position.DEF, 3,  real, "militao3",   "militao123");
        addPlayer("David",    "Alaba",     Player.Position.DEF, 4,  real, "alaba4",     "alaba123");
        addPlayer("Ferland",  "Mendy",     Player.Position.DEF, 23, real, "mendy23",    "mendy123");
        addPlayer("Luka",     "Modric",    Player.Position.MID, 10, real, "modric10",   "modric123");
        addPlayer("Toni",     "Kroos",     Player.Position.MID, 8,  real, "kroos8",     "kroos123");
        addPlayer("Federico", "Valverde",  Player.Position.MID, 15, real, "valverde15", "valverde123");
        addPlayer("Vinicius", "Junior",    Player.Position.FWD, 7,  real, "vinicius7",  "vinicius123");
        addPlayer("Karim",    "Benzema",   Player.Position.FWD, 9,  real, "benzema9",   "benzema123");
        addPlayer("Rodrygo",  "Goes",      Player.Position.FWD, 11, real, "rodrygo11",  "rodrygo123");

        // Atletico Madrid players
        addPlayer("Jan",      "Oblak",      Player.Position.GK,  13, atletico, "oblak13",     "oblak123");
        addPlayer("Nahuel",   "Molina",     Player.Position.DEF, 16, atletico, "molina16",    "molina123");
        addPlayer("Stefan",   "Savic",      Player.Position.DEF, 15, atletico, "savic15",     "savic123");
        addPlayer("Jose Maria","Gimenez",   Player.Position.DEF, 2,  atletico, "gimenez2",    "gimenez123");
        addPlayer("Marcos",   "Llorente",   Player.Position.MID, 14, atletico, "llorente14",  "llorente123");
        addPlayer("Koke",     "Resurreccion",Player.Position.MID,6,  atletico, "koke6",       "koke123");
        addPlayer("Rodrigo",  "De Paul",    Player.Position.MID, 5,  atletico, "depaul5",     "depaul123");
        addPlayer("Saul",     "Niguez",     Player.Position.MID, 8,  atletico, "saul8",       "saul123");
        addPlayer("Antoine",  "Griezmann",  Player.Position.FWD, 7,  atletico, "griezmann7",  "griezmann123");
        addPlayer("Alvaro",   "Morata",     Player.Position.FWD, 9,  atletico, "morata9",     "morata123");
        addPlayer("Samuel",   "Lino",       Player.Position.FWD, 21, atletico, "lino21",      "lino123");

        // Sevilla players
        addPlayer("Bono",     "Yassine",   Player.Position.GK,  13, sevilla, "bono13",      "bono123");
        addPlayer("Jesus",    "Navas",     Player.Position.DEF, 16, sevilla, "navas16",     "navas123");
        addPlayer("Nemanja",  "Gudelj",    Player.Position.DEF, 5,  sevilla, "gudelj5",     "gudelj123");
        addPlayer("Loic",     "Bade",      Player.Position.DEF, 4,  sevilla, "bade4",       "bade123");
        addPlayer("Marcos",   "Acuna",     Player.Position.DEF, 19, sevilla, "acuna19",     "acuna123");
        addPlayer("Joan",     "Jordan",    Player.Position.MID, 6,  sevilla, "jordan6",     "jordan123");
        addPlayer("Oliver",   "Torres",    Player.Position.MID, 10, sevilla, "otorres10",   "otorres123");
        addPlayer("Suso",     "Fernandez", Player.Position.MID, 8,  sevilla, "suso8",       "suso123");
        addPlayer("Youssef",  "En-Nesyri", Player.Position.FWD, 15, sevilla, "ennesyri15",  "ennesyri123");
        addPlayer("Lucas",    "Ocampos",   Player.Position.FWD, 7,  sevilla, "ocampos7",    "ocampos123");
        addPlayer("Erik",     "Lamela",    Player.Position.FWD, 11, sevilla, "lamela11",    "lamela123");

        // Valencia players
        addPlayer("Giorgi",   "Mamardashvili", Player.Position.GK,  25, valencia, "mama25",      "mama123");
        addPlayer("Thierry",  "Correia",       Player.Position.DEF, 2,  valencia, "correia2",    "correia123");
        addPlayer("Mouctar",  "Diakhaby",      Player.Position.DEF, 5,  valencia, "diakhaby5",   "diakhaby123");
        addPlayer("Dimitri",  "Foulquier",     Player.Position.DEF, 22, valencia, "foulquier22", "foulquier123");
        addPlayer("Jose",     "Gaya",          Player.Position.DEF, 14, valencia, "gaya14",      "gaya123");
        addPlayer("Carlos",   "Soler",         Player.Position.MID, 10, valencia, "soler10",     "soler123");
        addPlayer("Hugo",     "Guillamon",     Player.Position.MID, 20, valencia, "guill20",     "guill123");
        addPlayer("Yunus",    "Musah",         Player.Position.MID, 8,  valencia, "musah8",      "musah123");
        addPlayer("Samuel",   "Castillejo",    Player.Position.FWD, 17, valencia, "castil17",    "castil123");
        addPlayer("Hugo",     "Duro",          Player.Position.FWD, 19, valencia, "duro19",      "duro123");
        addPlayer("Edinson",  "Cavani",        Player.Position.FWD, 7,  valencia, "cavani7",     "cavani123");

        // Villarreal players
        addPlayer("Geronimo", "Rulli",    Player.Position.GK,  1,  villarreal, "rulli1",      "rulli123");
        addPlayer("Juan",     "Foyth",    Player.Position.DEF, 20, villarreal, "foyth20",     "foyth123");
        addPlayer("Pau",      "Torres",   Player.Position.DEF, 5,  villarreal, "ptorres5",    "ptorres123");
        addPlayer("Raul",     "Albiol",   Player.Position.DEF, 3,  villarreal, "albiol3",     "albiol123");
        addPlayer("Alberto",  "Moreno",   Player.Position.DEF, 18, villarreal, "amoreno18",   "amoreno123");
        addPlayer("Etienne",  "Capoue",   Player.Position.MID, 4,  villarreal, "capoue4",     "capoue123");
        addPlayer("Manu",     "Trigueros",Player.Position.MID, 14, villarreal, "trigueros14", "trigueros123");
        addPlayer("Yeremy",   "Pino",     Player.Position.MID, 24, villarreal, "pino24",      "pino123");
        addPlayer("Arnaut",   "Danjuma",  Player.Position.FWD, 15, villarreal, "danjuma15",   "danjuma123");
        addPlayer("Gerard",   "Moreno",   Player.Position.FWD, 7,  villarreal, "gmoreno7",    "gmoreno123");
        addPlayer("Giovani",  "Lo Celso", Player.Position.FWD, 8,  villarreal, "locelso8",    "locelso123");

        // Athletic Club players
        addPlayer("Unai",   "Simon",     Player.Position.GK,  1,  athletic, "simon1",       "simon123");
        addPlayer("Oscar",  "De Marcos", Player.Position.DEF, 20, athletic, "demarcos20",   "demarcos123");
        addPlayer("Yeray",  "Alvarez",   Player.Position.DEF, 3,  athletic, "yeray3",       "yeray123");
        addPlayer("Dani",   "Vivian",    Player.Position.DEF, 4,  athletic, "vivian4",      "vivian123");
        addPlayer("Yuri",   "Berchiche", Player.Position.DEF, 16, athletic, "yuri16",       "yuri123");
        addPlayer("Dani",   "Garcia",    Player.Position.MID, 14, athletic, "dgarcia14",    "dgarcia123");
        addPlayer("Mikel",  "Vesga",     Player.Position.MID, 10, athletic, "vesga10",      "vesga123");
        addPlayer("Oihan",  "Sancet",    Player.Position.MID, 24, athletic, "sancet24",     "sancet123");
        addPlayer("Nico",   "Williams",  Player.Position.FWD, 7,  athletic, "nwilliams7",   "nwilliams123");
        addPlayer("Inaki",  "Williams",  Player.Position.FWD, 9,  athletic, "iwilliams9",   "iwilliams123");
        addPlayer("Asier",  "Villalibre",Player.Position.FWD, 22, athletic, "villa22",      "villa123");

        // Real Betis players
        addPlayer("Rui",     "Silva",     Player.Position.GK,  13, betis, "rsilva13",   "rsilva123");
        addPlayer("Hector",  "Bellerin",  Player.Position.DEF, 2,  betis, "bellerin2",  "bellerin123");
        addPlayer("German",  "Pezzella",  Player.Position.DEF, 5,  betis, "pezzella5",  "pezzella123");
        addPlayer("Aissa",   "Mandi",     Player.Position.DEF, 15, betis, "mandi15",    "mandi123");
        addPlayer("Juan",    "Miranda",   Player.Position.DEF, 3,  betis, "miranda3",   "miranda123");
        addPlayer("Guido",   "Rodriguez", Player.Position.MID, 8,  betis, "guido8",     "guido123");
        addPlayer("Nabil",   "Fekir",     Player.Position.MID, 10, betis, "fekir10",    "fekir123");
        addPlayer("Sergio",  "Canales",   Player.Position.MID, 6,  betis, "canales6",   "canales123");
        addPlayer("Joaquin", "Sanchez",   Player.Position.FWD, 17, betis, "joaquin17",  "joaquin123");
        addPlayer("Borja",   "Iglesias",  Player.Position.FWD, 9,  betis, "borja9",     "borja123");
        addPlayer("Willian", "Jose",      Player.Position.FWD, 14, betis, "wjose14",    "wjose123");

        // ── TOURNAMENTS ─────────────────────────────────────────────
        Tournament copa = tournamentRepository.save(Tournament.builder()
                .name("La Copa del Rey 2025").status(Tournament.Status.IN_PROGRESS).build());
        Tournament supercopa = tournamentRepository.save(Tournament.builder()
                .name("Supercopa de Espana 2025").status(Tournament.Status.IN_PROGRESS).build());

        // Copa del Rey groups
        TournamentGroup copaA = createGroup(copa,      "A", barca, real, atletico, sevilla);
        TournamentGroup copaB = createGroup(copa,      "B", valencia, villarreal, athletic, betis);
        TournamentGroup copaC = createGroup(copa,      "C", barca, atletico, athletic, betis);
        TournamentGroup copaD = createGroup(copa,      "D", real, sevilla, valencia, villarreal);

        // Copa del Rey matches
        createFinishedMatch(copa, copaA, barca, real,        3, 1);
        createFinishedMatch(copa, copaA, atletico, sevilla,  2, 0);
        createFinishedMatch(copa, copaA, barca, atletico,    2, 2);
        createFinishedMatch(copa, copaA, real, sevilla,      4, 0);
        createFinishedMatch(copa, copaA, barca, sevilla,     1, 0);
        createFinishedMatch(copa, copaA, real, atletico,     1, 2);

        createFinishedMatch(copa, copaB, valencia, villarreal, 1, 1);
        createFinishedMatch(copa, copaB, athletic, betis,      2, 1);
        createFinishedMatch(copa, copaB, valencia, athletic,   0, 1);
        createFinishedMatch(copa, copaB, villarreal, betis,    3, 0);
        createFinishedMatch(copa, copaB, valencia, betis,      2, 0);
        createFinishedMatch(copa, copaB, villarreal, athletic, 1, 2);

        createFinishedMatch(copa, copaC, barca, atletico,     1, 0);
        createFinishedMatch(copa, copaC, athletic, betis,     1, 3);
        createFinishedMatch(copa, copaC, barca, athletic,     3, 0);
        createFinishedMatch(copa, copaC, atletico, betis,     2, 1);
        createFinishedMatch(copa, copaC, barca, betis,        2, 0);
        createFinishedMatch(copa, copaC, atletico, athletic,  1, 1);

        createFinishedMatch(copa, copaD, real, sevilla,       2, 1);
        createFinishedMatch(copa, copaD, valencia, villarreal,0, 2);
        createFinishedMatch(copa, copaD, real, valencia,      3, 1);
        createFinishedMatch(copa, copaD, sevilla, villarreal, 1, 0);
        createFinishedMatch(copa, copaD, real, villarreal,    1, 1);
        createFinishedMatch(copa, copaD, sevilla, valencia,   2, 0);

        // Supercopa groups
        TournamentGroup scA = createGroup(supercopa, "A", real, barca, sevilla, atletico);
        TournamentGroup scB = createGroup(supercopa, "B", villarreal, valencia, betis, athletic);
        TournamentGroup scC = createGroup(supercopa, "C", barca, villarreal, valencia, betis);
        TournamentGroup scD = createGroup(supercopa, "D", real, atletico, athletic, sevilla);

        // Supercopa matches
        createFinishedMatch(supercopa, scA, real, barca,       2, 3);
        createFinishedMatch(supercopa, scA, sevilla, atletico, 1, 2);
        createFinishedMatch(supercopa, scA, real, sevilla,     5, 0);
        createFinishedMatch(supercopa, scA, barca, atletico,   3, 0);
        createFinishedMatch(supercopa, scA, real, atletico,    0, 0);
        createFinishedMatch(supercopa, scA, barca, sevilla,    4, 1);

        createFinishedMatch(supercopa, scB, villarreal, valencia, 2, 0);
        createFinishedMatch(supercopa, scB, betis, athletic,      0, 2);
        createFinishedMatch(supercopa, scB, villarreal, betis,    1, 0);
        createFinishedMatch(supercopa, scB, valencia, athletic,   2, 1);
        createFinishedMatch(supercopa, scB, villarreal, athletic, 0, 1);
        createFinishedMatch(supercopa, scB, betis, valencia,      1, 2);

        createFinishedMatch(supercopa, scC, barca, villarreal,    2, 0);
        createFinishedMatch(supercopa, scC, valencia, betis,      1, 1);
        createFinishedMatch(supercopa, scC, barca, valencia,      2, 1);
        createFinishedMatch(supercopa, scC, villarreal, betis,    3, 2);
        createFinishedMatch(supercopa, scC, barca, betis,         1, 0);
        createFinishedMatch(supercopa, scC, villarreal, valencia, 1, 1);

        createFinishedMatch(supercopa, scD, real, atletico,       1, 1);
        createFinishedMatch(supercopa, scD, athletic, sevilla,    2, 0);
        createFinishedMatch(supercopa, scD, real, athletic,       3, 1);
        createFinishedMatch(supercopa, scD, atletico, sevilla,    3, 0);
        createFinishedMatch(supercopa, scD, real, sevilla,        2, 0);
        createFinishedMatch(supercopa, scD, atletico, athletic,   2, 0);

        // Demo live matches
        createRunningMatch(copa,      copaA, barca, real);
        createRunningMatch(supercopa, scD,   real,  atletico);

        log.info("=== Seed data OK: 2 tournaments, 8 groups each, 8 teams, 88 players, 8 managers ===");
    }

    private Team saveTeam(String name, String city) {
        return teamRepository.save(Team.builder().name(name).city(city).build());
    }

    private void saveManager(String username, String password, Team team) {
        User mgr = userRepository.save(User.builder()
                .username(username).password(passwordEncoder.encode(password))
                .role(User.Role.MANAGER).managedTeam(team).build());
        team.setManager(mgr);
        teamRepository.save(team);
    }

    private void addPlayer(String first, String last, Player.Position pos, int num, Team team, String username, String password) {
        Player player = playerRepository.save(Player.builder()
                .firstName(first).lastName(last).position(pos).number(num).team(team).build());
        User u = userRepository.save(User.builder()
                .username(username).password(passwordEncoder.encode(password))
                .role(User.Role.PLAYER).player(player).build());
        player.setUser(u);
        playerRepository.save(player);
    }

    private TournamentGroup createGroup(Tournament t, String name, Team t1, Team t2, Team t3, Team t4) {
        return groupRepository.save(TournamentGroup.builder()
                .name(name).tournament(t)
                .teams(new ArrayList<>(List.of(t1, t2, t3, t4))).build());
    }

    private void createFinishedMatch(Tournament t, TournamentGroup g, Team home, Team away, int hs, int as) {
        matchRepository.save(Match.builder()
                .tournament(t).group(g).homeTeam(home).awayTeam(away)
                .homeScore(hs).awayScore(as)
                .stage(Match.Stage.GROUP).status(Match.Status.FINISHED).build());
    }

    private void createRunningMatch(Tournament t, TournamentGroup g, Team home, Team away) {
        matchRepository.save(Match.builder()
                .tournament(t).group(g).homeTeam(home).awayTeam(away)
                .homeScore(1).awayScore(0)
                .stage(Match.Stage.GROUP).status(Match.Status.RUNNING).build());
    }
}
