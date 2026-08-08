/* ============================================================
   New Tab Dashboard — script.js
   Features: Clock, Calendar, Greeting, Search, Favorites,
             Pomodoro Timer, User Name, Settings
   ============================================================ */

'use strict';

// ── Default Favorites ─────────────────────────────────────────
const DEFAULT_FAVORITES = [
  { name: 'Gemini',     url: 'https://gemini.google.com',    color: '#1a73e8' },
  { name: 'Spotify',    url: 'https://spotify.com',          color: '#1db954' },
  { name: 'GitHub',     url: 'https://github.com',           color: '#333' },
  { name: 'Claude',     url: 'https://claude.ai',            color: '#d97757' },
  { name: 'Drive',      url: 'https://drive.google.com',     color: '#34a853' },
  { name: 'Cloudflare', url: 'https://dash.cloudflare.com',  color: '#f48120' },
  { name: 'LinkedIn',   url: 'https://linkedin.com',         color: '#0a66c2' },
  { name: 'Maps',       url: 'https://maps.google.com',      color: '#ea4335' },
  { name: 'Classroom',  url: 'https://classroom.google.com', color: '#34a853' },
];

// ── State ──────────────────────────────────────────────────────
let use24h     = false;
let bgBlur     = true;
let favorites  = [];
let userName   = 'Rohit Adepu';
let pomState   = { running: false, seconds: 25 * 60, label: 'Focus', interval: null };

// ── Helpers ────────────────────────────────────────────────────
function pad(n) { return String(n).padStart(2, '0'); }

function getFaviconUrl(url) {
  try {
    const domain = new URL(url).hostname;
    return `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
  } catch { return ''; }
}

function getDomain(url) {
  try { return new URL(url).hostname.replace('www.', ''); } catch { return url; }
}

// ── Clock & Calendar ───────────────────────────────────────────
function updateClock() {
  const now  = new Date();
  const h    = now.getHours();
  const m    = now.getMinutes();
  const s    = now.getSeconds();

  let timeStr;
  if (use24h) {
    timeStr = `${pad(h)}:${pad(m)}`;
  } else {
    const ampm = h >= 12 ? 'PM' : 'AM';
    const h12  = h % 12 || 12;
    timeStr = `${pad(h12)}:${pad(m)} ${ampm}`;
  }

  const days   = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const months = ['January','February','March','April','May','June',
                  'July','August','September','October','November','December'];
  const shortMonths = ['JAN','FEB','MAR','APR','MAY','JUN',
                       'JUL','AUG','SEP','OCT','NOV','DEC'];

  document.getElementById('clock-time').textContent  = timeStr;
  document.getElementById('clock-date').textContent  =
    `${days[now.getDay()]}, ${months[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`;
  document.getElementById('cal-day-name').textContent = days[now.getDay()].toUpperCase();
  document.getElementById('cal-day-num').textContent  = now.getDate();
  document.getElementById('cal-month').textContent    = shortMonths[now.getMonth()];
}

setInterval(updateClock, 1000);
updateClock();

// ── Search ─────────────────────────────────────────────────────
document.getElementById('search-input').addEventListener('keydown', function(e) {
  if (e.key !== 'Enter') return;
  const val = this.value.trim();
  if (!val) return;
  const isUrl = /^(https?:\/\/|www\.)/i.test(val) || /^[\w-]+\.\w{2,}/.test(val);
  const target = isUrl
    ? (val.startsWith('http') ? val : 'https://' + val)
    : `https://www.google.com/search?q=${encodeURIComponent(val)}`;
  window.location.href = target;
});

// ── User Name ──────────────────────────────────────────────────
function setUserName(name) {
  userName = name || 'User';
  document.getElementById('user-name').textContent = userName;
  chrome.storage.local.set({ userName });
}

document.getElementById('user-name').addEventListener('click', () => openOverlay('profile-overlay'));

// Profile overlay
document.getElementById('profile-close').addEventListener('click', () => closeOverlay('profile-overlay'));
document.getElementById('profile-save').addEventListener('click', () => {
  const val = document.getElementById('profile-name-input').value.trim();
  if (val) setUserName(val);
  closeOverlay('profile-overlay');
});
document.getElementById('profile-name-input').addEventListener('keydown', e => {
  if (e.key === 'Enter') document.getElementById('profile-save').click();
});

// ── Favorites ──────────────────────────────────────────────────
function renderFavorites() {
  const grid = document.getElementById('fav-grid');
  grid.innerHTML = '';
  favorites.forEach((fav, i) => {
    const item = document.createElement('a');
    item.className   = 'fav-item';
    item.href        = fav.url;
    item.title       = fav.name;
    item.target      = '_self';

    const iconDiv = document.createElement('div');
    iconDiv.className = 'fav-icon';
    iconDiv.style.background = fav.color || 'rgba(255,255,255,0.12)';

    const img = document.createElement('img');
    img.src = getFaviconUrl(fav.url);
    img.alt = fav.name;
    img.onerror = function() {
      this.style.display = 'none';
      iconDiv.textContent = fav.name[0].toUpperCase();
      iconDiv.style.fontSize = '1.3rem';
      iconDiv.style.fontWeight = '700';
      iconDiv.style.color = '#fff';
    };
    iconDiv.appendChild(img);

    const label = document.createElement('span');
    label.className   = 'fav-label';
    label.textContent = fav.name;

    const removeBtn = document.createElement('button');
    removeBtn.className = 'fav-remove';
    removeBtn.textContent = '✕';
    removeBtn.title = 'Remove';
    removeBtn.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      favorites.splice(i, 1);
      saveFavorites();
      renderFavorites();
    });

    item.appendChild(iconDiv);
    item.appendChild(label);
    item.appendChild(removeBtn);
    grid.appendChild(item);
  });
}

