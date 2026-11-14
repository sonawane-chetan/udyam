/* ============================================================
   HACKFORGE — Animation & UI Engine
   Particles, magnetic buttons, tilt, scroll reveal, etc.
   ============================================================ */

// ── Particle Canvas ─────────────────────────────────────────
const ParticleSystem = (() => {
  let canvas, ctx, particles = [], mouse = { x: -9999, y: -9999 };
  let animId, isDark = true;

  class Particle {
    constructor(w, h) { this.reset(w, h); }

    reset(w, h) {
      this.x  = Math.random() * w;
      this.y  = Math.random() * h;
      this.vx = (Math.random() - 0.5) * 0.25;
      this.vy = (Math.random() - 0.5) * 0.25;
      this.size = Math.random() * 1.4 + 0.8;
      this.baseOpacity = Math.random() * 0.35 + 0.15;
      this.updateHue();
    }

    updateHue() {
      if (isDark) {
        // Dark theme: Crisp silver-white and glowing indigo
        this.hue = Math.random() > 0.45
          ? { r: 240, g: 244, b: 255 }
          : { r: 129, g: 140, b: 248 };
        this.opacity = this.baseOpacity;
      } else {
        // Light theme: Rich deep indigo and cool slate-violet for high visibility
        this.hue = Math.random() > 0.4
          ? { r: 79, g: 70, b: 229 }      // Deep rich indigo
          : { r: 99, g: 102, b: 241 };     // Precision violet-indigo
        this.opacity = this.baseOpacity * 1.5;
      }
    }

    update(w, h) {
      this.x += this.vx;
      this.y += this.vy;

      // Mouse repulsion
      const dx = this.x - mouse.x;
      const dy = this.y - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 120) {
        const force = (120 - dist) / 120;
        this.x += (dx / dist) * force * 1.5;
        this.y += (dy / dist) * force * 1.5;
      }

      if (this.x < 0 || this.x > w) this.vx *= -1;
      if (this.y < 0 || this.y > h) this.vy *= -1;
      this.x = Math.max(0, Math.min(w, this.x));
      this.y = Math.max(0, Math.min(h, this.y));
    }

    draw(ctx) {
      const { r, g, b } = this.hue;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${this.opacity})`;
      ctx.fill();
    }
  }

  const drawConnections = (w, h) => {
    const maxDist = 125;
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < maxDist) {
          const alpha = (1 - dist / maxDist) * 0.22;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          if (isDark) {
            ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.65})`;
          } else {
            ctx.strokeStyle = `rgba(79, 70, 229, ${alpha * 0.55})`;
          }
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }
    }
  };

  const resize = () => {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  };

  const init = () => {
    canvas = document.getElementById('bg-canvas');
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    isDark = document.documentElement.getAttribute('data-theme') !== 'light';
    resize();
    window.addEventListener('resize', resize);
    document.addEventListener('mousemove', e => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    });
    const count = Math.min(50, Math.floor(window.innerWidth / 28));
    particles = Array.from({ length: count }, () => new Particle(canvas.width, canvas.height));
    loop();
  };

  const loop = () => {
    animId = requestAnimationFrame(loop);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => { p.update(canvas.width, canvas.height); p.draw(ctx); });
    drawConnections(canvas.width, canvas.height);
  };

  const setTheme = (dark) => {
    isDark = dark;
    particles.forEach(p => p.updateHue());
  };

  return { init, setTheme };
})();

// ── Scroll Reveal ────────────────────────────────────────────
const ScrollReveal = (() => {
  let observer;

  const init = () => {
    observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
  };

  const refresh = () => {
    document.querySelectorAll('.reveal:not(.visible)').forEach(el => observer.observe(el));
  };

  return { init, refresh };
})();

// ── Magnetic Buttons ─────────────────────────────────────────
const MagneticEffect = (() => {
  const apply = (el, strength = 0.35) => {
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top  + rect.height / 2;
      const dx = (e.clientX - cx) * strength;
      const dy = (e.clientY - cy) * strength;
      el.style.transform = `translate(${dx}px, ${dy}px)`;
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = '';
      el.style.transition = 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
      setTimeout(() => { el.style.transition = ''; }, 500);
    });
  };

  const initAll = () => {
    document.querySelectorAll('.magnetic-wrap').forEach(el => apply(el));
  };

  return { apply, initAll };
})();

