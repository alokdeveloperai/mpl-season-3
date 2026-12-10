const tabs = Array.from(document.querySelectorAll('.sport-tab'));
const panels = Array.from(document.querySelectorAll('.sport-panel'));
const teamLinks = Array.from(document.querySelectorAll('.team-card'));
const rosterColumns = Array.from(document.querySelectorAll('.roster-col'));
const resetFilter = document.querySelector('.roster-reset');
const navToggle = document.querySelector('.nav-toggle');
const masthead = document.querySelector('.masthead');
const dateButtons = Array.from(document.querySelectorAll('.date-options button'));
const selectedDate = document.querySelector('#selected-date');
let selectedTeam = '';

function selectSport(tab, moveFocus = false) {
  const sport = tab.dataset.sport;

  tabs.forEach(item => {
    const isSelected = item === tab;
    item.classList.toggle('active', isSelected);
    item.setAttribute('aria-selected', String(isSelected));
    item.tabIndex = isSelected ? 0 : -1;
  });

  panels.forEach(panel => {
    const isSelected = panel.id === `panel-${sport}`;
    panel.hidden = !isSelected;
    panel.classList.toggle('active', isSelected);
  });

  if (moveFocus) tab.focus();
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectSport(tab));
  tab.addEventListener('keydown', event => {
    let nextIndex;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
    if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = tabs.length - 1;
    if (nextIndex === undefined) return;

    event.preventDefault();
    selectSport(tabs[nextIndex], true);
  });
});

function filterTeam(team) {
  selectedTeam = team;
  rosterColumns.forEach(column => {
    const matches = !team || column.classList.contains(`roster-${team}`);
    column.classList.toggle('is-muted', Boolean(team) && !matches);
    column.classList.toggle('is-highlighted', Boolean(team) && matches);
  });
  resetFilter.hidden = !team;
}

teamLinks.forEach(link => {
  link.addEventListener('click', () => filterTeam(link.dataset.team));
});

resetFilter.addEventListener('click', () => {
  filterTeam('');
  teamLinks[0].focus();
});

document.querySelectorAll('.player-name').forEach(name => {
  const words = name.textContent.replace(/^[&\s]+/, '').trim().split(/\s+/).filter(Boolean);
  const initials = words.slice(0, 2).map(word => word[0]).join('').toUpperCase();
  const avatar = document.createElement('span');
  avatar.className = 'player-avatar';
  avatar.setAttribute('aria-hidden', 'true');
  avatar.textContent = initials;
  name.before(avatar);
});

function setNavigationOpen(isOpen) {
  masthead.classList.toggle('nav-open', isOpen);
  navToggle.setAttribute('aria-expanded', String(isOpen));
  navToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
  navToggle.querySelector('path').setAttribute(
    'd',
    isOpen ? 'm6 6 12 12M18 6 6 18' : 'M4 7h16M4 12h16M4 17h16'
  );
  navToggle.querySelector('span').textContent = isOpen ? 'Close' : 'Menu';
}

navToggle.addEventListener('click', () => {
  setNavigationOpen(navToggle.getAttribute('aria-expanded') !== 'true');
});

document.querySelectorAll('.main-nav a').forEach(link => {
  link.addEventListener('click', () => setNavigationOpen(false));
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
    setNavigationOpen(false);
    navToggle.focus();
  }
});

window.addEventListener('resize', () => {
  if (window.innerWidth > 640 && navToggle.getAttribute('aria-expanded') === 'true') {
    setNavigationOpen(false);
  }
});