function saveFavorites() {
  chrome.storage.local.set({ favorites });
}

// Add Favorite overlay
document.getElementById('add-fav-btn').addEventListener('click', () => openOverlay('addfav-overlay'));
document.getElementById('addfav-close').addEventListener('click', () => closeOverlay('addfav-overlay'));
document.getElementById('addfav-save').addEventListener('click', () => {
  const name = document.getElementById('fav-name-input').value.trim();
  const url  = document.getElementById('fav-url-input').value.trim();
  if (!name || !url) return;
  const fullUrl = url.startsWith('http') ? url : 'https://' + url;
  favorites.push({ name, url: fullUrl });
  saveFavorites();
  renderFavorites();
  document.getElementById('fav-name-input').value = '';
  document.getElementById('fav-url-input').value  = '';
  closeOverlay('addfav-overlay');
});
document.getElementById('fav-url-input').addEventListener('keydown', e => {
  if (e.key === 'Enter') document.getElementById('addfav-save').click();
});

// ── Pomodoro ────────────────────────────────────────────────────
function updatePomDisplay() {
  const m = Math.floor(pomState.seconds / 60);
  const s = pomState.seconds % 60;
  document.getElementById('pomodoro-display').textContent = `${pad(m)}:${pad(s)}`;
  document.getElementById('pomodoro-label').textContent   = pomState.label;
}

function pomTick() {
  if (pomState.seconds <= 0) {
    clearInterval(pomState.interval);
    pomState.running  = false;
    pomState.seconds  = 0;
    document.getElementById('pom-start').textContent = 'Start';
    updatePomDisplay();
    try { new Audio('data:audio/wav;base64,UklGRjQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YRAAAA==').play(); } catch(e) {}
    return;
  }
  pomState.seconds--;
  updatePomDisplay();
}

document.getElementById('pom-start').addEventListener('click', function() {
  if (pomState.running) {
    clearInterval(pomState.interval);
    pomState.running  = false;
    this.textContent  = 'Resume';
  } else {
    pomState.interval = setInterval(pomTick, 1000);
    pomState.running  = true;
    this.textContent  = 'Pause';
  }
});
document.getElementById('pom-reset').addEventListener('click', () => {
  clearInterval(pomState.interval);
  pomState.running = false;
  const activeMode = document.querySelector('.pom-mode.active');
  pomState.seconds = parseInt(activeMode?.dataset.mins || 25) * 60;
  pomState.label   = activeMode?.dataset.label || 'Focus';
  document.getElementById('pom-start').textContent = 'Start';
  updatePomDisplay();
});