// ── Card Tilt ────────────────────────────────────────────────
const CardTilt = (() => {
  const apply = (card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width  - 0.5) * 10;
      const y = ((e.clientY - rect.top)  / rect.height - 0.5) * -10;
      card.style.transform = `translateY(-6px) rotateX(${y}deg) rotateY(${x}deg)`;
      card.style.transformStyle = 'preserve-3d';
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
      setTimeout(() => { card.style.transition = ''; }, 500);
    });
  };

  const initAll = () => {
    document.querySelectorAll('.hack-card').forEach(apply);
  };

  return { apply, initAll };
})();

// ── Ripple Effect on Buttons ─────────────────────────────────
const Ripple = (() => {
  const attach = (btn) => {
    btn.addEventListener('click', (e) => {
      const rect = btn.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const ripple = document.createElement('span');
      ripple.className = 'btn-ripple';
      ripple.style.cssText = `
        width: ${size}px; height: ${size}px;
        left: ${e.clientX - rect.left - size/2}px;
        top:  ${e.clientY - rect.top  - size/2}px;
      `;
      btn.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove());
    });
  };

  const initAll = () => {
    document.querySelectorAll('.btn').forEach(attach);
  };

  return { attach, initAll };
})();

// ── Animated Counter ─────────────────────────────────────────
const Counter = (() => {
  const animate = (el, target, duration = 1200) => {
    let start = null;
    const startVal = 0;
    const easeOut = (t) => 1 - Math.pow(1 - t, 3);

    const step = (timestamp) => {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      const val = Math.round(easeOut(progress) * (target - startVal) + startVal);
      el.textContent = val.toLocaleString();
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target.toLocaleString();
    };
    requestAnimationFrame(step);
  };

  const initAll = () => {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseInt(el.dataset.count || '0', 10);
          animate(el, target);
          obs.unobserve(el);
        }
      });
    }, { threshold: 0.5 });

    document.querySelectorAll('[data-count]').forEach(el => obs.observe(el));
  };

  return { animate, initAll };
})();

// ── Hype Waveform ────────────────────────────────────────────
const HypeWave = (() => {
  const render = (container, score) => {
    const bars = container.querySelectorAll('.hype-bar');
    if (!bars.length) return;
    const count = bars.length;
    bars.forEach((bar, i) => {
      // Create waveform shape: sine-based with score influencing height
      const base = Math.sin((i / count) * Math.PI * 2.5 + 0.5) * 0.4 + 0.6;
      const noise = Math.random() * 0.2;
      const h = Math.max(4, Math.round((base + noise) * score * 0.3));
      bar.style.height = `${h}px`;
      const r = Math.round(0 + (155 - 0) * (i / count));
      const g = Math.round(220 + (93 - 220) * (i / count));
      const bVal = Math.round(255 + (229 - 255) * (i / count));
      bar.style.background = `rgba(${r}, ${g}, ${bVal}, 0.85)`;
    });
  };

  const animate = (container, score) => {
    render(container, score);
    setInterval(() => render(container, score), 1200);
  };

  return { animate, render };
})();

// ── Theme Toggle ─────────────────────────────────────────────
const Theme = (() => {
  const root = document.documentElement;
  let dark = true;

  const apply = (isDark) => {
    dark = isDark;
    root.setAttribute('data-theme', isDark ? 'dark' : 'light');
    localStorage.setItem('hackforge_theme', isDark ? 'dark' : 'light');
    ParticleSystem.setTheme(isDark);
  };

  const toggle = () => apply(!dark);

  const init = () => {
    const saved = localStorage.getItem('hackforge_theme');
    dark = saved ? saved === 'dark' : true;
    root.setAttribute('data-theme', dark ? 'dark' : 'light');
    ParticleSystem.setTheme(dark);

    const checkbox = document.getElementById('theme-checkbox');
    if (checkbox) {
      checkbox.checked = !dark;
      checkbox.addEventListener('change', () => apply(!checkbox.checked));
    }
  };

  return { init, toggle, isDark: () => dark };
})();

// ── Cursor Glow ──────────────────────────────────────────────
const CursorGlow = (() => {
  const init = () => {
    const glow = document.createElement('div');
    glow.className = 'cursor-glow';
    document.body.appendChild(glow);

    let curX = 0, curY = 0;
    let targetX = 0, targetY = 0;

    document.addEventListener('mousemove', (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
    });

    const animate = () => {
      curX += (targetX - curX) * 0.08;
      curY += (targetY - curY) * 0.08;
      glow.style.left = curX + 'px';
      glow.style.top  = curY + 'px';
      requestAnimationFrame(animate);
    };
    animate();
  };
  return { init };
})();

