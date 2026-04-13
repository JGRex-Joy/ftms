import axios from 'axios';

const BASE_URL = '/api';

const api = axios.create({ baseURL: BASE_URL });

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

api.interceptors.response.use(
  r => r,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Auth
export const login = (data) => api.post('/auth/login', data).then(r => r.data);
export const createManager = (data) => api.post('/auth/managers', data).then(r => r.data);
export const getManagers = () => api.get('/auth/managers').then(r => r.data);
export const deleteUser = (id) => api.delete(`/auth/users/${id}`);

// Tournaments
export const getTournaments = () => api.get('/tournaments').then(r => r.data);
export const getTournament = (id) => api.get(`/tournaments/${id}`).then(r => r.data);
export const createTournament = (data) => api.post('/tournaments', data).then(r => r.data);
export const updateTournamentStatus = (id, status) => api.patch(`/tournaments/${id}/status?status=${status}`).then(r => r.data);
export const deleteTournament = (id) => api.delete(`/tournaments/${id}`);

// Groups
export const getGroups = (tournamentId) => api.get(`/groups/tournament/${tournamentId}`).then(r => r.data);
export const createGroup = (data) => api.post('/groups', data).then(r => r.data);
export const addTeamToGroup = (groupId, teamId) => api.post(`/groups/${groupId}/teams/${teamId}`).then(r => r.data);
export const removeTeamFromGroup = (groupId, teamId) => api.delete(`/groups/${groupId}/teams/${teamId}`).then(r => r.data);
export const deleteGroup = (groupId) => api.delete(`/groups/${groupId}`);

// Teams
export const getTeams = () => api.get('/teams').then(r => r.data);
export const getTeam = (id) => api.get(`/teams/${id}`).then(r => r.data);
export const getTeamSquad = (id) => api.get(`/teams/${id}/players`).then(r => r.data);
export const createTeam = (data) => api.post('/teams', data).then(r => r.data);
export const addPlayerToTeam = (teamId, playerId) => api.post(`/teams/${teamId}/players/${playerId}`).then(r => r.data);
export const removePlayerFromTeam = (teamId, playerId) => api.delete(`/teams/${teamId}/players/${playerId}`);

// Players
export const getPlayers = () => api.get('/players').then(r => r.data);
export const getFreeAgents = () => api.get('/players/free-agents').then(r => r.data);
export const getPlayer = (id) => api.get(`/players/${id}`).then(r => r.data);
export const createPlayer = (data) => api.post('/players', data).then(r => r.data); // Manager
export const createPlayerAdmin = (data) => api.post('/players/admin', data).then(r => r.data); // Admin
export const deletePlayer = (id) => api.delete(`/players/${id}`);

// Matches
export const getMatchesByTournament = (tournamentId) => api.get(`/matches/tournament/${tournamentId}`).then(r => r.data);
export const getLiveMatches = () => api.get('/matches/live').then(r => r.data);
export const getMatch = (id) => api.get(`/matches/${id}`).then(r => r.data);
export const generateMatches = (data) => api.post('/matches/generate', data).then(r => r.data);
export const updateMatchStatus = (id, status) => api.patch(`/matches/${id}/status`, { status }).then(r => r.data);
export const updateMatchScore = (id, data) => api.patch(`/matches/${id}/score`, data).then(r => r.data);

export default api;