document.querySelectorAll('.pom-mode').forEach(btn => {
  btn.addEventListener('click', function() {
    document.querySelectorAll('.pom-mode').forEach(b => b.classList.remove('active'));
    this.classList.add('active');
    clearInterval(pomState.interval);
    pomState.running = false;
    pomState.seconds = parseInt(this.dataset.mins) * 60;
    pomState.label   = this.dataset.label;
    document.getElementById('pom-start').textContent = 'Start';
    updatePomDisplay();
  });
});

updatePomDisplay();

// ── Sidebar Buttons ─────────────────────────────────────────────
document.getElementById('btn-profile').addEventListener('click', () => {
  setSidebarActive('btn-profile');
  openOverlay('profile-overlay');
});
document.getElementById('btn-apps').addEventListener('click', () => {
  setSidebarActive('btn-apps');
  openOverlay('addfav-overlay');
});
document.getElementById('btn-timer').addEventListener('click', () => {
  setSidebarActive('btn-timer');
  openOverlay('pomodoro-overlay');
});
document.getElementById('btn-settings').addEventListener('click', () => {
  setSidebarActive('btn-settings');
  openOverlay('settings-overlay');
});
document.getElementById('btn-help').addEventListener('click', () => setSidebarActive('btn-help'));

function setSidebarActive(id) {
  document.querySelectorAll('.sidebar-btn').forEach(b => b.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

// ── Settings ────────────────────────────────────────────────────
document.getElementById('settings-close').addEventListener('click', () => closeOverlay('settings-overlay'));

document.getElementById('clock-24h').addEventListener('change', function() {
  use24h = this.checked;
  chrome.storage.local.set({ use24h });
  updateClock();
});

document.getElementById('bg-blur-toggle').addEventListener('change', function() {
  bgBlur = this.checked;
  chrome.storage.local.set({ bgBlur });
  applyBgBlur();
});

function applyBgBlur() {
  document.querySelector('.bg').style.filter = bgBlur ? '' : 'none';
}

// ── Overlay Helpers ─────────────────────────────────────────────
function openOverlay(id) {
  // pre-fill name input
  if (id === 'profile-overlay') {
    document.getElementById('profile-name-input').value = userName;
    setTimeout(() => document.getElementById('profile-name-input').select(), 50);
  }
  document.getElementById(id).classList.remove('hidden');
}
function closeOverlay(id) {
  document.getElementById(id).classList.add('hidden');
  setSidebarActive('btn-profile');
}

// Close overlay on backdrop click
document.querySelectorAll('.overlay').forEach(overlay => {
  overlay.addEventListener('click', e => {
    if (e.target === overlay) closeOverlay(overlay.id);
  });
});

// Close on Escape
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.overlay:not(.hidden)').forEach(o => closeOverlay(o.id));
  }
});

// ── Pomodoro close ──────────────────────────────────────────────
document.getElementById('pomodoro-close').addEventListener('click', () => closeOverlay('pomodoro-overlay'));

// ── Load from Storage ───────────────────────────────────────────
chrome.storage.local.get(['userName', 'favorites', 'use24h', 'bgBlur'], result => {
  // User name
  if (result.userName) setUserName(result.userName);
  else setUserName('Rohit Adepu');

  // Favorites
  favorites = Array.isArray(result.favorites) && result.favorites.length
    ? result.favorites
    : [...DEFAULT_FAVORITES];
  renderFavorites();

  // Settings
  if (result.use24h !== undefined) {
    use24h = result.use24h;
    document.getElementById('clock-24h').checked = use24h;
    updateClock();
  }
  if (result.bgBlur !== undefined) {
    bgBlur = result.bgBlur;
    document.getElementById('bg-blur-toggle').checked = bgBlur;
    applyBgBlur();
  }
});

// ── Sparkle ─────────────────────────────────────────────────────
(function addSparkle() {
  const s = document.createElement('div');
  s.className = 'sparkle';
  s.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z"/></svg>`;
  document.body.appendChild(s);
})();
