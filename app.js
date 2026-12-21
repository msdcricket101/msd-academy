/* MSD Academy – clickable mock-up with sample data (client-side only). */
(function () {
  'use strict';

  var KEY = 'msdAcademyDemo.v1';
  var ROLE_KEY = 'msdAcademyDemo.role';
  var SKILLS = ['Fitness', 'Technique', 'Teamwork', 'Attitude'];
  var SQUADS = ['U11', 'U13', 'U15', 'U17'];
  var ROLES = {
    admin:  { label: 'Admin',  name: 'Naledi Mokoena',  sub: 'Club administrator' },
    coach:  { label: 'Coach',  name: 'Thabo Dlamini',   sub: 'Head coach · U13 & U15', coachId: 'c1' },
    player: { label: 'Player', name: 'Lethabo Mahlangu', sub: 'Player · U15', playerId: 'p1' },
    parent: { label: 'Parent', name: 'Zanele Mahlangu', sub: 'Parent of Lethabo', playerId: 'p1' }
  };

  /* ---------------- date helpers ---------------- */
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function parseISO(s) { var p = s.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); }
  function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function mondayOf(d) { var x = new Date(d); var w = (x.getDay() + 6) % 7; return addDays(x, -w); }
  var TODAY = new Date(); TODAY.setHours(0, 0, 0, 0);
  var TODAY_ISO = iso(TODAY);
  var DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function fmtDate(s) { var d = parseISO(s); return DOW[d.getDay()] + ' ' + d.getDate() + ' ' + MON[d.getMonth()]; }
  function fmtLong(s) { var d = parseISO(s); return d.getDate() + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear(); }
  function relDay(s) {
    var diff = Math.round((parseISO(s) - TODAY) / 86400000);
    if (diff === 0) return 'Today';
    if (diff === 1) return 'Tomorrow';
    if (diff === -1) return 'Yesterday';
    return fmtDate(s);
  }
  function monthKey(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }
  function monthLabel(k) { var p = k.split('-'); return MON[Number(p[1]) - 1] + ' ' + p[0]; }
  function rand(n) { return 'R' + Math.round(n).toLocaleString('en-ZA').replace(/,/g, ' '); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function initials(n) { return n.split(/\s+/).map(function (w) { return w[0]; }).slice(0, 2).join('').toUpperCase(); }

  /* ---------------- sample data ---------------- */
  function seed() {
    var mon = mondayOf(TODAY);
    var coaches = [
      { id: 'c1', name: 'Thabo Dlamini', squads: ['U13', 'U15'], speciality: 'Head coach', phone: '082 555 0142', email: 'thabo@msdacademy.example' },
      { id: 'c2', name: 'Ayanda Nkosi', squads: ['U11'], speciality: 'Youth development', phone: '073 555 0198', email: 'ayanda@msdacademy.example' },
      { id: 'c3', name: 'Pieter van Wyk', squads: ['U17'], speciality: 'Fitness & conditioning', phone: '061 555 0177', email: 'pieter@msdacademy.example' },
      { id: 'c4', name: 'Lerato Mokoena', squads: ['U13', 'U17'], speciality: 'Goalkeeper coach', phone: '079 555 0113', email: 'lerato@msdacademy.example' }
    ];
    var P = [
      ['Lethabo Mahlangu', 'U15', 'Midfielder', 'Zanele Mahlangu', 7],
      ['Sipho Ndlovu', 'U15', 'Striker', 'Bongani Ndlovu', 9],
      ['Amahle Khumalo', 'U15', 'Defender', 'Nomvula Khumalo', 4],
      ['Kagiso Sithole', 'U15', 'Goalkeeper', 'Tebogo Sithole', 1],
      ['Naledi Radebe', 'U15', 'Winger', 'Dineo Radebe', 11],
      ['Tumelo Molefe', 'U15', 'Defender', 'Kabelo Molefe', 5],
      ['Kea Modise', 'U13', 'Midfielder', 'Refilwe Modise', 8],
      ['Liam Botha', 'U13', 'Striker', 'Annelie Botha', 10],
      ['Zola Mthembu', 'U13', 'Defender', 'Sibusiso Mthembu', 3],
      ['Aphiwe Zulu', 'U13', 'Goalkeeper', 'Nokuthula Zulu', 1],
      ['Ruan Jacobs', 'U17', 'Midfielder', 'Elize Jacobs', 6],
      ['Thando Maseko', 'U17', 'Winger', 'Mbali Maseko', 7],
      ['Owethu Cele', 'U11', 'Forward', 'Sanele Cele', 9],
      ['Mpho Baloyi', 'U11', 'Defender', 'Tinyiko Baloyi', 2]
    ];
    var players = P.map(function (r, i) {
      return { id: 'p' + (i + 1), name: r[0], squad: r[1], position: r[2], parent: r[3], number: r[4],
        joined: iso(addDays(TODAY, -200 - i * 17)) };
    });
    var template = [
      [0, '16:00', '17:30', 'U11', 'c2', 'Ball skills & fun games', 'Field B'],
      [1, '16:00', '17:30', 'U13', 'c1', 'Passing & movement', 'Field A'],
      [1, '17:30', '19:00', 'U15', 'c1', 'Technical drills', 'Field A'],
      [2, '16:30', '18:00', 'U17', 'c3', 'Fitness & conditioning', 'Track'],
      [3, '16:00', '17:30', 'U13', 'c1', 'Small-sided games', 'Field A'],
      [3, '17:30', '19:00', 'U15', 'c1', 'Tactical shape', 'Field A'],
      [4, '16:30', '18:00', 'U17', 'c3', 'Match preparation', 'Field A'],
      [5, '09:00', '11:00', 'U15', 'c1', 'League match vs Riverside FC', 'Home ground'],
      [5, '11:00', '12:30', 'U11', 'c2', 'Mini festival', 'Field B']
    ];
    var sessions = [], n = 0;
    for (var w = -3; w <= 2; w++) {
      template.forEach(function (t) {
        var d = addDays(mon, w * 7 + t[0]);
        n++;
        sessions.push({ id: 's' + n, date: iso(d), start: t[1], end: t[2], squad: t[3], coachId: t[4], title: t[5], venue: t[6] });
      });
    }
    // Attendance for past sessions
    var attendance = {};
    var pattern = ['present', 'present', 'present', 'late', 'present', 'absent', 'present', 'present', 'present', 'late'];
    sessions.forEach(function (s, si) {
      if (s.date >= TODAY_ISO) return;
      var rec = {};
      players.filter(function (p) { return p.squad === s.squad; }).forEach(function (p, pi) {
        rec[p.id] = pattern[(si + pi * 3 + (p.id === 'p1' ? 0 : 1)) % pattern.length];
        if (p.id === 'p1' && rec[p.id] === 'absent' && si % 2 === 0) rec[p.id] = 'present';
      });
      attendance[s.id] = rec;
    });
    var reports = [
      { id: 'r1', playerId: 'p1', coachId: 'c1', date: iso(addDays(TODAY, -6)), ratings: { Fitness: 7, Technique: 8, Teamwork: 9, Attitude: 9 }, notes: 'Lethabo reads the game well and links defence to attack. Next focus: using the weaker left foot when turning under pressure.', goals: 'Practise left-foot passing 15 minutes, 3 times a week.' },
      { id: 'r2', playerId: 'p1', coachId: 'c1', date: iso(addDays(TODAY, -48)), ratings: { Fitness: 6, Technique: 7, Teamwork: 8, Attitude: 8 }, notes: 'Good improvement in stamina since last term. Needs to communicate more when receiving the ball.', goals: 'Complete the endurance circuit at every session.' },
      { id: 'r3', playerId: 'p2', coachId: 'c1', date: iso(addDays(TODAY, -9)), ratings: { Fitness: 8, Technique: 7, Teamwork: 6, Attitude: 7 }, notes: 'Sharp finisher. Could look for team-mates more often in the final third.', goals: 'Two-touch finishing drill.' },
      { id: 'r4', playerId: 'p4', coachId: 'c4', date: iso(addDays(TODAY, -12)), ratings: { Fitness: 7, Technique: 8, Teamwork: 8, Attitude: 9 }, notes: 'Confident handling of crosses. Distribution with feet is improving.', goals: 'Work on throwing accuracy.' },
      { id: 'r5', playerId: 'p7', coachId: 'c1', date: iso(addDays(TODAY, -15)), ratings: { Fitness: 6, Technique: 7, Teamwork: 8, Attitude: 9 }, notes: 'Enthusiastic and coachable. Keep building first touch.', goals: 'Wall passing at home.' },
      { id: 'r6', playerId: 'p11', coachId: 'c3', date: iso(addDays(TODAY, -20)), ratings: { Fitness: 9, Technique: 7, Teamwork: 7, Attitude: 8 }, notes: 'Strong engine in midfield. Improve decision-making in tight spaces.', goals: 'Rondo drills twice a week.' }
    ];
    var fees = [];
    var months = [monthKey(new Date(TODAY.getFullYear(), TODAY.getMonth() - 1, 1)), monthKey(TODAY)];
    var fid = 0;
    players.forEach(function (p, i) {
      var amount = p.squad === 'U11' ? 300 : p.squad === 'U13' ? 350 : 400;
      months.forEach(function (m, mi) {
        fid++;
        var paid;
        if (p.id === 'p1') paid = mi === 0; // demo child: last month paid, this month due
        else paid = mi === 0 ? i % 5 !== 3 : i % 3 === 0;
        fees.push({ id: 'f' + fid, playerId: p.id, month: m, amount: amount, status: paid ? 'paid' : 'due',
          paidOn: paid ? m + '-' + String(3 + (i % 9)).padStart(2, '0') : null, method: paid ? (i % 2 ? 'EFT' : 'Cash') : null });
      });
    });
    var announcements = [
      { id: 'a1', title: 'Holiday training schedule', body: 'Training continues through the school holidays on Tuesdays and Thursdays only. Please confirm attendance with your coach.', audience: 'All', author: 'Naledi Mokoena', date: iso(addDays(TODAY, -1)) },
      { id: 'a2', title: 'Monthly fees reminder', body: 'Monthly fees are due by the 7th. Please use the player name as the EFT reference.', audience: 'Parents', author: 'Naledi Mokoena', date: iso(addDays(TODAY, -4)) },
      { id: 'a3', title: 'U15 league match on Saturday', body: 'Kick-off at 09:00 at the home ground. Players to arrive by 08:15 in full kit.', audience: 'U15', author: 'Thabo Dlamini', date: iso(addDays(TODAY, -6)) },
      { id: 'a4', title: 'New kit collection', body: 'New training tops can be collected from the club office after Tuesday practice.', audience: 'All', author: 'Naledi Mokoena', date: iso(addDays(TODAY, -10)) }
    ];
    return { coaches: coaches, players: players, sessions: sessions, attendance: attendance, reports: reports, fees: fees, announcements: announcements, seq: 100 };
  }

  /* ---------------- state ---------------- */
  var db;
  function load() {
    try { var raw = localStorage.getItem(KEY); if (raw) { var d = JSON.parse(raw); if (d && d.players) return d; } } catch (e) { /* ignore */ }
    var s = seed(); save(s); return s;
  }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d || db)); } catch (e) { /* storage unavailable */ } }
  db = load();
  var role = null;
  try { role = localStorage.getItem(ROLE_KEY); } catch (e) { /* ignore */ }
  if (!ROLES[role]) role = null;

  var ui = { authTab: 'signin', playerQuery: '', playerSquad: 'all', coachQuery: '', peopleTab: 'players', weekOffset: 0, reportPlayer: 'all', feeFilter: 'all', roll: null, menuOpen: false };

  function nextId(prefix) { db.seq = (db.seq || 100) + 1; return prefix + db.seq; }
  function player(id) { return db.players.find(function (p) { return p.id === id; }); }
  function coach(id) { return db.coaches.find(function (c) { return c.id === id; }); }
  function squadPlayers(sq) { return db.players.filter(function (p) { return p.squad === sq; }); }
  function coachName(id) { var c = coach(id); return c ? c.name : 'Coach'; }

  function attendanceStats(playerId) {
    var c = { present: 0, late: 0, absent: 0 };
    Object.keys(db.attendance).forEach(function (sid) {
      var st = db.attendance[sid][playerId];
      if (st && c[st] != null) c[st]++;
    });
    var total = c.present + c.late + c.absent;
    c.total = total;
    c.pct = total ? Math.round(((c.present + c.late) / total) * 100) : 0;
    return c;
  }
  function clubAttendance() {
    var c = { present: 0, late: 0, absent: 0 };
    Object.keys(db.attendance).forEach(function (sid) {
      var rec = db.attendance[sid];
      Object.keys(rec).forEach(function (pid) { if (c[rec[pid]] != null) c[rec[pid]]++; });
    });
    var t = c.present + c.late + c.absent;
    return t ? Math.round(((c.present + c.late) / t) * 100) : 0;
  }
  function upcoming(filterFn) {
    return db.sessions.filter(function (s) { return s.date >= TODAY_ISO && (!filterFn || filterFn(s)); })
      .sort(function (a, b) { return (a.date + a.start).localeCompare(b.date + b.start); });
  }
  function past(filterFn) {
    return db.sessions.filter(function (s) { return s.date < TODAY_ISO && (!filterFn || filterFn(s)); })
      .sort(function (a, b) { return (b.date + b.start).localeCompare(a.date + a.start); });
  }
  function reportsFor(pid) { return db.reports.filter(function (r) { return !pid || r.playerId === pid; }).sort(function (a, b) { return b.date.localeCompare(a.date); }); }
  function announcementsFor(aud) {
    return db.announcements.filter(function (a) {
      if (!aud || aud === 'All') return true;
      return a.audience === 'All' || aud.indexOf(a.audience) >= 0;
    }).sort(function (a, b) { return b.date.localeCompare(a.date); });
  }

  /* ---------------- icons ---------------- */
  var ICONS = {
    home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.6c2.6.2 4.6 2 5.3 5"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    money: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/>',
    megaphone: '<path d="M3 11v2a2 2 0 0 0 2 2h1l3 5h2l-1-5 9 3V6l-9 3H5a2 2 0 0 0-2 2z"/>',
    check: '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
    whistle: '<circle cx="9" cy="14" r="6"/><path d="M13.5 10H22v4h-5"/><path d="M9 14h.01"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    more: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>'
  };
  function icon(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[n] || '') + '</svg>'; }
  function crest(cls) {
    return '<svg class="crest ' + (cls || '') + '" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#f5b700"/><path d="M32 7l21 8v15c0 13-8.5 22.5-21 27C19.5 52.5 11 43 11 30V15z" fill="#0b3d2e"/><text x="32" y="37" font-family="Arial,sans-serif" font-size="14" font-weight="bold" text-anchor="middle" fill="#f5b700">MSD</text></svg>';
  }

  /* ---------------- routing ---------------- */
  var NAV = {
    admin:  [['home', 'Dashboard', 'home'], ['people', 'Players & coaches', 'users'], ['schedule', 'Schedule', 'calendar'], ['reports', 'Reports', 'chart'], ['fees', 'Fees', 'money'], ['announcements', 'Announcements', 'megaphone']],
    coach:  [['home', 'Dashboard', 'home'], ['schedule', 'Schedule', 'calendar'], ['attendance', 'Attendance', 'check'], ['squad', 'My squads', 'users'], ['reports', 'Reports', 'chart']],
    player: [['home', 'Dashboard', 'home'], ['schedule', 'My schedule', 'calendar'], ['attendance', 'Attendance', 'check'], ['reports', 'My reports', 'chart'], ['announcements', 'Announcements', 'megaphone']],
    parent: [['home', 'Dashboard', 'home'], ['schedule', 'Schedule', 'calendar'], ['attendance', 'Attendance', 'check'], ['reports', 'Reports', 'chart'], ['fees', 'Fees', 'money']]
  };
  function route() {
    var h = (location.hash || '').replace(/^#\/?/, '');
    var parts = h.split('/').filter(Boolean);
    return { page: parts[0] || 'home', arg: parts[1] || null };
  }
  function go(p) { location.hash = '#/' + p; }

  /* ---------------- render root ---------------- */
  var app = document.getElementById('app');
  function render() {
    closeMenu();
    if (!role) { app.innerHTML = landing(); window.scrollTo(0, 0); return; }
    var r = route();
    var nav = NAV[role];
    var hidden = { admin: ['attendance'] };
    var allowed = nav.some(function (n) { return n[0] === r.page; }) || (hidden[role] || []).indexOf(r.page) >= 0;
    if (!allowed) { r.page = 'home'; r.arg = null; }
    var body = PAGES[role + ':' + r.page] || PAGES[r.page] || PAGES.home;
    var html = topbar() + switchbar() + '<div class="layout">' + sidebar(nav, r.page) + '<main class="main" id="main">' + body(r) +
      '<p class="footer-note">MSD Academy demo · sample data only · changes are saved in this browser</p></main></div>' + bottomnav(nav, r.page);
    app.innerHTML = html;
  }

  /* ---------------- landing ---------------- */
  function landing() {
    var roles = [
      ['admin', 'shield', 'Admin', 'Club overview, people, fees'],
      ['coach', 'whistle', 'Coach', 'Sessions, roll-call, reports'],
      ['player', 'star', 'Player', 'Schedule, attendance, progress'],
      ['parent', 'users', 'Parent', 'Child progress and fees']
    ];
    var form = ui.authTab === 'signin'
      ? '<form data-form="signin"><div class="field"><label for="li-email">Email</label><input id="li-email" type="email" placeholder="you@example.com" autocomplete="username"></div>' +
        '<div class="field"><label for="li-pass">Password</label><input id="li-pass" type="password" placeholder="Any password works in the demo" autocomplete="current-password"></div>' +
        '<div class="field"><label for="li-role">Sign in as</label><select id="li-role">' + Object.keys(ROLES).map(function (k) { return '<option value="' + k + '">' + ROLES[k].label + '</option>'; }).join('') + '</select></div>' +
        '<button class="btn btn-primary btn-block" type="submit">Sign in</button><p class="small muted" style="margin-top:8px">Demo only: nothing is checked or sent anywhere.</p></form>'
      : '<form data-form="register"><div class="row2"><div class="field"><label for="rg-name">Full name</label><input id="rg-name" placeholder="e.g. Lerato Dube"></div>' +
        '<div class="field"><label for="rg-role">I am a</label><select id="rg-role"><option value="parent">Parent</option><option value="player">Player</option><option value="coach">Coach</option></select></div></div>' +
        '<div class="field"><label for="rg-email">Email</label><input id="rg-email" type="email" placeholder="you@example.com"></div>' +
        '<div class="field"><label for="rg-pass">Create password</label><input id="rg-pass" type="password" placeholder="Demo only"></div>' +
        '<button class="btn btn-primary btn-block" type="submit">Create account</button><p class="small muted" style="margin-top:8px">Demo only: no account is really created. You’ll be taken to the chosen dashboard.</p></form>';
    return '<div class="landing"><header class="hero"><div class="brand">' + crest() + '<div><div class="brand-name">MSD Academy</div><div class="brand-sub">Youth sports club management</div></div></div>' +
      '<h1>Players, coaches, training and fees in one place.</h1><p class="lead">Schedules, attendance, development reports and payments for the whole club, on any phone.</p>' +
      '<div class="chips"><span class="chip">4 roles</span><span class="chip">Attendance roll-call</span><span class="chip">Development reports</span><span class="chip">Fees in rand</span></div></header>' +
      '<div class="landing-main"><div class="demo-note"><span aria-hidden="true">ℹ️</span><div><b>Demo with sample data</b>This is a clickable mock-up. All players, coaches, fees and reports are made-up examples, and anything you change stays in your own browser.</div></div>' +
      '<section class="card"><div class="card-head"><h2>Try a dashboard</h2><span class="badge b-ok">One tap</span></div><div class="role-grid">' +
      roles.map(function (r) { return '<button class="role-btn" data-action="demo" data-role="' + r[0] + '"><span class="ico">' + icon(r[1]) + '</span><strong>' + r[2] + '</strong><span>' + r[3] + '</span></button>'; }).join('') +
      '</div></section>' +
      '<section class="card"><div class="tabs" role="tablist"><button role="tab" data-action="authtab" data-tab="signin" aria-selected="' + (ui.authTab === 'signin') + '">Sign in</button>' +
      '<button role="tab" data-action="authtab" data-tab="register" aria-selected="' + (ui.authTab === 'register') + '">Register</button></div>' + form + '</section></div></div>';
  }

  /* ---------------- shell ---------------- */
  function topbar() {
    var R = ROLES[role];
    return '<header class="topbar">' + crest() + '<div class="title">MSD Academy<small>' + esc(R.label) + ' · ' + esc(R.name) + '</small></div>' +
      '<button class="avatar" data-action="menu" aria-label="Account and demo menu" aria-haspopup="true">' + initials(R.name) + '</button></header>';
  }
  function switchbar() {
    return '<div class="switchbar"><span class="lbl">View as</span><div class="seg" role="group" aria-label="Switch role">' +
      Object.keys(ROLES).map(function (k) { return '<button data-action="switch" data-role="' + k + '" aria-pressed="' + (role === k) + '">' + ROLES[k].label + '</button>'; }).join('') + '</div></div>';
  }
  function sidebar(nav, page) {
    return '<nav class="sidebar" aria-label="Main">' + nav.map(function (n) { return '<button class="navlink" data-action="nav" data-page="' + n[0] + '"' + (page === n[0] ? ' aria-current="page"' : '') + '>' + icon(n[2]) + n[1] + '</button>'; }).join('') +
      '<div class="spacer"></div><button class="navlink" data-action="reset">' + icon('shield') + 'Reset demo data</button><button class="navlink" data-action="signout">Sign out</button></nav>';
  }
  function bottomnav(nav, page) {
    var items = nav.slice(0, 4);
    var more = nav.length > 4;
    return '<nav class="bottomnav" aria-label="Main">' + items.map(function (n) {
      var cur = page === n[0] || (more && nav.slice(4).some(function (m) { return m[0] === page; }) && n === items[3] && false);
      return '<button data-action="nav" data-page="' + n[0] + '"' + (cur ? ' aria-current="page"' : '') + '>' + icon(n[2]) + n[1].replace('Players & coaches', 'People') + '</button>';
    }).join('') + (more ? '<button data-action="more"' + (nav.slice(4).some(function (m) { return m[0] === page; }) ? ' aria-current="page"' : '') + '>' + icon('more') + 'More</button>' : '') + '</nav>';
  }
  function closeMenu() { var m = document.getElementById('menu'); if (m) m.remove(); ui.menuOpen = false; }
  function openMenu(kind) {
    closeMenu();
    var R = ROLES[role];
    var extra = kind === 'more' ? NAV[role].slice(4).map(function (n) { return '<button data-action="nav" data-page="' + n[0] + '">' + n[1] + '</button>'; }).join('') : '';
    var el = document.createElement('div');
    el.id = 'menu'; el.className = 'menu'; el.setAttribute('role', 'menu');
    el.innerHTML = '<div class="who"><b>' + esc(R.name) + '</b><div class="small muted">' + esc(R.sub) + '</div></div>' + extra +
      Object.keys(ROLES).map(function (k) { return k === role ? '' : '<button data-action="switch" data-role="' + k + '">Switch to ' + ROLES[k].label + ' view</button>'; }).join('') +
      '<button data-action="reset">Reset demo data</button><button data-action="signout">Sign out</button>';
    document.body.appendChild(el);
    ui.menuOpen = true;
  }

  /* ---------------- shared partials ---------------- */
  function pageHead(title, sub, actionHtml) {
    return '<div class="page-head"><div><h1>' + title + '</h1>' + (sub ? '<div class="sub">' + sub + '</div>' : '') + '</div>' + (actionHtml || '') + '</div>';
  }
  function stat(k, v, d, cls) { return '<div class="stat ' + (cls || '') + '"><div class="k">' + k + '</div><div class="v">' + v + '</div>' + (d ? '<div class="d">' + d + '</div>' : '') + '</div>'; }
  function sessionItem(s, actionHtml) {
    var d = parseISO(s.date);
    return '<div class="item"><div class="pic sq"><b>' + d.getDate() + '</b><span>' + MON[d.getMonth()] + '</span></div><div class="grow"><div class="t">' + esc(s.title) + '</div>' +
      '<div class="s">' + relDay(s.date) + ' · ' + s.start + '–' + s.end + ' · ' + esc(s.squad) + ' · ' + esc(s.venue) + '</div><div class="s">' + esc(coachName(s.coachId)) + '</div></div>' + (actionHtml || '') + '</div>';
  }
  function announceList(list, limit) {
    if (!list.length) return '<div class="empty">No announcements yet.</div>';
    return list.slice(0, limit || 99).map(function (a) {
      return '<div class="announce"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b>' + esc(a.title) + '</b><span class="badge b-neutral">' + esc(a.audience) + '</span></div>' +
        '<p>' + esc(a.body) + '</p><div class="meta">' + esc(a.author) + ' · ' + fmtLong(a.date) + '</div></div>';
    }).join('');
  }
  function attBadge(st) {
    if (st === 'present') return '<span class="badge b-ok">Present</span>';
    if (st === 'late') return '<span class="badge b-warn">Late</span>';
    if (st === 'absent') return '<span class="badge b-bad">Absent</span>';
    return '<span class="badge b-neutral">Not taken</span>';
  }
  function reportCard(r, showName) {
    var p = player(r.playerId);
    var avg = (SKILLS.reduce(function (t, k) { return t + Number(r.ratings[k] || 0); }, 0) / SKILLS.length).toFixed(1);
    return '<div class="card" style="margin-bottom:12px"><div class="card-head"><div style="display:flex;gap:10px;align-items:center"><div class="pic">' + initials(p ? p.name : '?') + '</div><div><h3>' + (showName && p ? esc(p.name) + ' · ' : '') + 'Development report</h3>' +
      '<div class="small muted">' + fmtLong(r.date) + ' · ' + esc(coachName(r.coachId)) + (p ? ' · ' + esc(p.squad) : '') + '</div></div></div><span class="badge b-info">Avg ' + avg + '/10</span></div>' +
      '<div class="bars">' + SKILLS.map(function (k) { var v = Number(r.ratings[k] || 0); return '<div class="bar-row"><span>' + k + '</span><div class="bar' + (v < 6 ? ' low' : '') + '"><i style="width:' + (v * 10) + '%"></i></div><span class="score">' + v + '</span></div>'; }).join('') + '</div>' +
      (r.notes ? '<div class="note"><b>Coach notes</b>' + esc(r.notes) + '</div>' : '') + (r.goals ? '<div class="note"><b>Next goal</b>' + esc(r.goals) + '</div>' : '') + '</div>';
  }
  function attendanceSummaryCard(pid) {
    var a = attendanceStats(pid);
    return '<div class="card"><div class="card-head"><h2>Attendance</h2><span class="badge ' + (a.pct >= 85 ? 'b-ok' : a.pct >= 70 ? 'b-warn' : 'b-bad') + '">' + a.pct + '%</span></div>' +
      '<div class="progress" aria-hidden="true"><i style="width:' + a.pct + '%"></i></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><span class="badge b-ok">' + a.present + ' present</span><span class="badge b-warn">' + a.late + ' late</span><span class="badge b-bad">' + a.absent + ' absent</span></div>' +
      '<p class="small muted" style="margin-top:8px">Across ' + a.total + ' recorded sessions.</p></div>';
  }
  function attendanceHistory(pid, limit) {
    var p = player(pid);
    var list = past(function (s) { return s.squad === p.squad; }).slice(0, limit || 12);
    if (!list.length) return '<div class="empty">No past sessions yet.</div>';
    return '<div class="list">' + list.map(function (s) {
      var st = (db.attendance[s.id] || {})[pid];
      return '<div class="item"><div class="grow"><div class="t">' + esc(s.title) + '</div><div class="s">' + fmtDate(s.date) + ' · ' + s.start + '</div></div>' + attBadge(st) + '</div>';
    }).join('') + '</div>';
  }
  function feeBadge(f) { return f.status === 'paid' ? '<span class="badge b-ok">Paid</span>' : '<span class="badge b-bad">Due</span>'; }

  /* ---------------- ADMIN ---------------- */
  var PAGES = {};
  PAGES['admin:home'] = function () {
    var collected = 0, outstanding = 0;
    db.fees.forEach(function (f) { if (f.status === 'paid') collected += f.amount; else outstanding += f.amount; });
    var dueCount = db.fees.filter(function (f) { return f.status !== 'paid'; }).length;
    var next = upcoming().slice(0, 3);
    return pageHead('Admin dashboard', 'Club overview for ' + fmtLong(TODAY_ISO)) +
      '<div class="grid stats">' + stat('Players', db.players.length, SQUADS.map(function (s) { return squadPlayers(s).length + ' ' + s; }).join(' · ')) +
      stat('Coaches', db.coaches.length, 'Across ' + SQUADS.length + ' squads') +
      stat('Attendance', clubAttendance() + '%', 'All recorded sessions', 'accent') +
      stat('Fees collected', rand(collected), rand(outstanding) + ' outstanding (' + dueCount + ')', 'gold') + '</div>' +
      '<div class="section"><div class="card-head"><h2>Manage</h2></div><div class="quick">' +
      [['people', 'users', 'Players & coaches'], ['schedule', 'calendar', 'Schedules'], ['fees', 'money', 'Fees & payments'], ['announcements', 'megaphone', 'Announcements']].map(function (q) {
        return '<button data-action="nav" data-page="' + q[0] + '"><span class="ico">' + icon(q[1]) + '</span>' + q[2] + '</button>';
      }).join('') + '</div></div>' +
      '<div class="two-col section"><section class="card"><div class="card-head"><h2>Next sessions</h2><button class="btn btn-sm btn-ghost" data-action="nav" data-page="schedule">View all</button></div><div class="list">' +
      (next.map(function (s) { return sessionItem(s); }).join('') || '<div class="empty">No upcoming sessions.</div>') + '</div></section>' +
      '<section class="card"><div class="card-head"><h2>Recent announcements</h2><button class="btn btn-sm btn-ghost" data-action="nav" data-page="announcements">Manage</button></div>' + announceList(announcementsFor(), 3) + '</section></div>';
  };

  PAGES['admin:people'] = function () {
    var q = ui.playerQuery.toLowerCase();
    var players = db.players.filter(function (p) {
      return (ui.playerSquad === 'all' || p.squad === ui.playerSquad) && (!q || (p.name + ' ' + p.parent + ' ' + p.position).toLowerCase().indexOf(q) >= 0);
    });
    var cq = ui.coachQuery.toLowerCase();
    var coaches = db.coaches.filter(function (c) { return !cq || (c.name + ' ' + c.speciality + ' ' + c.squads.join(' ')).toLowerCase().indexOf(cq) >= 0; });
    var tab = ui.peopleTab;
    var html = pageHead('Players & coaches', db.players.length + ' players · ' + db.coaches.length + ' coaches',
      '<button class="btn btn-primary" data-action="' + (tab === 'players' ? 'add-player' : 'add-coach') + '">' + icon('plus') + 'Add ' + (tab === 'players' ? 'player' : 'coach') + '</button>') +
      '<div class="tabs" role="tablist"><button role="tab" data-action="peopletab" data-tab="players" aria-selected="' + (tab === 'players') + '">Players (' + db.players.length + ')</button><button role="tab" data-action="peopletab" data-tab="coaches" aria-selected="' + (tab === 'coaches') + '">Coaches (' + db.coaches.length + ')</button></div>';
    if (tab === 'players') {
      html += '<div class="search"><input type="search" id="player-search" placeholder="Search players, parents or positions" value="' + esc(ui.playerQuery) + '" aria-label="Search players"><select id="player-squad" aria-label="Filter by squad"><option value="all">All squads</option>' +
        SQUADS.map(function (s) { return '<option' + (ui.playerSquad === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></div>' +
        '<section class="card"><div class="list">' + (players.map(function (p) {
          var a = attendanceStats(p.id);
          return '<div class="item"><div class="pic">' + initials(p.name) + '</div><div class="grow"><div class="t">' + esc(p.name) + '</div>' +
            '<div class="s">#' + esc(p.number) + ' · ' + esc(p.squad) + ' · ' + esc(p.position) + '</div><div class="s">Parent: ' + esc(p.parent) + '</div></div><div class="fee-act"><span class="badge ' + (a.pct >= 85 ? 'b-ok' : 'b-warn') + '">' + a.pct + '%</span>' +
            '<div style="margin-top:4px"><button class="btn btn-sm btn-ghost" data-action="nav" data-page="reports/' + p.id + '">Reports</button></div></div></div>';
        }).join('') || '<div class="empty">No players match your search.</div>') + '</div></section>';
    } else {
      html += '<div class="search"><input type="search" id="coach-search" placeholder="Search coaches or specialities" value="' + esc(ui.coachQuery) + '" aria-label="Search coaches"></div>' +
        '<section class="card"><div class="list">' + (coaches.map(function (c) {
          return '<div class="item"><div class="pic">' + initials(c.name) + '</div><div class="grow"><div class="t">' + esc(c.name) + '</div><div class="s">' + esc(c.speciality) + ' · ' + esc(c.phone) + '</div></div><div style="display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end">' +
            c.squads.map(function (s) { return '<span class="badge b-info">' + esc(s) + '</span>'; }).join('') + '</div></div>';
        }).join('') || '<div class="empty">No coaches match your search.</div>') + '</div></section>';
    }
    return html;
  };

  /* ---------------- schedule (shared) ---------------- */
  function scheduleScope() {
    if (role === 'coach') { var cid = ROLES.coach.coachId; return function (s) { return s.coachId === cid; }; }
    if (role === 'player' || role === 'parent') { var p = player(ROLES[role].playerId); return function (s) { return s.squad === p.squad; }; }
    return null;
  }
  function schedulePage(r) {
    var canEdit = role === 'admin' || role === 'coach';
    var scope = scheduleScope();
    var start = addDays(mondayOf(TODAY), ui.weekOffset * 7), end = addDays(start, 6);
    var list = db.sessions.filter(function (s) { var d = parseISO(s.date); return d >= start && d <= end && (!scope || scope(s)); })
      .sort(function (a, b) { return (a.date + a.start).localeCompare(b.date + b.start); });
    var title = role === 'admin' ? 'Training schedule' : role === 'coach' ? 'My sessions' : 'Training schedule';
    var html = pageHead(title, fmtDate(iso(start)) + ' – ' + fmtDate(iso(end)), canEdit ? '<button class="btn btn-primary" data-action="add-session">' + icon('plus') + 'Add session</button>' : '') +
      '<div style="display:flex;gap:8px;align-items:center;margin-bottom:6px;flex-wrap:wrap"><button class="btn btn-sm btn-ghost" data-action="week" data-dir="-1">‹ Previous</button>' +
      '<button class="btn btn-sm btn-ghost" data-action="week" data-dir="0">This week</button><button class="btn btn-sm btn-ghost" data-action="week" data-dir="1">Next ›</button>' +
      '<span class="small muted" style="margin-left:auto">' + list.length + ' session' + (list.length === 1 ? '' : 's') + '</span></div>';
    if (!list.length) html += '<section class="card"><div class="empty">No sessions this week.</div></section>';
    for (var i = 0; i < 7; i++) {
      var day = iso(addDays(start, i));
      var ds = list.filter(function (s) { return s.date === day; });
      if (!ds.length) continue;
      html += '<div class="day-group"><h3>' + (day === TODAY_ISO ? 'Today · ' : '') + fmtDate(day) + '</h3><section class="card"><div class="list">' + ds.map(function (s) {
        var taken = !!db.attendance[s.id];
        var act = '';
        if (canEdit && s.date <= TODAY_ISO) act = '<button class="btn btn-sm ' + (taken ? 'btn-ghost' : 'btn-gold') + '" data-action="roll" data-id="' + s.id + '">' + (taken ? 'Edit attendance' : 'Take attendance') + '</button>';
        else if (canEdit) act = '<span class="badge b-neutral">Upcoming</span>';
        else act = s.date < TODAY_ISO ? attBadge((db.attendance[s.id] || {})[ROLES[role].playerId]) : '<span class="badge b-info">Upcoming</span>';
        return sessionItem(s, act);
      }).join('') + '</div></section></div>';
    }
    return html;
  }
  PAGES.schedule = schedulePage;

  /* ---------------- attendance ---------------- */
  function coachSessions() { var cid = ROLES.coach.coachId; return function (s) { return s.coachId === cid; }; }
  PAGES['coach:attendance'] = function (r) {
    if (r.arg || ui.roll) return rollCall(r.arg || ui.roll);
    var recent = past(coachSessions()).slice(0, 8);
    var todayS = db.sessions.filter(function (s) { return s.date === TODAY_ISO && coachSessions()(s); });
    return pageHead('Attendance', 'Pick a session to take or update the roll-call') +
      (todayS.length ? '<section class="card"><div class="card-head"><h2>Today</h2></div><div class="list">' + todayS.map(function (s) { return sessionItem(s, '<button class="btn btn-sm btn-gold" data-action="roll" data-id="' + s.id + '">' + (db.attendance[s.id] ? 'Edit' : 'Take') + ' attendance</button>'); }).join('') + '</div></section>' : '') +
      '<section class="card section"><div class="card-head"><h2>Recent sessions</h2></div><div class="list">' + recent.map(function (s) {
        var rec = db.attendance[s.id];
        var summary = rec ? Object.keys(rec).filter(function (k) { return rec[k] !== 'absent'; }).length + '/' + Object.keys(rec).length + ' in' : 'Not taken';
        return sessionItem(s, '<div style="text-align:right"><div class="small muted">' + summary + '</div><button class="btn btn-sm ' + (rec ? 'btn-ghost' : 'btn-gold') + '" data-action="roll" data-id="' + s.id + '">' + (rec ? 'Edit' : 'Take') + '</button></div>');
      }).join('') + '</div></section>';
  };
  PAGES['admin:attendance'] = function (r) { return rollCall(r.arg); };
  function rollCall(sid) {
    var s = db.sessions.find(function (x) { return x.id === sid; });
    if (!s) return pageHead('Attendance') + '<section class="card"><div class="empty">Choose a session from the schedule to take attendance.</div><button class="btn btn-primary btn-block" data-action="nav" data-page="schedule">Open schedule</button></section>';
    if (!ui.rollDraft || ui.rollDraft.sid !== sid) {
      var existing = db.attendance[sid] || {};
      var draft = {};
      squadPlayers(s.squad).forEach(function (p) { draft[p.id] = existing[p.id] || 'present'; });
      ui.rollDraft = { sid: sid, rec: draft };
    }
    var rec = ui.rollDraft.rec;
    var counts = { present: 0, late: 0, absent: 0 };
    Object.keys(rec).forEach(function (k) { counts[rec[k]]++; });
    var back = role === 'admin' ? 'schedule' : 'attendance';
    return pageHead('Roll-call · ' + esc(s.squad), esc(s.title) + ' · ' + fmtDate(s.date) + ' · ' + s.start, '<button class="btn btn-ghost btn-sm" data-action="nav" data-page="' + back + '">Back</button>') +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px"><span class="badge b-ok">' + counts.present + ' present</span><span class="badge b-warn">' + counts.late + ' late</span><span class="badge b-bad">' + counts.absent + ' absent</span>' +
      '<button class="btn btn-sm btn-ghost" style="margin-left:auto" data-action="all-present">Mark all present</button></div>' +
      '<section class="card roll"><div class="list">' + squadPlayers(s.squad).map(function (p) {
        var st = rec[p.id];
        return '<div class="item"><div class="pic">' + initials(p.name) + '</div><div class="grow"><div class="t">' + esc(p.name) + '</div><div class="s">#' + esc(p.number) + ' · ' + esc(p.position) + '</div></div>' +
          '<div class="seg3" role="group" aria-label="Attendance for ' + esc(p.name) + '">' + ['present', 'late', 'absent'].map(function (k) {
            return '<button data-action="mark" data-pid="' + p.id + '" data-st="' + k + '" class="' + (st === k ? 'on-' + k : '') + '" aria-pressed="' + (st === k) + '">' + k[0].toUpperCase() + k.slice(1) + '</button>';
          }).join('') + '</div></div>';
      }).join('') + '</div></section>' +
      '<div style="position:sticky;bottom:calc(var(--nav-h) + 10px);margin-top:14px"><button class="btn btn-primary btn-block" data-action="save-roll">Save attendance</button></div>';
  }
  function personalAttendancePage() {
    var pid = ROLES[role].playerId, p = player(pid);
    return pageHead(role === 'parent' ? esc(p.name) + '’s attendance' : 'My attendance', esc(p.squad) + ' · ' + esc(p.position)) +
      attendanceSummaryCard(pid) + '<section class="card section"><div class="card-head"><h2>Session history</h2></div>' + attendanceHistory(pid, 20) + '</section>';
  }
  PAGES['player:attendance'] = personalAttendancePage;
  PAGES['parent:attendance'] = personalAttendancePage;

  /* ---------------- squads (coach) ---------------- */
  PAGES['coach:squad'] = function () {
    var c = coach(ROLES.coach.coachId);
    return pageHead('My squads', c.squads.join(' and ')) + c.squads.map(function (sq) {
      return '<section class="card section"><div class="card-head"><h2>' + sq + '</h2><span class="small muted">' + squadPlayers(sq).length + ' players</span></div><div class="list">' + squadPlayers(sq).map(function (p) {
        var a = attendanceStats(p.id);
        return '<div class="item"><div class="pic">' + initials(p.name) + '</div><div class="grow"><div class="t">' + esc(p.name) + '</div><div class="s">#' + esc(p.number) + ' · ' + esc(p.position) + ' · ' + a.pct + '% attendance</div></div>' +
          '<button class="btn btn-sm btn-ghost" data-action="add-report" data-pid="' + p.id + '">Add report</button></div>';
      }).join('') + '</div></section>';
    }).join('');
  };

  /* ---------------- reports ---------------- */
  function reportsManagePage(r) {
    var sel = r.arg || ui.reportPlayer || 'all';
    var list = reportsFor(sel === 'all' ? null : sel);
    if (role === 'coach') {
      var sq = coach(ROLES.coach.coachId).squads;
      list = list.filter(function (x) { var p = player(x.playerId); return p && sq.indexOf(p.squad) >= 0; });
    }
    var options = db.players.filter(function (p) { return role !== 'coach' || coach(ROLES.coach.coachId).squads.indexOf(p.squad) >= 0; });
    return pageHead('Performance & development', list.length + ' report' + (list.length === 1 ? '' : 's'), '<button class="btn btn-primary" data-action="add-report">' + icon('plus') + 'Add report</button>') +
      '<div class="search"><select id="report-player" aria-label="Filter reports by player"><option value="all">All players</option>' + options.map(function (p) { return '<option value="' + p.id + '"' + (sel === p.id ? ' selected' : '') + '>' + esc(p.name) + ' (' + p.squad + ')</option>'; }).join('') + '</select></div>' +
      (list.map(function (x) { return reportCard(x, true); }).join('') || '<section class="card"><div class="empty">No reports yet for this player.</div></section>');
  }
  PAGES['admin:reports'] = reportsManagePage;
  PAGES['coach:reports'] = reportsManagePage;
  function personalReportsPage() {
    var pid = ROLES[role].playerId, p = player(pid);
    var list = reportsFor(pid);
    return pageHead(role === 'parent' ? esc(p.name) + '’s development' : 'My development', 'Performance and development reports from the coaches') +
      (list.map(function (x) { return reportCard(x, false); }).join('') || '<section class="card"><div class="empty">No reports yet.</div></section>');
  }
  PAGES['player:reports'] = personalReportsPage;
  PAGES['parent:reports'] = personalReportsPage;

  /* ---------------- fees ---------------- */
  PAGES['admin:fees'] = function () {
    var collected = 0, outstanding = 0;
    db.fees.forEach(function (f) { if (f.status === 'paid') collected += f.amount; else outstanding += f.amount; });
    var pct = collected + outstanding ? Math.round(collected / (collected + outstanding) * 100) : 0;
    var rows = db.fees.filter(function (f) { return ui.feeFilter === 'all' || f.status === ui.feeFilter; })
      .sort(function (a, b) { return b.month.localeCompare(a.month) || (player(a.playerId).name).localeCompare(player(b.playerId).name); });
    return pageHead('Fees & payments', 'Monthly club fees in rand', '') +
      '<div class="grid stats" style="grid-template-columns:1fr 1fr">' + stat('Collected', rand(collected), pct + '% of billed fees', 'accent') + stat('Outstanding', rand(outstanding), db.fees.filter(function (f) { return f.status !== 'paid'; }).length + ' unpaid fees', 'gold') + '</div>' +
      '<div class="search section"><div class="seg" role="group" aria-label="Filter fees">' + [['all', 'All'], ['due', 'Due'], ['paid', 'Paid']].map(function (f) { return '<button data-action="feefilter" data-f="' + f[0] + '" aria-pressed="' + (ui.feeFilter === f[0]) + '">' + f[1] + '</button>'; }).join('') + '</div></div>' +
      '<section class="card"><div class="list">' + (rows.map(function (f) {
        var p = player(f.playerId);
        return '<div class="item fee-item"><div class="pic">' + initials(p.name) + '</div><div class="grow"><div class="t">' + esc(p.name) + '</div><div class="s">' + esc(p.squad) + ' · ' + monthLabel(f.month) + ' · <b>' + rand(f.amount) + '</b></div>' +
          (f.paidOn ? '<div class="s">Paid ' + fmtDate(f.paidOn) + ' by ' + esc(f.method || 'EFT') + '</div>' : '') + '</div>' +
          '<div class="fee-act">' + feeBadge(f) + (f.status === 'paid' ? '<button class="btn btn-sm btn-ghost" data-action="undo-fee" data-id="' + f.id + '">Undo</button>' : '<button class="btn btn-sm btn-primary" data-action="record-fee" data-id="' + f.id + '">Record payment</button>') + '</div></div>';
      }).join('') || '<div class="empty">No fees in this view.</div>') + '</div></section>';
  };
  PAGES['parent:fees'] = function () {
    var pid = ROLES.parent.playerId, p = player(pid);
    var fees = db.fees.filter(function (f) { return f.playerId === pid; }).sort(function (a, b) { return b.month.localeCompare(a.month); });
    var due = fees.filter(function (f) { return f.status !== 'paid'; }).reduce(function (t, f) { return t + f.amount; }, 0);
    return pageHead('Fee statements', esc(p.name) + ' · ' + esc(p.squad)) +
      '<div class="grid stats" style="grid-template-columns:1fr 1fr">' + stat('Outstanding', rand(due), due ? 'Please pay by EFT' : 'All up to date', due ? 'gold' : 'accent') +
      stat('Paid this season', rand(fees.filter(function (f) { return f.status === 'paid'; }).reduce(function (t, f) { return t + f.amount; }, 0)), fees.filter(function (f) { return f.status === 'paid'; }).length + ' payments') + '</div>' +
      '<section class="card section"><div class="list">' + fees.map(function (f) {
        return '<div class="item"><div class="grow"><div class="t">' + monthLabel(f.month) + ' fee</div><div class="s">' + rand(f.amount) + (f.paidOn ? ' · paid ' + fmtDate(f.paidOn) + ' by ' + esc(f.method || 'EFT') : ' · due by the 7th') + '</div></div>' + feeBadge(f) +
          (f.status !== 'paid' ? '<button class="btn btn-sm btn-gold" data-action="pay-fee" data-id="' + f.id + '">Mark EFT / Pay demo</button>' : '') + '</div>';
      }).join('') + '</div></section>' +
      '<div class="demo-note section"><span aria-hidden="true">ℹ️</span><div>Demo only: the pay button marks the fee as paid in this browser. No real payment is made.</div></div>';
  };

  /* ---------------- announcements ---------------- */
  function announcementsPage() {
    var canPost = role === 'admin' || role === 'coach';
    var aud = null;
    if (role === 'player' || role === 'parent') { var p = player(ROLES[role].playerId); aud = [p.squad, role === 'parent' ? 'Parents' : 'Players']; }
    var list = announcementsFor(aud);
    return pageHead('Announcements', list.length + ' club notice' + (list.length === 1 ? '' : 's'), canPost ? '<button class="btn btn-primary" data-action="add-announce">' + icon('plus') + 'New announcement</button>' : '') +
      '<section class="card">' + announceList(list) + '</section>';
  }
  PAGES.announcements = announcementsPage;

  /* ---------------- COACH home ---------------- */
  PAGES['coach:home'] = function () {
    var c = coach(ROLES.coach.coachId);
    var next = upcoming(coachSessions());
    var squadCount = db.players.filter(function (p) { return c.squads.indexOf(p.squad) >= 0; }).length;
    var pending = past(coachSessions()).filter(function (s) { return !db.attendance[s.id]; }).length;
    var todayS = db.sessions.filter(function (s) { return s.date === TODAY_ISO && coachSessions()(s); });
    var rollTarget = todayS[0] || past(coachSessions())[0];
    return pageHead('Hi, ' + esc(c.name.split(' ')[0]), esc(c.speciality) + ' · ' + c.squads.join(' & ')) +
      '<div class="grid stats" style="grid-template-columns:repeat(3,1fr)">' + stat('My players', squadCount, c.squads.join(' · ')) + stat('Upcoming', next.length, 'sessions') + stat('Roll-calls due', pending, 'past sessions', pending ? 'gold' : '') + '</div>' +
      (rollTarget ? '<section class="card section"><div class="card-head"><h2>' + (rollTarget.date === TODAY_ISO ? 'Today’s session' : 'Last session') + '</h2>' + (db.attendance[rollTarget.id] ? '<span class="badge b-ok">Attendance saved</span>' : '<span class="badge b-warn">Attendance not taken</span>') + '</div><div class="list">' +
        sessionItem(rollTarget, '<button class="btn btn-sm btn-gold" data-action="roll" data-id="' + rollTarget.id + '">' + (db.attendance[rollTarget.id] ? 'Edit' : 'Take') + ' attendance</button>') + '</div></section>' : '') +
      '<section class="card section"><div class="card-head"><h2>Upcoming training</h2><button class="btn btn-sm btn-ghost" data-action="nav" data-page="schedule">Schedule</button></div><div class="list">' +
      (next.slice(0, 4).map(function (s) { return sessionItem(s); }).join('') || '<div class="empty">No upcoming sessions.</div>') + '</div></section>' +
      '<div class="quick section"><button data-action="nav" data-page="attendance">' + icon('check') + 'Attendance</button><button data-action="add-report">' + icon('plus') + 'Add report</button><button data-action="nav" data-page="squad">' + icon('users') + 'My squads</button><button data-action="add-session">' + icon('calendar') + 'Add session</button></div>' +
      '<section class="card section"><div class="card-head"><h2>Latest reports</h2><button class="btn btn-sm btn-ghost" data-action="nav" data-page="reports">All</button></div>' +
      (reportsFor().filter(function (r) { return c.squads.indexOf((player(r.playerId) || {}).squad) >= 0; }).slice(0, 2).map(function (r) { return reportCard(r, true); }).join('') || '<div class="empty">No reports yet.</div>') + '</section>';
  };

  /* ---------------- PLAYER home ---------------- */
  PAGES['player:home'] = function () {
    var p = player(ROLES.player.playerId);
    var next = upcoming(function (s) { return s.squad === p.squad; });
    var a = attendanceStats(p.id);
    var latest = reportsFor(p.id)[0];
    return pageHead('Hi, ' + esc(p.name.split(' ')[0]), esc(p.squad) + ' · ' + esc(p.position) + ' · #' + esc(p.number)) +
      '<div class="grid stats" style="grid-template-columns:repeat(3,1fr)">' + stat('Attendance', a.pct + '%', a.total + ' sessions', 'accent') + stat('Next session', next[0] ? relDay(next[0].date) : '—', next[0] ? next[0].start : '') +
      stat('Latest avg', latest ? (SKILLS.reduce(function (t, k) { return t + latest.ratings[k]; }, 0) / 4).toFixed(1) + '/10' : '—', 'development', 'gold') + '</div>' +
      '<section class="card section"><div class="card-head"><h2>Upcoming training</h2><button class="btn btn-sm btn-ghost" data-action="nav" data-page="schedule">Full schedule</button></div><div class="list">' +
      (next.slice(0, 3).map(function (s) { return sessionItem(s); }).join('') || '<div class="empty">No upcoming sessions.</div>') + '</div></section>' +
      '<div class="section">' + attendanceSummaryCard(p.id) + '</div>' +
      '<div class="section"><div class="card-head"><h2>Latest development report</h2><button class="btn btn-sm btn-ghost" data-action="nav" data-page="reports">All reports</button></div>' + (latest ? reportCard(latest, false) : '<section class="card"><div class="empty">No reports yet.</div></section>') + '</div>' +
      '<section class="card section"><div class="card-head"><h2>Announcements</h2><button class="btn btn-sm btn-ghost" data-action="nav" data-page="announcements">All</button></div>' + announceList(announcementsFor([p.squad, 'Players']), 3) + '</section>';
  };

  /* ---------------- PARENT home ---------------- */
  PAGES['parent:home'] = function () {
    var p = player(ROLES.parent.playerId);
    var next = upcoming(function (s) { return s.squad === p.squad; });
    var latest = reportsFor(p.id)[0];
    var fees = db.fees.filter(function (f) { return f.playerId === p.id; });
    var due = fees.filter(function (f) { return f.status !== 'paid'; });
    var dueAmt = due.reduce(function (t, f) { return t + f.amount; }, 0);
    var a = attendanceStats(p.id);
    return pageHead('Hi, ' + esc(ROLES.parent.name.split(' ')[0]), 'Following ' + esc(p.name) + ' · ' + esc(p.squad)) +
      '<section class="card" style="display:flex;gap:12px;align-items:center"><div class="pic" style="width:52px;height:52px;font-size:1rem">' + initials(p.name) + '</div><div class="grow"><h2>' + esc(p.name) + '</h2><div class="small muted">' + esc(p.squad) + ' · ' + esc(p.position) + ' · #' + esc(p.number) + '</div></div>' +
      '<div style="text-align:right"><span class="badge ' + (a.pct >= 85 ? 'b-ok' : 'b-warn') + '">' + a.pct + '% attendance</span><div style="margin-top:4px">' + (dueAmt ? '<span class="badge b-bad">' + rand(dueAmt) + ' due</span>' : '<span class="badge b-ok">Fees paid</span>') + '</div></div></section>' +
      '<section class="card section"><div class="card-head"><h2>' + esc(p.name.split(' ')[0]) + '’s schedule</h2><button class="btn btn-sm btn-ghost" data-action="nav" data-page="schedule">Full schedule</button></div><div class="list">' +
      (next.slice(0, 3).map(function (s) { return sessionItem(s); }).join('') || '<div class="empty">No upcoming sessions.</div>') + '</div></section>' +
      '<section class="card section"><div class="card-head"><h2>Attendance record</h2><button class="btn btn-sm btn-ghost" data-action="nav" data-page="attendance">History</button></div>' + attendanceHistory(p.id, 4) + '</section>' +
      '<div class="section"><div class="card-head"><h2>Latest development report</h2><button class="btn btn-sm btn-ghost" data-action="nav" data-page="reports">All reports</button></div>' + (latest ? reportCard(latest, false) : '<section class="card"><div class="empty">No reports yet.</div></section>') + '</div>' +
      '<section class="card section"><div class="card-head"><h2>Fees</h2><button class="btn btn-sm btn-ghost" data-action="nav" data-page="fees">Statements</button></div><div class="list">' +
      fees.sort(function (x, y) { return y.month.localeCompare(x.month); }).map(function (f) {
        return '<div class="item"><div class="grow"><div class="t">' + monthLabel(f.month) + '</div><div class="s">' + rand(f.amount) + '</div></div>' + feeBadge(f) + (f.status !== 'paid' ? '<button class="btn btn-sm btn-gold" data-action="pay-fee" data-id="' + f.id + '">Mark EFT / Pay demo</button>' : '') + '</div>';
      }).join('') + '</div></section>' +
      '<section class="card section"><div class="card-head"><h2>Announcements</h2></div>' + announceList(announcementsFor([p.squad, 'Parents']), 3) + '</section>';
  };

  /* ---------------- modals ---------------- */
  function modal(title, bodyHtml) {
    closeModal();
    var o = document.createElement('div');
    o.className = 'overlay'; o.id = 'overlay';
    o.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><div class="card-head"><h2>' + title + '</h2><button class="btn btn-sm btn-ghost" data-action="close-modal" aria-label="Close">✕</button></div>' + bodyHtml + '</div>';
    document.body.appendChild(o);
    var f = o.querySelector('input,select,textarea'); if (f) setTimeout(function () { f.focus(); }, 50);
  }
  function closeModal() { var o = document.getElementById('overlay'); if (o) o.remove(); }
  function squadOptions(sel) { return SQUADS.map(function (s) { return '<option' + (s === sel ? ' selected' : '') + '>' + s + '</option>'; }).join(''); }
  function actions(label) { return '<div class="modal-actions"><button type="button" class="btn btn-ghost" data-action="close-modal">Cancel</button><button type="submit" class="btn btn-primary">' + label + '</button></div>'; }

  function addPlayerModal() {
    modal('Add player', '<form data-form="add-player"><div class="field"><label for="ap-name">Player name</label><input id="ap-name" name="name" required placeholder="e.g. Karabo Motaung"></div>' +
      '<div class="row2"><div class="field"><label for="ap-squad">Squad</label><select id="ap-squad" name="squad">' + squadOptions('U15') + '</select></div>' +
      '<div class="field"><label for="ap-pos">Position</label><select id="ap-pos" name="position"><option>Goalkeeper</option><option>Defender</option><option selected>Midfielder</option><option>Winger</option><option>Striker</option></select></div></div>' +
      '<div class="row2"><div class="field"><label for="ap-parent">Parent / guardian</label><input id="ap-parent" name="parent" placeholder="Parent name"></div>' +
      '<div class="field"><label for="ap-num">Shirt number</label><input id="ap-num" name="number" type="number" min="1" max="99" value="12"></div></div>' + actions('Add player') + '</form>');
  }
  function addCoachModal() {
    modal('Add coach', '<form data-form="add-coach"><div class="field"><label for="ac-name">Coach name</label><input id="ac-name" name="name" required placeholder="e.g. Sizwe Mabaso"></div>' +
      '<div class="field"><label for="ac-spec">Speciality</label><input id="ac-spec" name="speciality" placeholder="e.g. Assistant coach"></div>' +
      '<div class="field"><label>Squads</label><div style="display:flex;gap:12px;flex-wrap:wrap">' + SQUADS.map(function (s) { return '<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" name="squads" value="' + s + '" style="width:20px;height:20px"> ' + s + '</label>'; }).join('') + '</div></div>' +
      '<div class="field"><label for="ac-phone">Phone</label><input id="ac-phone" name="phone" type="tel" placeholder="08x xxx xxxx"></div>' + actions('Add coach') + '</form>');
  }
  function addSessionModal() {
    var def = role === 'coach' ? ROLES.coach.coachId : 'c1';
    modal('Add training session', '<form data-form="add-session"><div class="field"><label for="as-title">Session title</label><input id="as-title" name="title" required placeholder="e.g. Finishing practice"></div>' +
      '<div class="row2"><div class="field"><label for="as-date">Date</label><input id="as-date" name="date" type="date" required value="' + TODAY_ISO + '"></div>' +
      '<div class="field"><label for="as-squad">Squad</label><select id="as-squad" name="squad">' + squadOptions(role === 'coach' ? coach(def).squads[0] : 'U15') + '</select></div></div>' +
      '<div class="row2"><div class="field"><label for="as-start">Start</label><input id="as-start" name="start" type="time" value="16:00" required></div>' +
      '<div class="field"><label for="as-end">End</label><input id="as-end" name="end" type="time" value="17:30" required></div></div>' +
      '<div class="row2"><div class="field"><label for="as-coach">Coach</label><select id="as-coach" name="coachId">' + db.coaches.map(function (c) { return '<option value="' + c.id + '"' + (c.id === def ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label for="as-venue">Venue</label><input id="as-venue" name="venue" value="Field A"></div></div>' + actions('Add session') + '</form>');
  }
  function addReportModal(pid) {
    var options = db.players.filter(function (p) { return role !== 'coach' || coach(ROLES.coach.coachId).squads.indexOf(p.squad) >= 0; });
    modal('Add development report', '<form data-form="add-report"><div class="field"><label for="ar-player">Player</label><select id="ar-player" name="playerId">' + options.map(function (p) { return '<option value="' + p.id + '"' + (p.id === pid ? ' selected' : '') + '>' + esc(p.name) + ' (' + p.squad + ')</option>'; }).join('') + '</select></div>' +
      SKILLS.map(function (k) { return '<div class="range-row"><label for="ar-' + k + '">' + k + '</label><input class="range" id="ar-' + k + '" type="range" name="' + k + '" min="1" max="10" value="7" data-range="' + k + '"><output id="out-' + k + '" style="font-weight:700;text-align:right">7</output></div>'; }).join('') +
      '<div class="field" style="margin-top:10px"><label for="ar-notes">Coach notes</label><textarea id="ar-notes" name="notes" placeholder="Strengths and areas to improve"></textarea></div>' +
      '<div class="field"><label for="ar-goals">Next goal (optional)</label><input id="ar-goals" name="goals" placeholder="e.g. Practise weaker foot"></div>' + actions('Save report') + '</form>');
  }
  function addAnnounceModal() {
    modal('New announcement', '<form data-form="add-announce"><div class="field"><label for="an-title">Title</label><input id="an-title" name="title" required placeholder="e.g. Kit collection"></div>' +
      '<div class="field"><label for="an-body">Message</label><textarea id="an-body" name="body" required placeholder="Write the announcement"></textarea></div>' +
      '<div class="field"><label for="an-aud">Audience</label><select id="an-aud" name="audience"><option>All</option><option>Parents</option><option>Players</option>' + SQUADS.map(function (s) { return '<option>' + s + '</option>'; }).join('') + '</select></div>' +
      actions('Post announcement') + '</form>');
  }
  function recordFeeModal(fid) {
    var f = db.fees.find(function (x) { return x.id === fid; }); if (!f) return;
    var p = player(f.playerId);
    modal('Record payment', '<form data-form="record-fee" data-id="' + fid + '"><p style="margin-bottom:12px"><b>' + esc(p.name) + '</b> · ' + monthLabel(f.month) + ' · ' + rand(f.amount) + '</p>' +
      '<div class="row2"><div class="field"><label for="rf-method">Method</label><select id="rf-method" name="method"><option>EFT</option><option>Cash</option><option>Card</option></select></div>' +
      '<div class="field"><label for="rf-date">Date received</label><input id="rf-date" name="date" type="date" value="' + TODAY_ISO + '"></div></div>' +
      '<p class="small muted">Demo only: no real money moves.</p>' + actions('Mark as paid') + '</form>');
  }
  function payFeeModal(fid) {
    var f = db.fees.find(function (x) { return x.id === fid; }); if (!f) return;
    var p = player(f.playerId);
    modal('Pay by EFT (demo)', '<form data-form="pay-fee" data-id="' + fid + '"><div class="note" style="margin:0 0 12px"><b>Demo banking details</b>MSD Academy · FNB (demo) · Acc 6200 000 0000<br>Reference: <b>' + esc(p.name) + ' ' + monthLabel(f.month) + '</b></div>' +
      '<p><b>' + monthLabel(f.month) + ' fee:</b> ' + rand(f.amount) + '</p><p class="small muted" style="margin-bottom:10px">Press confirm once you’ve made the EFT. This only updates the demo in your browser; no payment is processed.</p>' +
      actions('Confirm EFT payment') + '</form>');
  }
  function resetModal() {
    modal('Reset demo data?', '<p style="margin-bottom:12px">This restores the original sample players, sessions, attendance, reports, fees and announcements. Your changes in this browser will be cleared.</p>' +
      '<div class="modal-actions"><button class="btn btn-ghost" data-action="close-modal">Cancel</button><button class="btn btn-danger" data-action="confirm-reset">Reset demo data</button></div>');
  }

  /* ---------------- toast ---------------- */
  function toast(msg) {
    var box = document.getElementById('toasts');
    box.innerHTML = '';
    var t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
    box.appendChild(t);
    setTimeout(function () { t.remove(); }, 2200);
  }

  /* ---------------- auth helpers ---------------- */
  function signIn(k, msg) {
    role = k;
    try { localStorage.setItem(ROLE_KEY, k); } catch (e) { /* ignore */ }
    if (location.hash !== '#/home') location.hash = '#/home';
    render(); window.scrollTo(0, 0);
    if (msg) toast(msg);
  }
  function signOut() {
    role = null;
    try { localStorage.removeItem(ROLE_KEY); } catch (e) { /* ignore */ }
    ui.rollDraft = null;
    location.hash = '';
    render();
  }

  /* ---------------- events ---------------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-action]');
    if (!t) {
      if (e.target.id === 'overlay') closeModal();
      if (ui.menuOpen && !e.target.closest('#menu')) closeMenu();
      return;
    }
    var a = t.dataset.action;
    if (a !== 'menu' && a !== 'more') closeMenu();
    switch (a) {
      case 'demo': signIn(t.dataset.role, 'Signed in as ' + ROLES[t.dataset.role].label + ' (demo)'); break;
      case 'authtab': ui.authTab = t.dataset.tab; render(); break;
      case 'switch': if (role !== t.dataset.role) { ui.rollDraft = null; signIn(t.dataset.role, 'Now viewing as ' + ROLES[t.dataset.role].label); } break;
      case 'nav': closeModal(); ui.rollDraft = null; if (location.hash === '#/' + t.dataset.page) render(); else go(t.dataset.page); window.scrollTo(0, 0); break;
      case 'menu': case 'more': if (ui.menuOpen) closeMenu(); else openMenu(a); break;
      case 'signout': signOut(); break;
      case 'reset': resetModal(); break;
      case 'confirm-reset': db = seed(); save(); ui.rollDraft = null; closeModal(); render(); toast('Demo data reset'); break;
      case 'close-modal': closeModal(); break;
      case 'peopletab': ui.peopleTab = t.dataset.tab; render(); break;
      case 'add-player': addPlayerModal(); break;
      case 'add-coach': addCoachModal(); break;
      case 'add-session': addSessionModal(); break;
      case 'add-report': addReportModal(t.dataset.pid); break;
      case 'add-announce': addAnnounceModal(); break;
      case 'week': ui.weekOffset = t.dataset.dir === '0' ? 0 : ui.weekOffset + Number(t.dataset.dir); render(); break;
      case 'roll': ui.rollDraft = null; go((role === 'admin' ? 'attendance/' : 'attendance/') + t.dataset.id); break;
      case 'mark': if (ui.rollDraft) { ui.rollDraft.rec[t.dataset.pid] = t.dataset.st; render(); } break;
      case 'all-present': if (ui.rollDraft) { Object.keys(ui.rollDraft.rec).forEach(function (k) { ui.rollDraft.rec[k] = 'present'; }); render(); } break;
      case 'save-roll':
        if (ui.rollDraft) {
          db.attendance[ui.rollDraft.sid] = Object.assign({}, ui.rollDraft.rec);
          save();
          var back = role === 'admin' ? 'schedule' : 'attendance';
          ui.rollDraft = null;
          go(back); toast('Attendance saved');
        }
        break;
      case 'feefilter': ui.feeFilter = t.dataset.f; render(); break;
      case 'record-fee': recordFeeModal(t.dataset.id); break;
      case 'pay-fee': payFeeModal(t.dataset.id); break;
      case 'undo-fee': {
        var f = db.fees.find(function (x) { return x.id === t.dataset.id; });
        if (f) { f.status = 'due'; f.paidOn = null; f.method = null; save(); render(); toast('Marked as due again'); }
        break;
      }
    }
  });

  document.addEventListener('input', function (e) {
    var el = e.target;
    if (el.id === 'player-search') { ui.playerQuery = el.value; rerenderKeepFocus('player-search'); }
    else if (el.id === 'coach-search') { ui.coachQuery = el.value; rerenderKeepFocus('coach-search'); }
    else if (el.dataset && el.dataset.range) { var o = document.getElementById('out-' + el.dataset.range); if (o) o.value = el.value; if (o) o.textContent = el.value; }
  });
  document.addEventListener('change', function (e) {
    var el = e.target;
    if (el.id === 'player-squad') { ui.playerSquad = el.value; render(); }
    if (el.id === 'report-player') { ui.reportPlayer = el.value; go('reports' + (el.value === 'all' ? '' : '/' + el.value)); render(); }
  });
  function rerenderKeepFocus(id) {
    render();
    var el = document.getElementById(id);
    if (el) { el.focus(); var v = el.value; el.value = ''; el.value = v; }
  }

  document.addEventListener('submit', function (e) {
    var f = e.target;
    var kind = f.dataset.form;
    if (!kind) return;
    e.preventDefault();
    var fd = new FormData(f);
    if (kind === 'signin') { signIn(fd.get ? (document.getElementById('li-role').value) : 'admin', 'Signed in (demo)'); return; }
    if (kind === 'register') { var rr = document.getElementById('rg-role').value; signIn(rr, 'Registration received (demo). Welcome!'); return; }
    if (kind === 'add-player') {
      var name = String(fd.get('name') || '').trim(); if (!name) return;
      var sq = fd.get('squad');
      db.players.push({ id: nextId('p'), name: name, squad: sq, position: fd.get('position'), parent: String(fd.get('parent') || '').trim() || '—', number: Number(fd.get('number')) || 0, joined: TODAY_ISO });
      var pid = db.players[db.players.length - 1].id;
      var amt = sq === 'U11' ? 300 : sq === 'U13' ? 350 : 400;
      db.fees.push({ id: nextId('f'), playerId: pid, month: monthKey(TODAY), amount: amt, status: 'due', paidOn: null, method: null });
      save(); closeModal(); ui.peopleTab = 'players'; ui.playerQuery = ''; render(); toast(name + ' added');
    }
    if (kind === 'add-coach') {
      var cn = String(fd.get('name') || '').trim(); if (!cn) return;
      var sqs = fd.getAll('squads');
      db.coaches.push({ id: nextId('c'), name: cn, squads: sqs.length ? sqs : ['—'], speciality: String(fd.get('speciality') || '').trim() || 'Coach', phone: String(fd.get('phone') || '').trim() || '—', email: '' });
      save(); closeModal(); ui.peopleTab = 'coaches'; ui.coachQuery = ''; render(); toast(cn + ' added');
    }
    if (kind === 'add-session') {
      var title = String(fd.get('title') || '').trim(); if (!title) return;
      var date = fd.get('date') || TODAY_ISO;
      db.sessions.push({ id: nextId('s'), date: date, start: fd.get('start'), end: fd.get('end'), squad: fd.get('squad'), coachId: fd.get('coachId'), title: title, venue: String(fd.get('venue') || '').trim() || 'Field A' });
      save(); closeModal();
      ui.weekOffset = Math.round((mondayOf(parseISO(date)) - mondayOf(TODAY)) / (7 * 86400000));
      render(); toast('Session added');
    }
    if (kind === 'add-report') {
      var ratings = {}; SKILLS.forEach(function (k) { ratings[k] = Number(fd.get(k)) || 5; });
      db.reports.push({ id: nextId('r'), playerId: fd.get('playerId'), coachId: role === 'coach' ? ROLES.coach.coachId : 'c1', date: TODAY_ISO, ratings: ratings, notes: String(fd.get('notes') || '').trim(), goals: String(fd.get('goals') || '').trim() });
      save(); closeModal(); render(); toast('Report saved');
    }
    if (kind === 'add-announce') {
      var at = String(fd.get('title') || '').trim(); if (!at) return;
      db.announcements.push({ id: nextId('a'), title: at, body: String(fd.get('body') || '').trim(), audience: fd.get('audience'), author: ROLES[role].name, date: TODAY_ISO });
      save(); closeModal(); render(); toast('Announcement posted');
    }
    if (kind === 'record-fee' || kind === 'pay-fee') {
      var fee = db.fees.find(function (x) { return x.id === f.dataset.id; });
      if (fee) { fee.status = 'paid'; fee.paidOn = (kind === 'record-fee' && fd.get('date')) || TODAY_ISO; fee.method = kind === 'record-fee' ? fd.get('method') : 'EFT'; save(); }
      closeModal(); render(); toast(kind === 'pay-fee' ? 'EFT marked as paid (demo)' : 'Payment recorded');
    }
  });

  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeModal(); closeMenu(); } });
  window.addEventListener('hashchange', function () { ui.rollDraft = route().page === 'attendance' && route().arg ? ui.rollDraft : null; render(); });

  render();
})();
