/* ============================================================
   HACKFORGE — Terminal Easter Egg
   Type "hack" anywhere on the page to open it.
   ============================================================ */

const Terminal = (() => {
  let overlay, input, outputEl;
  let buffer = '';
  let history = [];
  let historyIdx = -1;
  let open = false;

  const COMMANDS = {
    help: () => [
      { type: 'heading', text: '┌─ UDYAM TERMINAL ────────────────────────────┐' },
      { type: 'info',    text: '  ls           List all hackathons' },
      { type: 'info',    text: '  ls teams     List all teams globally' },
      { type: 'info',    text: '  stats        Platform stats' },
      { type: 'info',    text: '  whoami       Show current session info' },
      { type: 'info',    text: '  clear        Clear terminal' },
      { type: 'info',    text: '  matrix       👀' },
      { type: 'info',    text: '  exit         Close terminal' },
      { type: 'heading', text: '└──────────────────────────────────────────────┘' },
    ],

    ls: (args) => {
      const hacks = DB.getHackathons();
      if (args[0] === 'teams') {
        let allTeams = [];
        hacks.forEach(h => {
          (h.teams || []).forEach(t => allTeams.push({ hack: h.name, team: t.name, members: t.members?.length || 1, score: t.score || 0 }));
        });
        if (allTeams.length === 0) return [{ type: 'info', text: 'No teams registered yet.' }];
        const header = `${'HACKATHON'.padEnd(22)} ${'TEAM'.padEnd(20)} MEMBERS  SCORE`;
        const sep    = '─'.repeat(header.length);
        const rows = allTeams.map(t =>
          `${t.hack.slice(0,20).padEnd(22)} ${t.team.slice(0,18).padEnd(20)} ${String(t.members).padEnd(8)} ${t.score}`
        );
        return [
          { type: 'table', text: header },
          { type: 'table', text: sep },
          ...rows.map(r => ({ type: 'table', text: r })),
          { type: 'success', text: `\n${allTeams.length} team(s) found.` }
        ];
      }

      if (hacks.length === 0) return [{ type: 'info', text: 'No hackathons yet. Create one at UDYAM.' }];
      const header = `${'ID'.padEnd(10)} ${'NAME'.padEnd(24)} STATUS     REGS  TEAMS`;
      const sep    = '─'.repeat(header.length);
      const rows = hacks.map(h => {
        const status = DB.getHackStatus(h);
        return `${h.id.slice(0,8).padEnd(10)} ${h.name.slice(0,22).padEnd(24)} ${status.padEnd(10)} ${String(h.registrations?.length||0).padEnd(5)} ${h.teams?.length||0}`;
      });
      return [
        { type: 'table', text: header },
        { type: 'table', text: sep },
        ...rows.map(r => ({ type: 'table', text: r })),
        { type: 'success', text: `\n${hacks.length} hackathon(s) found.` }
      ];
    },

    stats: () => {
      const s = DB.getStats();
      return [
        { type: 'heading', text: '┌─ PLATFORM STATISTICS ────────────┐' },
        { type: 'success', text: `  Hackathons  : ${s.hackathons}` },
        { type: 'success', text: `  Participants: ${s.participants}` },
        { type: 'success', text: `  Teams       : ${s.teams}` },
        { type: 'success', text: `  Live Now    : ${s.live}` },
        { type: 'heading', text: '└───────────────────────────────────┘' },
      ];
    },

    whoami: () => [
      { type: 'info', text: `user     : guest@udyam.dev` },
      { type: 'info', text: `session  : ${Date.now().toString(36)}` },
      { type: 'info', text: `time     : ${new Date().toISOString()}` },
      { type: 'info', text: `theme    : ${Theme.isDark() ? 'dark' : 'light'}` },
    ],

    clear: () => {
      outputEl.innerHTML = '';
      return [];
    },

    matrix: () => {
      startMatrix();
      return [{ type: 'success', text: 'Entering the matrix... (press any key to exit)' }];
    },

    exit: () => {
      closeTerminal();
      return [];
    }
  };

  const print = (lines) => {
    lines.forEach(line => {
      const div = document.createElement('div');
      div.className = `terminal-output ${line.type || 'info'}`;
      div.textContent = line.text;
      outputEl.appendChild(div);
    });
    outputEl.scrollTop = outputEl.scrollHeight;
  };

  const printCmd = (cmd) => {
    const div = document.createElement('div');
    div.className = 'terminal-output cmd';
    div.textContent = `udyam> ${cmd}`;
    outputEl.appendChild(div);
  };

  const execute = (rawCmd) => {
    rawCmd = rawCmd.trim();
    if (!rawCmd) return;
    history.unshift(rawCmd);
    historyIdx = -1;
    printCmd(rawCmd);

    const parts = rawCmd.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const args = parts.slice(1);

    if (COMMANDS[cmd]) {
      const result = COMMANDS[cmd](args);
      if (result && result.length) print(result);
    } else {
      print([{ type: 'error', text: `Command not found: '${cmd}'. Type 'help' for commands.` }]);
    }
  };

  const openTerminal = () => {
    overlay.classList.add('open');
    input.focus();
    open = true;
    if (outputEl.children.length === 0) {
      print([
        { type: 'heading', text: '  _   _ _____   __  __   _    __  __' },
        { type: 'heading', text: ' | | | |  _  \\ \\ / / / \\  |  \\/  |' },
        { type: 'heading', text: ' | | | | | | |\\ V / / _ \\ | |\\/| |' },
        { type: 'heading', text: ' | |_| | |_| | | | / ___ \\| |  | |' },
        { type: 'heading', text: '  \\___/|____/  |_|/_/   \\_\\_|  |_| v2.0' },
        { type: 'info',  text: '' },
        { type: 'info',  text: 'Welcome to UDYAM Terminal. Type `help` to explore commands.' },
        { type: 'info',  text: '' },
      ]);
    }
  };

  const closeTerminal = () => {
    overlay.classList.remove('open');
    open = false;
    buffer = '';
  };

  // Matrix rain
  const startMatrix = () => {
    const matCanvas = document.createElement('canvas');
    matCanvas.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#000;';
    document.body.appendChild(matCanvas);
    const c = matCanvas.getContext('2d');
    matCanvas.width = window.innerWidth;
    matCanvas.height = window.innerHeight;
    const cols = Math.floor(matCanvas.width / 16);
    const drops = Array(cols).fill(1);
    const chars = 'アイウエオカキクケコサシスセソタチツテトナニヌネノ01010101HACKFORGE';

    const draw = () => {
      c.fillStyle = 'rgba(0,0,0,0.05)';
      c.fillRect(0, 0, matCanvas.width, matCanvas.height);
      c.fillStyle = '#00dcff';
      c.font = '14px monospace';
      drops.forEach((y, i) => {
        const ch = chars[Math.floor(Math.random() * chars.length)];
        c.fillText(ch, i * 16, y * 16);
        if (y * 16 > matCanvas.height && Math.random() > 0.975) drops[i] = 0;
        drops[i]++;
      });
    };

    const matId = setInterval(draw, 40);
    const exit = () => { clearInterval(matId); matCanvas.remove(); document.removeEventListener('keydown', exit); };
    setTimeout(() => document.addEventListener('keydown', exit), 500);
  };

  // Secret keyword detection
  const watchKeyboard = () => {
    document.addEventListener('keydown', (e) => {
      if (open) return;
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      buffer += e.key.toLowerCase();
      if (buffer.length > 10) buffer = buffer.slice(-10);
      if (buffer.includes('hack')) {
        buffer = '';
        openTerminal();
      }
    });
  };

  const init = () => {
    overlay = document.getElementById('terminal-overlay');
    input   = document.getElementById('terminal-input');
    outputEl = document.getElementById('terminal-output');
    if (!overlay || !input || !outputEl) return;

    // Close on backdrop
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeTerminal();
    });

    // ESC to close
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && open) closeTerminal();
    });

    // Terminal input
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        execute(input.value);
        input.value = '';
      } else if (e.key === 'ArrowUp') {
        if (historyIdx < history.length - 1) {
          historyIdx++;
          input.value = history[historyIdx] || '';
        }
        e.preventDefault();
      } else if (e.key === 'ArrowDown') {
        if (historyIdx > 0) {
          historyIdx--;
          input.value = history[historyIdx] || '';
        } else {
          historyIdx = -1;
          input.value = '';
        }
        e.preventDefault();
      }
    });

    watchKeyboard();
  };

  return { init, open: openTerminal, close: closeTerminal };
})();

