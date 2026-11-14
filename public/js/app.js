/* ============================================================
   HACKFORGE — App Router & Page Renders
   ============================================================ */

// ── SVG Icons ───────────────────────────────────────────────
const ICONS = {
  calendar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
  users:    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  trophy:   `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="8 7 2 7 2 14 8 14"/><path d="M20 7h-6v7h6V7z"/><line x1="12" y1="14" x2="12" y2="21"/><line x1="8" y1="21" x2="16" y2="21"/></svg>`,
  clock:    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  arrow:    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="16" height="16"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>`,
};

// ── Hype Waveform HTML ───────────────────────────────────────
function hypeWaveHTML(score) {
  const bars = Array.from({ length: 24 }, () => '<div class="hype-bar"></div>').join('');
  return `
    <div class="hype-container">
      <div class="hype-label">
        <span class="hype-text">Live Hype</span>
        <span class="hype-score">${score > 0 ? score + '%' : '—'}</span>
      </div>
      <div class="hype-waveform" data-hype="${score}">${bars}</div>
    </div>`;
}

// ── Hackathon Card HTML ──────────────────────────────────────
function hackCard(hack) {
  const status = DB.getHackStatus(hack);
  const regs = hack.registrations?.length || 0;
  const teams = hack.teams?.length || 0;
  const hype = DB.getHypeScore(hack.id);
  const start = new Date(hack.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const end   = new Date(hack.endDate).toLocaleDateString('en-US',   { month: 'short', day: 'numeric', year: 'numeric' });
  const tags  = (hack.tags || []).slice(0, 3).map(t => `<span class="tag">${t}</span>`).join('');

  const statusMap = { live: 'LIVE NOW', upcoming: 'UPCOMING', ended: 'ENDED' };

  return `
    <div class="hack-card reveal" data-id="${hack.id}" onclick="renderPage('detail', '${hack.id}')">
      <div class="card-status-badge ${status}">${statusMap[status]}</div>
      <div class="card-title">${escape(hack.name)}</div>
      <div class="card-desc">${escape(hack.description || '')}</div>
      <div class="card-meta">
        <span class="card-meta-item">${ICONS.calendar}<span>${start}</span></span>
        <span class="card-meta-item">${ICONS.users}<span>${regs} registered</span></span>
        <span class="card-meta-item">${ICONS.trophy}<span>${teams} teams</span></span>
      </div>
      ${hypeWaveHTML(hype)}
      <div class="card-footer">
        <div class="card-tags">${tags}</div>
        <button class="btn btn-ghost btn-sm" onclick="event.stopPropagation(); renderPage('detail', '${hack.id}')">
          View ${ICONS.arrow}
        </button>
      </div>
    </div>`;
}

function escape(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ── Page: HOME ───────────────────────────────────────────────
function renderHome() {
  const stats = DB.getStats();
  const hacks = DB.getHackathons();
  const liveHacks = hacks.filter(h => DB.getHackStatus(h) === 'live').slice(0, 3);

  return `
    <!-- Hero (Minimalist Glassmorphism) -->
    <section class="hero">
      <div class="hero-content page-transition">
        <div class="hero-badge-wrap">
          <div class="hero-eyebrow">
            <span class="dot"></span>
            UDYAM 2.0 · Open Hackathon Infrastructure
          </div>
        </div>

        <h1 class="hero-title">
          <span class="title-accent">Built for developers to</span><br>
          <span class="typewriter-headline">
            <span class="typewriter-text" id="typewriter-target">Discover.</span>
            <span class="typewriter-cursor" aria-hidden="true"></span>
          </span>
        </h1>

        <p class="hero-subtitle">
          A minimalist platform engineered for high-velocity hackathons. 
          Real metrics, verified submissions, and dynamic team formation.
        </p>

        <div class="hero-cta">
          <div class="magnetic-wrap">
            <button class="btn btn-primary btn-lg" onclick="renderPage('explore')">
              Explore Hackathons
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"/></svg>
            </button>
          </div>
          <div class="magnetic-wrap">
            <button class="btn btn-outline btn-lg" data-open-palette>
              Quick Search
            </button>
          </div>
        </div>

        <!-- Glassmorphism Metric Bar Preview -->
        <div class="hero-glass-preview reveal">
          <div class="hgp-col">
            <span class="hgp-label">Verified Hackathons</span>
            <span class="hgp-val" data-count="${stats.hackathons}">${stats.hackathons}</span>
            <span class="hgp-sub">Active community events</span>
          </div>
          <div class="hgp-col">
            <span class="hgp-label">Engineers & Designers</span>
            <span class="hgp-val" data-count="${stats.participants}">${stats.participants}</span>
            <span class="hgp-sub">100% verified participants</span>
          </div>
          <div class="hgp-col">
            <span class="hgp-label">Assembled Squads</span>
            <span class="hgp-val" data-count="${stats.teams}">${stats.teams}</span>
            <span class="hgp-sub">Cross-functional teams</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Features Bento -->
    <section class="section">
      <div class="section-header">
        <div class="section-tag">Architecture</div>
        <h2 class="section-title reveal">Engineered for signal.<br>Zero synthetic noise.</h2>
        <p class="section-desc reveal reveal-delay-1">Designed with architectural precision, high contrast glass surfaces, and real-time state telemetry.</p>
      </div>
      <div class="bento-grid">
        <div class="bento-card bento-1 reveal">
          <div class="bento-icon cyan">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
          </div>
          <div class="bento-card-title">Real-Time Registration Velocity</div>
          <div class="bento-card-desc">Continuous telemetry monitoring velocity and registration frequency, rendered as an organic waveform instead of static vanity numbers.</div>
        </div>
        <div class="bento-card bento-2 reveal reveal-delay-1">
          <div class="bento-icon violet">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>
          </div>
          <div class="bento-card-title">Team Force Radar</div>
          <div class="bento-card-desc">Direct SVG topological graph mapping team compositions, individual proficiencies, and interdisciplinary intersections.</div>
        </div>
        <div class="bento-card bento-3 reveal reveal-delay-2">
          <div class="bento-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>
          </div>
          <div class="bento-card-title">Embedded CLI</div>
          <div class="bento-card-desc">Type <code style="color:var(--text-primary);font-family:var(--font-mono)">hack</code> anywhere to inspect live data, query registries, and trigger workflows.</div>
        </div>
        <div class="bento-card bento-4 reveal reveal-delay-1">
          <div class="bento-icon green">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="8 7 2 7 2 14 8 14"/><path d="M20 7h-6v7h6V7z"/><line x1="12" y1="14" x2="12" y2="21"/><line x1="8" y1="21" x2="16" y2="21"/></svg>
          </div>
          <div class="bento-card-title">Live Score Aggregator</div>
          <div class="bento-card-desc">Zero cache latency rankings with automatic score normalisation for judging panels and community votes.</div>
        </div>
        <div class="bento-card bento-5 reveal reveal-delay-2">
          <div class="bento-icon amber">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3H6a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3V6a3 3 0 0 0-3-3 3 3 0 0 0-3 3 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 3 3 0 0 0-3-3z"/></svg>
          </div>
          <div class="bento-card-title">Universal Command Palette</div>
          <div class="bento-card-desc">Press <code style="color:var(--text-primary);font-family:var(--font-mono)">Ctrl+K</code> or <code style="color:var(--text-primary);font-family:var(--font-mono)">⌘K</code> for keyboard-native navigation across all nodes.</div>
        </div>
      </div>
    </section>

    <!-- Live Hackathons Preview -->
    ${liveHacks.length > 0 ? `
    <section class="section" style="padding-top:0">
      <div class="section-header">
        <div class="section-tag" style="background:rgba(16,185,129,0.1);border-color:rgba(16,185,129,0.25);color:var(--accent-green)">Live Sprints</div>
        <h2 class="section-title reveal">Active In Progress</h2>
      </div>
      <div class="hackathons-grid">
        ${liveHacks.map(h => hackCard(h)).join('')}
      </div>
      <div style="text-align:center;margin-top:40px">
        <button class="btn btn-outline" onclick="renderPage('explore')">View All Hackathons ${ICONS.arrow}</button>
      </div>
    </section>` : ''}

    <!-- Team Radar -->
    <section class="section radar-section">
      <div class="radar-wrapper">
        <div>
          <div id="team-radar" style="height:380px"></div>
        </div>
        <div class="radar-info">
          <div class="section-tag">Topological Radar</div>
          <div class="info-title">Skill & Squad<br>Distribution</div>
          <div class="info-desc">
            An algorithmic topology mapping participating engineers and shared technical stacks.
            Clustered nodes highlight emerging engineering talent and team formation.
          </div>
          <div class="skills-cloud" id="skills-cloud"></div>
          <button class="btn btn-ghost" onclick="renderPage('explore')">
            Browse Opportunities ${ICONS.arrow}
          </button>
        </div>
      </div>
    </section>`;
}

// ── Page: EXPLORE ────────────────────────────────────────────
function renderExplore() {
  const hacks = DB.getHackathons();
  const hasHacks = hacks.length > 0;

  return `
    <section class="section" style="padding-top:140px">
      <div class="section-header">
        <div class="section-tag">Discover</div>
        <h2 class="section-title reveal">All Hackathons</h2>
        <p class="section-desc reveal reveal-delay-1">${hasHacks ? hacks.length + ' hackathon' + (hacks.length !== 1 ? 's' : '') + ' live on the platform' : 'Be the first to host a hackathon.'}</p>
      </div>

      <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-bottom:40px" class="reveal">
        <button class="btn btn-outline btn-sm" id="filter-all" onclick="filterHacks('all')">All</button>
        <button class="btn btn-outline btn-sm" id="filter-live" onclick="filterHacks('live')">🟢 Live</button>
        <button class="btn btn-outline btn-sm" id="filter-upcoming" onclick="filterHacks('upcoming')">🟡 Upcoming</button>
        <button class="btn btn-outline btn-sm" id="filter-ended" onclick="filterHacks('ended')">⚫ Ended</button>
        <button class="btn btn-primary btn-sm" onclick="openHackathonModal()">+ Create Hackathon</button>
      </div>

      <div class="hackathons-grid" id="hacks-grid">
        ${hasHacks
          ? hacks.map(h => hackCard(h)).join('')
          : `<div class="empty-state">
              <span class="empty-icon">🚀</span>
              <div class="empty-title">No hackathons yet</div>
              <div class="empty-desc">Be the first to create one!</div>
              <button class="btn btn-primary" onclick="openHackathonModal()">+ Create Hackathon</button>
            </div>`
        }
      </div>
    </section>`;
}

function filterHacks(status) {
  const grid = document.getElementById('hacks-grid');
  if (!grid) return;
  const hacks = DB.getHackathons();
  const filtered = status === 'all' ? hacks : hacks.filter(h => DB.getHackStatus(h) === status);
  grid.innerHTML = filtered.length > 0
    ? filtered.map(h => hackCard(h)).join('')
    : `<div class="empty-state">
        <span class="empty-icon">🔍</span>
        <div class="empty-title">No ${status} hackathons</div>
        <div class="empty-desc">Try a different filter.</div>
       </div>`;
  ScrollReveal.refresh();
  CardTilt.initAll();
  initWaveforms();
}

// ── Page: DETAIL ─────────────────────────────────────────────
function renderDetail(hackId) {
  const hack = DB.getHackathon(hackId);
  if (!hack) return `<section class="section" style="padding-top:140px"><div style="text-align:center;color:var(--text-muted)">Hackathon not found. <button class="btn btn-ghost btn-sm" onclick="renderPage('explore')">Go Back</button></div></section>`;

  const status = DB.getHackStatus(hack);
  const regs = hack.registrations || [];
  const teams = hack.teams || [];
  const hype = DB.getHypeScore(hack.id);
  const statusMap = { live: 'LIVE NOW', upcoming: 'UPCOMING', ended: 'ENDED' };

  const start = new Date(hack.startDate);
  const end   = new Date(hack.endDate);
  const tags  = (hack.tags || []).map(t => `<span class="tag">${escape(t)}</span>`).join('');

  // ── Rich event details (from the creation wizard) ──
  const details = hack.details || {};
  const venue   = details.venue || {};
  const teamCfg = details.team || {};
  const prizes  = details.prizes || {};
  const rules   = details.rules || {};
  const schedule = details.schedule || [];

  const fmtMap = { 'online': '🌍 Online', 'in-person': '📍 In-person', 'hybrid': '🔀 Hybrid' };
  const fmtChip = details.format ? `<span class="detail-chip">${fmtMap[details.format] || '📍 In-person'}</span>` : '';
  const diffChip = teamCfg.difficulty ? `<span class="detail-chip">🎯 ${teamCfg.difficulty[0].toUpperCase() + teamCfg.difficulty.slice(1)}-friendly</span>` : '';
  const teamChip = teamCfg.participation ? `<span class="detail-chip">👥 ${teamCfg.participation === 'solo' ? 'Solo' : teamCfg.participation === 'solo-teams' ? 'Solo or Teams' : 'Teams'}${teamCfg.minSize && teamCfg.maxSize && teamCfg.participation !== 'solo' ? ` (${teamCfg.minSize}–${teamCfg.maxSize})` : ''}</span>` : '';
  const capChip = teamCfg.capacity ? `<span class="detail-chip">🎟 ${regs.length}/${teamCfg.capacity} spots filled</span>` : '';
  const tzChip = details.timezone ? `<span class="detail-chip">🕐 ${escape(details.timezone)}</span>` : '';

  const timeStr = (t) => t ? ` · ${escape(t)}` : '';
  const dateLine = `${start.toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})}${timeStr(details.startTime)} → ${end.toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})}${timeStr(details.endTime)}`;

  const venueCard = (venue.name || venue.building || venue.address) ? `
    <div class="bento-card">
      <div class="bento-icon cyan">📍</div>
      <div class="bento-card-title">Venue & Location</div>
      <div style="margin-top:10px;display:flex;flex-direction:column;gap:6px;font-size:0.9rem;color:var(--text-secondary)">
        ${venue.name ? `<div><strong style="color:var(--text-primary)">${escape(venue.name)}</strong></div>` : ''}
        ${venue.building || venue.room ? `<div>🏢 ${escape([venue.building, venue.room].filter(Boolean).join(' · '))}</div>` : ''}
        ${venue.address ? `<div>🗺 ${escape(venue.address)}</div>` : ''}
        ${venue.mapUrl ? `<a href="${escape(venue.mapUrl)}" target="_blank" rel="noopener" style="color:#00dcff;font-size:0.85rem">Open in Google Maps →</a>` : ''}
      </div>
    </div>` : '';

  const agendaCard = schedule.length ? `
    <div class="bento-card">
      <div class="bento-icon violet">🗓</div>
      <div class="bento-card-title">Event Agenda</div>
      <div class="agenda-timeline">
        ${schedule.map(item => `
          <div class="agenda-item">
            <div class="agenda-time">${escape(item.time || '—')}</div>
            <div class="agenda-marker"></div>
            <div class="agenda-title">${escape(item.title)}</div>
          </div>`).join('')}
      </div>
      ${details.timezone ? `<div class="bento-card-desc" style="margin-top:10px">All times in ${escape(details.timezone)}.</div>` : ''}
    </div>` : '';

  const prizesCard = (prizes.pool || (prizes.breakdown || []).length) ? `
    <div class="bento-card">
      <div class="bento-icon amber">🏆</div>
      <div class="bento-card-title">Prizes</div>
      ${prizes.pool ? `<div style="font-family:var(--font-heading);font-size:1.6rem;font-weight:800;color:var(--text-primary);margin-top:6px">${escape(prizes.pool)}</div><div style="font-size:0.78rem;color:var(--text-muted);font-family:var(--font-mono);letter-spacing:0.08em;text-transform:uppercase">Total pool</div>` : ''}
      ${(prizes.breakdown || []).length ? `
        <div style="margin-top:12px;display:flex;flex-direction:column;gap:8px">
          ${prizes.breakdown.map(p => `
            <div style="display:flex;justify-content:space-between;gap:12px;font-size:0.88rem;border-bottom:1px dashed var(--border);padding-bottom:6px">
              <span style="color:var(--text-secondary)">${escape(p.place || 'Prize')}</span>
              <span style="color:var(--text-primary);font-weight:600">${escape(p.prize)}</span>
            </div>`).join('')}
        </div>` : ''}
      ${(prizes.perks || []).length ? `
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
          ${prizes.perks.map(p => `<span class="tag">${escape(p)}</span>`).join('')}
        </div>` : ''}
    </div>` : '';

  const rulesCard = (rules.text || rules.judging || rules.organizerName) ? `
    <div class="bento-card">
      <div class="bento-icon cyan">📜</div>
      <div class="bento-card-title">Rules & Judging</div>
      <div style="margin-top:10px;display:flex;flex-direction:column;gap:12px;font-size:0.9rem;color:var(--text-secondary)">
        ${rules.text ? `<div>${escape(rules.text).split('\n').filter(Boolean).map(r => `<div style="display:flex;gap:8px"><span style="color:#00dcff">▸</span><span>${escape(r)}</span></div>`).join('')}</div>` : ''}
        ${rules.judging ? `<div><strong style="color:var(--text-primary);font-size:0.8rem;font-family:var(--font-mono);letter-spacing:0.06em;text-transform:uppercase">Judging</strong><div style="margin-top:4px">${escape(rules.judging)}</div></div>` : ''}
        ${rules.organizerName || rules.organizerContact ? `<div style="font-size:0.82rem">Organized by <strong style="color:var(--text-primary)">${escape(rules.organizerName || 'UDYAM')}</strong>${rules.organizerContact ? ` · <a href="mailto:${escape(rules.organizerContact)}" style="color:#00dcff">${escape(rules.organizerContact)}</a>` : ''}</div>` : ''}
      </div>
    </div>` : '';

  // Leaderboard sorted by score
  const sortedTeams = [...teams].sort((a, b) => (b.score || 0) - (a.score || 0));
  const maxScore = sortedTeams[0]?.score || 1;

  const rankClass = (i) => i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : '';
  const rankStr   = (i) => i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`;

  return `
    <div class="detail-hero">
      <div class="detail-hero-bg"></div>
      <div class="container page-transition">
        <button class="btn btn-ghost btn-sm" style="margin-bottom:24px" onclick="renderPage('explore')">
          ← Back
        </button>
        <div class="card-status-badge ${status}" style="margin-bottom:16px">${statusMap[status]}</div>
        <h1 class="hero-title" style="font-size:clamp(2rem,5vw,3.5rem);text-align:left;margin-bottom:16px">${escape(hack.name)}</h1>
        <p style="color:var(--text-secondary);font-size:1rem;max-width:640px;margin-bottom:28px;line-height:1.6">${escape(hack.description || '')}</p>
        <div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:16px">${tags}</div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:28px">
          ${fmtChip}${diffChip}${teamChip}${capChip}${tzChip}
        </div>
        <div style="display:flex;gap:24px;flex-wrap:wrap;margin-bottom:32px">
          <span class="card-meta-item">${ICONS.calendar}<span>${dateLine}</span></span>
          <span class="card-meta-item">${ICONS.users}<span>${regs.length} registered</span></span>
          <span class="card-meta-item">${ICONS.trophy}<span>${teams.length} teams</span></span>
        </div>
        ${status === 'upcoming' ? `
        <div>
          <div style="font-size:0.8rem;color:var(--text-muted);font-family:var(--font-mono);letter-spacing:0.08em;text-transform:uppercase;margin-bottom:12px">Starts in</div>
          <div class="countdown-grid" id="countdown-grid" data-target="${hack.startDate}">
            <div class="countdown-item"><span class="countdown-num" id="cd-d">--</span><div class="countdown-label">Days</div></div>
            <div class="countdown-sep">:</div>
            <div class="countdown-item"><span class="countdown-num" id="cd-h">--</span><div class="countdown-label">Hours</div></div>
            <div class="countdown-sep">:</div>
            <div class="countdown-item"><span class="countdown-num" id="cd-m">--</span><div class="countdown-label">Mins</div></div>
            <div class="countdown-sep">:</div>
            <div class="countdown-item"><span class="countdown-num" id="cd-s">--</span><div class="countdown-label">Secs</div></div>
          </div>
        </div>` : ''}
        <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:32px">
          ${status !== 'ended' ? `<button class="btn btn-primary" onclick="openRegModal('${hack.id}')">⚡ Register Now</button>` : ''}
          <button class="btn btn-outline" onclick="openTeamModal('${hack.id}')">👥 Create Team</button>
          <button class="btn btn-ghost btn-sm" onclick="openDeleteModal('${hack.id}')">🗑 Delete</button>
        </div>
      </div>
    </div>

    <section class="section" style="padding-top:48px">
      <div class="container">
        <!-- Tabs -->
        <div class="tabs" id="detail-tabs">
          <button class="tab-btn active" onclick="switchTab('overview')">Overview</button>
          <button class="tab-btn" onclick="switchTab('teams')">Teams (${teams.length})</button>
          <button class="tab-btn" onclick="switchTab('leaderboard')">Leaderboard</button>
          <button class="tab-btn" onclick="switchTab('registrations')">Registrations (${regs.length})</button>
        </div>

        <!-- Overview Tab -->
        <div class="tab-panel active" id="tab-overview">
          ${(venueCard || agendaCard || prizesCard || rulesCard) ? `
          <div style="display:grid;gap:24px;max-width:800px;margin-bottom:24px">
            ${venueCard}
            ${agendaCard}
            ${prizesCard}
            ${rulesCard}
          </div>` : ''}
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;max-width:800px">
            <div class="bento-card">
              <div class="bento-icon cyan">📡</div>
              <div class="bento-card-title">Live Hype Score</div>
              ${hypeWaveHTML(hype)}
              <div class="bento-card-desc" style="margin-top:8px">Based on registration activity in the last 24 hours.</div>
            </div>
            <div class="bento-card">
              <div class="bento-icon violet">🌐</div>
              <div class="bento-card-title">Team Radar</div>
              <div id="detail-radar" style="height:200px;margin-top:16px"></div>
            </div>
          </div>
        </div>

        <!-- Teams Tab -->
        <div class="tab-panel" id="tab-teams">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:24px;flex-wrap:wrap;gap:12px">
            <div style="color:var(--text-secondary);font-size:0.9rem">${teams.length === 0 ? 'No teams yet.' : teams.length + ' team' + (teams.length !== 1 ? 's' : '') + ' registered.'}</div>
            <button class="btn btn-primary btn-sm" onclick="openTeamModal('${hack.id}')">+ Create Team</button>
          </div>
          ${teams.length === 0
            ? `<div class="empty-state"><span class="empty-icon">👥</span><div class="empty-title">No teams yet</div><div class="empty-desc">Be first to form one!</div></div>`
            : teams.map(t => `
              <div class="lb-row reveal" style="grid-template-columns:1fr auto auto;margin-bottom:12px">
                <div>
                  <div class="lb-team-name">${escape(t.name)}</div>
                  <div class="lb-team-members">${escape(t.leadEmail)} · ${(t.members||[]).length} member(s) · Skills: ${(t.skills||[]).join(', ')||'—'}</div>
                </div>
                <button class="btn btn-ghost btn-sm" onclick="openScoreModal('${hack.id}','${t.id}',${t.score||0})">Set Score</button>
              </div>`).join('')
          }
        </div>

        <!-- Leaderboard Tab -->
        <div class="tab-panel" id="tab-leaderboard">
          ${sortedTeams.length === 0
            ? `<div class="empty-state"><span class="empty-icon">🏆</span><div class="empty-title">No scores yet</div><div class="empty-desc">Teams need to be scored by judges.</div></div>`
            : `<div class="leaderboard-table">
                ${sortedTeams.map((t, i) => `
                  <div class="lb-row ${rankClass(i)} reveal" style="reveal-delay-${i}">
                    <div class="lb-rank ${rankClass(i) || 'other'}">${rankStr(i)}</div>
                    <div>
                      <div class="lb-team-name">${escape(t.name)}</div>
                      <div class="lb-team-members">${(t.members||[]).length} members</div>
                    </div>
                    <div class="lb-bar-wrap"><div class="lb-bar" style="width:${Math.round(((t.score||0)/maxScore)*100)}%"></div></div>
                    <div class="lb-score">${t.score || 0}</div>
                  </div>`).join('')}
              </div>`
          }
        </div>

        <!-- Registrations Tab -->
        <div class="tab-panel" id="tab-registrations">
          ${regs.length === 0
            ? `<div class="empty-state"><span class="empty-icon">📋</span><div class="empty-title">No registrations</div><div class="empty-desc">Share the hackathon to get participants!</div></div>`
            : `<div style="max-width:800px">
                <table style="width:100%;border-collapse:collapse;font-size:0.875rem">
                  <thead>
                    <tr style="border-bottom:1px solid var(--border)">
                      <th style="text-align:left;padding:12px 16px;color:var(--text-muted);font-family:var(--font-mono);font-size:0.78rem;letter-spacing:0.06em">#</th>
                      <th style="text-align:left;padding:12px 16px;color:var(--text-muted);font-family:var(--font-mono);font-size:0.78rem;letter-spacing:0.06em">NAME</th>
                      <th style="text-align:left;padding:12px 16px;color:var(--text-muted);font-family:var(--font-mono);font-size:0.78rem;letter-spacing:0.06em">EMAIL</th>
                      <th style="text-align:left;padding:12px 16px;color:var(--text-muted);font-family:var(--font-mono);font-size:0.78rem;letter-spacing:0.06em">REGISTERED</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${regs.map((r, i) => `
                      <tr style="border-bottom:1px solid var(--border);transition:background 0.2s ease" onmouseover="this.style.background='rgba(0,220,255,0.03)'" onmouseout="this.style.background=''">
                        <td style="padding:12px 16px;color:var(--text-muted);font-family:var(--font-mono)">${i + 1}</td>
                        <td style="padding:12px 16px;color:var(--text-primary);font-weight:500">${escape(r.name || '—')}</td>
                        <td style="padding:12px 16px;color:var(--text-secondary);font-family:var(--font-mono);font-size:0.8rem">${escape(r.email)}</td>
                        <td style="padding:12px 16px;color:var(--text-muted);font-family:var(--font-mono);font-size:0.78rem">${new Date(r.timestamp).toLocaleString()}</td>
                      </tr>`).join('')}
                  </tbody>
                </table>
              </div>`
          }
        </div>
      </div>
    </section>`;
}

