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

const standings = document.querySelector('.standings');
standings.classList.add('is-animated');
if ('IntersectionObserver' in window) {
  const standingsObserver = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      standings.classList.add('is-visible');
      standingsObserver.disconnect();
    }
  }, { threshold: 0.2 });
  standingsObserver.observe(standings);
} else {
  standings.classList.add('is-visible');
}
