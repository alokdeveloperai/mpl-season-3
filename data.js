/*
  MPL Season 03 — results
  ───────────────────────
  Coordinators: update the numbers below after each match, then commit and push.
  The leaderboard on the site rebuilds itself from this file.

  updated   Shown next to the live dot, e.g. 'Mon 14 Dec, 6:30 pm'. Leave '' until the first result.

  houses    House points earned in each game.

  players   Stats for each entry, keyed by the player's name exactly as it appears on the site.
            Carrom and table tennis pairs: use either partner's name.
            Players with no entry show zeros.

              carrom, tt, chess   { played: 0, won: 0, points: 0 }
              cricket             { runs: 0, wickets: 0 }

  Example:
    carrom: {
      'Vanshika Jain': { played: 2, won: 1, points: 2 },
    },
    cricket: {
      'Alok Chaturvedi': { runs: 24, wickets: 1 },
    },
*/
window.MPL_RESULTS = {
  updated: '',

  houses: {
    wanda:   { carrom: 0, tt: 0, chess: 0, cricket: 0 },
    thor:    { carrom: 0, tt: 0, chess: 0, cricket: 0 },
    ironman: { carrom: 0, tt: 0, chess: 0, cricket: 0 },
    loki:    { carrom: 0, tt: 0, chess: 0, cricket: 0 },
  },

  players: {
    carrom: {},
    tt: {},
    chess: {},
    cricket: {},
  },
};