// ── Scroll-driven Nav ────────────────────────────────────────
const NavScroll = (() => {
  const init = () => {
    const navWrapper = document.querySelector('.navbar-wrapper');
    if (!navWrapper) return;
    window.addEventListener('scroll', () => {
      navWrapper.classList.toggle('scrolled', window.scrollY > 20);
    }, { passive: true });
  };
  return { init };
})();

// ── Toast Notifications ──────────────────────────────────────
const Toast = (() => {
  let container;

  const init = () => {
    container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
  };

  const show = (message, type = 'info', duration = 3500) => {
    const icons = { success: '✓', error: '✕', info: 'ℹ' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span class="toast-icon">${icons[type] || 'ℹ'}</span><span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.classList.add('out');
      toast.addEventListener('animationend', () => toast.remove());
    }, duration);
  };

  return { init, show };
})();

// ── Team Radar — Skill & Squad Network Graph ─────────────────
const TeamRadar = (() => {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const render = (containerId, teams) => {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '';
    container.style.position = 'relative';

    const W = container.clientWidth || 500;
    const H = container.clientHeight || 400;

    if (!teams || teams.length === 0) {
      container.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:center;height:100%;color:var(--text-muted);flex-direction:column;gap:12px;text-align:center">
          <span style="font-size:3rem;opacity:0.3">🌐</span>
          <div style="font-family:var(--font-heading);font-weight:700;color:var(--text-primary)">The radar is waiting for teams</div>
          <div style="font-size:0.85rem;max-width:340px;line-height:1.5">When hackers create teams and pick their skills, they appear here as connected nodes — teams in cyan, skills in violet.</div>
          <button class="btn btn-primary btn-sm" onclick="renderPage('explore')">Browse Hackathons →</button>
        </div>`;
      return;
    }

    // Build nodes and links from real team data
    const nodes = [];
    const links = [];
    const skillMap = {};

    teams.forEach(team => {
      nodes.push({
        id: team.id, label: team.name, type: 'team',
        size: 12 + (team.members?.length || 1) * 3,
        members: (team.members?.length || 1),
        skills: team.skills || [],
        hackId: team.hackId, hackName: team.hackName
      });
      (team.skills || []).forEach(skill => {
        if (!skillMap[skill]) {
          skillMap[skill] = { id: `skill_${skill}`, label: skill, type: 'skill', size: 8, usedBy: [] };
          nodes.push(skillMap[skill]);
        }
        skillMap[skill].usedBy.push(team.name);
        links.push({ source: team.id, target: `skill_${skill}` });
      });
    });

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', '100%');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    container.appendChild(svg);

    // Position nodes in a radial layout
    const teamNodes = nodes.filter(n => n.type === 'team');
    const skillNodes = nodes.filter(n => n.type === 'skill');
    const posMap = {};

    // Teams in inner circle
    teamNodes.forEach((n, i) => {
      const angle = (i / teamNodes.length) * Math.PI * 2;
      const r = Math.min(W, H) * 0.25;
      posMap[n.id] = { x: W/2 + r * Math.cos(angle), y: H/2 + r * Math.sin(angle) };
    });

    // Skills in outer ring
    skillNodes.forEach((n, i) => {
      const angle = (i / skillNodes.length) * Math.PI * 2 + Math.PI / skillNodes.length;
      const r = Math.min(W, H) * 0.42;
      posMap[n.id] = { x: W/2 + r * Math.cos(angle), y: H/2 + r * Math.sin(angle) };
    });

    // Draw links (team → skill)
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    const grad = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
    grad.setAttribute('id', `link-grad-${containerId}`);
    grad.innerHTML = `
      <stop offset="0%" stop-color="rgba(0,220,255,0.85)"/>
      <stop offset="100%" stop-color="rgba(155,93,229,0.6)"/>`;
    defs.appendChild(grad);
    svg.appendChild(defs);

    // Neighbour map for hover highlighting
    const neighbors = {};
    links.forEach(l => {
      (neighbors[l.source] = neighbors[l.source] || new Set()).add(l.target);
      (neighbors[l.target] = neighbors[l.target] || new Set()).add(l.source);
    });

    // ── Tooltip ──
    const tooltip = document.createElement('div');
    tooltip.className = 'radar-tooltip';
    container.appendChild(tooltip);

    const moveTip = (evt) => {
      const rect = container.getBoundingClientRect();
      let x = evt.clientX - rect.left + 14;
      let y = evt.clientY - rect.top + 14;
      const tw = tooltip.offsetWidth || 180;
      const th = tooltip.offsetHeight || 60;
      if (x + tw > rect.width - 8)  x = evt.clientX - rect.left - tw - 14;
      if (y + th > rect.height - 8) y = evt.clientY - rect.top - th - 14;
      tooltip.style.left = Math.max(4, x) + 'px';
      tooltip.style.top  = Math.max(4, y) + 'px';
    };

    const showTip = (n, evt) => {
      if (n.type === 'team') {
        tooltip.innerHTML = `
          <div style="font-weight:700">${esc(n.label)}</div>
          <div class="tt-sub">${n.members} member${n.members !== 1 ? 's' : ''} · Skills: ${n.skills.length ? esc(n.skills.join(', ')) : 'none listed'}</div>
          ${n.hackName ? `<div class="tt-sub">Hackathon: ${esc(n.hackName)}</div>` : ''}
          ${n.hackId ? `<div class="tt-cta">Click to open its hackathon →</div>` : ''}`;
      } else {
        tooltip.innerHTML = `
          <div style="font-weight:700;color:#c4b5fd">${esc(n.label)}</div>
          <div class="tt-sub">Used by ${n.usedBy.length} team${n.usedBy.length !== 1 ? 's' : ''}: ${esc(n.usedBy.slice(0, 4).join(', '))}${n.usedBy.length > 4 ? '…' : ''}</div>`;
      }
      tooltip.style.opacity = '1';
      moveTip(evt);
    };

    // ── Highlight helpers ──
    const highlight = (id) => {
      const nbrs = neighbors[id] || new Set();
      svg.querySelectorAll('.radar-link').forEach(ln => {
        const active = ln.dataset.source === id || ln.dataset.target === id;
        ln.classList.toggle('radar-link-active', active);
        ln.classList.toggle('radar-dim', !active);
      });
      svg.querySelectorAll('.radar-node').forEach(nd => {
        const active = nd.dataset.id === id || nbrs.has(nd.dataset.id);
        nd.classList.toggle('radar-dim', !active);
        nd.classList.toggle('radar-node-hot', nd.dataset.id === id);
      });
    };

    const clearAll = () => {
      svg.querySelectorAll('.radar-dim').forEach(el => el.classList.remove('radar-dim'));
      svg.querySelectorAll('.radar-link-active').forEach(el => el.classList.remove('radar-link-active'));
      svg.querySelectorAll('.radar-node-hot').forEach(el => el.classList.remove('radar-node-hot'));
      tooltip.style.opacity = '0';
    };

    links.forEach(link => {
      const s = posMap[link.source];
      const t = posMap[link.target];
      if (!s || !t) return;
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', s.x); line.setAttribute('y1', s.y);
      line.setAttribute('x2', t.x); line.setAttribute('y2', t.y);
      line.setAttribute('stroke', `url(#link-grad-${containerId})`);
      line.setAttribute('stroke-width', '1.8');
      line.setAttribute('opacity', '0.55');
      line.setAttribute('class', 'radar-link');
      line.dataset.source = link.source;
      line.dataset.target = link.target;
      svg.appendChild(line);
    });

    // Draw nodes
    nodes.forEach((n, i) => {
      const pos = posMap[n.id];
      if (!pos) return;

      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('transform', `translate(${pos.x}, ${pos.y})`);
      g.setAttribute('class', 'radar-node' + (n.type === 'team' ? ' radar-team' : ' radar-skill'));
      g.dataset.id = n.id;
      g.style.animation = `radarNodeIn 0.5s cubic-bezier(0.16, 1, 0.3, 1) ${i * 60}ms both`;

      const isTeam = n.type === 'team';
      const color = isTeam ? '#00dcff' : '#9b5de5';
      const r = n.size;

      // Glow (decorative only — never intercepts hover)
      const glow = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      glow.setAttribute('r', r + 6);
      glow.setAttribute('fill', color);
      glow.setAttribute('opacity', '0.08');
      glow.style.pointerEvents = 'none';
      g.appendChild(glow);

      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('r', r);
      circle.setAttribute('fill', isTeam ? 'rgba(0,220,255,0.15)' : 'rgba(155,93,229,0.12)');
      circle.setAttribute('stroke', color);
      circle.setAttribute('stroke-width', '1.5');
      g.appendChild(circle);

      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('dy', r + 14);
      text.setAttribute('fill', isTeam ? '#e8f4ff' : '#c4b5fd');
      text.setAttribute('font-size', isTeam ? '11' : '9');
      text.setAttribute('font-family', "'JetBrains Mono', monospace");
      text.setAttribute('font-weight', isTeam ? '700' : '400');
      text.style.pointerEvents = 'none';
      text.textContent = n.label.length > 14 ? n.label.slice(0, 12) + '…' : n.label;
      g.appendChild(text);

      // Pulse animation for team nodes
      if (isTeam) {
        const pulse = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        pulse.setAttribute('r', r);
        pulse.setAttribute('fill', 'none');
        pulse.setAttribute('stroke', color);
        pulse.setAttribute('stroke-width', '2');
        pulse.style.pointerEvents = 'none';
        const anim = document.createElementNS('http://www.w3.org/2000/svg', 'animate');
        anim.setAttribute('attributeName', 'r');
        anim.setAttribute('from', r);
        anim.setAttribute('to', r + 12);
        anim.setAttribute('dur', '2s');
        anim.setAttribute('repeatCount', 'indefinite');
        const animO = document.createElementNS('http://www.w3.org/2000/svg', 'animate');
        animO.setAttribute('attributeName', 'opacity');
        animO.setAttribute('from', '0.5');
        animO.setAttribute('to', '0');
        animO.setAttribute('dur', '2s');
        animO.setAttribute('repeatCount', 'indefinite');
        pulse.appendChild(anim);
        pulse.appendChild(animO);
        g.appendChild(pulse);
      }

      // Hover: highlight connected nodes + tooltip
      g.addEventListener('mouseenter', (e) => { highlight(n.id); showTip(n, e); });
      g.addEventListener('mousemove', (e) => moveTip(e));
      g.addEventListener('mouseleave', clearAll);

      // Click a team → open its hackathon
      if (isTeam && n.hackId && typeof renderPage === 'function') {
        g.addEventListener('click', () => renderPage('detail', n.hackId));
        g.style.cursor = 'pointer';
      }

      svg.appendChild(g);
    });

    // ── Legend: plain-language explanation ──
    const legend = document.createElement('div');
    legend.className = 'radar-legend';
    legend.innerHTML = `
      <div class="radar-legend-title">How to read this</div>
      <div class="radar-legend-row"><span class="lg-dot team"></span><span><strong style="color:var(--text-primary)">Team</strong> — one circle per squad</span></div>
      <div class="radar-legend-row"><span class="lg-dot skill"></span><span><strong style="color:var(--text-primary)">Skill</strong> — tech the team picked</span></div>
      <div class="radar-legend-row"><span class="lg-line"></span><span>Line — that team uses the skill</span></div>
      <div class="radar-legend-note">Bigger circle = more members. Hover any node for details, click a team to open its hackathon.</div>`;
    container.appendChild(legend);

    const stats = document.createElement('div');
    stats.className = 'radar-stats';
    stats.textContent = `${teams.length} team${teams.length !== 1 ? 's' : ''} · ${Object.keys(skillMap).length} skill${Object.keys(skillMap).length !== 1 ? 's' : ''}`;
    container.appendChild(stats);
  };

  return { render };
})();