const selectedDay = document.querySelector('#selected-day');
const dateFormat = new Intl.DateTimeFormat('en', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

function selectDay(button) {
  const day = Number(button.dataset.day);
  dateButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  selectedDate.textContent = dateFormat.format(new Date(2026, 11, day));
  selectedDay.textContent = `Day ${day - 13} of 6`;
}
dateButtons.forEach(button => button.addEventListener('click', () => selectDay(button)));

// Tournament week runs 14–19 Dec 2026 in Indore (IST, UTC+5:30)
const START = new Date('2026-12-14T00:00:00+05:30').getTime();
const END = new Date('2026-12-20T00:00:00+05:30').getTime();
const countdownLabel = document.querySelector('#countdown-label');
const countdownTiles = document.querySelector('#countdown-tiles');
const countdownStatus = document.querySelector('#countdown-status');
const countdownParts = ['days', 'hours', 'mins', 'secs'].map(id => document.querySelector(`#cd-${id}`));
const pad = n => String(n).padStart(2, '0');

function tick() {
  const now = Date.now();
  if (now < START) {
    const left = Math.floor((START - now) / 1000);
    const parts = [Math.floor(left / 86400), Math.floor(left / 3600) % 24, Math.floor(left / 60) % 60, left % 60];
    parts.forEach((value, i) => { countdownParts[i].textContent = pad(value); });
    return true;
  }
  countdownTiles.hidden = true;
  countdownStatus.hidden = false;
  if (now < END) {
    const day = Math.floor((now - START) / 86400000) + 1;
    countdownLabel.textContent = 'Tournament week';
    countdownStatus.textContent = `Day ${day} of 6`;
    const todayButton = dateButtons[day - 1];
    if (todayButton) {
      todayButton.classList.add('is-today');
      selectDay(todayButton);
    }
  } else {
    countdownLabel.textContent = 'Season 03';
    countdownStatus.textContent = 'Season complete';
  }
  return false;
}
if (tick()) {
  const timer = setInterval(() => { if (!tick()) clearInterval(timer); }, 1000);
}

// ═══════════ LEADERBOARD ═══════════
(function leaderboard() {
  const results = window.MPL_RESULTS || {};
  const SPORTS = ['carrom', 'tt', 'chess', 'cricket'];
  const SPORT_NAMES = { carrom: 'Carrom', tt: 'Table tennis', chess: 'Chess', cricket: 'Cricket' };
  const HOUSE_NAMES = { wanda: 'Wanda', thor: 'Thor', ironman: 'Ironman', loki: 'Loki' };
  const COLUMNS = {
    match: [
      { key: 'played', label: 'P', title: 'Played' },
      { key: 'won', label: 'W', title: 'Won' },
      { key: 'points', label: 'Pts', title: 'Points' },
    ],
    cricket: [
      { key: 'runs', label: 'Runs', title: 'Runs' },
      { key: 'wickets', label: 'Wkts', title: 'Wickets' },
    ],
  };
  const TOP = 10;
  const num = value => (Number.isFinite(Number(value)) ? Number(value) : 0);

  // Competition ranking: equal scores share a position (1, 2, 2, 4)
  function rank(list, score) {
    let position = 0;
    return list.map((item, i) => {
      if (i === 0 || score(item) !== score(list[i - 1])) position = i + 1;
      return position;
    });
  }

  // ── Houses
  const houseBody = document.querySelector('#house-rows');
  const houseRows = Array.from(houseBody.querySelectorAll('.hb-row'));
  const houseData = houseRows.map(row => {
    const points = (results.houses || {})[row.dataset.house] || {};
    const perSport = Object.fromEntries(SPORTS.map(sport => [sport, num(points[sport])]));
    const total = SPORTS.reduce((sum, sport) => sum + perSport[sport], 0);
    return { row, perSport, total };
  });
  const anyHousePoints = houseData.some(house => house.total > 0);
  const maxTotal = Math.max(1, ...houseData.map(house => house.total));
  const sortedHouses = anyHousePoints ? [...houseData].sort((a, b) => b.total - a.total) : houseData;
  const houseRanks = rank(sortedHouses, house => house.total);

  sortedHouses.forEach((house, i) => {
    const { row, perSport, total } = house;
    SPORTS.forEach(sport => { row.querySelector(`[data-sport="${sport}"]`).textContent = perSport[sport]; });
    row.querySelector('.hb-total').textContent = total;
    row.querySelector('.hb-rank').textContent = anyHousePoints ? houseRanks[i] : '—';
    row.style.setProperty('--share', `${(total / maxTotal) * 100}%`);
    row.classList.toggle('is-leader', anyHousePoints && houseRanks[i] === 1);
    houseBody.append(row);
  });

  // ── Players: entries come straight from the rosters above
  function entriesFor(sport) {
    const panel = document.querySelector(`#panel-${sport}`);
    const doubles = panel.classList.contains('is-doubles');
    const stats = (results.players || {})[sport] || {};
    const entries = [];
    panel.querySelectorAll('.roster-col').forEach(column => {
      const house = Object.keys(HOUSE_NAMES).find(key => column.classList.contains(`roster-${key}`));
      const names = Array.from(column.querySelectorAll('.player-name')).map(el => el.textContent.trim());
      const groups = doubles ? names.reduce((pairs, name, i) => (i % 2 ? pairs[pairs.length - 1].push(name) : pairs.push([name]), pairs), []) : names.map(name => [name]);
      groups.forEach(group => {
        const found = stats[group.join(' & ')] || group.map(name => stats[name]).find(Boolean) || {};
        entries.push({ names: group, house, stats: found });
      });
    });
    return entries;
  }

  const playerHead = document.querySelector('#player-head');
  const playerBody = document.querySelector('#player-rows');
  const caption = document.querySelector('#player-board-caption');
  const moreButton = document.querySelector('#board-more');
  const filterButtons = Array.from(document.querySelectorAll('.board-filters button'));
  const state = { sport: 'carrom', sortKey: 'points', expanded: false };

  function renderPlayers() {
    const columns = state.sport === 'cricket' ? COLUMNS.cricket : COLUMNS.match;
    const key = state.sortKey;
    const tieBreak = columns.map(col => col.key).filter(k => k !== key && k !== 'played');
    const entries = entriesFor(state.sport).sort((a, b) =>
      num(b.stats[key]) - num(a.stats[key]) ||
      tieBreak.reduce((diff, k) => diff || num(b.stats[k]) - num(a.stats[k]), 0) ||
      a.names[0].localeCompare(b.names[0]));
    const ranks = rank(entries, entry => columns.map(col => num(entry.stats[col.key])).join('|'));
    const visible = state.expanded ? entries : entries.slice(0, TOP);

    caption.textContent = `${SPORT_NAMES[state.sport]} player standings`;
    playerHead.innerHTML = `<tr><th scope="col" class="pb-rank">#</th><th scope="col" class="pb-name">${state.sport === 'carrom' || state.sport === 'tt' ? 'Pair' : 'Player'}</th>${columns.map(col =>
      `<th scope="col" class="pb-stat" aria-sort="${col.key === key ? 'descending' : 'none'}"><button type="button" data-key="${col.key}" title="Sort by ${col.title.toLowerCase()}">${col.label}<span aria-hidden="true">${col.key === key ? '↓' : ''}</span></button></th>`).join('')}</tr>`;

    playerBody.innerHTML = visible.map((entry, i) => {
      const active = columns.some(col => num(entry.stats[col.key]) > 0);
      const position = active ? ranks[i] : '—';
      const leader = active && ranks[i] === 1 ? ' is-leader' : '';
      const names = entry.names.map(name => `<span>${name}</span>`).join('<i aria-hidden="true">&amp;</i><span class="visually-hidden"> and </span>');
      return `<tr class="pb-row${leader}" style="--house: var(--hc-${entry.house}); --i: ${i}">
        <td class="pb-rank">${position}</td>
        <th scope="row" class="pb-name"><span class="pb-names">${names}</span><span class="pb-house"><b aria-hidden="true"></b>${HOUSE_NAMES[entry.house]}</span></th>
        ${columns.map(col => `<td class="pb-stat${col.key === key ? ' is-sorted' : ''}">${num(entry.stats[col.key])}</td>`).join('')}
      </tr>`;
    }).join('');

    moreButton.hidden = entries.length <= TOP;
    moreButton.textContent = state.expanded ? 'Show top 10' : `Show all ${entries.length}`;
    moreButton.setAttribute('aria-expanded', String(state.expanded));

    playerHead.querySelectorAll('button').forEach(button => {
      button.addEventListener('click', () => { state.sortKey = button.dataset.key; renderPlayers(); });
    });
  }

  filterButtons.forEach(button => {
    button.addEventListener('click', () => {
      state.sport = button.dataset.sport;
      state.sortKey = state.sport === 'cricket' ? 'runs' : 'points';
      state.expanded = false;
      filterButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      renderPlayers();
    });
  });
  moreButton.addEventListener('click', () => { state.expanded = !state.expanded; renderPlayers(); });
  renderPlayers();

  // ── Houses / Players switch
  const boardTabs = Array.from(document.querySelectorAll('.board-switch [role="tab"]'));
  function selectBoard(tab, moveFocus = false) {
    boardTabs.forEach(item => {
      const on = item === tab;
      item.setAttribute('aria-selected', String(on));
      item.tabIndex = on ? 0 : -1;
      document.getElementById(item.getAttribute('aria-controls')).hidden = !on;
    });
    if (moveFocus) tab.focus();
  }
  boardTabs.forEach((tab, i) => {
    tab.addEventListener('click', () => selectBoard(tab));
    tab.addEventListener('keydown', event => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      selectBoard(boardTabs[(i + 1) % boardTabs.length], true);
    });
  });

  // ── Status line
  const anyPlayerStats = SPORTS.some(sport => Object.keys(((results.players || {})[sport]) || {}).length);
  const isLive = Boolean(results.updated) || anyHousePoints || anyPlayerStats;
  document.querySelector('#board-status').classList.toggle('is-live', isLive);
  if (isLive) document.querySelector('#board-status-text').textContent = results.updated ? `Updated ${results.updated}` : 'Live';

  // ── Reveal on scroll
  const board = document.querySelector('.board-section');
  board.classList.add('is-animated');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        board.classList.add('is-visible');
        observer.disconnect();
      }
    }, { threshold: 0.15 });
    observer.observe(board);
  } else {
    board.classList.add('is-visible');
  }
})();
