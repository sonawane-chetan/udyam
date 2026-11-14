/* ============================================================
   UDYAM — Live REST API Client + Cache Store
   Connected directly to Node.js backend (`/api/`)
   Zero mocked data. Persistent user authentication & profiles.
   ============================================================ */

const DB = (() => {
  // Local state cache synced with backend
  let _hackathons = [];
  let _user = null;
  let _token = localStorage.getItem('udyam_token') || null;

  // Helper fetch with automatic auth header
  async function api(path, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    };
    if (_token) {
      headers['Authorization'] = `Bearer ${_token}`;
    }

    try {
      const res = await fetch(path, { ...options, headers });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `HTTP error ${res.status}`);
      }
      return data;
    } catch (err) {
      console.warn(`[UDYAM API] ${path} failed:`, err.message);
      throw err;
    }
  }

  // ── Authentication ──────────────────────────────────────────
  async function register(name, email, password, role = 'developer') {
    const res = await api('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, role })
    });
    _user = res.user;
    _token = res.token;
    localStorage.setItem('udyam_token', _token);
    localStorage.setItem('udyam_user', JSON.stringify(_user));
    return _user;
  }

  async function login(email, password) {
    const res = await api('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    _user = res.user;
    _token = res.token;
    localStorage.setItem('udyam_token', _token);
    localStorage.setItem('udyam_user', JSON.stringify(_user));
    return _user;
  }

  async function socialAuth(provider, name, email, avatar = null) {
    const res = await api('/api/auth/social', {
      method: 'POST',
      body: JSON.stringify({ provider, name, email, avatar })
    });
    _user = res.user;
    _token = res.token;
    localStorage.setItem('udyam_token', _token);
    localStorage.setItem('udyam_user', JSON.stringify(_user));
    return _user;
  }

  function logout() {
    _user = null;
    _token = null;
    localStorage.removeItem('udyam_token');
    localStorage.removeItem('udyam_user');
  }

  async function getCurrentUser() {
    if (_user) return _user;
    const cached = localStorage.getItem('udyam_user');
    if (cached) {
      try { _user = JSON.parse(cached); } catch (e) {}
    }
    if (_token) {
      try {
        const res = await api('/api/auth/me');
        _user = res.user;
        localStorage.setItem('udyam_user', JSON.stringify(_user));
        return _user;
      } catch {
        logout();
      }
    }
    return null;
  }

  async function getUserDashboard() {
    return await api('/api/user/dashboard');
  }

  // ── Hackathons (REST API Sync) ──────────────────────────────
  async function syncHackathons() {
    try {
      const list = await api('/api/hackathons');
      _hackathons = list || [];
      return _hackathons;
    } catch (e) {
      return _hackathons;
    }
  }

  function getHackathons() {
    return _hackathons;
  }

  async function addHackathon(data) {
    const created = await api('/api/hackathons', {
      method: 'POST',
      body: JSON.stringify(data)
    });
    _hackathons.unshift(created);
    return created;
  }

  function getHackathon(id) {
    return _hackathons.find(h => h.id === id) || null;
  }

  async function deleteHackathon(id) {
    await api(`/api/hackathons/${id}`, { method: 'DELETE' });
    _hackathons = _hackathons.filter(h => h.id !== id);
  }

  // ── Registrations ───────────────────────────────────────────
  function getRegistrations(hackId) {
    const hack = getHackathon(hackId);
    return hack ? (hack.registrations || []) : [];
  }

  async function addRegistration(hackId, data) {
    const reg = await api(`/api/hackathons/${hackId}/register`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
    const hack = getHackathon(hackId);
    if (hack) {
      if (!hack.registrations) hack.registrations = [];
      hack.registrations.push(reg);
    }
    return reg;
  }

  function isRegistered(hackId, email) {
    return getRegistrations(hackId).some(r => r.email.toLowerCase() === email.toLowerCase());
  }

  // ── Teams ───────────────────────────────────────────────────
  function getTeams(hackId) {
    const hack = getHackathon(hackId);
    return hack ? (hack.teams || []) : [];
  }

  async function addTeam(hackId, data) {
    const team = await api(`/api/hackathons/${hackId}/teams`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
    const hack = getHackathon(hackId);
    if (hack) {
      if (!hack.teams) hack.teams = [];
      hack.teams.push(team);
    }
    return team;
  }

  async function updateTeamScore(hackId, teamId, score) {
    await api(`/api/hackathons/${hackId}/teams/${teamId}/score`, {
      method: 'POST',
      body: JSON.stringify({ score })
    });
    const hack = getHackathon(hackId);
    if (hack && hack.teams) {
      const t = hack.teams.find(tm => tm.id === teamId);
      if (t) t.score = score;
    }
  }

  // ── Telemetry & Stats ───────────────────────────────────────
  function getStats() {
    const hacks = _hackathons;
    const totalRegistrations = hacks.reduce((s, h) => s + (h.registrations?.length || 0), 0);
    const totalTeams = hacks.reduce((s, h) => s + (h.teams?.length || 0), 0);
    const liveHacks = hacks.filter(h => getHackStatus(h) === 'live').length;
    return {
      hackathons: hacks.length,
      participants: totalRegistrations,
      teams: totalTeams,
      live: liveHacks
    };
  }

  function getHypeScore(hackId) {
    const regs = getRegistrations(hackId);
    if (regs.length === 0) return 0;
    const now = Date.now();
    const oneDay = 86400000;
    const recentRegs = regs.filter(r => now - r.timestamp < oneDay).length;
    const hype = Math.min(100, Math.round((recentRegs / Math.max(regs.length, 1)) * 60 + regs.length * 5));
    return Math.min(hype, 100);
  }

  function getHackStatus(hack) {
    const now = Date.now();
    const start = new Date(hack.startDate).getTime();
    const end   = new Date(hack.endDate).getTime();
    if (now < start) return 'upcoming';
    if (now > end)   return 'ended';
    return 'live';
  }

  // Pre-fetch initial data
  syncHackathons();
  getCurrentUser();

  return {
    register,
    login,
    socialAuth,
    logout,
    getCurrentUser,
    getUserDashboard,
    syncHackathons,
    getHackathons,
    addHackathon,
    getHackathon,
    deleteHackathon,
    getRegistrations,
    addRegistration,
    isRegistered,
    getTeams,
    addTeam,
    updateTeamScore,
    getStats,
    getHypeScore,
    getHackStatus,
    getUser: () => _user
  };
})();
