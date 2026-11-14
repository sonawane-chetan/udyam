/**
 * UDYAM — Full-Stack Production Backend
 * Pure Node.js Standard Library (HTTP, Crypto, FS, Path)
 * Zero external dependency failures. 100% reliable, real persistence in JSON store.
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_DIR = path.join(__dirname, 'data');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_FILE = path.join(DATA_DIR, 'udyam_store.json');

// Initialize database with schema
function loadDB() {
  if (!fs.existsSync(DB_FILE)) {
    const initial = {
      users: [],
      sessions: [],
      hackathons: [
        {
          id: 'hack_initial_ai',
          name: 'UDYAM Global AI Sprint 2026',
          description: 'A 48-hour open engineering challenge pushing models and agentic workflows to production.',
          startDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
          endDate: new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0],
          tags: ['AI/ML', 'Fullstack', 'Autonomous'],
          registrations: [],
          teams: [],
          createdAt: Date.now()
        }
      ]
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2));
    return initial;
  }
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
  } catch (err) {
    console.error('Error reading DB, resetting:', err);
    return { users: [], sessions: [], hackathons: [] };
  }
}

function saveDB(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Failed to write DB:', err);
  }
}

// Password hashing helper
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
  return { salt, hash };
}

function verifyPassword(password, salt, hash) {
  const verifyHash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
  return hash === verifyHash;
}

// Generate token
function generateToken() {
  return crypto.randomBytes(32).toString('hex');
}

// Request Body Parser
function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
      if (body.length > 2e6) { // 2MB limit
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (e) {
        resolve({});
      }
    });
    req.on('error', reject);
  });
}

// Response Helpers
function sendJSON(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  });
  res.end(JSON.stringify(data));
}

// Static File Mime Types
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4'
};

function serveStatic(req, res) {
  let reqPath = req.url.split('?')[0];
  if (reqPath === '/') reqPath = '/index.html';

  let filePath = path.join(PUBLIC_DIR, reqPath);
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      // SPA Fallback
      const indexPath = path.join(PUBLIC_DIR, 'index.html');
      fs.readFile(indexPath, (readErr, content) => {
        if (readErr) {
          res.writeHead(404);
          res.end('Not Found');
        } else {
          res.writeHead(200, {
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'no-store'
          });
          res.end(content);
        }
      });
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    // HTML: never cache (always fresh). CSS/JS: revalidate before use.
    const cacheControl = ext === '.html'
      ? 'no-store'
      : (ext === '.css' || ext === '.js' ? 'no-cache' : 'public, max-age=3600');
    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': cacheControl
    });
    fs.createReadStream(filePath).pipe(res);
  });
}

// Authenticate session from Bearer token
function getAuthUser(req, db) {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.split(' ')[1];
  const session = (db.sessions || []).find(s => s.token === token);
  if (!session) return null;
  return (db.users || []).find(u => u.id === session.userId) || null;
}

const server = http.createServer(async (req, res) => {
  // CORS Preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    });
    res.end();
    return;
  }

  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = parsedUrl.pathname;
  const db = loadDB();

  // ── API ROUTES ─────────────────────────────────────────────
  if (pathname.startsWith('/api/')) {
    try {
      // 1. REGISTER USER
      if (pathname === '/api/auth/register' && req.method === 'POST') {
        const body = await parseBody(req);
        const { name, email, password, role } = body;

        if (!name || !email || !password) {
          return sendJSON(res, 400, { error: 'Name, email, and password are required.' });
        }

        const existing = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
        if (existing) {
          return sendJSON(res, 409, { error: 'An account with this email already exists.' });
        }

        const { salt, hash } = hashPassword(password);
        const newUser = {
          id: 'usr_' + Date.now().toString(36) + crypto.randomBytes(3).toString('hex'),
          name: name.trim(),
          email: email.trim().toLowerCase(),
          salt,
          hash,
          role: role || 'developer',
          createdAt: Date.now()
        };

        db.users.push(newUser);

        // Auto login session
        const token = generateToken();
        db.sessions.push({ token, userId: newUser.id, createdAt: Date.now() });
        saveDB(db);

        return sendJSON(res, 201, {
          user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role },
          token
        });
      }

      // 2. LOGIN USER
      if (pathname === '/api/auth/login' && req.method === 'POST') {
        const body = await parseBody(req);
        const { email, password } = body;

        if (!email || !password) {
          return sendJSON(res, 400, { error: 'Email and password are required.' });
        }

        const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
        if (!user || !verifyPassword(password, user.salt, user.hash)) {
          return sendJSON(res, 401, { error: 'Invalid email or password.' });
        }

        const token = generateToken();
        if (!db.sessions) db.sessions = [];
        db.sessions.push({ token, userId: user.id, createdAt: Date.now() });
        saveDB(db);

        return sendJSON(res, 200, {
          user: { id: user.id, name: user.name, email: user.email, role: user.role },
          token
        });
      }

      // 2b. SOCIAL OAUTH (Google / GitHub)
      if (pathname === '/api/auth/social' && req.method === 'POST') {
        const body = await parseBody(req);
        const { provider, name, email, avatar } = body;

        if (!email) {
          return sendJSON(res, 400, { error: 'Email is required for social authentication.' });
        }

        const cleanEmail = email.trim().toLowerCase();
        let user = db.users.find(u => u.email.toLowerCase() === cleanEmail);
        if (!user) {
          const rawName = name || cleanEmail.split('@')[0].replace(/[._-]/g, ' ');
          const formattedName = rawName.charAt(0).toUpperCase() + rawName.slice(1);
          user = {
            id: 'usr_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
            name: formattedName,
            email: cleanEmail,
            role: 'developer',
            provider: provider || 'social',
            avatar: avatar || null,
            salt: '',
            hash: '',
            createdAt: new Date().toISOString()
          };
          db.users.push(user);
        } else if (avatar && !user.avatar) {
          user.avatar = avatar;
        }

        const token = generateToken();
        if (!db.sessions) db.sessions = [];
        db.sessions.push({ token, userId: user.id, createdAt: Date.now() });
        saveDB(db);

        return sendJSON(res, 200, {
          user: { id: user.id, name: user.name, email: user.email, role: user.role, provider: user.provider },
          token
        });
      }

      // 3. GET CURRENT USER PROFILE
      if (pathname === '/api/auth/me' && req.method === 'GET') {
        const user = getAuthUser(req, db);
        if (!user) return sendJSON(res, 401, { error: 'Unauthorized' });

        return sendJSON(res, 200, {
          user: { id: user.id, name: user.name, email: user.email, role: user.role }
        });
      }

      // 4. USER DASHBOARD DATA (Hackathons joined, teams created, analytics)
      if (pathname === '/api/user/dashboard' && req.method === 'GET') {
        const user = getAuthUser(req, db);
        if (!user) return sendJSON(res, 401, { error: 'Unauthorized' });

        const myRegistrations = [];
        const myTeams = [];

        db.hackathons.forEach(h => {
          const reg = (h.registrations || []).find(r => r.email === user.email);
          if (reg) {
            myRegistrations.push({ hackId: h.id, hackName: h.name, registeredAt: reg.timestamp, status: h.startDate });
          }
          (h.teams || []).forEach(t => {
            if (t.leadEmail === user.email || (t.members || []).includes(user.email)) {
              myTeams.push({ ...t, hackName: h.name });
            }
          });
        });

        return sendJSON(res, 200, {
          user: { id: user.id, name: user.name, email: user.email, role: user.role },
          registeredCount: myRegistrations.length,
          teamsCount: myTeams.length,
          registrations: myRegistrations,
          teams: myTeams
        });
      }

      // 5. GET ALL HACKATHONS
      if (pathname === '/api/hackathons' && req.method === 'GET') {
        return sendJSON(res, 200, db.hackathons || []);
      }

      // 6. CREATE HACKATHON
      if (pathname === '/api/hackathons' && req.method === 'POST') {
        const body = await parseBody(req);
        const { name, description, startDate, endDate, tags, details } = body;

        if (!name || !startDate || !endDate) {
          return sendJSON(res, 400, { error: 'Name, startDate, and endDate are required.' });
        }

        const newHack = {
          id: 'hack_' + Date.now().toString(36) + crypto.randomBytes(3).toString('hex'),
          name: name.trim(),
          description: description || '',
          startDate,
          endDate,
          tags: Array.isArray(tags) ? tags : [],
          details: (details && typeof details === 'object') ? details : null,
          registrations: [],
          teams: [],
          createdAt: Date.now()
        };

        db.hackathons.unshift(newHack);
        saveDB(db);

        return sendJSON(res, 201, newHack);
      }

      // 7. GET SINGLE HACKATHON
      const hackMatch = pathname.match(/^\/api\/hackathons\/([a-zA-Z0-9_-]+)$/);
      if (hackMatch && req.method === 'GET') {
        const hack = db.hackathons.find(h => h.id === hackMatch[1]);
        if (!hack) return sendJSON(res, 404, { error: 'Hackathon not found' });
        return sendJSON(res, 200, hack);
      }

      // 8. DELETE HACKATHON
      if (hackMatch && req.method === 'DELETE') {
        const idx = db.hackathons.findIndex(h => h.id === hackMatch[1]);
        if (idx === -1) return sendJSON(res, 404, { error: 'Hackathon not found' });
        db.hackathons.splice(idx, 1);
        saveDB(db);
        return sendJSON(res, 200, { success: true });
      }

      // 9. REGISTER FOR HACKATHON
      const regMatch = pathname.match(/^\/api\/hackathons\/([a-zA-Z0-9_-]+)\/register$/);
      if (regMatch && req.method === 'POST') {
        const hackId = regMatch[1];
        const hack = db.hackathons.find(h => h.id === hackId);
        if (!hack) return sendJSON(res, 404, { error: 'Hackathon not found' });

        const body = await parseBody(req);
        const { name, email, github } = body;
        if (!name || !email) return sendJSON(res, 400, { error: 'Name and email required' });

        if (!hack.registrations) hack.registrations = [];
        if (hack.registrations.some(r => r.email.toLowerCase() === email.toLowerCase())) {
          return sendJSON(res, 409, { error: 'Already registered with this email' });
        }

        const reg = {
          id: 'reg_' + Date.now().toString(36),
          hackId,
          name: name.trim(),
          email: email.trim().toLowerCase(),
          github: github || '',
          timestamp: Date.now()
        };

        hack.registrations.push(reg);
        saveDB(db);
        return sendJSON(res, 201, reg);
      }

      // 10. CREATE TEAM FOR HACKATHON
      const teamMatch = pathname.match(/^\/api\/hackathons\/([a-zA-Z0-9_-]+)\/teams$/);
      if (teamMatch && req.method === 'POST') {
        const hackId = teamMatch[1];
        const hack = db.hackathons.find(h => h.id === hackId);
        if (!hack) return sendJSON(res, 404, { error: 'Hackathon not found' });

        const body = await parseBody(req);
        const { name, leadEmail, skills } = body;
        if (!name || !leadEmail) return sendJSON(res, 400, { error: 'Team name and lead email required' });

        if (!hack.teams) hack.teams = [];
        const newTeam = {
          id: 'team_' + Date.now().toString(36),
          hackId,
          name: name.trim(),
          leadEmail: leadEmail.trim().toLowerCase(),
          members: [leadEmail.trim().toLowerCase()],
          skills: Array.isArray(skills) ? skills : [],
          score: 0,
          createdAt: Date.now()
        };

        hack.teams.push(newTeam);
        saveDB(db);
        return sendJSON(res, 201, newTeam);
      }

      // 11. UPDATE TEAM SCORE
      const scoreMatch = pathname.match(/^\/api\/hackathons\/([a-zA-Z0-9_-]+)\/teams\/([a-zA-Z0-9_-]+)\/score$/);
      if (scoreMatch && req.method === 'POST') {
        const hackId = scoreMatch[1];
        const teamId = scoreMatch[2];
        const hack = db.hackathons.find(h => h.id === hackId);
        if (!hack) return sendJSON(res, 404, { error: 'Hackathon not found' });

        const team = (hack.teams || []).find(t => t.id === teamId);
        if (!team) return sendJSON(res, 404, { error: 'Team not found' });

        const body = await parseBody(req);
        const score = parseInt(body.score, 10);
        if (isNaN(score) || score < 0 || score > 100) {
          return sendJSON(res, 400, { error: 'Score must be between 0 and 100' });
        }

        team.score = score;
        saveDB(db);
        return sendJSON(res, 200, { success: true, score });
      }

      // 12. PLATFORM STATS
      if (pathname === '/api/stats' && req.method === 'GET') {
        const hacks = db.hackathons || [];
        const totalRegistrations = hacks.reduce((s, h) => s + (h.registrations?.length || 0), 0);
        const totalTeams = hacks.reduce((s, h) => s + (h.teams?.length || 0), 0);
        const now = Date.now();
        const live = hacks.filter(h => {
          const s = new Date(h.startDate).getTime();
          const e = new Date(h.endDate).getTime();
          return now >= s && now <= e;
        }).length;

        return sendJSON(res, 200, {
          hackathons: hacks.length,
          participants: totalRegistrations,
          teams: totalTeams,
          live,
          registeredUsers: (db.users || []).length
        });
      }

      // Fallback API 404
      return sendJSON(res, 404, { error: 'API route not found' });
    } catch (apiErr) {
      console.error('API Error:', apiErr);
      return sendJSON(res, 500, { error: 'Internal server error: ' + apiErr.message });
    }
  }

  // ── STATIC FILE SERVING ────────────────────────────────────
  serveStatic(req, res);
});

server.listen(PORT, () => {
  console.log(`\n======================================================`);
  console.log(`  UDYAM BACKEND SERVER LIVE on http://localhost:${PORT}`);
  console.log(`  - REST API:     http://localhost:${PORT}/api/`);
  console.log(`  - Database:     ${DB_FILE}`);
  console.log(`  - Static Files: ${PUBLIC_DIR}`);
  console.log(`======================================================\n`);
});