// ── Hero Kinetic Typewriter Engine ───────────────────────────
const KineticTypewriter = (() => {
  let timer = null;
  const phrases = [
    "Discover.",
    "Connect.",
    "Create.",
    "Compete."
  ];

  let phraseIdx = 0;
  let charIdx = 0;
  let isDeleting = false;

  const start = () => {
    const el = document.getElementById('typewriter-target');
    if (!el) return;

    if (timer) clearTimeout(timer);

    const currentPhrase = phrases[phraseIdx];

    if (!isDeleting) {
      charIdx++;
      el.textContent = currentPhrase.slice(0, charIdx);

      if (charIdx === currentPhrase.length) {
        // Pause at complete word for readability
        isDeleting = true;
        timer = setTimeout(start, 2400);
        return;
      }
      // Natural human typing rhythm variation
      const typeSpeed = 55 + Math.random() * 45;
      timer = setTimeout(start, typeSpeed);
    } else {
      charIdx--;
      el.textContent = currentPhrase.slice(0, charIdx);

      if (charIdx === 0) {
        isDeleting = false;
        phraseIdx = (phraseIdx + 1) % phrases.length;
        timer = setTimeout(start, 500);
        return;
      }
      // Deleting speed is faster and smooth
      timer = setTimeout(start, 35);
    }
  };

  const stop = () => {
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
  };

  return { start, stop };
})();