function switchTab(name) {
  document.querySelectorAll('.tab-btn').forEach((btn, i) => {
    const names = ['overview', 'teams', 'leaderboard', 'registrations'];
    btn.classList.toggle('active', names[i] === name);
  });
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  const panel = document.getElementById(`tab-${name}`);
  if (panel) {
    panel.classList.add('active');
    if (name === 'overview') {
      const hackId = window._currentHackId;
      if (hackId) {
        const hack = DB.getHackathon(hackId);
        const teams = (DB.getTeams(hackId) || []).map(t => ({ ...t, hackId, hackName: hack?.name }));
        setTimeout(() => TeamRadar.render('detail-radar', teams), 100);
        initWaveforms();
      }
    }
  }
  ScrollReveal.refresh();
}

// ── Page: LEADERBOARD ────────────────────────────────────────
function renderLeaderboard() {
  const hacks = DB.getHackathons();
  let allTeams = [];
  hacks.forEach(h => {
    (h.teams || []).forEach(t => {
      allTeams.push({ ...t, hackName: h.name, hackId: h.id });
    });
  });
  allTeams.sort((a, b) => (b.score || 0) - (a.score || 0));
  const maxScore = allTeams[0]?.score || 1;
  const rankClass = (i) => i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : '';
  const rankStr   = (i) => i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`;

  return `
    <section class="section" style="padding-top:140px">
      <div class="section-header">
        <div class="section-tag">Rankings</div>
        <h2 class="section-title reveal">Global Leaderboard</h2>
        <p class="section-desc reveal reveal-delay-1">${allTeams.length > 0 ? allTeams.length + ' teams ranked across all hackathons' : 'No scores yet. Create a hackathon and score teams.'}</p>
      </div>
      <div class="leaderboard-table">
        ${allTeams.length === 0
          ? `<div class="empty-state">
              <span class="empty-icon">🏆</span>
              <div class="empty-title">No ranked teams yet</div>
              <div class="empty-desc">Create a hackathon, form teams, and judge scores to see rankings here.</div>
              <button class="btn btn-primary" onclick="renderPage('explore')">Get Started</button>
             </div>`
          : allTeams.map((t, i) => `
            <div class="lb-row ${rankClass(i)} reveal reveal-delay-${Math.min(i, 4)}">
              <div class="lb-rank ${rankClass(i) || 'other'}">${rankStr(i)}</div>
              <div>
                <div class="lb-team-name">${escape(t.name)}</div>
                <div class="lb-team-members">${escape(t.hackName)} · ${(t.members||[]).length} member(s)</div>
              </div>
              <div class="lb-bar-wrap"><div class="lb-bar" style="width:${Math.round(((t.score||0)/maxScore)*100)}%"></div></div>
              <div class="lb-score">${t.score || 0}</div>
            </div>`).join('')}
      </div>
    </section>`;
}

// ── Page: USER DASHBOARD ────────────────────────────────────────────────
function renderUserDashboard() {
  const user = DB.getUser();
  if (!user) {
    return `
      <section class="section" style="padding-top:140px">
        <div class="empty-state">
          <div class="empty-title">Authentication Required</div>
          <div class="empty-desc">Sign in or create an account to view your hackathons and squads.</div>
          <button class="btn btn-primary" onclick="openAuthModal('login')">Sign In</button>
        </div>
      </section>`;
  }

  const hacks = DB.getHackathons();
  const myRegistrations = [];
  const myTeams = [];

  hacks.forEach(h => {
    const reg = (h.registrations || []).find(r => r.email === user.email);
    if (reg) myRegistrations.push({ hack: h, registeredAt: reg.timestamp });
    (h.teams || []).forEach(t => {
      if (t.leadEmail === user.email || (t.members || []).includes(user.email)) {
        myTeams.push({ team: t, hack: h });
      }
    });
  });

  const initials = user.name.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase();
  const memberSince = user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { month:'long', year:'numeric' }) : 'Early Access';

  return `
    <div class="udyam-dash-bg" aria-hidden="true">
      <div class="udash-orb udash-orb-1"></div>
      <div class="udash-orb udash-orb-2"></div>
      <div class="udash-orb udash-orb-3"></div>
    </div>
    <section class="udyam-dash-root">
      <!-- HERO SPLIT BANNER -->
      <div class="udash-hero reveal">
        <div class="udash-hero-left">
          <div class="udash-avatar-ring">
            <div class="udash-avatar">${initials}</div>
            <div class="udash-avatar-status" title="Online"></div>
          </div>
          <div class="udash-identity">
            <div class="udash-name">${escape(user.name)}</div>
            <div class="udash-meta">
              <span class="udash-role-pill">${escape(user.role || 'Developer')}</span>
              <span class="udash-sep">&middot;</span>
              <span class="udash-email-mono">${escape(user.email)}</span>
            </div>
            <div class="udash-since">Member since <strong>${memberSince}</strong></div>
          </div>
        </div>
        <div class="udash-hero-right">
          <div class="udash-stat-float">
            <div class="udash-sf-row">
              <div class="udash-sf-cell">
                <div class="udash-sf-num">${myRegistrations.length}</div>
                <div class="udash-sf-label">Sprints Joined</div>
              </div>
              <div class="udash-sf-cell">
                <div class="udash-sf-num">${myTeams.length}</div>
                <div class="udash-sf-label">Squads Active</div>
              </div>
              <div class="udash-sf-cell">
                <div class="udash-sf-num">${hacks.length}</div>
                <div class="udash-sf-label">Total Events</div>
              </div>
            </div>
          </div>
          <div class="udash-actions-row">
            <button class="btn btn-primary btn-sm" onclick="openHackathonModal()">
              + Host Hackathon
            </button>
            <button class="btn btn-ghost btn-sm" onclick="handleLogout()">Sign Out</button>
          </div>
        </div>
      </div>

      <!-- ENROLLED HACKATHONS -->
      <div class="udash-section-label reveal">
        <span class="udash-section-line"></span>
        <span>Your Activity</span>
        <span class="udash-section-line"></span>
      </div>

      ${myRegistrations.length === 0 ? `
        <div class="udash-empty reveal">
          <div class="udash-empty-icon">
            <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="6" y="8" width="36" height="34" rx="4" stroke="currentColor" stroke-width="2"/>
              <line x1="16" y1="4" x2="16" y2="12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              <line x1="32" y1="4" x2="32" y2="12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              <line x1="6" y1="20" x2="42" y2="20" stroke="currentColor" stroke-width="2"/>
            </svg>
          </div>
          <div class="udash-empty-title">No active sprints</div>
          <div class="udash-empty-desc">Discover and register for hackathons to build your portfolio.</div>
          <button class="btn btn-primary" onclick="renderPage('explore')">Explore Hackathons</button>
        </div>
      ` : `
        <div class="udash-bento-grid reveal reveal-delay-1">
          ${myRegistrations.map((r, i) => {
            const h = r.hack;
            const status = DB.getHackStatus(h);
            const statusLabel = { live: 'LIVE NOW', upcoming: 'UPCOMING', ended: 'ENDED' }[status] || status;
            const tags = (h.tags || []).slice(0,3);
            const start = new Date(h.startDate).toLocaleDateString('en-US', { month:'short', day:'numeric' });
            const end   = new Date(h.endDate).toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' });
            const isFeatured = i === 0;
            return `
              <div class="udash-bento-card ${isFeatured ? 'udash-bento-featured' : ''} ${status}" onclick="renderPage('detail', '${h.id}')">
                <div class="udash-bc-header">
                  <span class="udash-bc-status ${status}">${statusLabel}</span>
                  ${isFeatured ? '<span class="udash-bc-pin">★ Featured</span>' : ''}
                </div>
                <div class="udash-bc-title">${escape(h.name)}</div>
                ${isFeatured ? `<div class="udash-bc-desc">${escape(h.description || '')}</div>` : ''}
                <div class="udash-bc-tags">${tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>
                <div class="udash-bc-footer">
                  <span class="udash-bc-date">${start} → ${end}</span>
                  <button class="btn btn-ghost btn-sm" onclick="event.stopPropagation(); renderPage('detail', '${h.id}')">View →</button>
                </div>
              </div>`;
          }).join('')}
        </div>
      `}

      <!-- SQUADS -->
      <div class="udash-section-label reveal" style="margin-top:64px">
        <span class="udash-section-line"></span>
        <span>Collaboration</span>
        <span class="udash-section-line"></span>
      </div>

      ${myTeams.length === 0 ? `
        <div class="udash-empty reveal" style="padding:28px 0">
          <div class="udash-empty-desc">No squads yet. Form or join a team inside any hackathon.</div>
        </div>
      ` : `
        <div class="udash-squads-grid reveal reveal-delay-1">
          ${myTeams.map(item => {
            const score = item.team.score || 0;
            const pct = Math.min(100, Math.round((score / 1000) * 100));
            const skills = (item.team.skills || []).slice(0, 5);
            return `
              <div class="udash-squad-card">
                <div class="udash-squad-header">
                  <div class="udash-squad-name">${escape(item.team.name)}</div>
                  <span class="tag">${escape(item.hack.name)}</span>
                </div>
                <div class="udash-squad-meta">
                  ${escape(item.team.leadEmail)} &middot; ${(item.team.members||[]).length} member(s)
                </div>
                <div class="udash-squad-skills">
                  ${skills.map(s => `<span class="tag">${s}</span>`).join('') || '<span style="opacity:.45;font-size:.8rem">No skills tagged</span>'}
                </div>
                <div class="udash-squad-score-row">
                  <span class="udash-squad-score-label">Score</span>
                  <span class="udash-squad-score-val">${score}</span>
                </div>
                <div class="udash-score-bar-bg">
                  <div class="udash-score-bar-fill" style="width:${pct}%"></div>
                </div>
                <button class="btn btn-ghost btn-sm" style="margin-top:14px;width:100%" onclick="renderPage('detail', '${item.hack.id}')">Open Hackathon →</button>
              </div>`;
          }).join('')}
        </div>
      `}
    </section>`;
}

// ── Auth Modals & Handlers ────────────────────────────────────
function updateNavAuthUI() {
  const container = document.getElementById('nav-auth-container');
  if (!container) return;
  const user = DB.getUser();
  if (user) {
    container.innerHTML = `
      <button class="btn btn-ghost btn-sm" onclick="renderPage('dashboard')" style="display:flex;align-items:center;gap:6px">
        <span class="nav-user-pip">${escape(user.name.charAt(0).toUpperCase())}</span>
        <span>Dashboard</span>
      </button>`;
  } else {
    container.innerHTML = `
      <button class="btn btn-ghost btn-sm" id="btn-open-auth" onclick="openAuthModal('login')">
        Sign In
      </button>`;
  }
}

function handleLogout() {
  DB.logout();
  updateNavAuthUI();
  Toast.show('Signed out successfully.', 'info');
  renderPage('home');
}

window.togglePasswordVisibility = function() {
  const input = document.getElementById('auth-password');
  if (input) {
    input.type = input.type === 'password' ? 'text' : 'password';
  }
};

window.executeSocialLogin = async function(provider, name, email) {
  try {
    const user = await DB.socialAuth(provider, name, email);
    closeModal();
    updateNavAuthUI();
    Toast.show(`Signed in via ${provider === 'google' ? 'Google' : 'GitHub'} as ${user.name}!`, 'success');
    renderPage('dashboard');
  } catch (err) {
    Toast.show(err.message || 'Social sign-in failed', 'error');
  }
};

window.promptCustomSocialLogin = async function(provider) {
  const isGoogle = provider === 'google';
  const email = prompt(`Enter your ${isGoogle ? 'Google' : 'GitHub'} email address:`, isGoogle ? 'developer@gmail.com' : 'coder@github.com');
  if (!email || !email.trim()) return;

  const clean = email.trim();
  const rawName = clean.split('@')[0].replace(/[._-]/g, ' ');
  const name = rawName.charAt(0).toUpperCase() + rawName.slice(1);
  await window.executeSocialLogin(provider, name, clean);
};

window.handleSocialAuth = function(provider) {
  const isGoogle = provider === 'google';
  const providerTitle = isGoogle ? 'Google' : 'GitHub';
  const defaultEmail = isGoogle ? 'hacker@gmail.com' : 'builder@github.com';
  const defaultName = isGoogle ? 'Alex Builder' : 'Code Master';

  const accountPrompt = `
    <div class="oauth-sheet-wrap">
      <div class="oauth-provider-header">
        <div class="oauth-logo-circle ${provider}">
          ${isGoogle ? `
            <svg viewBox="0 0 24 24" width="28" height="28">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
            </svg>` : `
            <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/>
            </svg>`}
        </div>
        <div class="oauth-title">Sign in with ${providerTitle}</div>
        <div class="oauth-subtitle">Choose an account to continue to <strong>UDYAM</strong></div>
      </div>

      <div class="oauth-accounts-list">
        <button type="button" class="oauth-acc-btn" onclick="executeSocialLogin('${provider}', '${defaultName}', '${defaultEmail}')">
          <div class="oauth-avatar">${defaultName.charAt(0)}</div>
          <div class="oauth-acc-info">
            <div class="oauth-acc-name">${defaultName}</div>
            <div class="oauth-acc-email">${defaultEmail}</div>
          </div>
          <svg class="oauth-check" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
        </button>

        <button type="button" class="oauth-acc-btn custom-acc" onclick="promptCustomSocialLogin('${provider}')">
          <div class="oauth-avatar plus">+</div>
          <div class="oauth-acc-info">
            <div class="oauth-acc-name">Use another account</div>
            <div class="oauth-acc-email">Enter custom ${providerTitle} email</div>
          </div>
        </button>
      </div>

      <div style="margin-top:20px;text-align:center">
        <button type="button" class="btn btn-ghost btn-sm" onclick="openAuthModal('login')">
          ← Back to Email Sign In
        </button>
      </div>
    </div>`;

  openModal(`Connect ${providerTitle}`, accountPrompt, null, 'auth-modal-box');
};

function openAuthModal(mode = 'login') {
  const isLogin = mode === 'login';
  const creatureHTML = `
    <div class="auth-creature-panel ${!isLogin ? 'is-signup' : 'is-signin'}">
      <div class="auth-creature-bubble">
        <span class="bubble-text">${!isLogin ? "Ready to build! ✦" : "Welcome back, hacker ✦"}</span>
      </div>
      <div class="auth-creature-u" aria-hidden="true">
        <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="auth-u-grad" x1="7" y1="6" x2="25" y2="26" gradientUnits="userSpaceOnUse">
              <stop stop-color="#ffffff"/>
              <stop offset="0.6" stop-color="#e0e7ff"/>
              <stop offset="1" stop-color="#6366f1"/>
            </linearGradient>
          </defs>
          <path class="auth-u-stroke-outer" d="M7 6V17C7 22.5 11 26.5 16 26.5C21 26.5 25 22.5 25 17V6" stroke-width="3" stroke-linecap="round"/>
          <path class="auth-u-stroke-inner" d="M12 6V17C12 19.5 13.8 21.5 16 21.5C18.2 21.5 20 19.5 20 17V6" stroke-width="1.8" stroke-linecap="round"/>
          <circle class="auth-u-dot" cx="16" cy="17" r="1.8"/>
        </svg>
      </div>
    </div>`;

  const bodyHTML = `
    ${creatureHTML}
    <div class="auth-modal-content">
      <div class="auth-tabs">
        <button type="button" class="auth-tab ${isLogin ? 'active' : ''}" onclick="openAuthModal('login')">
          Sign In
        </button>
        <button type="button" class="auth-tab ${!isLogin ? 'active' : ''}" onclick="openAuthModal('register')">
          Sign Up
        </button>
      </div>

      <!-- Social Authentication Options -->
      <div class="auth-social-wrap">
        <button type="button" class="btn-social btn-google" onclick="handleSocialAuth('google')" title="Sign in with Google">
          <svg class="social-icon" viewBox="0 0 24 24" width="18" height="18">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
          </svg>
          <span>Continue with Google</span>
        </button>
        <button type="button" class="btn-social btn-github" onclick="handleSocialAuth('github')" title="Sign in with GitHub">
          <svg class="social-icon" viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
            <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/>
          </svg>
          <span>Continue with GitHub</span>
        </button>
      </div>

      <div class="auth-divider">
        <span class="auth-divider-line"></span>
        <span class="auth-divider-text">or with email</span>
        <span class="auth-divider-line"></span>
      </div>

      <form id="auth-form" onsubmit="return false">
        ${!isLogin ? `
        <div class="form-group auth-field-animated">
          <label class="form-label">Full Name *</label>
          <div class="input-icon-wrap">
            <svg class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
            <input class="form-input with-icon" id="auth-name" placeholder="Ada Lovelace" required autocomplete="name">
          </div>
        </div>` : ''}

        <div class="form-group">
          <label class="form-label">Email Address *</label>
          <div class="input-icon-wrap">
            <svg class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><polyline points="22,6 12,13 2,6"/></svg>
            <input class="form-input with-icon" id="auth-email" type="email" placeholder="you@domain.com" required autocomplete="email">
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Password *</label>
          <div class="input-icon-wrap">
            <svg class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            <input class="form-input with-icon" id="auth-password" type="password" placeholder="••••••••••••" required autocomplete="current-password">
            <button type="button" class="btn-toggle-pwd" onclick="togglePasswordVisibility()" aria-label="Toggle password visibility">
              <svg class="eye-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
            </button>
          </div>
        </div>

        <div class="auth-modal-footer">
          <button type="button" class="auth-switch-link" onclick="openAuthModal('${isLogin ? 'register' : 'login'}')">
            ${isLogin ? "Don't have an account? <span>Sign Up</span>" : "Already registered? <span>Sign In</span>"}
          </button>
          <button class="btn btn-primary auth-submit-btn" id="modal-submit" type="button">
            <span>${isLogin ? 'Sign In' : 'Create Account'}</span>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
        </div>
      </form>
    </div>`;

  openModal(isLogin ? 'Sign In to UDYAM' : 'Create UDYAM Account', bodyHTML, async () => {
    const email = document.getElementById('auth-email')?.value.trim();
    const password = document.getElementById('auth-password')?.value;
    const name = document.getElementById('auth-name')?.value.trim();

    if (!email || !password || (!isLogin && !name)) {
      Toast.show('Please fill in all required fields.', 'error');
      return;
    }

    try {
      if (isLogin) {
        const user = await DB.login(email, password);
        closeModal();
        updateNavAuthUI();
        Toast.show(`Welcome back, ${user.name}!`, 'success');
        renderPage('dashboard');
      } else {
        const user = await DB.register(name, email, password);
        closeModal();
        updateNavAuthUI();
        Toast.show(`Account created! Welcome, ${user.name}.`, 'success');
        renderPage('dashboard');
      }
    } catch (err) {
      Toast.show(err.message, 'error');
    }
  }, 'auth-modal-box');
}
let _modal = null;

function openModal(title, bodyHTML, onSubmit, extraClass = '') {
  const overlay = document.getElementById('modal-overlay');
  const box = overlay.querySelector('.modal-box');
  if (box) {
    box.className = extraClass ? `modal-box ${extraClass}` : 'modal-box';
  }
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = bodyHTML;
  overlay.classList.add('open');
  _modal = { onSubmit };
  document.getElementById('modal-submit')?.addEventListener('click', onSubmit, { once: true });
}

function closeModal() {
  const overlay = document.getElementById('modal-overlay');
  overlay?.classList.remove('open');
  const box = overlay?.querySelector('.modal-box');
  if (box) box.className = 'modal-box';
}

// ── Create Hackathon Wizard (Basics → When → Where → Format → Prizes → Rules) ──
const WIZ_STEPS = ['Basics', 'When', 'Where', 'Format', 'Prizes', 'Rules'];
let _wiz = null;

function openHackathonModal() {
  const today = new Date().toISOString().split('T')[0];
  _wiz = {
    step: 0,
    _agendaInit: false,
    _prizesInit: false,
    data: {
      name: '', description: '', tags: [],
      startDate: today, endDate: today, startTime: '', endTime: '', timezone: 'IST (UTC+5:30)',
      schedule: [],
      format: 'in-person',
      venue: { name: '', building: '', room: '', address: '', mapUrl: '' },
      team: { participation: 'teams', minSize: 2, maxSize: 4, difficulty: 'open', capacity: 100 },
      prizes: { pool: '', breakdown: [], perks: [] },
      rules: { text: '', judging: '', organizerName: '', organizerContact: '' }
    }
  };
  openModal('Create Hackathon', `<div id="wiz-root"></div>`, null, 'wizard-modal-box');
  renderWizardStep();
}

function wizProgressHTML() {
  return `<div class="wiz-progress">
    ${WIZ_STEPS.map((label, i) => `
      ${i > 0 ? '<div class="wiz-sep"></div>' : ''}
      <div class="wiz-dot ${i === _wiz.step ? 'active' : ''} ${i < _wiz.step ? 'done' : ''}">
        <span class="wiz-dot-num">${i < _wiz.step ? '✓' : i + 1}</span>${label}
      </div>`).join('')}
  </div>`;
}

function wizFooter(isLast) {
  return `<div class="wiz-footer">
    ${_wiz.step > 0
      ? `<button class="btn btn-outline btn-sm" type="button" onclick="wizGo(-1)">← Back</button>`
      : `<span></span>`}
    <div style="display:flex;gap:10px;align-items:center">
      <button class="btn btn-ghost btn-sm" type="button" onclick="closeModal()">Cancel</button>
      ${isLast
        ? `<button class="btn btn-primary" id="modal-submit" type="button">🚀 Launch Hackathon</button>`
        : `<button class="btn btn-primary" type="button" onclick="wizGo(1)">Next →</button>`}
    </div>
  </div>`;
}

function renderWizardStep() {
  const root = document.getElementById('wiz-root');
  if (!root || !_wiz) return;
  const d = _wiz.data;
  const s = _wiz.step;
  const v = (key) => escape(String(d[key] ?? ''));

  const titles = [
    'The Basics', 'When does it happen?', 'Where does it happen?', 'How will it run?', 'What do winners get?', 'Rules & Organizers'
  ];
  const descs = [
    'Name, pitch and tags for your event.',
    'Dates, daily timings and the full agenda.',
    'Venue, building, room and directions.',
    'Team rules, difficulty and capacity.',
    'Prize pool, per-place prizes and perks.',
    'Ground rules, judging and contact info.'
  ];

  let fieldsHTML = '';

  if (s === 0) {
    fieldsHTML = `
      <div class="form-group">
        <label class="form-label">Hackathon Name *</label>
        <input class="form-input" id="w-name" placeholder="e.g. HackForge 2026" value="${v('name')}">
      </div>
      <div class="form-group">
        <label class="form-label">Description</label>
        <textarea class="form-textarea" id="w-desc" placeholder="What's this hackathon about? What's the theme?">${v('description')}</textarea>
      </div>
      <div class="form-group">
        <label class="form-label">Tags (comma-separated)</label>
        <input class="form-input" id="w-tags" placeholder="AI, Web3, Climate, Gaming" value="${d.tags.join(', ')}">
      </div>`;
  }

  if (s === 1) {
    fieldsHTML = `
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Start Date *</label>
          <input class="form-input" id="w-start" type="date" value="${v('startDate')}">
        </div>
        <div class="form-group">
          <label class="form-label">End Date *</label>
          <input class="form-input" id="w-end" type="date" value="${v('endDate')}">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Day Starts At</label>
          <input class="form-input" id="w-start-time" type="time" value="${v('startTime')}">
        </div>
        <div class="form-group">
          <label class="form-label">Day Ends At</label>
          <input class="form-input" id="w-end-time" type="time" value="${v('endTime')}">
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Timezone</label>
        <select class="form-input" id="w-tz">
          ${['IST (UTC+5:30)', 'UTC', 'EST (UTC-5)', 'PST (UTC-8)', 'CET (UTC+1)', 'GMT+8 (Singapore)'].map(tz =>
            `<option value="${tz}" ${d.timezone === tz ? 'selected' : ''}>${tz}</option>`).join('')}
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Agenda / Schedule</label>
        <div id="w-agenda-list"></div>
        <button class="btn btn-ghost btn-sm wiz-add-btn" type="button" onclick="wizAddAgenda()">＋ Add agenda item</button>
      </div>`;
  }

  if (s === 2) {
    const fmtLabels = { 'online': '🌍 Online', 'in-person': '📍 In-person', 'hybrid': '🔀 Hybrid' };
    fieldsHTML = `
      <div class="form-group">
        <label class="form-label">Event Format *</label>
        <div class="format-cards">
          ${['online', 'in-person', 'hybrid'].map(f => `
            <label class="format-card">
              <input type="radio" name="w-format" value="${f}" ${d.format === f ? 'checked' : ''} onchange="wizToggleVenue()">
              <span>${fmtLabels[f]}</span>
            </label>`).join('')}
        </div>
      </div>
      <div id="w-venue-fields">
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Venue / Institute Name</label>
            <input class="form-input" id="w-venue" placeholder="e.g. IIIT Campus" value="${escape(d.venue.name)}">
          </div>
          <div class="form-group">
            <label class="form-label">Building / Block</label>
            <input class="form-input" id="w-building" placeholder="e.g. Academic Block A" value="${escape(d.venue.building)}">
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Hall / Room</label>
            <input class="form-input" id="w-room" placeholder="e.g. Seminar Hall 2, Room 301" value="${escape(d.venue.room)}">
          </div>
          <div class="form-group">
            <label class="form-label">Address</label>
            <input class="form-input" id="w-address" placeholder="Street, City, State" value="${escape(d.venue.address)}">
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Google Maps Link</label>
          <input class="form-input" id="w-map" placeholder="https://maps.google.com/..." value="${escape(d.venue.mapUrl)}">
        </div>
      </div>`;
  }

  if (s === 3) {
    fieldsHTML = `
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Participation</label>
          <select class="form-input" id="w-participation">
            <option value="teams" ${d.team.participation === 'teams' ? 'selected' : ''}>Teams only</option>
            <option value="solo-teams" ${d.team.participation === 'solo-teams' ? 'selected' : ''}>Solo or Teams</option>
            <option value="solo" ${d.team.participation === 'solo' ? 'selected' : ''}>Solo only</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Difficulty</label>
          <select class="form-input" id="w-difficulty">
            ${['open', 'beginner', 'intermediate', 'advanced'].map(lvl =>
              `<option value="${lvl}" ${d.team.difficulty === lvl ? 'selected' : ''}>${lvl[0].toUpperCase() + lvl.slice(1)}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Min Team Size</label>
          <input class="form-input" id="w-min" type="number" min="1" max="10" value="${d.team.minSize}">
        </div>
        <div class="form-group">
          <label class="form-label">Max Team Size</label>
          <input class="form-input" id="w-max" type="number" min="1" max="10" value="${d.team.maxSize}">
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Max Capacity (participants, 0 = unlimited)</label>
        <input class="form-input" id="w-capacity" type="number" min="0" value="${d.team.capacity}">
      </div>`;
  }

  if (s === 4) {
    fieldsHTML = `
      <div class="form-group">
        <label class="form-label">Total Prize Pool</label>
        <input class="form-input" id="w-pool" placeholder="e.g. ₹50,000" value="${escape(d.prizes.pool)}">
      </div>
      <div class="form-group">
        <label class="form-label">Prize Breakdown</label>
        <div id="w-prize-list"></div>
        <button class="btn btn-ghost btn-sm wiz-add-btn" type="button" onclick="wizAddPrize()">＋ Add prize</button>
      </div>
      <div class="form-group">
        <label class="form-label">Perks (comma-separated)</label>
        <input class="form-input" id="w-perks" placeholder="Swag kit, Meals, Travel reimbursement, Internship interviews" value="${d.prizes.perks.join(', ')}">
      </div>`;
  }

  if (s === 5) {
    fieldsHTML = `
      <div class="form-group">
        <label class="form-label">Rules</label>
        <textarea class="form-textarea" id="w-rules" placeholder="One rule per line — e.g. Open-source libraries allowed, No pre-written code...">${escape(d.rules.text)}</textarea>
      </div>
      <div class="form-group">
        <label class="form-label">Judging Criteria</label>
        <textarea class="form-textarea" id="w-judging" placeholder="e.g. Innovation 30% · Technical depth 30% · Demo 20% · Impact 20%">${escape(d.rules.judging)}</textarea>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Organizer Name</label>
          <input class="form-input" id="w-org-name" placeholder="e.g. UDYAM Committee" value="${escape(d.rules.organizerName)}">
        </div>
        <div class="form-group">
          <label class="form-label">Contact Email</label>
          <input class="form-input" id="w-org-contact" type="email" placeholder="organizers@udyam.dev" value="${escape(d.rules.organizerContact)}">
        </div>
      </div>`;
  }

  root.innerHTML = `
    ${wizProgressHTML()}
    <div class="wiz-step-title">${titles[s]}</div>
    <div class="wiz-step-desc">${descs[s]}</div>
    <div id="wiz-fields">${fieldsHTML}</div>
    ${wizFooter(s === WIZ_STEPS.length - 1)}
  `;

  // Pre-fill agenda defaults / restore saved rows
  if (s === 1) {
    if (!_wiz._agendaInit) {
      _wiz._agendaInit = true;
      if (d.schedule.length === 0) {
        wizAddAgenda('09:00', 'Check-in & Breakfast');
        wizAddAgenda('10:00', 'Opening Ceremony');
        wizAddAgenda('11:00', 'Hacking Begins');
        wizAddAgenda('18:00', 'Submissions Due');
      } else {
        d.schedule.forEach(item => wizAddAgenda(item.time, item.title));
      }
    } else {
      d.schedule.forEach(item => wizAddAgenda(item.time, item.title));
    }
  }

  // Restore prize rows
  if (s === 4) {
    if (!_wiz._prizesInit) {
      _wiz._prizesInit = true;
      if (d.prizes.breakdown.length === 0) {
        wizAddPrize('🥇 1st Place', '');
        wizAddPrize('🥈 2nd Place', '');
      } else {
        d.prizes.breakdown.forEach(p => wizAddPrize(p.place, p.prize));
      }
    } else {
      d.prizes.breakdown.forEach(p => wizAddPrize(p.place, p.prize));
    }
  }

  if (s === 2) wizToggleVenue();

  // Bind the final launch button
  if (s === WIZ_STEPS.length - 1) {
    document.getElementById('modal-submit')?.addEventListener('click', wizCreate, { once: true });
  }
}

function wizToggleVenue() {
  const fmt = document.querySelector('input[name="w-format"]:checked')?.value;
  const venueFields = document.getElementById('w-venue-fields');
  if (venueFields) venueFields.style.display = fmt === 'online' ? 'none' : '';
}

function wizAddAgenda(time = '', title = '') {
  const list = document.getElementById('w-agenda-list');
  if (!list) return;
  const row = document.createElement('div');
  row.className = 'agenda-row';
  row.innerHTML = `
    <input class="form-input ag-time" type="time" value="${escape(time)}">
    <input class="form-input ag-title" placeholder="e.g. Opening ceremony" value="${escape(title)}">
    <button class="agenda-remove" type="button" title="Remove" onclick="this.closest('.agenda-row').remove()">✕</button>`;
  list.appendChild(row);
}

function wizAddPrize(place = '', prize = '') {
  const list = document.getElementById('w-prize-list');
  if (!list) return;
  const row = document.createElement('div');
  row.className = 'prize-row';
  row.innerHTML = `
    <input class="form-input pz-place" placeholder="e.g. 🥇 1st Place" value="${escape(place)}">
    <input class="form-input pz-prize" placeholder="e.g. ₹25,000 + mentorship" value="${escape(prize)}">
    <button class="agenda-remove" type="button" title="Remove" onclick="this.closest('.prize-row').remove()">✕</button>`;
  list.appendChild(row);
}

function wizGo(dir) {
  if (!_wiz) return;
  if (dir > 0) {
    const err = wizCollect(_wiz.step);
    if (err) { Toast.show(err, 'error'); return; }
  }
  _wiz.step = Math.max(0, Math.min(WIZ_STEPS.length - 1, _wiz.step + dir));
  renderWizardStep();
}

function wizCollect(step) {
  const d = _wiz.data;
  const val = (id) => document.getElementById(id)?.value ?? '';
  switch (step) {
    case 0: {
      d.name = val('w-name').trim();
      d.description = val('w-desc').trim();
      d.tags = val('w-tags').split(',').map(t => t.trim()).filter(Boolean);
      if (!d.name) return 'Give your hackathon a name.';
      break;
    }
    case 1: {
      d.startDate = val('w-start');
      d.endDate = val('w-end');
      d.startTime = val('w-start-time');
      d.endTime = val('w-end-time');
      d.timezone = val('w-tz');
      d.schedule = [...document.querySelectorAll('.agenda-row')]
        .map(row => ({ time: row.querySelector('.ag-time')?.value || '', title: row.querySelector('.ag-title')?.value.trim() || '' }))
        .filter(x => x.title);
      if (!d.startDate || !d.endDate) return 'Start and end dates are required.';
      if (new Date(d.endDate) < new Date(d.startDate)) return 'End date must be after the start date.';
      break;
    }
    case 2: {
      d.format = document.querySelector('input[name="w-format"]:checked')?.value || 'in-person';
      d.venue = {
        name: val('w-venue').trim(), building: val('w-building').trim(),
        room: val('w-room').trim(), address: val('w-address').trim(), mapUrl: val('w-map').trim()
      };
      if (d.format !== 'online' && !d.venue.name && !d.venue.address) {
        return 'In-person events need at least a venue name or address.';
      }
      break;
    }
    case 3: {
      d.team = {
        participation: val('w-participation'),
        minSize: parseInt(val('w-min'), 10) || 1,
        maxSize: parseInt(val('w-max'), 10) || 4,
        difficulty: val('w-difficulty'),
        capacity: parseInt(val('w-capacity'), 10) || 0
      };
      if (d.team.maxSize < d.team.minSize) return 'Max team size cannot be smaller than min.';
      break;
    }
    case 4: {
      d.prizes = {
        pool: val('w-pool').trim(),
        breakdown: [...document.querySelectorAll('.prize-row')]
          .map(row => ({ place: row.querySelector('.pz-place')?.value.trim() || '', prize: row.querySelector('.pz-prize')?.value.trim() || '' }))
          .filter(x => x.prize),
        perks: val('w-perks').split(',').map(t => t.trim()).filter(Boolean)
      };
      break;
    }
    case 5: {
      d.rules = {
        text: val('w-rules').trim(),
        judging: val('w-judging').trim(),
        organizerName: val('w-org-name').trim(),
        organizerContact: val('w-org-contact').trim()
      };
      break;
    }
  }
  return null;
}

async function wizCreate() {
  const err = wizCollect(_wiz.step);
  if (err) { Toast.show(err, 'error'); return; }
  const d = _wiz.data;
  try {
    await DB.addHackathon({
      name: d.name,
      description: d.description,
      startDate: d.startDate,
      endDate: d.endDate,
      tags: d.tags,
      details: {
        startTime: d.startTime, endTime: d.endTime, timezone: d.timezone,
        schedule: d.schedule, format: d.format,
        venue: d.venue, team: d.team, prizes: d.prizes, rules: d.rules
      }
    });
    _wiz = null;
    closeModal();
    Toast.show(`"${d.name}" created successfully.`, 'success');
    renderPage('explore');
  } catch (e) {
    Toast.show(e.message, 'error');
  }
}

function openRegModal(hackId) {
  openModal('Register for Hackathon', `
    <form id="reg-form" onsubmit="return false">
      <div class="form-group">
        <label class="form-label">Your Name *</label>
        <input class="form-input" id="r-name" placeholder="Full name" required>
      </div>
      <div class="form-group">
        <label class="form-label">Email *</label>
        <input class="form-input" id="r-email" type="email" placeholder="you@example.com" required>
      </div>
      <div class="form-group">
        <label class="form-label">GitHub / Portfolio (optional)</label>
        <input class="form-input" id="r-github" placeholder="https://github.com/you">
      </div>
      <div style="display:flex;gap:12px;justify-content:flex-end;margin-top:8px">
        <button class="btn btn-outline" type="button" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" id="modal-submit" type="button">Register</button>
      </div>
    </form>`, async () => {
      const name   = document.getElementById('r-name')?.value.trim();
      const email  = document.getElementById('r-email')?.value.trim();
      const github = document.getElementById('r-github')?.value.trim();
      if (!name || !email) { Toast.show('Name and email required.', 'error'); return; }
      if (DB.isRegistered(hackId, email)) { Toast.show('This email is already registered.', 'error'); return; }
      try {
        await DB.addRegistration(hackId, { name, email, github });
        closeModal();
        Toast.show(`${name} successfully registered.`, 'success');
        renderPage('detail', hackId);
      } catch (e) {
        Toast.show(e.message, 'error');
      }
    });
}

function openTeamModal(hackId) {
  const SKILLS = ['React', 'Node.js', 'Python', 'AI/ML', 'Blockchain', 'Web3', 'Flutter', 'Go', 'Rust', 'DevOps', 'UI/UX', 'Hardware'];
  openModal('Create a Team', `
    <form id="team-form" onsubmit="return false">
      <div class="form-group">
        <label class="form-label">Team Name *</label>
        <input class="form-input" id="t-name" placeholder="e.g. Quantum Coders" required>
      </div>
      <div class="form-group">
        <label class="form-label">Your Email (Team Lead) *</label>
        <input class="form-input" id="t-email" type="email" placeholder="lead@example.com" required>
      </div>
      <div class="form-group">
        <label class="form-label">Team Skills</label>
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:4px">
          ${SKILLS.map(s => `
            <label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-size:0.82rem;color:var(--text-secondary)">
              <input type="checkbox" value="${s}" name="skill" style="accent-color:var(--accent-cyan)">
              ${s}
            </label>`).join('')}
        </div>
      </div>
      <div style="display:flex;gap:12px;justify-content:flex-end;margin-top:8px">
        <button class="btn btn-outline" type="button" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" id="modal-submit" type="button">Create Team</button>
      </div>
    </form>`, async () => {
      const name  = document.getElementById('t-name')?.value.trim();
      const email = document.getElementById('t-email')?.value.trim();
      const skills = [...document.querySelectorAll('input[name="skill"]:checked')].map(cb => cb.value);
      if (!name || !email) { Toast.show('Name and email required.', 'error'); return; }
      try {
        await DB.addTeam(hackId, { name, leadEmail: email, skills });
        closeModal();
        Toast.show(`Team "${name}" created successfully.`, 'success');
        renderPage('detail', hackId);
      } catch (e) {
        Toast.show(e.message, 'error');
      }
    });
}

function openScoreModal(hackId, teamId, currentScore) {
  openModal('Set Team Score', `
    <div class="form-group">
      <label class="form-label">Score (0–100)</label>
      <input class="form-input" id="s-score" type="number" min="0" max="100" value="${currentScore}">
    </div>
    <div style="display:flex;gap:12px;justify-content:flex-end;margin-top:8px">
      <button class="btn btn-outline" type="button" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" id="modal-submit" type="button">Save Score</button>
    </div>`, async () => {
      const score = parseInt(document.getElementById('s-score')?.value, 10);
      if (isNaN(score) || score < 0 || score > 100) { Toast.show('Score must be 0–100.', 'error'); return; }
      try {
        await DB.updateTeamScore(hackId, teamId, score);
        closeModal();
        Toast.show(`Score updated to ${score}.`, 'success');
        renderPage('detail', hackId);
      } catch (e) {
        Toast.show(e.message, 'error');
      }
    });
}

function openDeleteModal(hackId) {
  const hack = DB.getHackathon(hackId);
  if (!hack) return;
  openModal(`Delete "${hack.name}"`, `
    <p style="color:var(--text-secondary);margin-bottom:24px;line-height:1.6">
      This will permanently delete <strong style="color:var(--text-primary)">${escape(hack.name)}</strong> 
      and all its registrations and teams. This cannot be undone.
    </p>
    <div style="display:flex;gap:12px;justify-content:flex-end">
      <button class="btn btn-outline" type="button" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" id="modal-submit" type="button" style="background:linear-gradient(135deg,var(--accent-pink),#c71585)">Delete ✕</button>
    </div>`, async () => {
      try {
        await DB.deleteHackathon(hackId);
        closeModal();
        Toast.show('Hackathon deleted.', 'info');
        renderPage('explore');
      } catch (e) {
        Toast.show(e.message, 'error');
      }
    });
}

// ── Countdown Timer ──────────────────────────────────────────
let _countdownId = null;

function startCountdown(targetDate) {
  if (_countdownId) clearInterval(_countdownId);
  const update = () => {
    const diff = new Date(targetDate) - new Date();
    if (diff <= 0) { clearInterval(_countdownId); return; }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    const el = (id) => document.getElementById(id);
    if (el('cd-d')) { el('cd-d').textContent = String(d).padStart(2, '0'); el('cd-h').textContent = String(h).padStart(2, '0'); el('cd-m').textContent = String(m).padStart(2, '0'); el('cd-s').textContent = String(s).padStart(2, '0'); }
    else clearInterval(_countdownId);
  };
  update();
  _countdownId = setInterval(update, 1000);
}

// ── Waveform Init ────────────────────────────────────────────
function initWaveforms() {
  document.querySelectorAll('.hype-waveform[data-hype]').forEach(el => {
    const score = parseInt(el.dataset.hype, 10);
    HypeWave.animate(el, score);
  });
}

// ── Router ───────────────────────────────────────────────────
let _currentPage = 'home';

function renderPage(page, param) {
  KineticTypewriter.stop();
  if (_countdownId) { clearInterval(_countdownId); _countdownId = null; }
  _currentPage = page;
  const app = document.getElementById('app-content');
  if (!app) return;

  let html = '';
  window._currentHackId = null;

  if (page === 'home')        html = renderHome();
  else if (page === 'explore') html = renderExplore();
  else if (page === 'detail') {
    window._currentHackId = param;
    html = renderDetail(param);
  }
  else if (page === 'leaderboard') html = renderLeaderboard();
  else if (page === 'dashboard')   html = renderUserDashboard();

  app.innerHTML = html;
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Post-render
  setTimeout(() => {
    ScrollReveal.refresh();
    CardTilt.initAll();
    MagneticEffect.initAll();
    Ripple.initAll();
    initWaveforms();
    Counter.initAll();
    Palette.init(); // rebind palette triggers

    // Team radar on home
    if (page === 'home') {
      KineticTypewriter.start();
      const hacks = DB.getHackathons();
      let allTeams = [];
      hacks.forEach(h => (h.teams || []).forEach(t => allTeams.push({ ...t, hackId: h.id, hackName: h.name })));
      TeamRadar.render('team-radar', allTeams);

      // Skills cloud
      const cloud = document.getElementById('skills-cloud');
      if (cloud) {
        const skillCount = {};
        allTeams.forEach(t => (t.skills || []).forEach(s => { skillCount[s] = (skillCount[s] || 0) + 1; }));
        cloud.innerHTML = Object.entries(skillCount)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 12)
          .map(([s, c]) => `<span class="tag" style="font-size:${0.7 + c * 0.1}rem">${s}</span>`)
          .join('') || '<span style="color:var(--text-muted);font-size:0.85rem;font-family:var(--font-mono)">No skills data yet.</span>';
      }
    }

    // Detail page extras
    if (page === 'detail' && param) {
      const hack = DB.getHackathon(param);
      if (hack) {
        const status = DB.getHackStatus(hack);
        if (status === 'upcoming') startCountdown(hack.startDate);
        // Overview tab radar
        const teams = (DB.getTeams(param) || []).map(t => ({ ...t, hackId: param, hackName: hack.name }));
        setTimeout(() => TeamRadar.render('detail-radar', teams), 150);
      }
    }

    // Nav active state
    document.querySelectorAll('.nav-links a').forEach(a => {
      a.classList.remove('active');
      if (a.dataset.page === page) a.classList.add('active');
    });
  }, 50);
}

// ── Init ─────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  Theme.init();
  ParticleSystem.init();
  CursorGlow.init();
  NavScroll.init();
  ScrollReveal.init();
  Toast.init();
  Terminal.init();
  Palette.init();

  // Modal close btn
  document.getElementById('modal-close')?.addEventListener('click', closeModal);
  document.getElementById('modal-overlay')?.addEventListener('click', (e) => {
    if (e.target.id === 'modal-overlay') closeModal();
  });

  // Sync hackathons from backend FIRST, then render
  try {
    await Promise.all([DB.syncHackathons(), DB.getCurrentUser()]);
  } catch (e) {
    console.warn('[UDYAM] Init sync failed, rendering with cached data:', e);
  }

  // Render home after data is loaded
  renderPage('home');
  updateNavAuthUI();

  // Loading animation: plays 1 full clean cycle, then morphs and shrinks directly into the navbar logo
  const loader = document.getElementById('app-loader');
  const loaderWrapper = loader?.querySelector('.loader-logo-wrapper');

  if (loader && loaderWrapper) {
    // Hide the navbar U so the loader's U flies into an EMPTY spot and takes its place
    document.body.classList.add('logo-flight');

    // Let the 1-time tracing and dot pop complete (1.8s)
    setTimeout(() => {
      // Find the destination navbar logo position
      const navLogo = document.querySelector('.brand-logo-icon');
      if (navLogo) {
        const destRect = navLogo.getBoundingClientRect();
        const srcRect = loaderWrapper.getBoundingClientRect();

        // Calculate delta translation and scale factor
        const deltaX = (destRect.left + destRect.width / 2) - (srcRect.left + srcRect.width / 2);
        const deltaY = (destRect.top + destRect.height / 2) - (srcRect.top + srcRect.height / 2);
        const scaleFactor = destRect.width / srcRect.width;

        // Trigger morph stage: background fades to show the loaded page
        loader.classList.add('morphing');

        // Smoothly fly and shrink loader logo to exact position of navbar logo with relaxed graceful motion
        loaderWrapper.style.transform = `translate(${deltaX}px, ${deltaY}px) scale(${scaleFactor})`;
        loaderWrapper.style.opacity = '1';

        setTimeout(() => {
          // The flying U has arrived: crossfade it into the real navbar U
          document.body.classList.remove('logo-flight');
          loaderWrapper.style.transition = 'opacity 0.35s ease';
          loaderWrapper.style.opacity = '0';

          loader.style.transition = 'opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
          loader.style.opacity = '0';
          setTimeout(() => loader.remove(), 600);
        }, 1300);
      } else {
        // No navbar logo to fly into — just reveal it normally and fade out the loader
        document.body.classList.remove('logo-flight');
        loader.classList.add('morphing');
        loader.style.opacity = '0';
        setTimeout(() => loader.remove(), 700);
      }
    }, 2000);
  }
});