// ── Command Palette ──────────────────────────────────────────
const Palette = (() => {
  let overlay, inputEl, resultsList;
  let isOpen = false;
  let selectedIdx = 0;

  const buildCommands = () => [
    { label: 'Go to Home',          desc: 'Back to main overview',       action: () => { window.location.hash = ''; renderPage('home'); } },
    { label: 'Browse Hackathons',   desc: 'Explore all active and upcoming sprints', action: () => renderPage('explore') },
    { label: 'Create Hackathon',    desc: 'Launch a new hackathon challenge', action: () => { renderPage('explore'); openHackathonModal(); } },
    { label: 'Global Leaderboard',  desc: 'Rankings, scores, and squad metrics', action: () => renderPage('leaderboard') },
    { label: 'Developer Terminal',  desc: 'Interactive CLI (type "hack" anywhere)', action: () => { closePalette(); Terminal.open(); } },
    { label: 'Switch Theme',        desc: 'Toggle dark or light surface', action: () => { document.getElementById('theme-checkbox').click(); } },
    { label: 'Topological Radar',   desc: 'View squad and skill distribution graph', action: () => renderPage('explore') },
  ];

  const render = (commands) => {
    resultsList.innerHTML = '';
    commands.forEach((cmd, i) => {
      const item = document.createElement('div');
      item.className = `palette-item${i === selectedIdx ? ' selected' : ''}`;
      item.innerHTML = `
        <div class="palette-item-content">
          <div class="palette-item-label">${cmd.label}</div>
          <div class="palette-item-desc">${cmd.desc}</div>
        </div>`;
      item.addEventListener('click', () => { cmd.action(); closePalette(); });
      resultsList.appendChild(item);
    });
  };

  const filter = (q) => {
    const all = buildCommands();
    if (!q) return all;
    const ql = q.toLowerCase();
    return all.filter(c => c.label.toLowerCase().includes(ql) || c.desc.toLowerCase().includes(ql));
  };

  const openPalette = () => {
    overlay.classList.add('open');
    inputEl.focus();
    inputEl.value = '';
    selectedIdx = 0;
    render(buildCommands());
    isOpen = true;
  };

  const closePalette = () => {
    overlay.classList.remove('open');
    isOpen = false;
  };

  const init = () => {
    overlay    = document.getElementById('palette-overlay');
    inputEl    = document.getElementById('palette-input');
    resultsList = document.getElementById('palette-results');
    if (!overlay) return;

    // Keyboard shortcut
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        isOpen ? closePalette() : openPalette();
      }
      if (e.key === 'Escape' && isOpen) closePalette();
      if (!isOpen) return;
      const items = resultsList.querySelectorAll('.palette-item');
      if (e.key === 'ArrowDown') {
        selectedIdx = Math.min(selectedIdx + 1, items.length - 1);
        items.forEach((el, i) => el.classList.toggle('selected', i === selectedIdx));
        e.preventDefault();
      } else if (e.key === 'ArrowUp') {
        selectedIdx = Math.max(selectedIdx - 1, 0);
        items.forEach((el, i) => el.classList.toggle('selected', i === selectedIdx));
        e.preventDefault();
      } else if (e.key === 'Enter') {
        const cmds = filter(inputEl.value);
        if (cmds[selectedIdx]) { cmds[selectedIdx].action(); closePalette(); }
      }
    });

    overlay.addEventListener('click', (e) => { if (e.target === overlay) closePalette(); });

    inputEl.addEventListener('input', () => {
      selectedIdx = 0;
      render(filter(inputEl.value));
    });

    // Trigger buttons
    document.querySelectorAll('[data-open-palette]').forEach(btn => {
      btn.addEventListener('click', openPalette);
    });
  };

  return { init, open: openPalette, close: closePalette };
})();
