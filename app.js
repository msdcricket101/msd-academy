/* MSD Academy – clickable mock-up with sample data (client-side only). */
(function () {
  'use strict';

  var KEY = 'msdAcademyDemo.v3';
  var ROLE_KEY = 'msdAcademyDemo.role';
  var PARENT_KEY = 'msdAcademyDemo.parentId';
  var MEDIA_DB = 'msdAcademyDemoMedia';
  var SKILLS = ['Fitness', 'Technique', 'Teamwork', 'Attitude'];
  var SQUADS = ['U11', 'U13', 'U15', 'U17'];
  var POSITIONS = ['Batter', 'Bowler', 'All-rounder', 'Wicket-keeper'];
  var HOW_OUT = ['not out', 'bowled', 'caught', 'lbw', 'run out', 'stumped', 'hit wicket', 'retired'];
  var VIDEO_TAGS = ['Technique', 'Footwork', 'Bowling', 'Fielding', 'Keeping', 'Fitness', 'Match moment'];
  var PACKAGES = [
    { id: 'u11', squad: 'U11', name: 'U11 academy', fee: 300, detail: 'Weekly skills sessions and junior festivals' },
    { id: 'u13', squad: 'U13', name: 'U13 academy', fee: 350, detail: 'Nets, fielding and club fixtures' },
    { id: 'u15', squad: 'U15', name: 'U15 academy', fee: 400, detail: 'League matches and specialist coaching' },
    { id: 'u17', squad: 'U17', name: 'U17 academy', fee: 400, detail: 'Match preparation and conditioning' }
  ];
  var REG_STEPS = ['Parent', 'Player', 'Cricket', 'Medical', 'Package', 'Consent', 'Review'];
  var BOWL_STYLES = ['Right-arm fast', 'Right-arm medium', 'Right-arm off-spin', 'Right-arm leg-spin', 'Left-arm fast', 'Left-arm medium', 'Left-arm orthodox', 'Left-arm wrist-spin', 'Does not bowl'];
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
  function ageOn(dob, on) {
    if (!dob) return null;
    var d = parseISO(dob), ref = on || TODAY;
    var age = ref.getFullYear() - d.getFullYear();
    var m = ref.getMonth() - d.getMonth();
    if (m < 0 || (m === 0 && ref.getDate() < d.getDate())) age--;
    return age;
  }
  function seasonAge(dob) {
    var year = TODAY.getMonth() >= 8 ? TODAY.getFullYear() : TODAY.getFullYear();
    return ageOn(dob, new Date(year, 8, 1));
  }
  function suggestSquad(dob) {
    var age = seasonAge(dob);
    if (age == null) return 'U15';
    if (age <= 11) return 'U11';
    if (age <= 13) return 'U13';
    if (age <= 15) return 'U15';
    return 'U17';
  }
  function packageFor(squad) { return PACKAGES.find(function (p) { return p.squad === squad; }) || PACKAGES[2]; }
  function monthKey(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }
  function monthLabel(k) { var p = k.split('-'); return MON[Number(p[1]) - 1] + ' ' + p[0]; }
  function rand(n) { return 'R' + Math.round(n).toLocaleString('en-ZA').replace(/,/g, ' '); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function initials(n) { return n.split(/\s+/).map(function (w) { return w[0]; }).slice(0, 2).join('').toUpperCase(); }
  function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }
  function oversToBalls(o) {
    var n = Number(o) || 0;
    var whole = Math.floor(n + 1e-9);
    var balls = Math.round((n - whole) * 10);
    if (balls > 5) balls = 5;
    return whole * 6 + balls;
  }
  function ballsToOvers(b) { return Math.floor(b / 6) + (b % 6) / 10; }
  function fmtOvers(o) { return (Number(o) || 0).toFixed(1); }
  function fmtTime(sec) {
    sec = Math.max(0, Math.floor(Number(sec) || 0));
    var m = Math.floor(sec / 60), s = sec % 60;
    return m + ':' + String(s).padStart(2, '0');
  }
  function strikeRate(runs, balls) { return balls ? ((runs / balls) * 100).toFixed(1) : '—'; }
  function batAvg(runs, inns, notOuts) { var d = inns - notOuts; return d > 0 ? (runs / d).toFixed(1) : (inns ? '—' : '—'); }
  function economy(runs, overs) { var balls = oversToBalls(overs); return balls ? (runs / (balls / 6)).toFixed(2) : '—'; }
  function bowlAvg(runs, wkts) { return wkts ? (runs / wkts).toFixed(1) : '—'; }
  function bowlSR(overs, wkts) { var balls = oversToBalls(overs); return wkts ? (balls / wkts).toFixed(1) : '—'; }

  /* ---------------- sample data ---------------- */
  function seed() {
    var mon = mondayOf(TODAY);
    var coaches = [
      { id: 'c1', name: 'Thabo Dlamini', squads: ['U13', 'U15'], speciality: 'Head coach', phone: '082 555 0142', email: 'thabo@msdacademy.example' },
      { id: 'c2', name: 'Ayanda Nkosi', squads: ['U11'], speciality: 'Youth development', phone: '073 555 0198', email: 'ayanda@msdacademy.example' },
      { id: 'c3', name: 'Pieter van Wyk', squads: ['U17'], speciality: 'Fast bowling & conditioning', phone: '061 555 0177', email: 'pieter@msdacademy.example' },
      { id: 'c4', name: 'Lerato Mokoena', squads: ['U13', 'U17'], speciality: 'Wicket-keeping coach', phone: '079 555 0113', email: 'lerato@msdacademy.example' }
    ];
    var P = [
      ['Lethabo Mahlangu', 'U15', 'All-rounder', 'Zanele Mahlangu', 7],
      ['Sipho Ndlovu', 'U15', 'Batter', 'Bongani Ndlovu', 9],
      ['Amahle Khumalo', 'U15', 'Bowler', 'Nomvula Khumalo', 4],
      ['Kagiso Sithole', 'U15', 'Wicket-keeper', 'Tebogo Sithole', 1],
      ['Naledi Radebe', 'U15', 'Batter', 'Dineo Radebe', 11],
      ['Tumelo Molefe', 'U15', 'Bowler', 'Kabelo Molefe', 5],
      ['Kea Modise', 'U13', 'All-rounder', 'Refilwe Modise', 8],
      ['Liam Botha', 'U13', 'Batter', 'Annelie Botha', 10],
      ['Zola Mthembu', 'U13', 'Bowler', 'Sibusiso Mthembu', 3],
      ['Aphiwe Zulu', 'U13', 'Wicket-keeper', 'Nokuthula Zulu', 1],
      ['Ruan Jacobs', 'U17', 'All-rounder', 'Elize Jacobs', 6],
      ['Thando Maseko', 'U17', 'Batter', 'Mbali Maseko', 7],
      ['Owethu Cele', 'U11', 'Batter', 'Sanele Cele', 9],
      ['Mpho Baloyi', 'U11', 'Bowler', 'Tinyiko Baloyi', 2]
    ];
    var players = P.map(function (r, i) {
      return { id: 'p' + (i + 1), name: r[0], squad: r[1], position: r[2], parent: r[3], number: r[4],
        joined: iso(addDays(TODAY, -200 - i * 17)) };
    });
    var template = [
      [0, '16:00', '17:30', 'U11', 'c2', 'Batting basics & fun games', 'Nets B', 'training'],
      [1, '16:00', '17:30', 'U13', 'c1', 'Throw-downs & calling', 'Nets A', 'training'],
      [1, '17:30', '19:00', 'U15', 'c1', 'Batting technique', 'Nets A', 'training'],
      [2, '16:30', '18:00', 'U17', 'c3', 'Fitness & conditioning', 'Track', 'training'],
      [3, '16:00', '17:30', 'U13', 'c1', 'Scenario nets', 'Nets A', 'training'],
      [3, '17:30', '19:00', 'U15', 'c1', 'Fielding & catching', 'Oval', 'training'],
      [4, '16:30', '18:00', 'U17', 'c3', 'Match preparation', 'Oval', 'training'],
      [5, '09:00', '12:00', 'U15', 'c1', 'League match vs Riverside CC', 'Home oval', 'match'],
      [5, '11:00', '12:30', 'U11', 'c2', 'Junior festival', 'Nets B', 'match']
    ];
    var sessions = [], n = 0;
    for (var w = -3; w <= 2; w++) {
      template.forEach(function (t) {
        var d = addDays(mon, w * 7 + t[0]);
        n++;
        sessions.push({ id: 's' + n, date: iso(d), start: t[1], end: t[2], squad: t[3], coachId: t[4], title: t[5], venue: t[6], kind: t[7] });
      });
    }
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
      { id: 'r1', playerId: 'p1', coachId: 'c1', date: iso(addDays(TODAY, -6)), ratings: { Fitness: 7, Technique: 8, Teamwork: 9, Attitude: 9 }, notes: 'Lethabo is reading length earlier and rotating strike well. Next focus: playing the short ball on the back foot without closing the face.', goals: 'Back-foot punch drill, 15 minutes, 3 times a week.' },
      { id: 'r2', playerId: 'p1', coachId: 'c1', date: iso(addDays(TODAY, -48)), ratings: { Fitness: 6, Technique: 7, Teamwork: 8, Attitude: 8 }, notes: 'Good improvement in running between wickets. Needs to call louder when batting with a new partner.', goals: 'Complete the yo-yo running set at every session.' },
      { id: 'r3', playerId: 'p2', coachId: 'c1', date: iso(addDays(TODAY, -9)), ratings: { Fitness: 8, Technique: 7, Teamwork: 6, Attitude: 7 }, notes: 'Clean striker of the ball. Could look to nudge singles more often in the middle overs.', goals: 'Two-run calling drill.' },
      { id: 'r4', playerId: 'p4', coachId: 'c4', date: iso(addDays(TODAY, -12)), ratings: { Fitness: 7, Technique: 8, Teamwork: 8, Attitude: 9 }, notes: 'Confident takes down the leg side. Glove work standing up to the spinners is improving.', goals: 'Work on throwing to the bowler’s end.' },
      { id: 'r5', playerId: 'p7', coachId: 'c1', date: iso(addDays(TODAY, -15)), ratings: { Fitness: 6, Technique: 7, Teamwork: 8, Attitude: 9 }, notes: 'Enthusiastic and coachable. Keep building a still head at the crease.', goals: 'Shadow batting at home.' },
      { id: 'r6', playerId: 'p11', coachId: 'c3', date: iso(addDays(TODAY, -20)), ratings: { Fitness: 9, Technique: 7, Teamwork: 7, Attitude: 8 }, notes: 'Strong engine through a long spell. Improve yorker accuracy at the death.', goals: 'Yorker target practice twice a week.' }
    ];
    var fees = [];
    var months = [monthKey(new Date(TODAY.getFullYear(), TODAY.getMonth() - 1, 1)), monthKey(TODAY)];
    var fid = 0;
    players.forEach(function (p, i) {
      var amount = p.squad === 'U11' ? 300 : p.squad === 'U13' ? 350 : 400;
      months.forEach(function (m, mi) {
        fid++;
        var paid;
        if (p.id === 'p1') paid = mi === 0;
        else paid = mi === 0 ? i % 5 !== 3 : i % 3 === 0;
        fees.push({ id: 'f' + fid, playerId: p.id, month: m, amount: amount, status: paid ? 'paid' : 'due',
          paidOn: paid ? m + '-' + String(3 + (i % 9)).padStart(2, '0') : null, method: paid ? (i % 2 ? 'EFT' : 'Cash') : null });
      });
    });
    var announcements = [
      { id: 'a1', title: 'Holiday training schedule', body: 'Training continues through the school holidays on Tuesdays and Thursdays only. Please confirm attendance with your coach.', audience: 'All', author: 'Naledi Mokoena', date: iso(addDays(TODAY, -1)) },
      { id: 'a2', title: 'Monthly fees reminder', body: 'Monthly fees are due by the 7th. Please use the player name as the EFT reference.', audience: 'Parents', author: 'Naledi Mokoena', date: iso(addDays(TODAY, -4)) },
      { id: 'a3', title: 'U15 league match on Saturday', body: 'First ball at 09:00 at the home oval. Players to arrive by 08:15 in full whites.', audience: 'U15', author: 'Thabo Dlamini', date: iso(addDays(TODAY, -6)) },
      { id: 'a4', title: 'New kit collection', body: 'New training tops can be collected from the club office after Tuesday nets.', audience: 'All', author: 'Naledi Mokoena', date: iso(addDays(TODAY, -10)) }
    ];

    var lastSat = iso(addDays(mon, -2));
    var schoolDay = iso(addDays(TODAY, -9));
    var friendlyDay = iso(addDays(TODAY, -16));
    var u17Match = iso(addDays(TODAY, -23));
    var scorecards = [
      {
        id: 'sc1', date: lastSat, opponent: 'Riverside CC', venue: 'Home oval', competition: 'Club', format: 'T20',
        squad: 'U15', title: 'U15 vs Riverside CC', result: 'MSD won by 18 runs',
        fileName: 'u15-riverside.svg', fileKind: 'image', src: 'assets/scorecards/u15-riverside.svg', mediaId: null,
        notes: 'Club league. Sample scorecard photo stored with the demo.',
        batting: [
          { playerId: 'p1', runs: 42, balls: 31, fours: 5, sixes: 1, howOut: 'caught', notOut: false, catches: 0, stumpings: 0, runOuts: 0 },
          { playerId: 'p2', runs: 28, balls: 22, fours: 3, sixes: 1, howOut: 'bowled', notOut: false, catches: 1, stumpings: 0, runOuts: 0 },
          { playerId: 'p3', runs: 11, balls: 14, fours: 1, sixes: 0, howOut: 'lbw', notOut: false, catches: 0, stumpings: 0, runOuts: 0 },
          { playerId: 'p5', runs: 19, balls: 18, fours: 2, sixes: 0, howOut: 'caught', notOut: false, catches: 0, stumpings: 0, runOuts: 0 },
          { playerId: 'p4', runs: 16, balls: 12, fours: 1, sixes: 0, howOut: 'not out', notOut: true, catches: 1, stumpings: 1, runOuts: 0 },
          { playerId: 'p6', runs: 7, balls: 9, fours: 0, sixes: 0, howOut: 'run out', notOut: false, catches: 0, stumpings: 0, runOuts: 0 }
        ],
        bowling: [
          { playerId: 'p3', overs: 4, maidens: 0, runs: 22, wickets: 2, wides: 1, noBalls: 0 },
          { playerId: 'p6', overs: 4, maidens: 1, runs: 18, wickets: 3, wides: 0, noBalls: 0 },
          { playerId: 'p1', overs: 3, maidens: 0, runs: 21, wickets: 1, wides: 2, noBalls: 0 }
        ],
        extras: 9, total: 132, wickets: 5, overs: 20
      },
      {
        id: 'sc2', date: schoolDay, opponent: 'Northcliff High', venue: 'Away', competition: 'School', format: '25 overs',
        squad: 'U15', title: 'Parkview High vs Northcliff High', result: 'Parkview won by 4 wickets',
        fileName: 'lethabo-school.svg', fileKind: 'image', src: 'assets/scorecards/lethabo-school.svg', mediaId: null,
        notes: 'School match entered so academy stats include games outside the club.',
        batting: [
          { playerId: 'p1', runs: 57, balls: 48, fours: 6, sixes: 2, howOut: 'caught', notOut: false, catches: 1, stumpings: 0, runOuts: 0 }
        ],
        bowling: [
          { playerId: 'p1', overs: 5, maidens: 0, runs: 24, wickets: 2, wides: 1, noBalls: 0 }
        ],
        extras: 8, total: 168, wickets: 6, overs: 25
      },
      {
        id: 'sc3', date: friendlyDay, opponent: 'Eastcliff U13', venue: 'Nets ground', competition: 'Friendly', format: '15 overs',
        squad: 'U13', title: 'MSD U13 vs Eastcliff U13', result: 'MSD won by 7 runs',
        fileName: 'u13-friendly.svg', fileKind: 'image', src: 'assets/scorecards/u13-friendly.svg', mediaId: null,
        notes: 'Midweek friendly.',
        batting: [
          { playerId: 'p8', runs: 34, balls: 27, fours: 4, sixes: 1, howOut: 'caught', notOut: false, catches: 0, stumpings: 0, runOuts: 0 },
          { playerId: 'p7', runs: 21, balls: 19, fours: 2, sixes: 0, howOut: 'bowled', notOut: false, catches: 1, stumpings: 0, runOuts: 0 },
          { playerId: 'p9', runs: 18, balls: 14, fours: 1, sixes: 1, howOut: 'not out', notOut: true, catches: 0, stumpings: 0, runOuts: 0 },
          { playerId: 'p10', runs: 9, balls: 11, fours: 0, sixes: 0, howOut: 'run out', notOut: false, catches: 1, stumpings: 1, runOuts: 0 }
        ],
        bowling: [
          { playerId: 'p9', overs: 3, maidens: 0, runs: 16, wickets: 2, wides: 0, noBalls: 0 },
          { playerId: 'p7', overs: 3, maidens: 0, runs: 19, wickets: 1, wides: 1, noBalls: 0 },
          { playerId: 'p10', overs: 2, maidens: 0, runs: 14, wickets: 0, wides: 0, noBalls: 1 }
        ],
        extras: 6, total: 98, wickets: 4, overs: 15
      },
      {
        id: 'sc4', date: u17Match, opponent: 'Hillcrest CC', venue: 'Away', competition: 'Club', format: 'T20',
        squad: 'U17', title: 'U17 vs Hillcrest CC', result: 'Hillcrest won by 12 runs',
        fileName: '', fileKind: '', src: '', mediaId: null,
        notes: 'Entered from the paper scorecard. No photo attached.',
        batting: [
          { playerId: 'p11', runs: 31, balls: 24, fours: 3, sixes: 1, howOut: 'caught', notOut: false, catches: 1, stumpings: 0, runOuts: 0 },
          { playerId: 'p12', runs: 44, balls: 33, fours: 5, sixes: 1, howOut: 'bowled', notOut: false, catches: 0, stumpings: 0, runOuts: 0 }
        ],
        bowling: [
          { playerId: 'p11', overs: 4, maidens: 0, runs: 27, wickets: 2, wides: 1, noBalls: 0 }
        ],
        extras: 7, total: 121, wickets: 7, overs: 20
      }
    ];

    var slots = [];
    var sid = 0;
    var slotPlan = [
      ['c1', 1, '15:00', '15:45', 350, 'Nets A', 'Batting'],
      ['c1', 2, '15:00', '16:00', 450, 'Nets A', 'All-round skills'],
      ['c1', 4, '14:30', '15:15', 350, 'Nets A', 'Spin bowling'],
      ['c2', 1, '14:30', '15:15', 300, 'Nets B', 'Junior batting'],
      ['c3', 2, '15:30', '16:30', 450, 'Indoor centre', 'Fast bowling'],
      ['c3', 5, '15:00', '15:45', 350, 'Indoor centre', 'Conditioning'],
      ['c4', 3, '15:00', '15:45', 350, 'Nets A', 'Wicket-keeping'],
      ['c1', 8, '15:00', '15:45', 350, 'Nets A', 'Batting'],
      ['c1', 9, '15:00', '16:00', 450, 'Nets A', 'Match awareness'],
      ['c4', 10, '15:00', '15:45', 350, 'Nets A', 'Wicket-keeping']
    ];
    slotPlan.forEach(function (t) {
      sid++;
      slots.push({ id: 'sl' + sid, coachId: t[0], date: iso(addDays(TODAY, t[1])), start: t[2], end: t[3], price: t[4], venue: t[5], focus: t[6] });
    });
    var bookings = [
      { id: 'bk1', slotId: 'sl1', playerId: 'p2', coachId: 'c1', date: iso(addDays(TODAY, 1)), start: '15:00', end: '15:45', price: 350, status: 'booked', paid: true, paidOn: iso(addDays(TODAY, -1)), method: 'Demo card', focus: 'Batting', notes: 'Work on driving through the covers.' },
      { id: 'bk2', slotId: null, playerId: 'p1', coachId: 'c1', date: iso(addDays(TODAY, -5)), start: '15:00', end: '15:45', price: 350, status: 'completed', paid: true, paidOn: iso(addDays(TODAY, -6)), method: 'Demo EFT', focus: 'Batting', notes: 'Back-foot punch session.' },
      { id: 'bk3', slotId: null, playerId: 'p7', coachId: 'c1', date: iso(addDays(TODAY, 3)), start: '16:15', end: '17:00', price: 350, status: 'booked', paid: true, paidOn: TODAY_ISO, method: 'Demo card', focus: 'All-round skills', notes: '' }
    ];

    var videos = [
      {
        id: 'v1', title: 'U15 batting nets – cover drive', playerId: 'p1', squad: 'U15', coachId: 'c1',
        date: iso(addDays(TODAY, -3)), kind: 'training', source: 'file', src: 'assets/videos/u15-batting-nets.mp4',
        poster: 'assets/posters/u15-batting-nets.jpg', fileName: 'u15-batting-nets.mp4', mediaId: null, link: '',
        notes: [
          { id: 'vn1', time: 2.4, tag: 'Footwork', text: 'Head falls to the off side as the front foot lands. Stay taller through the drive.', author: 'Thabo Dlamini', date: iso(addDays(TODAY, -3)) },
          { id: 'vn2', time: 7.1, tag: 'Technique', text: 'Better shape on this ball: full face, high elbow, and a still head.', author: 'Thabo Dlamini', date: iso(addDays(TODAY, -2)) }
        ]
      },
      {
        id: 'v2', title: 'U15 vs Riverside CC – middle overs', playerId: 'p1', squad: 'U15', coachId: 'c1',
        date: lastSat, kind: 'match', source: 'file', src: 'assets/videos/u15-riverside-match.mp4',
        poster: 'assets/posters/u15-riverside-match.jpg', fileName: 'u15-riverside-match.mp4', mediaId: null, link: '',
        notes: [
          { id: 'vn3', time: 4.0, tag: 'Match moment', text: 'Good decision to nurdle the spinner into the gap and keep strike.', author: 'Thabo Dlamini', date: lastSat },
          { id: 'vn4', time: 9.5, tag: 'Bowling', text: 'When you come on, hit the top of off. The first ball drifted onto the pads.', author: 'Thabo Dlamini', date: lastSat }
        ]
      },
      {
        id: 'v3', title: 'U13 fielding drill – catching', playerId: 'p7', squad: 'U13', coachId: 'c1',
        date: iso(addDays(TODAY, -8)), kind: 'training', source: 'file', src: 'assets/videos/u13-fielding.mp4',
        poster: 'assets/posters/u13-fielding.jpg', fileName: 'u13-fielding.mp4', mediaId: null, link: '',
        notes: [
          { id: 'vn5', time: 3.2, tag: 'Fielding', text: 'Watch the ball all the way into the hands. Soft hands on the high catch.', author: 'Thabo Dlamini', date: iso(addDays(TODAY, -8)) }
        ]
      }
    ];

    var parents = [
      { id: 'pa1', name: 'Zanele Mahlangu', email: 'zanele@msdacademy.example', phone: '082 555 0101', playerIds: ['p1'] }
    ];
    var registrations = [
      {
        id: 'reg1', status: 'pending', submitted: iso(addDays(TODAY, -1)), parentId: null, playerId: null,
        parentName: 'Nomsa Dube', parentEmail: 'nomsa.dube@example.com', parentPhone: '073 555 0144', parentRelation: 'Mother',
        playerName: 'Karabo Dube', dob: iso(new Date(TODAY.getFullYear() - 12, 3, 18)), school: 'Parkview Primary',
        squad: 'U13', battingHand: 'Right', battingOrder: 'Middle order', bowlingArm: 'Right', bowlingStyle: 'Right-arm medium', wicketkeeper: false,
        medical: 'Mild asthma. Uses a blue inhaler before hard running.', emergencyName: 'Sipho Dube', emergencyPhone: '082 555 0160', emergencyRelation: 'Father',
        packageId: 'u13', fee: 350, consentData: true, consentMedia: true, consentIndemnity: true
      }
    ];
    return {
      coaches: coaches, players: players, sessions: sessions, attendance: attendance, reports: reports, fees: fees,
      announcements: announcements, scorecards: scorecards, slots: slots, bookings: bookings, videos: videos,
      parents: parents, registrations: registrations, seq: 200
    };
  }

  /* ---------------- media store (browser only) ---------------- */
  var mediaUrls = {};
  function openMediaDb(cb) {
    if (!window.indexedDB) { cb(null); return; }
    var req = indexedDB.open(MEDIA_DB, 1);
    req.onupgradeneeded = function () { req.result.createObjectStore('files'); };
    req.onsuccess = function () { cb(req.result); };
    req.onerror = function () { cb(null); };
  }
  function saveMedia(id, blob, cb) {
    openMediaDb(function (mdb) {
      if (!mdb) { cb && cb(); return; }
      var tx = mdb.transaction('files', 'readwrite');
      tx.objectStore('files').put(blob, id);
      tx.oncomplete = function () { cb && cb(); };
      tx.onerror = function () { cb && cb(); };
    });
  }
  function loadMediaUrl(id, cb) {
    if (!id) { cb(null); return; }
    if (mediaUrls[id]) { cb(mediaUrls[id]); return; }
    openMediaDb(function (mdb) {
      if (!mdb) { cb(null); return; }
      var tx = mdb.transaction('files', 'readonly');
      var req = tx.objectStore('files').get(id);
      req.onsuccess = function () {
        if (!req.result) { cb(null); return; }
        mediaUrls[id] = URL.createObjectURL(req.result);
        cb(mediaUrls[id]);
      };
      req.onerror = function () { cb(null); };
    });
  }
  function clearMedia() {
    Object.keys(mediaUrls).forEach(function (k) { try { URL.revokeObjectURL(mediaUrls[k]); } catch (e) { /* ignore */ } });
    mediaUrls = {};
    if (!window.indexedDB) return;
    try { indexedDB.deleteDatabase(MEDIA_DB); } catch (e) { /* ignore */ }
  }
  function hydrateMedia() {
    document.querySelectorAll('[data-media-id]').forEach(function (el) {
      loadMediaUrl(el.getAttribute('data-media-id'), function (url) {
        if (!url) return;
        if (el.tagName === 'A') el.href = url;
        else el.src = url;
      });
    });
  }

  /* ---------------- state ---------------- */
  var db;
  function load() {
    try { var raw = localStorage.getItem(KEY); if (raw) { var d = JSON.parse(raw); if (d && d.players) return d; } } catch (e) { /* ignore */ }
    var s = seed(); save(s); return s;
  }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d || db)); } catch (e) { /* storage unavailable */ } }
  db = load();
  if (!db.scorecards) db.scorecards = [];
  if (!db.slots) db.slots = [];
  if (!db.bookings) db.bookings = [];
  if (!db.videos) db.videos = [];
  if (!db.parents) db.parents = [{ id: 'pa1', name: 'Zanele Mahlangu', email: 'zanele@msdacademy.example', phone: '082 555 0101', playerIds: ['p1'] }];
  if (!db.registrations) db.registrations = [];
  var role = null;
  try { role = localStorage.getItem(ROLE_KEY); } catch (e) { /* ignore */ }
  if (!ROLES[role]) role = null;
  var activeParentId = 'pa1';
  try { activeParentId = localStorage.getItem(PARENT_KEY) || 'pa1'; } catch (e) { /* ignore */ }

  var ui = {
    authTab: 'signin', playerQuery: '', playerSquad: 'all', coachQuery: '', peopleTab: 'players', weekOffset: 0,
    reportPlayer: 'all', feeFilter: 'all', roll: null, menuOpen: false,
    statsTab: 'cards', statsPlayer: 'all', statsComp: 'all',
    bookCoach: 'all', calView: 'week', calCoach: 'all', calSquad: 'all', calMonth: 0,
    videoFilter: 'all', scoreDraft: null, pendingScoreFile: null, pendingVideoFile: null,
    parentChild: null, regStep: 0, regDraft: null, regDone: null, serverRegs: [], regApiError: '', regPoll: null
  };

  function parentAccount(id) { return (db.parents || []).find(function (p) { return p.id === id; }); }
  function syncParentRole() {
    var pa = parentAccount(activeParentId) || (db.parents || [])[0];
    if (!pa) return;
    activeParentId = pa.id;
    var kids = (pa.playerIds || []).map(player).filter(Boolean);
    var child = ui.parentChild && pa.playerIds.indexOf(ui.parentChild) >= 0 ? player(ui.parentChild) : kids[0];
    if (child) ui.parentChild = child.id;
    ROLES.parent = {
      label: 'Parent',
      name: pa.name,
      sub: child ? 'Parent of ' + child.name.split(' ')[0] : 'Registration pending approval',
      playerId: child ? child.id : null,
      parentId: pa.id
    };
  }
  function setActiveParent(id) {
    activeParentId = id || 'pa1';
    ui.parentChild = null;
    try { localStorage.setItem(PARENT_KEY, activeParentId); } catch (e) { /* ignore */ }
    syncParentRole();
  }
  function parentChildren() {
    var pa = parentAccount(ROLES.parent.parentId || activeParentId);
    return pa ? (pa.playerIds || []).map(player).filter(Boolean) : [];
  }
  function pendingForParent() {
    var pid = ROLES.parent.parentId || activeParentId;
    return (db.registrations || []).filter(function (r) { return r.parentId === pid && r.status === 'pending'; });
  }
  syncParentRole();

  function nextId(prefix) { db.seq = (db.seq || 200) + 1; return prefix + db.seq; }
  function player(id) { return db.players.find(function (p) { return p.id === id; }); }
  function coach(id) { return db.coaches.find(function (c) { return c.id === id; }); }
  function squadPlayers(sq) { return db.players.filter(function (p) { return p.squad === sq; }); }
  function coachName(id) { var c = coach(id); return c ? c.name : 'Coach'; }
  function myPlayerId() { return (role === 'player' || role === 'parent') ? ROLES[role].playerId : null; }
  function myCoachId() { return role === 'coach' ? ROLES.coach.coachId : null; }
  function visiblePlayers() {
    if (role === 'coach') { var sq = coach(myCoachId()).squads; return db.players.filter(function (p) { return sq.indexOf(p.squad) >= 0; }); }
    if (role === 'parent') return parentChildren();
    if (role === 'player') { var p = player(myPlayerId()); return p ? [p] : []; }
    return db.players.slice();
  }
  function familyPlayerIds() {
    if (role === 'parent') return parentChildren().map(function (p) { return p.id; });
    if (role === 'player') return myPlayerId() ? [myPlayerId()] : [];
    return null;
  }
  function childSwitcher() {
    if (role !== 'parent') return '';
    var kids = parentChildren();
    if (kids.length < 2) return '';
    return '<div class="child-switch" role="group" aria-label="Choose child">' + kids.map(function (p) {
      return '<button class="btn btn-sm ' + (p.id === myPlayerId() ? 'btn-primary' : 'btn-ghost') + '" data-action="pick-child" data-id="' + p.id + '">' + esc(p.name) + '</button>';
    }).join('') + '</div>';
  }
  function pendingParentNotice() {
    var pending = pendingForParent();
    if (!pending.length) return '';
    return '<div class="demo-note" style="margin-bottom:12px"><span aria-hidden="true">ℹ️</span><div><b>Registration pending</b>' +
      pending.map(function (r) { return esc(r.playerName) + ' is waiting for admin approval.'; }).join(' ') +
      ' This parent view only shows your own child.</div></div>';
  }
  function canSeePlayer(pid) { return visiblePlayers().some(function (p) { return p.id === pid; }); }
  function sessionKind(s) { return s.kind || (/match|festival/i.test(s.title) ? 'match' : 'training'); }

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
  function scorecardsVisible() {
    return db.scorecards.filter(function (sc) {
      if (role === 'admin') return true;
      var ids = visiblePlayers().map(function (p) { return p.id; });
      var inBat = (sc.batting || []).some(function (r) { return ids.indexOf(r.playerId) >= 0; });
      var inBowl = (sc.bowling || []).some(function (r) { return ids.indexOf(r.playerId) >= 0; });
      if (role === 'coach') return inBat || inBowl || (coach(myCoachId()).squads.indexOf(sc.squad) >= 0);
      return inBat || inBowl;
    }).sort(function (a, b) { return b.date.localeCompare(a.date); });
  }
  function playerStats(pid) {
    var bat = { inns: 0, runs: 0, balls: 0, fours: 0, sixes: 0, hs: 0, notOuts: 0, catches: 0, stumpings: 0, runOuts: 0 };
    var bowl = { inns: 0, balls: 0, maidens: 0, runs: 0, wickets: 0, bestW: -1, bestR: 999 };
    db.scorecards.forEach(function (sc) {
      (sc.batting || []).forEach(function (r) {
        if (r.playerId !== pid) return;
        bat.inns++; bat.runs += num(r.runs); bat.balls += num(r.balls); bat.fours += num(r.fours); bat.sixes += num(r.sixes);
        if (num(r.runs) > bat.hs) bat.hs = num(r.runs);
        if (r.notOut || r.howOut === 'not out') bat.notOuts++;
        bat.catches += num(r.catches); bat.stumpings += num(r.stumpings); bat.runOuts += num(r.runOuts);
      });
      (sc.bowling || []).forEach(function (r) {
        if (r.playerId !== pid) return;
        bowl.inns++; bowl.balls += oversToBalls(r.overs); bowl.maidens += num(r.maidens); bowl.runs += num(r.runs); bowl.wickets += num(r.wickets);
        if (num(r.wickets) > bowl.bestW || (num(r.wickets) === bowl.bestW && num(r.runs) < bowl.bestR)) { bowl.bestW = num(r.wickets); bowl.bestR = num(r.runs); }
      });
      (sc.batting || []).forEach(function (r) {
        if (r.playerId !== pid) return;
        /* fielding already counted on batting rows */
      });
    });
    bowl.overs = ballsToOvers(bowl.balls);
    return { bat: bat, bowl: bowl };
  }
  function slotTaken(slotId) {
    return db.bookings.some(function (b) { return b.slotId === slotId && b.status !== 'cancelled'; });
  }
  function openSlots() {
    return db.slots.filter(function (s) { return s.date >= TODAY_ISO && !slotTaken(s.id); })
      .sort(function (a, b) { return (a.date + a.start).localeCompare(b.date + b.start); });
  }
  function bookingsVisible() {
    return db.bookings.filter(function (b) {
      if (role === 'admin') return true;
      if (role === 'coach') return b.coachId === myCoachId();
      return b.playerId === myPlayerId();
    }).sort(function (a, b) { return (b.date + b.start).localeCompare(a.date + a.start); });
  }
  function bookingIncome() {
    return db.bookings.filter(function (b) { return b.paid && b.status !== 'cancelled'; }).reduce(function (t, b) { return t + num(b.price); }, 0);
  }
  function videosVisible() {
    return db.videos.filter(function (v) {
      if (role === 'admin') return true;
      if (role === 'coach') { var sq = coach(myCoachId()).squads; return v.coachId === myCoachId() || sq.indexOf(v.squad) >= 0; }
      return v.playerId === myPlayerId();
    }).sort(function (a, b) { return b.date.localeCompare(a.date); });
  }
  function calendarEvents() {
    var events = [];
    db.sessions.forEach(function (s) {
      events.push({ id: s.id, type: sessionKind(s) === 'match' ? 'match' : 'train', date: s.date, start: s.start, end: s.end, title: s.title, squad: s.squad, coachId: s.coachId, venue: s.venue, session: s });
    });
    db.bookings.forEach(function (b) {
      if (b.status === 'cancelled') return;
      var p = player(b.playerId);
      events.push({ id: b.id, type: 'one', date: b.date, start: b.start, end: b.end, title: '1-on-1 · ' + (p ? p.name : 'Player'), squad: p ? p.squad : '', coachId: b.coachId, venue: b.focus || 'Private session', booking: b });
    });
    return events.filter(function (ev) {
      if (ui.calCoach !== 'all' && ev.coachId !== ui.calCoach) return false;
      if (ui.calSquad !== 'all' && ev.squad !== ui.calSquad) return false;
      if (role === 'coach' && ui.calCoach === 'all' && ui.calSquad === 'all') {
        var sq = coach(myCoachId()).squads;
        if (ev.coachId !== myCoachId() && sq.indexOf(ev.squad) < 0) return false;
      }
      if (role === 'player' || role === 'parent') {
        var p = player(myPlayerId());
        if (!p) return false;
        if (ev.type === 'one') return ev.booking && ev.booking.playerId === p.id;
        return ev.squad === p.squad;
      }
      return true;
    }).sort(function (a, b) { return (a.date + a.start).localeCompare(b.date + b.start); });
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
    more: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
    video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3z"/>',
    book: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3v18"/><path d="M12 8h5M12 12h5"/>',
    bat: '<path d="M14 4l6 6-9 9H5v-6z"/><path d="M14 4l2-2 6 6-2 2"/>'
  };
  function icon(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[n] || '') + '</svg>'; }
  function crest(cls) {
    return '<svg class="crest ' + (cls || '') + '" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#f5b700"/><path d="M32 7l21 8v15c0 13-8.5 22.5-21 27C19.5 52.5 11 43 11 30V15z" fill="#0b3d2e"/><text x="32" y="37" font-family="Arial,sans-serif" font-size="14" font-weight="bold" text-anchor="middle" fill="#f5b700">MSD</text></svg>';
  }

  /* ---------------- routing ---------------- */
  var NAV = {
    admin:  [['home', 'Dashboard', 'home'], ['calendar', 'Calendar', 'calendar'], ['stats', 'Scorecards', 'bat'], ['bookings', '1-on-1', 'book'], ['people', 'Players & coaches', 'users'], ['videos', 'Videos', 'video'], ['schedule', 'Schedule', 'calendar'], ['reports', 'Reports', 'chart'], ['fees', 'Fees', 'money'], ['announcements', 'Announcements', 'megaphone']],
    coach:  [['home', 'Dashboard', 'home'], ['calendar', 'Calendar', 'calendar'], ['bookings', '1-on-1', 'book'], ['stats', 'Scorecards', 'bat'], ['videos', 'Videos', 'video'], ['schedule', 'Schedule', 'calendar'], ['attendance', 'Attendance', 'check'], ['squad', 'My squads', 'users'], ['reports', 'Reports', 'chart']],
    player: [['home', 'Dashboard', 'home'], ['calendar', 'Calendar', 'calendar'], ['stats', 'My stats', 'bat'], ['bookings', 'Book 1-on-1', 'book'], ['videos', 'Videos', 'video'], ['schedule', 'My schedule', 'calendar'], ['attendance', 'Attendance', 'check'], ['reports', 'My reports', 'chart'], ['announcements', 'Announcements', 'megaphone']],
    parent: [['home', 'Dashboard', 'home'], ['calendar', 'Calendar', 'calendar'], ['stats', 'Stats', 'bat'], ['bookings', 'Book 1-on-1', 'book'], ['videos', 'Videos', 'video'], ['schedule', 'Schedule', 'calendar'], ['attendance', 'Attendance', 'check'], ['reports', 'Reports', 'chart'], ['fees', 'Fees', 'money']]
  };
  function route() {
    var h = (location.hash || '').replace(/^#\/?/, '');
    if (!h && /\/register\/?$/.test(location.pathname)) h = 'register';
    var parts = h.split('/').filter(Boolean);
    return { page: parts[0] || 'home', arg: parts[1] || null };
  }
  function isRegisterRoute() {
    var r = route();
    return r.page === 'register';
  }
  function isAdminLoginRoute() {
    if (/\/admin\/?$/.test(location.pathname) && !(location.hash || '').replace(/^#\/?/, '')) return true;
    return route().page === 'admin';
  }
  function adminLoginPage() {
    return '<div class="landing"><header class="hero"><div class="brand">' + crest() + '<div><div class="brand-name">MSD Academy</div><div class="brand-sub">Admin sign-in</div></div></div>' +
      '<h1>Admin login.</h1><p class="lead">Enter the academy admin password. Registration review stays closed without it.</p></header>' +
      '<div class="reg-shell"><section class="card"><form data-form="admin-login">' +
      '<div class="field"><label for="admin-pass">Admin password</label><input id="admin-pass" name="password" type="password" autocomplete="current-password" required></div>' +
      '<button class="btn btn-primary btn-block" type="submit">Sign in</button>' +
      '<p class="small muted" style="margin-top:8px"><a href="/">Back to the demo</a></p></form></section></div></div>';
  }
  function registrationUrl() {
    if (location.protocol === 'http:' || location.protocol === 'https:') return location.origin + '/register';
    var base = location.href.split('#')[0].replace(/register\.html$/, 'index.html');
    if (!/index\.html$/.test(base) && !/\/$/.test(base)) base = base.replace(/\/?$/, '/');
    if (/\/$/.test(base)) base += 'index.html';
    return base.replace(/index\.html$/, '') + '#/register';
  }
  function go(p) { location.hash = '#/' + p; }

  /* ---------------- render root ---------------- */
  var app = document.getElementById('app');
  function render() {
    closeMenu();
    syncParentRole();
    if (isRegisterRoute()) { app.innerHTML = registrationPage(); window.scrollTo(0, 0); return; }
    if (isAdminLoginRoute()) { app.innerHTML = adminLoginPage(); window.scrollTo(0, 0); return; }
    if (!role) { app.innerHTML = landing(); window.scrollTo(0, 0); return; }
    var r = route();
    if (role === 'admin' && r.page === 'home') { startRegPoll(); if (!ui.serverRegsLoaded) { ui.serverRegsLoaded = true; refreshRegistrations(true); } }
    var nav = NAV[role];
    var hidden = { admin: ['attendance'] };
    var allowed = nav.some(function (n) { return n[0] === r.page; }) || (hidden[role] || []).indexOf(r.page) >= 0;
    if (!allowed) { r.page = 'home'; r.arg = null; }
    var body = PAGES[role + ':' + r.page] || PAGES[r.page] || PAGES.home;
    var html = topbar() + switchbar() + '<div class="layout">' + sidebar(nav, r.page) + '<main class="main" id="main">' + body(r) +
      '<p class="footer-note">MSD Academy demo · sample data only · changes are saved in this browser</p></main></div>' + bottomnav(nav, r.page);
    app.innerHTML = html;
    hydrateMedia();
  }

  /* ---------------- registration (public demo form) ---------------- */
  function emptyRegDraft() {
    return {
      parentName: '', parentEmail: '', parentPhone: '', parentRelation: 'Mother',
      playerName: '', dob: '', school: '', squad: 'U15',
      battingHand: 'Right', battingOrder: 'Middle order', bowlingArm: 'Right', bowlingStyle: 'Right-arm medium', wicketkeeper: false,
      medical: '', emergencyName: '', emergencyPhone: '', emergencyRelation: 'Parent',
      packageId: 'u15', fee: 400,
      consentData: false, consentMedia: false, consentIndemnity: false
    };
  }
  function registrationUrlSafe() { return registrationUrl(); }
  function captureRegStep() {
    var f = document.querySelector('[data-form="reg-step"]');
    if (!f || !ui.regDraft) return;
    var fd = new FormData(f);
    var d = ui.regDraft;
    ['parentName', 'parentEmail', 'parentPhone', 'parentRelation', 'playerName', 'dob', 'school', 'squad',
      'battingHand', 'battingOrder', 'bowlingArm', 'bowlingStyle', 'medical', 'emergencyName', 'emergencyPhone', 'emergencyRelation', 'packageId'].forEach(function (k) {
      if (fd.get(k) != null) d[k] = String(fd.get(k));
    });
    if (f.querySelector('[name="wicketkeeper"]')) d.wicketkeeper = !!f.querySelector('[name="wicketkeeper"]').checked;
    if (ui.regStep === 5) {
      d.consentData = !!f.querySelector('[name="consentData"]') && f.querySelector('[name="consentData"]').checked;
      d.consentMedia = !!f.querySelector('[name="consentMedia"]') && f.querySelector('[name="consentMedia"]').checked;
      d.consentIndemnity = !!f.querySelector('[name="consentIndemnity"]') && f.querySelector('[name="consentIndemnity"]').checked;
    }
    if (d.dob) {
      var suggested = suggestSquad(d.dob);
      if (!d.squad || d._dob !== d.dob) { d.squad = suggested; d.packageId = packageFor(suggested).id; }
      d._dob = d.dob;
    }
    var pkg = PACKAGES.find(function (p) { return p.id === d.packageId; }) || packageFor(d.squad);
    d.packageId = pkg.id; d.squad = pkg.squad; d.fee = pkg.fee;
  }
  function regField(id, label, html) { return '<div class="field"><label for="' + id + '">' + label + '</label>' + html + '</div>'; }
  function registrationPage() {
    if (ui.regDone) {
      var done = ui.regDone;
      return '<div class="landing"><header class="hero"><div class="brand">' + crest() + '<div><div class="brand-name">MSD Academy</div><div class="brand-sub">Registration demo</div></div></div>' +
        '<h1>Registration received.</h1><p class="lead">This is a demo confirmation. The admin can review it from any device.</p></header>' +
        '<div class="reg-shell"><div class="demo-note"><span aria-hidden="true">ℹ️</span><div><b>Test registration - do not enter real children\'s medical details</b>The registration was sent to the academy admin. Approval is shared across devices.</div></div>' +
        '<section class="card"><h2>Thank you, ' + esc(done.parentName.split(' ')[0]) + '</h2>' +
        '<p>' + esc(done.playerName) + ' is now a <b>pending registration</b> for ' + esc(done.squad) + ' (' + rand(done.fee) + ' per month).</p>' +
        '<div class="note"><b>Demo parent login created</b>Email: ' + esc(done.parentEmail) + '<br>Any password works in this demo.<br>Open the Parent dashboard after admin approval to see only this child.</div>' +
        '<div class="inline-actions" style="margin-top:12px"><button class="btn btn-primary" data-action="demo-parent-login" data-id="' + esc(done.parentId) + '">Open parent view</button>' +
        '<button class="btn btn-ghost" data-action="reg-again">Register another player</button>' +
        '<a class="btn btn-ghost" href="#/">Back to demo home</a></div></section></div></div>';
    }
    if (!ui.regDraft) ui.regDraft = emptyRegDraft();
    var d = ui.regDraft;
    var step = ui.regStep || 0;
    var body = '';
    if (step === 0) {
      body = regField('rgp-name', 'Parent / guardian name', '<input id="rgp-name" name="parentName" required value="' + esc(d.parentName) + '" placeholder="e.g. Nomsa Dube">') +
        regField('rgp-rel', 'Relationship', '<select id="rgp-rel" name="parentRelation"><option' + (d.parentRelation === 'Mother' ? ' selected' : '') + '>Mother</option><option' + (d.parentRelation === 'Father' ? ' selected' : '') + '>Father</option><option' + (d.parentRelation === 'Guardian' ? ' selected' : '') + '>Guardian</option></select>') +
        regField('rgp-email', 'Email', '<input id="rgp-email" name="parentEmail" type="email" required value="' + esc(d.parentEmail) + '" placeholder="you@example.com">') +
        regField('rgp-phone', 'Phone', '<input id="rgp-phone" name="parentPhone" type="tel" required value="' + esc(d.parentPhone) + '" placeholder="08x xxx xxxx">');
    } else if (step === 1) {
      var age = d.dob ? seasonAge(d.dob) : null;
      body = regField('rpl-name', 'Player name', '<input id="rpl-name" name="playerName" required value="' + esc(d.playerName) + '">') +
        regField('rpl-dob', 'Date of birth', '<input id="rpl-dob" name="dob" type="date" required value="' + esc(d.dob) + '">') +
        regField('rpl-school', 'School', '<input id="rpl-school" name="school" required value="' + esc(d.school) + '" placeholder="School name">') +
        regField('rpl-squad', 'Age group', '<select id="rpl-squad" name="squad">' + SQUADS.map(function (s) { return '<option' + (s === d.squad ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select>') +
        '<p class="small muted">' + (age == null ? 'Age group is suggested from date of birth (age on 1 September).' : 'Suggested age group: <b>' + suggestSquad(d.dob) + '</b> · age ' + age + ' on 1 September.') + '</p>';
    } else if (step === 2) {
      body = '<div class="row2">' + regField('rc-hand', 'Batting hand', '<select id="rc-hand" name="battingHand"><option' + (d.battingHand === 'Right' ? ' selected' : '') + '>Right</option><option' + (d.battingHand === 'Left' ? ' selected' : '') + '>Left</option></select>') +
        regField('rc-order', 'Batting order', '<select id="rc-order" name="battingOrder"><option' + (d.battingOrder === 'Opener' ? ' selected' : '') + '>Opener</option><option' + (d.battingOrder === 'Middle order' ? ' selected' : '') + '>Middle order</option><option' + (d.battingOrder === 'Lower order' ? ' selected' : '') + '>Lower order</option></select>') + '</div>' +
        '<div class="row2">' + regField('rc-arm', 'Bowling arm', '<select id="rc-arm" name="bowlingArm"><option' + (d.bowlingArm === 'Right' ? ' selected' : '') + '>Right</option><option' + (d.bowlingArm === 'Left' ? ' selected' : '') + '>Left</option></select>') +
        regField('rc-style', 'Bowling style', '<select id="rc-style" name="bowlingStyle">' + BOWL_STYLES.map(function (s) { return '<option' + (s === d.bowlingStyle ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select>') + '</div>' +
        '<label class="check"><input type="checkbox" name="wicketkeeper"' + (d.wicketkeeper ? ' checked' : '') + '> Wicketkeeper</label>';
    } else if (step === 3) {
      body = regField('rm-med', 'Medical information', '<textarea id="rm-med" name="medical" placeholder="Allergies, asthma, medication, or None">' + esc(d.medical) + '</textarea>') +
        regField('rm-en', 'Emergency contact name', '<input id="rm-en" name="emergencyName" required value="' + esc(d.emergencyName) + '">') +
        '<div class="row2">' + regField('rm-ep', 'Emergency phone', '<input id="rm-ep" name="emergencyPhone" type="tel" required value="' + esc(d.emergencyPhone) + '">') +
        regField('rm-er', 'Relationship', '<input id="rm-er" name="emergencyRelation" value="' + esc(d.emergencyRelation) + '">') + '</div>';
    } else if (step === 4) {
      body = '<div class="choice">' + PACKAGES.map(function (p) {
        return '<label><input type="radio" name="packageId" value="' + p.id + '"' + (d.packageId === p.id ? ' checked' : '') + '><span><b>' + esc(p.name) + '</b> · ' + rand(p.fee) + ' / month<br><span class="small muted">' + esc(p.detail) + '</span></span></label>';
      }).join('') + '</div><p class="small muted" style="margin-top:8px">Fees are in rand. This demo does not take a real payment.</p>';
    } else if (step === 5) {
      body = '<p class="small muted">Sample wording for this demo only. This is not a real POPIA notice.</p>' +
        '<label class="check"><input type="checkbox" name="consentData"' + (d.consentData ? ' checked' : '') + '><span><b>Data processing (sample)</b><br>I agree that MSD Academy may store this registration information to manage coaching, attendance and fees.</span></label>' +
        '<label class="check"><input type="checkbox" name="consentMedia"' + (d.consentMedia ? ' checked' : '') + '><span><b>Photos and video (sample)</b><br>I agree that training and match photos or video may be used for coaching feedback inside the academy.</span></label>' +
        '<label class="check"><input type="checkbox" name="consentIndemnity"' + (d.consentIndemnity ? ' checked' : '') + '><span><b>Indemnity (sample)</b><br>I understand cricket carries risk of injury and I confirm the medical details above are accurate for this demo.</span></label>';
    } else {
      body = '<dl class="review">' +
        '<dt>Parent</dt><dd>' + esc(d.parentName) + ' · ' + esc(d.parentRelation) + '<br>' + esc(d.parentEmail) + ' · ' + esc(d.parentPhone) + '</dd>' +
        '<dt>Player</dt><dd>' + esc(d.playerName) + ' · ' + esc(d.dob) + ' · ' + esc(d.school) + ' · ' + esc(d.squad) + '</dd>' +
        '<dt>Cricket profile</dt><dd>' + esc(d.battingHand) + '-hand bat · ' + esc(d.battingOrder) + '<br>' + esc(d.bowlingStyle) + (d.wicketkeeper ? ' · Wicketkeeper' : '') + '</dd>' +
        '<dt>Medical</dt><dd>' + esc(d.medical || 'None given') + '<br>Emergency: ' + esc(d.emergencyName) + ' · ' + esc(d.emergencyPhone) + '</dd>' +
        '<dt>Package</dt><dd>' + esc(packageFor(d.squad).name) + ' · ' + rand(d.fee) + ' per month</dd>' +
        '<dt>Consent</dt><dd>Data processing, photos/video and indemnity accepted (sample wording).</dd></dl>';
    }
    var steps = REG_STEPS.map(function (s, i) { return '<span class="' + (i === step ? 'on' : i < step ? 'done' : '') + '">' + (i + 1) + '. ' + s + '</span>'; }).join('');
    return '<div class="landing"><header class="hero"><div class="brand">' + crest() + '<div><div class="brand-name">MSD Academy</div><div class="brand-sub">New player registration</div></div></div>' +
      '<h1>Register a player.</h1><p class="lead">A phone-friendly form for parents. Demo only — use made-up details.</p></header>' +
      '<div class="reg-shell"><div class="demo-note"><span aria-hidden="true">ℹ️</span><div><b>Test registration - do not enter real children\'s medical details</b>This is a demo form. Use made-up details only. Submissions are stored for the academy admin to review. Fees are sample amounts in rand.</div></div>' +
      '<div class="steps">' + steps + '</div>' +
      '<form class="card" data-form="reg-step"><h2 style="margin-bottom:12px">' + REG_STEPS[step] + '</h2>' + body +
      '<div class="modal-actions" style="margin-top:14px">' +
      (step > 0 ? '<button type="button" class="btn btn-ghost" data-action="reg-back">Back</button>' : '<a class="btn btn-ghost" href="#/">Cancel</a>') +
      (step < 6 ? '<button type="submit" class="btn btn-primary">Continue</button>' : '<button type="submit" class="btn btn-primary">Submit registration</button>') +
      '</div></form></div></div>';
  }
  function api(path, opts) {
    opts = opts || {};
    opts.credentials = 'same-origin';
    return fetch(path, opts).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (body) {
        if (!res.ok) throw new Error(body.error || 'Request failed');
        return body;
      });
    });
  }
  function refreshRegistrations(thenRender) {
    return api('/api/registrations').then(function (body) {
      ui.serverRegs = body.registrations || [];
      ui.regApiError = '';
      if (thenRender && role === 'admin' && route().page === 'home') render();
    }).catch(function () {
      ui.regApiError = 'Registration admin is limited to the signed-in academy owner. Refresh after signing in.';
      if (thenRender && role === 'admin' && route().page === 'home') render();
    });
  }
  function startRegPoll() {
    if (ui.regPoll) return;
    ui.regPoll = setInterval(function () {
      if (role === 'admin' && route().page === 'home' && !document.getElementById('overlay')) refreshRegistrations(true);
    }, 8000);
  }
  function submitRegistration() {
    var d = ui.regDraft;
    if (!d || !d.parentName || !d.playerName || !d.consentData || !d.consentMedia || !d.consentIndemnity) return Promise.resolve(false);
    return api('/api/registrations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(d)
    }).then(function (body) {
      var reg = body.registration || {};
      if (reg.parentId && !(db.parents || []).some(function (p) { return p.id === reg.parentId; })) {
        db.parents.push({ id: reg.parentId, name: d.parentName, email: d.parentEmail, phone: d.parentPhone, playerIds: [] });
        save();
      }
      ui.regDone = { parentName: d.parentName, playerName: d.playerName, parentEmail: d.parentEmail, squad: d.squad, fee: d.fee, parentId: reg.parentId || '' };
      ui.regDraft = null; ui.regStep = 0;
      return true;
    });
  }
  function applyApprovedLocally(reg) {
    if (!reg || db.players.some(function (p) { return p.registrationId === reg.id; })) return;
    var rolePos = reg.wicketkeeper ? 'Wicket-keeper' : (reg.bowlingStyle === 'Does not bowl' ? 'Batter' : (reg.battingOrder === 'Lower order' ? 'Bowler' : 'All-rounder'));
    var pid = nextId('p');
    db.players.push({
      id: pid, name: reg.playerName, squad: reg.squad, position: rolePos, parent: reg.parentName, number: 0, joined: TODAY_ISO,
      dob: reg.dob, school: reg.school, battingHand: reg.battingHand, battingOrder: reg.battingOrder, bowlingArm: reg.bowlingArm, bowlingStyle: reg.bowlingStyle, wicketkeeper: !!reg.wicketkeeper,
      registrationId: reg.id
    });
    db.fees.push({ id: nextId('f'), playerId: pid, month: monthKey(TODAY), amount: reg.fee, status: 'due', paidOn: null, method: null });
    var email = String(reg.parentEmail || '').toLowerCase();
    var pa = (db.parents || []).find(function (p) { return String(p.email || '').toLowerCase() === email; });
    if (!pa) {
      pa = { id: reg.parentId || nextId('pa'), name: reg.parentName, email: reg.parentEmail, phone: reg.parentPhone, playerIds: [] };
      db.parents.push(pa);
    }
    if (pa.playerIds.indexOf(pid) < 0) pa.playerIds.push(pid);
    save();
  }
  function pendingRegistrationsCard() {
    var pending = (ui.serverRegs || []).filter(function (r) { return r.status === 'pending'; });
    return '<section class="card section"><div class="card-head"><h2>Pending registrations</h2><div class="inline-actions"><span class="badge ' + (pending.length ? 'b-warn' : 'b-ok') + '">' + pending.length + '</span>' +
      '<button class="btn btn-sm btn-ghost" data-action="refresh-regs">Refresh</button></div></div>' +
      (ui.regApiError ? '<p class="small muted">' + esc(ui.regApiError) + '</p>' : '<p class="small muted">Shared across devices. This list refreshes automatically.</p>') +
      (pending.map(function (r) {
        return '<div class="item"><div class="grow"><div class="t">' + esc(r.playerName) + '</div><div class="s">' + esc(r.squad) + ' · ' + esc(r.school || '') + ' · ' + rand(r.fee) + '/month</div>' +
          '<div class="s">Parent: ' + esc(r.parentName) + ' · ' + esc(r.parentPhone) + '</div>' +
          '<div class="s">Test registration · medical note held for admin review</div></div>' +
          '<div class="fee-act"><button class="btn btn-sm btn-primary" data-action="approve-reg" data-id="' + esc(r.id) + '">Approve</button>' +
          '<button class="btn btn-sm btn-ghost" data-action="reject-reg" data-id="' + esc(r.id) + '">Decline</button></div></div>';
      }).join('') || '<div class="empty">No pending registrations.</div>') + '</section>';
  }
  function shareRegistrationCard() {
    var url = registrationUrlSafe();
    var wa = 'https://wa.me/?text=' + encodeURIComponent('MSD Academy player registration (demo): ' + url);
    return '<section class="card section"><div class="card-head"><h2>Share registration link</h2></div>' +
      '<p class="small muted">Send this demo link to parents. It opens the registration form without choosing a role.</p>' +
      '<div class="field"><label for="reg-link">Registration link</label><input id="reg-link" readonly value="' + esc(url) + '"></div>' +
      '<div class="share-row"><button class="btn btn-primary" data-action="copy-reg-link">Copy link</button>' +
      '<a class="btn btn-gold" target="_blank" rel="noopener" href="' + wa + '">Share on WhatsApp</a>' +
      '<a class="btn btn-ghost" href="#/register">Open form</a></div></section>';
  }

  /* ---------------- landing ---------------- */
  function landing() {
    var roles = [
      ['admin', 'shield', 'Admin', 'Club overview, people, fees'],
      ['coach', 'whistle', 'Coach', 'Sessions, roll-call, reports'],
      ['player', 'star', 'Player', 'Schedule, stats, progress'],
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
    return '<div class="landing"><header class="hero"><div class="brand">' + crest() + '<div><div class="brand-name">MSD Academy</div><div class="brand-sub">Youth cricket academy management</div></div></div>' +
      '<h1>Players, coaches, training and fees in one place.</h1><p class="lead">Schedules, attendance, scorecards, 1-on-1 bookings and payments for the whole club, on any phone.</p>' +
      '<div class="chips"><span class="chip">4 roles</span><span class="chip">Scorecards & stats</span><span class="chip">1-on-1 booking</span><span class="chip">Fees in rand</span></div></header>' +
      '<div class="landing-main"><div class="demo-note"><span aria-hidden="true">ℹ️</span><div><b>Demo with sample data</b>This is a clickable mock-up. All players, coaches, fees, scorecards, bookings and reports are made-up examples, and anything you change stays in your own browser. Uploads never leave this device, and demo payments are not charged.</div></div>' +
      '<section class="card"><div class="card-head"><h2>Try a dashboard</h2><span class="badge b-ok">One tap</span></div><div class="role-grid">' +
      roles.map(function (r) { return '<button class="role-btn" data-action="demo" data-role="' + r[0] + '"><span class="ico">' + icon(r[1]) + '</span><strong>' + r[2] + '</strong><span>' + r[3] + '</span></button>'; }).join('') +
      '</div></section>' +
      '<section class="card"><div class="tabs" role="tablist"><button role="tab" data-action="authtab" data-tab="signin" aria-selected="' + (ui.authTab === 'signin') + '">Sign in</button>' +
      '<button role="tab" data-action="authtab" data-tab="register" aria-selected="' + (ui.authTab === 'register') + '">Register</button></div>' + form +
      '<p class="small muted" style="margin-top:10px"><a href="#/register">Open the parent registration form</a> · demo only, no role needed.</p></section></div></div>';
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
      var cur = page === n[0];
      var label = n[1].replace('Players & coaches', 'People').replace('Book 1-on-1', 'Book').replace('Scorecards', 'Stats').replace('My stats', 'Stats');
      return '<button data-action="nav" data-page="' + n[0] + '"' + (cur ? ' aria-current="page"' : '') + '>' + icon(n[2]) + label + '</button>';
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
  function bookingItem(b, actionHtml) {
    var p = player(b.playerId), d = parseISO(b.date);
    return '<div class="item"><div class="pic sq"><b>' + d.getDate() + '</b><span>' + MON[d.getMonth()] + '</span></div><div class="grow"><div class="t">1-on-1 · ' + esc(p ? p.name : 'Player') + '</div>' +
      '<div class="s">' + relDay(b.date) + ' · ' + b.start + '–' + b.end + ' · ' + esc(coachName(b.coachId)) + '</div><div class="s">' + esc(b.focus || 'Private session') + ' · ' + rand(b.price) + '</div></div>' +
      (actionHtml || (b.paid ? '<span class="badge b-ok">Paid demo</span>' : '<span class="badge b-warn">Unpaid</span>')) + '</div>';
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
  function statsSnapshot(pid) {
    var st = playerStats(pid);
    return '<div class="mini-stats">' +
      '<div><div class="k">Runs</div><div class="v">' + st.bat.runs + '</div></div>' +
      '<div><div class="k">Bat avg</div><div class="v">' + batAvg(st.bat.runs, st.bat.inns, st.bat.notOuts) + '</div></div>' +
      '<div><div class="k">SR</div><div class="v">' + strikeRate(st.bat.runs, st.bat.balls) + '</div></div>' +
      '<div><div class="k">Wkts</div><div class="v">' + st.bowl.wickets + '</div></div>' +
      '<div><div class="k">Econ</div><div class="v">' + economy(st.bowl.runs, st.bowl.overs) + '</div></div>' +
      '<div><div class="k">Catches</div><div class="v">' + st.bat.catches + '</div></div></div>';
  }
  function upcomingBookings(filterFn, limit) {
    return db.bookings.filter(function (b) { return b.status !== 'cancelled' && b.date >= TODAY_ISO && (!filterFn || filterFn(b)); })
      .sort(function (a, b) { return (a.date + a.start).localeCompare(b.date + b.start); }).slice(0, limit || 4);
  }
  function mediaAttr(item, kind) {
    if (item.mediaId) return ' data-media-id="' + esc(item.mediaId) + '"';
    if (item.src) return ' src="' + esc(item.src) + '"';
    return '';
  }

  /* ---------------- ADMIN ---------------- */
  var PAGES = {};
  PAGES['admin:home'] = function () {
    var collected = 0, outstanding = 0;
    db.fees.forEach(function (f) { if (f.status === 'paid') collected += f.amount; else outstanding += f.amount; });
    var dueCount = db.fees.filter(function (f) { return f.status !== 'paid'; }).length;
    var next = upcoming().slice(0, 3);
    var income = bookingIncome();
    return pageHead('Admin dashboard', 'Club overview for ' + fmtLong(TODAY_ISO)) +
      '<div class="grid stats">' + stat('Players', db.players.length, SQUADS.map(function (s) { return squadPlayers(s).length + ' ' + s; }).join(' · ')) +
      stat('Coaches', db.coaches.length, 'Across ' + SQUADS.length + ' squads') +
      stat('Attendance', clubAttendance() + '%', 'All recorded sessions', 'accent') +
      stat('Fees collected', rand(collected), rand(outstanding) + ' outstanding (' + dueCount + ')', 'gold') + '</div>' +
      '<div class="grid stats section">' + stat('1-on-1 income', rand(income), db.bookings.filter(function (b) { return b.paid; }).length + ' demo payments') +
      stat('Scorecards', db.scorecards.length, 'Club, school and friendly') +
      stat('Open slots', openSlots().length, 'Coach availability') +
      stat('Videos', db.videos.length, 'Match and training clips') + '</div>' +
      '<div class="section"><div class="card-head"><h2>Manage</h2></div><div class="quick">' +
      [['people', 'users', 'Players & coaches'], ['calendar', 'calendar', 'Coaching calendar'], ['stats', 'bat', 'Scorecards'], ['bookings', 'book', '1-on-1 bookings'], ['videos', 'video', 'Video analysis'], ['fees', 'money', 'Fees & payments'], ['schedule', 'calendar', 'Schedules'], ['announcements', 'megaphone', 'Announcements']].map(function (q) {
        return '<button data-action="nav" data-page="' + q[0] + '"><span class="ico">' + icon(q[1]) + '</span>' + q[2] + '</button>';
      }).join('') + '</div></div>' +
      '<div class="share-row section"><a class="btn btn-ghost" href="/admin">Admin login</a><button class="btn btn-ghost" data-action="admin-logout">Admin logout</button></div>' +
      shareRegistrationCard() + pendingRegistrationsCard() +
      '<div class="two-col section"><section class="card"><div class="card-head"><h2>Next sessions</h2><button class="btn btn-sm btn-ghost" data-action="nav" data-page="calendar">Calendar</button></div><div class="list">' +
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
      html += '<div class="search"><input type="search" id="player-search" placeholder="Search players, parents or roles" value="' + esc(ui.playerQuery) + '" aria-label="Search players"><select id="player-squad" aria-label="Filter by squad"><option value="all">All squads</option>' +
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
    if (role === 'player' || role === 'parent') { var p = player(ROLES[role].playerId); return function (s) { return p && s.squad === p.squad; }; }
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
    if (!p) return pageHead('Attendance') + pendingParentNotice() + '<section class="card"><div class="empty">Attendance appears after approval.</div></section>';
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
        var st = playerStats(p.id);
        return '<div class="item"><div class="pic">' + initials(p.name) + '</div><div class="grow"><div class="t">' + esc(p.name) + '</div><div class="s">#' + esc(p.number) + ' · ' + esc(p.position) + ' · ' + a.pct + '% attendance</div>' +
          '<div class="s">' + st.bat.runs + ' runs · ' + st.bowl.wickets + ' wkts</div></div>' +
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
    if (!p) return pageHead('Reports') + pendingParentNotice() + '<section class="card"><div class="empty">Reports appear after approval.</div></section>';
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
    var income = bookingIncome();
    var rows = db.fees.filter(function (f) { return ui.feeFilter === 'all' || f.status === ui.feeFilter; })
      .sort(function (a, b) { return b.month.localeCompare(a.month) || (player(a.playerId).name).localeCompare(player(b.playerId).name); });
    var paidBooks = db.bookings.filter(function (b) { return b.paid && b.status !== 'cancelled'; }).sort(function (a, b) { return b.date.localeCompare(a.date); });
    return pageHead('Fees & payments', 'Monthly club fees and 1-on-1 income in rand', '') +
      '<div class="grid stats">' + stat('Collected', rand(collected), pct + '% of billed fees', 'accent') + stat('Outstanding', rand(outstanding), db.fees.filter(function (f) { return f.status !== 'paid'; }).length + ' unpaid fees', 'gold') +
      stat('1-on-1 income', rand(income), paidBooks.length + ' demo session payments') + stat('Total in', rand(collected + income), 'Fees plus private sessions') + '</div>' +
      '<div class="search section"><div class="seg" role="group" aria-label="Filter fees">' + [['all', 'All'], ['due', 'Due'], ['paid', 'Paid']].map(function (f) { return '<button data-action="feefilter" data-f="' + f[0] + '" aria-pressed="' + (ui.feeFilter === f[0]) + '">' + f[1] + '</button>'; }).join('') + '</div></div>' +
      '<section class="card"><div class="list">' + (rows.map(function (f) {
        var p = player(f.playerId);
        return '<div class="item fee-item"><div class="pic">' + initials(p.name) + '</div><div class="grow"><div class="t">' + esc(p.name) + '</div><div class="s">' + esc(p.squad) + ' · ' + monthLabel(f.month) + ' · <b>' + rand(f.amount) + '</b></div>' +
          (f.paidOn ? '<div class="s">Paid ' + fmtDate(f.paidOn) + ' by ' + esc(f.method || 'EFT') + '</div>' : '') + '</div>' +
          '<div class="fee-act">' + feeBadge(f) + (f.status === 'paid' ? '<button class="btn btn-sm btn-ghost" data-action="undo-fee" data-id="' + f.id + '">Undo</button>' : '<button class="btn btn-sm btn-primary" data-action="record-fee" data-id="' + f.id + '">Record payment</button>') + '</div></div>';
      }).join('') || '<div class="empty">No fees in this view.</div>') + '</div></section>' +
      '<section class="card section"><div class="card-head"><h2>1-on-1 session income</h2><button class="btn btn-sm btn-ghost" data-action="nav" data-page="bookings">Bookings</button></div><div class="list">' +
      (paidBooks.map(function (b) { return bookingItem(b); }).join('') || '<div class="empty">No 1-on-1 payments yet.</div>') + '</div></section>' +
      '<div class="demo-note section"><span aria-hidden="true">ℹ️</span><div>Demo only: fee and 1-on-1 payments are recorded in this browser. No real money moves.</div></div>';
  };
  PAGES['parent:fees'] = function () {
    var pid = ROLES.parent.playerId, p = player(pid);
    if (!p) return pageHead('Fee statements') + pendingParentNotice() + '<section class="card"><div class="empty">Fees appear after the registration is approved.</div></section>';
    var fees = db.fees.filter(function (f) { return f.playerId === pid; }).sort(function (a, b) { return b.month.localeCompare(a.month); });
    var due = fees.filter(function (f) { return f.status !== 'paid'; }).reduce(function (t, f) { return t + f.amount; }, 0);
    var books = db.bookings.filter(function (b) { return b.playerId === pid && b.paid; });
    return pageHead('Fee statements', esc(p.name) + ' · ' + esc(p.squad)) +
      '<div class="grid stats" style="grid-template-columns:1fr 1fr">' + stat('Outstanding', rand(due), due ? 'Please pay by EFT' : 'All up to date', due ? 'gold' : 'accent') +
      stat('Paid this season', rand(fees.filter(function (f) { return f.status === 'paid'; }).reduce(function (t, f) { return t + f.amount; }, 0)), fees.filter(function (f) { return f.status === 'paid'; }).length + ' payments') + '</div>' +
      '<section class="card section"><div class="list">' + fees.map(function (f) {
        return '<div class="item"><div class="grow"><div class="t">' + monthLabel(f.month) + ' fee</div><div class="s">' + rand(f.amount) + (f.paidOn ? ' · paid ' + fmtDate(f.paidOn) + ' by ' + esc(f.method || 'EFT') : ' · due by the 7th') + '</div></div>' + feeBadge(f) +
          (f.status !== 'paid' ? '<button class="btn btn-sm btn-gold" data-action="pay-fee" data-id="' + f.id + '">Mark EFT / Pay demo</button>' : '') + '</div>';
      }).join('') + '</div></section>' +
      '<section class="card section"><div class="card-head"><h2>1-on-1 sessions</h2></div><div class="list">' +
      (books.map(function (b) { return bookingItem(b); }).join('') || '<div class="empty">No private sessions paid yet.</div>') + '</div></section>' +
      '<div class="demo-note section"><span aria-hidden="true">ℹ️</span><div>Demo only: the pay button marks the fee as paid in this browser. No real payment is made.</div></div>';
  };

  /* ---------------- announcements ---------------- */
  function announcementsPage() {
    var canPost = role === 'admin' || role === 'coach';
    var aud = null;
    if (role === 'player' || role === 'parent') { var p = player(ROLES[role].playerId); aud = p ? [p.squad, role === 'parent' ? 'Parents' : 'Players'] : [role === 'parent' ? 'Parents' : 'Players']; }
    var list = announcementsFor(aud);
    return pageHead('Announcements', list.length + ' club notice' + (list.length === 1 ? '' : 's'), canPost ? '<button class="btn btn-primary" data-action="add-announce">' + icon('plus') + 'New announcement</button>' : '') +
      '<section class="card">' + announceList(list) + '</section>';
  }
  PAGES.announcements = announcementsPage;

  /* ---------------- scorecards & stats ---------------- */
  function emptyBatRow() { return { playerId: (visiblePlayers()[0] || {}).id || 'p1', runs: 0, balls: 0, fours: 0, sixes: 0, howOut: 'caught', notOut: false, catches: 0, stumpings: 0, runOuts: 0 }; }
  function emptyBowlRow() { return { playerId: (visiblePlayers()[0] || {}).id || 'p1', overs: 0, maidens: 0, runs: 0, wickets: 0, wides: 0, noBalls: 0 }; }
  function defaultScoreDraft() {
    var p = visiblePlayers()[0];
    return {
      date: TODAY_ISO, opponent: '', venue: 'Home oval', competition: role === 'player' || role === 'parent' ? 'School' : 'Club',
      format: 'T20', squad: p ? p.squad : 'U15', title: '', result: '', notes: '', extras: 0, total: 0, wickets: 0, overs: 20,
      batting: [emptyBatRow()], bowling: [emptyBowlRow()]
    };
  }
  function playerOptions(sel) {
    return visiblePlayers().map(function (p) { return '<option value="' + p.id + '"' + (p.id === sel ? ' selected' : '') + '>' + esc(p.name) + ' (' + p.squad + ')</option>'; }).join('');
  }
  function scorecardFormPage() {
    if (!ui.scoreDraft) ui.scoreDraft = defaultScoreDraft();
    var d = ui.scoreDraft;
    var fileNote = ui.pendingScoreFile ? 'Selected: ' + ui.pendingScoreFile.name : 'Photo or PDF stays in this browser.';
    return pageHead('Add scorecard', 'Upload a photo or PDF, then enter the key numbers', '<button class="btn btn-ghost btn-sm" data-action="nav" data-page="stats">Back</button>') +
      '<form class="form-page" data-form="save-scorecard">' +
      '<section class="card"><div class="card-head"><h2>Match</h2></div>' +
      '<div class="field"><label for="sc-title">Title</label><input id="sc-title" name="title" required placeholder="e.g. U15 vs Riverside CC" value="' + esc(d.title) + '"></div>' +
      '<div class="row2"><div class="field"><label for="sc-date">Date</label><input id="sc-date" name="date" type="date" value="' + esc(d.date) + '" required></div>' +
      '<div class="field"><label for="sc-comp">Competition</label><select id="sc-comp" name="competition"><option' + (d.competition === 'Club' ? ' selected' : '') + '>Club</option><option' + (d.competition === 'School' ? ' selected' : '') + '>School</option><option' + (d.competition === 'Friendly' ? ' selected' : '') + '>Friendly</option></select></div></div>' +
      '<div class="row2"><div class="field"><label for="sc-opp">Opponent</label><input id="sc-opp" name="opponent" value="' + esc(d.opponent) + '" placeholder="Opponent"></div>' +
      '<div class="field"><label for="sc-venue">Venue</label><input id="sc-venue" name="venue" value="' + esc(d.venue) + '"></div></div>' +
      '<div class="row2"><div class="field"><label for="sc-squad">Squad</label><select id="sc-squad" name="squad">' + SQUADS.map(function (s) { return '<option' + (s === d.squad ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label for="sc-format">Format</label><input id="sc-format" name="format" value="' + esc(d.format) + '"></div></div>' +
      '<div class="field"><label for="sc-result">Result</label><input id="sc-result" name="result" value="' + esc(d.result) + '" placeholder="e.g. MSD won by 18 runs"></div>' +
      '<div class="row2"><div class="field"><label for="sc-total">Team total</label><input id="sc-total" name="total" type="number" min="0" value="' + num(d.total) + '"></div>' +
      '<div class="field"><label for="sc-wkts">Wickets</label><input id="sc-wkts" name="wickets" type="number" min="0" max="10" value="' + num(d.wickets) + '"></div></div>' +
      '<div class="field"><label for="sc-file">Scorecard photo or PDF</label><input id="sc-file" type="file" accept="image/*,.pdf,application/pdf"><p class="small muted">' + esc(fileNote) + '</p></div></section>' +
      '<section class="card"><div class="card-head"><h2>Batting</h2><button type="button" class="btn btn-sm btn-ghost" data-action="add-bat-row">Add batter</button></div>' +
      d.batting.map(function (r, i) {
        return '<div class="note" style="margin-top:8px"><div class="field"><label>Batter</label><select name="bat-player-' + i + '">' + playerOptions(r.playerId) + '</select></div>' +
          '<div class="row2"><div class="field"><label>Runs</label><input name="bat-runs-' + i + '" type="number" min="0" value="' + num(r.runs) + '"></div>' +
          '<div class="field"><label>Balls</label><input name="bat-balls-' + i + '" type="number" min="0" value="' + num(r.balls) + '"></div></div>' +
          '<div class="row2"><div class="field"><label>4s</label><input name="bat-fours-' + i + '" type="number" min="0" value="' + num(r.fours) + '"></div>' +
          '<div class="field"><label>6s</label><input name="bat-sixes-' + i + '" type="number" min="0" value="' + num(r.sixes) + '"></div></div>' +
          '<div class="row2"><div class="field"><label>How out</label><select name="bat-out-' + i + '">' + HOW_OUT.map(function (h) { return '<option' + (h === r.howOut ? ' selected' : '') + '>' + h + '</option>'; }).join('') + '</select></div>' +
          '<div class="field"><label>Catches</label><input name="bat-catches-' + i + '" type="number" min="0" value="' + num(r.catches) + '"></div></div>' +
          '<div class="row2"><div class="field"><label>Stumpings</label><input name="bat-stump-' + i + '" type="number" min="0" value="' + num(r.stumpings) + '"></div>' +
          '<div class="field"><label>Run outs</label><input name="bat-ro-' + i + '" type="number" min="0" value="' + num(r.runOuts) + '"></div></div></div>';
      }).join('') + '</section>' +
      '<section class="card"><div class="card-head"><h2>Bowling</h2><button type="button" class="btn btn-sm btn-ghost" data-action="add-bowl-row">Add bowler</button></div>' +
      d.bowling.map(function (r, i) {
        return '<div class="note" style="margin-top:8px"><div class="field"><label>Bowler</label><select name="bowl-player-' + i + '">' + playerOptions(r.playerId) + '</select></div>' +
          '<div class="row2"><div class="field"><label>Overs</label><input name="bowl-overs-' + i + '" type="number" min="0" step="0.1" value="' + num(r.overs) + '"></div>' +
          '<div class="field"><label>Maidens</label><input name="bowl-maidens-' + i + '" type="number" min="0" value="' + num(r.maidens) + '"></div></div>' +
          '<div class="row2"><div class="field"><label>Runs</label><input name="bowl-runs-' + i + '" type="number" min="0" value="' + num(r.runs) + '"></div>' +
          '<div class="field"><label>Wickets</label><input name="bowl-wkts-' + i + '" type="number" min="0" value="' + num(r.wickets) + '"></div></div></div>';
      }).join('') + '</section>' +
      '<section class="card"><div class="field"><label for="sc-notes">Notes</label><textarea id="sc-notes" name="notes">' + esc(d.notes) + '</textarea></div>' +
      '<button class="btn btn-primary btn-block" type="submit">Save scorecard</button>' +
      '<p class="small muted" style="margin-top:8px">Demo only: the file is kept in this browser and is never uploaded to a server.</p></section></form>';
  }
  function scorecardDetail(id) {
    var sc = db.scorecards.find(function (x) { return x.id === id; });
    var family = familyPlayerIds();
    if (!sc || (family && scorecardsVisible().every(function (x) { return x.id !== sc.id; }))) {
      return pageHead('Scorecard') + '<section class="card"><div class="empty">Scorecard not found.</div></section>';
    }
    var batting = (sc.batting || []).filter(function (r) { return !family || family.indexOf(r.playerId) >= 0; });
    var bowling = (sc.bowling || []).filter(function (r) { return !family || family.indexOf(r.playerId) >= 0; });
    var preview = '';
    if (!family && (sc.mediaId || sc.src)) {
      if (sc.fileKind === 'pdf') preview = '<iframe class="score-frame" title="Scorecard PDF"' + mediaAttr(sc) + '></iframe><p class="small muted"><a' + (sc.mediaId ? ' data-media-id="' + esc(sc.mediaId) + '"' : ' href="' + esc(sc.src) + '"') + ' target="_blank" rel="noopener">Open PDF</a></p>';
      else preview = '<img class="score-preview" alt="Scorecard for ' + esc(sc.title) + '"' + mediaAttr(sc) + '>';
    } else if (family) {
      preview = '<p class="small muted">Only your child’s figures are shown. Other players’ scores stay private.</p>';
    }
    var own = batting[0];
    return pageHead(esc(sc.title), fmtLong(sc.date) + ' · ' + esc(sc.competition) + ' · vs ' + esc(sc.opponent), '<button class="btn btn-ghost btn-sm" data-action="nav" data-page="stats">Back</button>') +
      '<div class="grid stats">' + (family
        ? stat('Runs', own ? own.runs : '—', own ? own.balls + ' balls' : 'Did not bat') + stat('Competition', esc(sc.competition), esc(sc.format || '')) +
          stat('Squad', esc(sc.squad), esc(sc.venue || '')) + stat('Wickets', bowling[0] ? bowling[0].wickets : 0, bowling[0] ? fmtOvers(bowling[0].overs) + ' overs' : 'Did not bowl')
        : stat('Total', (sc.total || 0) + '/' + (sc.wickets || 0), (sc.overs || '') + ' overs') +
          stat('Competition', esc(sc.competition), esc(sc.format || '')) +
          stat('Squad', esc(sc.squad), esc(sc.venue || '')) +
          stat('Result', esc(sc.result || '—'), '')) + '</div>' +
      (preview ? '<section class="card section">' + preview + '</section>' : '') +
      '<section class="card section"><div class="card-head"><h2>Batting</h2></div><div class="table-wrap"><table><thead><tr><th>Batter</th><th>How out</th><th class="num">R</th><th class="num">B</th><th class="num">4s</th><th class="num">6s</th><th class="num">SR</th></tr></thead><tbody>' +
      (batting.map(function (r) {
        var p = player(r.playerId);
        return '<tr><td>' + esc(p ? p.name : r.playerId) + '</td><td>' + esc(r.notOut ? 'not out' : r.howOut) + '</td><td class="num">' + num(r.runs) + '</td><td class="num">' + num(r.balls) + '</td><td class="num">' + num(r.fours) + '</td><td class="num">' + num(r.sixes) + '</td><td class="num">' + strikeRate(r.runs, r.balls) + '</td></tr>';
      }).join('') || '<tr><td colspan="7">No batting figures for this player.</td></tr>') + '</tbody></table></div></section>' +
      '<section class="card section"><div class="card-head"><h2>Bowling</h2></div><div class="table-wrap"><table><thead><tr><th>Bowler</th><th class="num">O</th><th class="num">M</th><th class="num">R</th><th class="num">W</th><th class="num">Econ</th></tr></thead><tbody>' +
      (bowling.map(function (r) {
        var p = player(r.playerId);
        return '<tr><td>' + esc(p ? p.name : r.playerId) + '</td><td class="num">' + fmtOvers(r.overs) + '</td><td class="num">' + num(r.maidens) + '</td><td class="num">' + num(r.runs) + '</td><td class="num">' + num(r.wickets) + '</td><td class="num">' + economy(r.runs, r.overs) + '</td></tr>';
      }).join('') || '<tr><td colspan="6">No bowling figures for this player.</td></tr>') + '</tbody></table></div></section>' +
      (!family && sc.notes ? '<div class="note section">' + esc(sc.notes) + '</div>' : '');
  }
  function statsTable() {
    var list = visiblePlayers().filter(function (p) { return ui.statsPlayer === 'all' || p.id === ui.statsPlayer; });
    return '<section class="card"><div class="table-wrap"><table><thead><tr><th>Player</th><th class="num">Inns</th><th class="num">Runs</th><th class="num">Avg</th><th class="num">SR</th><th class="num">HS</th><th class="num">Wkts</th><th class="num">Econ</th><th class="num">Ct</th></tr></thead><tbody>' +
      list.map(function (p) {
        var st = playerStats(p.id);
        return '<tr><td>' + esc(p.name) + '<div class="small muted">' + esc(p.squad) + ' · ' + esc(p.position) + '</div></td><td class="num">' + st.bat.inns + '</td><td class="num">' + st.bat.runs + '</td><td class="num">' + batAvg(st.bat.runs, st.bat.inns, st.bat.notOuts) + '</td><td class="num">' + strikeRate(st.bat.runs, st.bat.balls) + '</td><td class="num">' + st.bat.hs + '</td><td class="num">' + st.bowl.wickets + '</td><td class="num">' + economy(st.bowl.runs, st.bowl.overs) + '</td><td class="num">' + st.bat.catches + '</td></tr>';
      }).join('') + '</tbody></table></div></section>';
  }
  PAGES.stats = function (r) {
    if (r.arg === 'new') return scorecardFormPage();
    if (r.arg) return scorecardDetail(r.arg);
    var cards = scorecardsVisible().filter(function (sc) { return ui.statsComp === 'all' || sc.competition === ui.statsComp; });
    if ((role === 'parent' || role === 'player') && !myPlayerId()) {
      return pageHead('Stats') + pendingParentNotice() + '<section class="card"><div class="empty">Stats appear after the registration is approved.</div></section>';
    }
    var title = role === 'player' ? 'My stats' : role === 'parent' ? esc((player(myPlayerId()) || {}).name || 'Child') + '’s stats' : 'Scorecards & stats';
    var html = childSwitcher() + pageHead(title, role === 'parent' ? 'Only your child’s figures are shown' : 'Club, school and friendly games roll up per player', '<button class="btn btn-primary" data-action="nav" data-page="stats/new">' + icon('plus') + 'Add scorecard</button>') +
      '<div class="tabs" role="tablist"><button role="tab" data-action="statstab" data-tab="cards" aria-selected="' + (ui.statsTab === 'cards') + '">Scorecards</button>' +
      '<button role="tab" data-action="statstab" data-tab="players" aria-selected="' + (ui.statsTab === 'players') + '">Player stats</button></div>';
    if (role === 'player' || role === 'parent') html += '<section class="card" style="margin-bottom:12px"><div class="card-head"><h2>Season snapshot</h2></div>' + statsSnapshot(myPlayerId()) + '</section>';
    if (ui.statsTab === 'players') {
      if (role === 'admin' || role === 'coach') {
        html += '<div class="search"><select id="stats-player" aria-label="Filter stats by player"><option value="all">All players</option>' + visiblePlayers().map(function (p) { return '<option value="' + p.id + '"' + (ui.statsPlayer === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select></div>';
      }
      html += statsTable();
    } else {
      html += '<div class="search"><div class="seg" role="group" aria-label="Filter competition">' + [['all', 'All'], ['Club', 'Club'], ['School', 'School'], ['Friendly', 'Friendly']].map(function (f) {
        return '<button data-action="statscomp" data-f="' + f[0] + '" aria-pressed="' + (ui.statsComp === f[0]) + '">' + f[1] + '</button>';
      }).join('') + '</div></div>' +
        '<section class="card"><div class="list">' + (cards.map(function (sc) {
          var mine = (sc.batting || []).find(function (r) { return r.playerId === myPlayerId(); });
          var line = (role === 'parent' || role === 'player')
            ? (mine ? mine.runs + ' runs' : 'Played')
            : ((sc.total || 0) + '/' + (sc.wickets || 0));
          return '<div class="item"><div class="grow"><div class="t">' + esc(sc.title) + '</div><div class="s">' + fmtDate(sc.date) + ' · ' + esc(sc.competition) + ' · ' + esc(sc.squad) + ' · ' + line + '</div>' +
            ((role === 'parent' || role === 'player') ? '' : '<div class="s">' + esc(sc.result || '') + '</div>') + '</div>' +
            '<button class="btn btn-sm btn-ghost" data-action="nav" data-page="stats/' + sc.id + '">Open</button></div>';
        }).join('') || '<div class="empty">No scorecards in this view.</div>') + '</div></section>';
    }
    return html;
  };

  /* ---------------- 1-on-1 booking ---------------- */
  PAGES.bookings = function () {
    var books = bookingsVisible();
    var upcomingB = books.filter(function (b) { return b.status !== 'cancelled' && b.date >= TODAY_ISO; });
    if (role === 'player' || role === 'parent') {
      var slots = openSlots().filter(function (s) { return ui.bookCoach === 'all' || s.coachId === ui.bookCoach; });
      var p = player(myPlayerId());
      if (!p) return pageHead('Book a 1-on-1') + pendingParentNotice() + '<section class="card"><div class="empty">Booking opens after the registration is approved.</div></section>';
      return childSwitcher() + pageHead(role === 'parent' ? 'Book a 1-on-1' : 'Book a 1-on-1', 'Private sessions with academy coaches · prices in rand', '') +
        '<div class="demo-note"><span aria-hidden="true">ℹ️</span><div><b>Demo payment</b>Booking a session walks through a mock payment in rand. Nothing is charged and no card details are sent anywhere.</div></div>' +
        '<div class="search section"><select id="book-coach" aria-label="Filter by coach"><option value="all">All coaches</option>' + db.coaches.map(function (c) { return '<option value="' + c.id + '"' + (ui.bookCoach === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }).join('') + '</select></div>' +
        '<section class="card"><div class="card-head"><h2>Coach availability</h2><span class="small muted">' + slots.length + ' open slots</span></div>' +
        (slots.map(function (s) {
          return '<div class="slot"><div class="grow"><div class="t">' + esc(coachName(s.coachId)) + ' · ' + esc(s.focus) + '</div><div class="s">' + relDay(s.date) + ' · ' + s.start + '–' + s.end + ' · ' + esc(s.venue) + '</div></div>' +
            '<div class="fee-act"><b>' + rand(s.price) + '</b><button class="btn btn-sm btn-gold" data-action="book-slot" data-id="' + s.id + '">Book & pay demo</button></div></div>';
        }).join('') || '<div class="empty">No open slots right now.</div>') + '</section>' +
        '<section class="card section"><div class="card-head"><h2>' + (role === 'parent' ? esc(p.name) + '’s bookings' : 'My bookings') + '</h2></div><div class="list">' +
        (books.map(function (b) { return bookingItem(b, b.status === 'booked' && b.date >= TODAY_ISO ? '<button class="btn btn-sm btn-ghost" data-action="cancel-book" data-id="' + b.id + '">Cancel</button>' : '<span class="badge b-neutral">' + esc(b.status) + '</span>'); }).join('') || '<div class="empty">No bookings yet.</div>') + '</div></section>';
    }
    var income = role === 'admin' ? bookingIncome() : books.filter(function (b) { return b.paid; }).reduce(function (t, b) { return t + num(b.price); }, 0);
    var html = pageHead(role === 'admin' ? '1-on-1 bookings' : 'My 1-on-1 bookings', role === 'admin' ? 'Private sessions and demo income' : 'Sessions booked with you',
      role === 'coach' || role === 'admin' ? '<button class="btn btn-primary" data-action="add-slot">' + icon('plus') + 'Add availability</button>' : '') +
      '<div class="grid stats">' + stat('Upcoming', upcomingB.length, 'booked sessions') + stat('Demo income', rand(income), 'Paid mock payments', 'gold') +
      stat('Open slots', openSlots().filter(function (s) { return role !== 'coach' || s.coachId === myCoachId(); }).length, 'still available') +
      stat('Completed', books.filter(function (b) { return b.status === 'completed'; }).length, 'past sessions') + '</div>';
    if (role === 'coach' || role === 'admin') {
      var mySlots = openSlots().filter(function (s) { return role !== 'coach' || s.coachId === myCoachId(); });
      html += '<section class="card section"><div class="card-head"><h2>Open availability</h2></div>' +
        (mySlots.map(function (s) {
          return '<div class="slot"><div class="grow"><div class="t">' + esc(coachName(s.coachId)) + ' · ' + esc(s.focus) + '</div><div class="s">' + relDay(s.date) + ' · ' + s.start + '–' + s.end + ' · ' + esc(s.venue) + ' · ' + rand(s.price) + '</div></div></div>';
        }).join('') || '<div class="empty">No open slots.</div>') + '</section>';
    }
    html += '<section class="card section"><div class="card-head"><h2>Bookings</h2></div><div class="list">' +
      (books.map(function (b) { return bookingItem(b); }).join('') || '<div class="empty">No bookings yet.</div>') + '</div></section>';
    return html;
  };

  /* ---------------- video analysis ---------------- */
  function videoDetail(id) {
    var v = db.videos.find(function (x) { return x.id === id; });
    if (!v || (role !== 'admin' && videosVisible().every(function (x) { return x.id !== v.id; }))) {
      return pageHead('Video') + '<section class="card"><div class="empty">Video not found.</div></section>';
    }
    var p = player(v.playerId);
    var playerHtml;
    if (v.source === 'link' && v.link && !/\.(mp4|webm|ogg)(\?|$)/i.test(v.link)) {
      playerHtml = '<div class="note">Linked video: <a href="' + esc(v.link) + '" target="_blank" rel="noopener">' + esc(v.link) + '</a></div><p class="small muted">Open the link to watch. Timestamped notes still sit with this entry.</p>';
    } else {
      playerHtml = '<video class="video-player" id="analysis-video" controls playsinline poster="' + esc(v.poster || '') + '"' + (v.source === 'link' ? ' src="' + esc(v.link) + '"' : mediaAttr(v)) + '></video>';
    }
    var canNote = role === 'admin' || role === 'coach';
    return pageHead(esc(v.title), fmtLong(v.date) + ' · ' + esc(v.kind) + (p ? ' · ' + esc(p.name) : ''), '<button class="btn btn-ghost btn-sm" data-action="nav" data-page="videos">Back</button>') +
      '<section class="card">' + playerHtml +
      '<p class="small muted" style="margin-top:8px">Files stay in this browser. Sample clips are local demo videos.</p></section>' +
      (canNote ? '<section class="card section"><div class="card-head"><h2>Add a timestamped note</h2></div><form data-form="add-video-note" data-id="' + v.id + '">' +
        '<div class="row2"><div class="field"><label for="vn-tag">Tag</label><select id="vn-tag" name="tag">' + VIDEO_TAGS.map(function (t) { return '<option>' + t + '</option>'; }).join('') + '</select></div>' +
        '<div class="field"><label for="vn-time">Time (seconds)</label><input id="vn-time" name="time" type="number" min="0" step="0.1" placeholder="Blank = now"></div></div>' +
        '<div class="field"><label for="vn-text">Note for ' + esc(p ? p.name : 'the player') + '</label><textarea id="vn-text" name="text" required placeholder="What should the player work on?"></textarea></div>' +
        '<button class="btn btn-primary" type="submit">Save note at current time</button></form></section>' : '') +
      '<section class="card section"><div class="card-head"><h2>Coach notes</h2></div>' +
      ((v.notes || []).slice().sort(function (a, b) { return a.time - b.time; }).map(function (n) {
        return '<div class="note-row"><button class="timechip" data-action="seek-note" data-t="' + n.time + '">' + fmtTime(n.time) + '</button><div class="grow"><span class="tag">' + esc(n.tag) + '</span><p>' + esc(n.text) + '</p><div class="small muted">' + esc(n.author) + ' · ' + fmtDate(n.date) + '</div></div></div>';
      }).join('') || '<div class="empty">No notes yet.</div>') + '</section>';
  }
  PAGES.videos = function (r) {
    if (r.arg === 'new') {
      var opts = visiblePlayers();
      return pageHead('Add video', 'Upload a clip or paste a link. Files stay in this browser.', '<button class="btn btn-ghost btn-sm" data-action="nav" data-page="videos">Back</button>') +
        '<form class="form-page" data-form="save-video"><section class="card">' +
        '<div class="field"><label for="vd-title">Title</label><input id="vd-title" name="title" required placeholder="e.g. Cover drive nets"></div>' +
        '<div class="row2"><div class="field"><label for="vd-player">Player</label><select id="vd-player" name="playerId">' + opts.map(function (p) { return '<option value="' + p.id + '">' + esc(p.name) + ' (' + p.squad + ')</option>'; }).join('') + '</select></div>' +
        '<div class="field"><label for="vd-kind">Type</label><select id="vd-kind" name="kind"><option value="training">Training</option><option value="match">Match</option></select></div></div>' +
        '<div class="field"><label for="vd-file">Upload video</label><input id="vd-file" type="file" accept="video/*"><p class="small muted">' + (ui.pendingVideoFile ? 'Selected: ' + esc(ui.pendingVideoFile.name) : 'The file never leaves this device.') + '</p></div>' +
        '<div class="field"><label for="vd-link">Or paste a video link</label><input id="vd-link" name="link" type="url" placeholder="https://"></div>' +
        '<button class="btn btn-primary btn-block" type="submit">Save video</button></section></form>';
    }
    if (r.arg) return videoDetail(r.arg);
    var list = videosVisible().filter(function (v) { return ui.videoFilter === 'all' || v.kind === ui.videoFilter; });
    var canAdd = role === 'admin' || role === 'coach';
    return pageHead('Video analysis', 'Match and training clips with coach notes', canAdd ? '<button class="btn btn-primary" data-action="nav" data-page="videos/new">' + icon('plus') + 'Add video</button>' : '') +
      '<div class="search"><div class="seg" role="group" aria-label="Filter videos">' + [['all', 'All'], ['training', 'Training'], ['match', 'Match']].map(function (f) {
        return '<button data-action="videofilter" data-f="' + f[0] + '" aria-pressed="' + (ui.videoFilter === f[0]) + '">' + f[1] + '</button>';
      }).join('') + '</div></div>' +
      '<div class="grid">' + (list.map(function (v) {
        var p = player(v.playerId);
        return '<section class="card video-card"><img class="thumb" alt="" src="' + esc(v.poster || '') + '"><div><div class="t" style="font-weight:700">' + esc(v.title) + '</div>' +
          '<div class="s muted">' + fmtDate(v.date) + ' · ' + esc(v.kind) + (p ? ' · ' + esc(p.name) : '') + ' · ' + (v.notes || []).length + ' notes</div></div>' +
          '<button class="btn btn-primary" data-action="nav" data-page="videos/' + v.id + '">Open & play</button></section>';
      }).join('') || '<section class="card"><div class="empty">No videos in this view.</div></section>') + '</div>';
  };

  /* ---------------- coaching calendar ---------------- */
  function calFilters() {
    var coachLocked = role === 'player' || role === 'parent';
    return '<div class="filters">' +
      '<select id="cal-coach" aria-label="Filter by coach"' + (coachLocked ? ' disabled' : '') + '><option value="all">All coaches</option>' + db.coaches.map(function (c) { return '<option value="' + c.id + '"' + (ui.calCoach === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }).join('') + '</select>' +
      '<select id="cal-squad" aria-label="Filter by team"' + (coachLocked ? ' disabled' : '') + '><option value="all">All teams</option>' + SQUADS.map(function (s) { return '<option' + (ui.calSquad === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></div>' +
      '<div class="legend"><span><i class="dot train"></i>Training</span><span><i class="dot match"></i>Match</span><span><i class="dot one"></i>1-on-1</span></div>';
  }
  function eventChip(ev) {
    return '<button class="ev ' + ev.type + '" data-action="cal-event" data-id="' + ev.id + '" data-type="' + ev.type + '" title="' + esc(ev.title) + '">' + ev.start + ' ' + esc(ev.title) + '</button>';
  }
  PAGES.calendar = function () {
    var events = calendarEvents();
    var html = pageHead('Coaching calendar', 'Training, matches and 1-on-1 bookings', '') +
      '<div class="toolbar"><div class="seg" role="group" aria-label="Calendar view">' +
      '<button data-action="calview" data-v="week" aria-pressed="' + (ui.calView === 'week') + '">Week</button>' +
      '<button data-action="calview" data-v="month" aria-pressed="' + (ui.calView === 'month') + '">Month</button></div>' +
      (ui.calView === 'week'
        ? '<button class="btn btn-sm btn-ghost" data-action="week" data-dir="-1">‹ Previous</button><button class="btn btn-sm btn-ghost" data-action="week" data-dir="0">This week</button><button class="btn btn-sm btn-ghost" data-action="week" data-dir="1">Next ›</button>'
        : '<button class="btn btn-sm btn-ghost" data-action="calmonth" data-dir="-1">‹ Previous</button><button class="btn btn-sm btn-ghost" data-action="calmonth" data-dir="0">This month</button><button class="btn btn-sm btn-ghost" data-action="calmonth" data-dir="1">Next ›</button>') +
      '</div>' + calFilters();
    if (ui.calView === 'week') {
      var start = addDays(mondayOf(TODAY), ui.weekOffset * 7);
      html += '<p class="small muted" style="margin-bottom:8px">' + fmtDate(iso(start)) + ' – ' + fmtDate(iso(addDays(start, 6))) + '</p><div class="week-grid">';
      for (var i = 0; i < 7; i++) {
        var day = iso(addDays(start, i));
        var ds = events.filter(function (ev) { return ev.date === day; });
        html += '<div class="week-col' + (day === TODAY_ISO ? ' today' : '') + '"><h3>' + (day === TODAY_ISO ? 'Today · ' : '') + fmtDate(day) + '</h3>' +
          (ds.map(eventChip).join('') || '<div class="small muted">No sessions</div>') + '</div>';
      }
      html += '</div>';
    } else {
      var base = new Date(TODAY.getFullYear(), TODAY.getMonth() + ui.calMonth, 1);
      var first = mondayOf(base);
      html += '<p class="small muted" style="margin-bottom:8px">' + MON[base.getMonth()] + ' ' + base.getFullYear() + '</p><div class="month-grid">';
      ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].forEach(function (d) { html += '<div class="month-dow">' + d + '</div>'; });
      for (var j = 0; j < 42; j++) {
        var cell = addDays(first, j);
        var key = iso(cell);
        var inMonth = cell.getMonth() === base.getMonth();
        var ces = events.filter(function (ev) { return ev.date === key; });
        html += '<div class="month-cell' + (inMonth ? '' : ' muted-day') + (key === TODAY_ISO ? ' today' : '') + '" data-action="cal-day" data-day="' + key + '"><div class="dn">' + cell.getDate() + '</div>' +
          '<div class="month-dots" aria-hidden="true">' + ces.slice(0, 4).map(function (ev) { return '<i class="dot ' + ev.type + '"></i>'; }).join('') + (ces.length ? '<span>' + ces.length + '</span>' : '') + '</div>' +
          ces.slice(0, 3).map(eventChip).join('') + (ces.length > 3 ? '<div class="small muted month-more">+' + (ces.length - 3) + '</div>' : '') + '</div>';
      }
      html += '</div>';
    }
    return html;
  };

  /* ---------------- COACH home ---------------- */
  PAGES['coach:home'] = function () {
    var c = coach(ROLES.coach.coachId);
    var next = upcoming(coachSessions());
    var squadCount = db.players.filter(function (p) { return c.squads.indexOf(p.squad) >= 0; }).length;
    var pending = past(coachSessions()).filter(function (s) { return !db.attendance[s.id]; }).length;
    var todayS = db.sessions.filter(function (s) { return s.date === TODAY_ISO && coachSessions()(s); });
    var rollTarget = todayS[0] || past(coachSessions())[0];
    var nextBooks = upcomingBookings(function (b) { return b.coachId === c.id; }, 3);
    return pageHead('Hi, ' + esc(c.name.split(' ')[0]), esc(c.speciality) + ' · ' + c.squads.join(' & ')) +
      '<div class="grid stats" style="grid-template-columns:repeat(3,1fr)">' + stat('My players', squadCount, c.squads.join(' · ')) + stat('Upcoming', next.length, 'sessions') + stat('Roll-calls due', pending, 'past sessions', pending ? 'gold' : '') + '</div>' +
      (rollTarget ? '<section class="card section"><div class="card-head"><h2>' + (rollTarget.date === TODAY_ISO ? 'Today’s session' : 'Last session') + '</h2>' + (db.attendance[rollTarget.id] ? '<span class="badge b-ok">Attendance saved</span>' : '<span class="badge b-warn">Attendance not taken</span>') + '</div><div class="list">' +
        sessionItem(rollTarget, '<button class="btn btn-sm btn-gold" data-action="roll" data-id="' + rollTarget.id + '">' + (db.attendance[rollTarget.id] ? 'Edit' : 'Take') + ' attendance</button>') + '</div></section>' : '') +
      '<section class="card section"><div class="card-head"><h2>Upcoming training</h2><button class="btn btn-sm btn-ghost" data-action="nav" data-page="calendar">Calendar</button></div><div class="list">' +
      (next.slice(0, 4).map(function (s) { return sessionItem(s); }).join('') || '<div class="empty">No upcoming sessions.</div>') + '</div></section>' +
      '<section class="card section"><div class="card-head"><h2>1-on-1 bookings</h2><button class="btn btn-sm btn-ghost" data-action="nav" data-page="bookings">All</button></div><div class="list">' +
      (nextBooks.map(function (b) { return bookingItem(b); }).join('') || '<div class="empty">No upcoming private sessions.</div>') + '</div></section>' +
      '<div class="quick section"><button data-action="nav" data-page="attendance">' + icon('check') + 'Attendance</button><button data-action="add-report">' + icon('plus') + 'Add report</button><button data-action="nav" data-page="stats">' + icon('bat') + 'Scorecards</button><button data-action="nav" data-page="videos">' + icon('video') + 'Videos</button></div>' +
      '<section class="card section"><div class="card-head"><h2>Latest reports</h2><button class="btn btn-sm btn-ghost" data-action="nav" data-page="reports">All</button></div>' +
      (reportsFor().filter(function (r) { return c.squads.indexOf((player(r.playerId) || {}).squad) >= 0; }).slice(0, 2).map(function (r) { return reportCard(r, true); }).join('') || '<div class="empty">No reports yet.</div>') + '</section>';
  };

  /* ---------------- PLAYER home ---------------- */
  PAGES['player:home'] = function () {
    var p = player(ROLES.player.playerId);
    var next = upcoming(function (s) { return s.squad === p.squad; });
    var a = attendanceStats(p.id);
    var latest = reportsFor(p.id)[0];
    var st = playerStats(p.id);
    var nextBook = upcomingBookings(function (b) { return b.playerId === p.id; }, 1)[0];
    return pageHead('Hi, ' + esc(p.name.split(' ')[0]), esc(p.squad) + ' · ' + esc(p.position) + ' · #' + esc(p.number)) +
      '<div class="grid stats" style="grid-template-columns:repeat(3,1fr)">' + stat('Attendance', a.pct + '%', a.total + ' sessions', 'accent') + stat('Runs', st.bat.runs, 'avg ' + batAvg(st.bat.runs, st.bat.inns, st.bat.notOuts)) +
      stat('Wickets', st.bowl.wickets, 'econ ' + economy(st.bowl.runs, st.bowl.overs), 'gold') + '</div>' +
      '<section class="card section"><div class="card-head"><h2>Upcoming training</h2><button class="btn btn-sm btn-ghost" data-action="nav" data-page="calendar">Calendar</button></div><div class="list">' +
      (next.slice(0, 3).map(function (s) { return sessionItem(s); }).join('') || '<div class="empty">No upcoming sessions.</div>') + '</div></section>' +
      '<section class="card section"><div class="card-head"><h2>Season stats</h2><button class="btn btn-sm btn-ghost" data-action="nav" data-page="stats">Scorecards</button></div>' + statsSnapshot(p.id) + '</section>' +
      (nextBook ? '<section class="card section"><div class="card-head"><h2>Next 1-on-1</h2><button class="btn btn-sm btn-ghost" data-action="nav" data-page="bookings">Book</button></div><div class="list">' + bookingItem(nextBook) + '</div></section>' : '<section class="card section"><div class="card-head"><h2>1-on-1 sessions</h2><button class="btn btn-sm btn-ghost" data-action="nav" data-page="bookings">Book a slot</button></div><div class="empty">No upcoming private session.</div></section>') +
      '<div class="section">' + attendanceSummaryCard(p.id) + '</div>' +
      '<div class="section"><div class="card-head"><h2>Latest development report</h2><button class="btn btn-sm btn-ghost" data-action="nav" data-page="reports">All reports</button></div>' + (latest ? reportCard(latest, false) : '<section class="card"><div class="empty">No reports yet.</div></section>') + '</div>' +
      '<section class="card section"><div class="card-head"><h2>Announcements</h2><button class="btn btn-sm btn-ghost" data-action="nav" data-page="announcements">All</button></div>' + announceList(announcementsFor([p.squad, 'Players']), 3) + '</section>';
  };

  /* ---------------- PARENT home ---------------- */
  PAGES['parent:home'] = function () {
    var p = player(ROLES.parent.playerId);
    if (!p) {
      return pageHead('Hi, ' + esc(ROLES.parent.name.split(' ')[0]), 'Parent view · only your own child') + pendingParentNotice() +
        '<section class="card"><div class="empty">Your child’s schedule, attendance, stats, videos, bookings and fees will show here after admin approval.</div></section>';
    }
    var next = upcoming(function (s) { return s.squad === p.squad; });
    var latest = reportsFor(p.id)[0];
    var fees = db.fees.filter(function (f) { return f.playerId === p.id; });
    var due = fees.filter(function (f) { return f.status !== 'paid'; });
    var dueAmt = due.reduce(function (t, f) { return t + f.amount; }, 0);
    var a = attendanceStats(p.id);
    var st = playerStats(p.id);
    return childSwitcher() + pendingParentNotice() + pageHead('Hi, ' + esc(ROLES.parent.name.split(' ')[0]), 'Following ' + esc(p.name) + ' · ' + esc(p.squad) + ' · only your child') +
      '<section class="card" style="display:flex;gap:12px;align-items:center"><div class="pic" style="width:52px;height:52px;font-size:1rem">' + initials(p.name) + '</div><div class="grow"><h2>' + esc(p.name) + '</h2><div class="small muted">' + esc(p.squad) + ' · ' + esc(p.position) + ' · #' + esc(p.number) + '</div></div>' +
      '<div style="text-align:right"><span class="badge ' + (a.pct >= 85 ? 'b-ok' : 'b-warn') + '">' + a.pct + '% attendance</span><div style="margin-top:4px">' + (dueAmt ? '<span class="badge b-bad">' + rand(dueAmt) + ' due</span>' : '<span class="badge b-ok">Fees paid</span>') + '</div></div></section>' +
      '<section class="card section"><div class="card-head"><h2>' + esc(p.name.split(' ')[0]) + '’s stats</h2><button class="btn btn-sm btn-ghost" data-action="nav" data-page="stats">Scorecards</button></div>' + statsSnapshot(p.id) +
      '<p class="small muted" style="margin-top:8px">' + st.bat.runs + ' runs · ' + st.bowl.wickets + ' wickets across club, school and friendly games.</p></section>' +
      '<section class="card section"><div class="card-head"><h2>' + esc(p.name.split(' ')[0]) + '’s schedule</h2><button class="btn btn-sm btn-ghost" data-action="nav" data-page="calendar">Calendar</button></div><div class="list">' +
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
      '<div class="field"><label for="ap-pos">Role</label><select id="ap-pos" name="position">' + POSITIONS.map(function (p) { return '<option' + (p === 'All-rounder' ? ' selected' : '') + '>' + p + '</option>'; }).join('') + '</select></div></div>' +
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
    modal('Add training session', '<form data-form="add-session"><div class="field"><label for="as-title">Session title</label><input id="as-title" name="title" required placeholder="e.g. Batting nets"></div>' +
      '<div class="row2"><div class="field"><label for="as-date">Date</label><input id="as-date" name="date" type="date" required value="' + TODAY_ISO + '"></div>' +
      '<div class="field"><label for="as-squad">Squad</label><select id="as-squad" name="squad">' + squadOptions(role === 'coach' ? coach(def).squads[0] : 'U15') + '</select></div></div>' +
      '<div class="row2"><div class="field"><label for="as-start">Start</label><input id="as-start" name="start" type="time" value="16:00" required></div>' +
      '<div class="field"><label for="as-end">End</label><input id="as-end" name="end" type="time" value="17:30" required></div></div>' +
      '<div class="row2"><div class="field"><label for="as-coach">Coach</label><select id="as-coach" name="coachId">' + db.coaches.map(function (c) { return '<option value="' + c.id + '"' + (c.id === def ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label for="as-venue">Venue</label><input id="as-venue" name="venue" value="Nets A"></div></div>' +
      '<div class="field"><label for="as-kind">Type</label><select id="as-kind" name="kind"><option value="training">Training</option><option value="match">Match</option></select></div>' + actions('Add session') + '</form>');
  }
  function addReportModal(pid) {
    var options = db.players.filter(function (p) { return role !== 'coach' || coach(ROLES.coach.coachId).squads.indexOf(p.squad) >= 0; });
    modal('Add development report', '<form data-form="add-report"><div class="field"><label for="ar-player">Player</label><select id="ar-player" name="playerId">' + options.map(function (p) { return '<option value="' + p.id + '"' + (p.id === pid ? ' selected' : '') + '>' + esc(p.name) + ' (' + p.squad + ')</option>'; }).join('') + '</select></div>' +
      SKILLS.map(function (k) { return '<div class="range-row"><label for="ar-' + k + '">' + k + '</label><input class="range" id="ar-' + k + '" type="range" name="' + k + '" min="1" max="10" value="7" data-range="' + k + '"><output id="out-' + k + '" style="font-weight:700;text-align:right">7</output></div>'; }).join('') +
      '<div class="field" style="margin-top:10px"><label for="ar-notes">Coach notes</label><textarea id="ar-notes" name="notes" placeholder="Strengths and areas to improve"></textarea></div>' +
      '<div class="field"><label for="ar-goals">Next goal (optional)</label><input id="ar-goals" name="goals" placeholder="e.g. Practise back-foot play"></div>' + actions('Save report') + '</form>');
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
  function bookSlotModal(slotId) {
    var s = db.slots.find(function (x) { return x.id === slotId; }); if (!s || slotTaken(slotId)) return;
    var p = player(myPlayerId());
    modal('Pay for 1-on-1 (demo)', '<form data-form="pay-booking" data-id="' + slotId + '"><div class="pay-box"><b>Demo payment · nothing is charged</b><div>This mock checkout records the booking in your browser only.</div></div>' +
      '<p><b>' + esc(coachName(s.coachId)) + '</b> · ' + esc(s.focus) + '</p>' +
      '<p class="small muted">' + fmtLong(s.date) + ' · ' + s.start + '–' + s.end + ' · ' + esc(s.venue) + '</p>' +
      '<p>Player: <b>' + esc(p.name) + '</b></p>' +
      '<p style="margin:8px 0 12px"><b>Amount:</b> ' + rand(s.price) + '</p>' +
      '<div class="field"><label for="pb-name">Name on card</label><input id="pb-name" name="cardName" value="' + esc(ROLES[role].name) + '"></div>' +
      '<div class="field"><label for="pb-card">Demo card number</label><input id="pb-card" name="card" inputmode="numeric" placeholder="4242 4242 4242 4242" value="4242 4242 4242 4242"></div>' +
      '<div class="field"><label for="pb-notes">Focus notes (optional)</label><input id="pb-notes" name="notes" placeholder="e.g. Work on the pull shot"></div>' +
      actions('Pay ' + rand(s.price) + ' demo') + '</form>');
  }
  function addSlotModal() {
    var def = role === 'coach' ? myCoachId() : 'c1';
    modal('Add 1-on-1 availability', '<form data-form="add-slot"><div class="field"><label for="sl-coach">Coach</label><select id="sl-coach" name="coachId">' + db.coaches.map(function (c) { return '<option value="' + c.id + '"' + (c.id === def ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }).join('') + '</select></div>' +
      '<div class="row2"><div class="field"><label for="sl-date">Date</label><input id="sl-date" name="date" type="date" value="' + iso(addDays(TODAY, 1)) + '" required></div>' +
      '<div class="field"><label for="sl-price">Price (rand)</label><input id="sl-price" name="price" type="number" min="0" value="350" required></div></div>' +
      '<div class="row2"><div class="field"><label for="sl-start">Start</label><input id="sl-start" name="start" type="time" value="15:00" required></div>' +
      '<div class="field"><label for="sl-end">End</label><input id="sl-end" name="end" type="time" value="15:45" required></div></div>' +
      '<div class="row2"><div class="field"><label for="sl-focus">Focus</label><input id="sl-focus" name="focus" value="Batting"></div>' +
      '<div class="field"><label for="sl-venue">Venue</label><input id="sl-venue" name="venue" value="Nets A"></div></div>' +
      actions('Add slot') + '</form>');
  }
  function calEventModal(id, type) {
    if (type === 'one') {
      var b = db.bookings.find(function (x) { return x.id === id; }); if (!b) return;
      var p = player(b.playerId);
      modal('1-on-1 booking', '<p><b>' + esc(p ? p.name : 'Player') + '</b> with ' + esc(coachName(b.coachId)) + '</p>' +
        '<p class="small muted">' + fmtLong(b.date) + ' · ' + b.start + '–' + b.end + '</p>' +
        '<p>' + esc(b.focus || 'Private session') + ' · ' + rand(b.price) + (b.paid ? ' · paid (demo)' : '') + '</p>' +
        (b.notes ? '<div class="note">' + esc(b.notes) + '</div>' : '') +
        '<div class="modal-actions"><button class="btn btn-primary" data-action="close-modal">Close</button></div>');
      return;
    }
    var s = db.sessions.find(function (x) { return x.id === id; }); if (!s) return;
    modal(sessionKind(s) === 'match' ? 'Match' : 'Training session', '<p><b>' + esc(s.title) + '</b></p>' +
      '<p class="small muted">' + fmtLong(s.date) + ' · ' + s.start + '–' + s.end + ' · ' + esc(s.squad) + '</p>' +
      '<p>' + esc(s.venue) + ' · ' + esc(coachName(s.coachId)) + '</p>' +
      '<div class="modal-actions"><button class="btn btn-ghost" data-action="close-modal">Close</button>' +
      ((role === 'admin' || role === 'coach') && s.date <= TODAY_ISO ? '<button class="btn btn-primary" data-action="roll" data-id="' + s.id + '">Attendance</button>' : '') + '</div>');
  }
  function resetModal() {
    modal('Reset demo data?', '<p style="margin-bottom:12px">This restores the original sample players, sessions, attendance, reports, fees, scorecards, bookings, videos and announcements. Your changes in this browser will be cleared.</p>' +
      '<div class="modal-actions"><button class="btn btn-ghost" data-action="close-modal">Cancel</button><button class="btn btn-danger" data-action="confirm-reset">Reset demo data</button></div>');
  }

  function captureScoreDraft() {
    var f = document.querySelector('[data-form="save-scorecard"]');
    if (!f || !ui.scoreDraft) return;
    var fd = new FormData(f);
    ui.scoreDraft.title = String(fd.get('title') || '');
    ui.scoreDraft.date = fd.get('date') || TODAY_ISO;
    ui.scoreDraft.competition = fd.get('competition') || 'Club';
    ui.scoreDraft.opponent = String(fd.get('opponent') || '');
    ui.scoreDraft.venue = String(fd.get('venue') || '');
    ui.scoreDraft.squad = fd.get('squad') || 'U15';
    ui.scoreDraft.format = String(fd.get('format') || '');
    ui.scoreDraft.result = String(fd.get('result') || '');
    ui.scoreDraft.total = num(fd.get('total'));
    ui.scoreDraft.wickets = num(fd.get('wickets'));
    ui.scoreDraft.notes = String(fd.get('notes') || '');
    ui.scoreDraft.batting = ui.scoreDraft.batting.map(function (r, i) {
      var how = fd.get('bat-out-' + i) || 'caught';
      return { playerId: fd.get('bat-player-' + i), runs: num(fd.get('bat-runs-' + i)), balls: num(fd.get('bat-balls-' + i)), fours: num(fd.get('bat-fours-' + i)), sixes: num(fd.get('bat-sixes-' + i)), howOut: how, notOut: how === 'not out', catches: num(fd.get('bat-catches-' + i)), stumpings: num(fd.get('bat-stump-' + i)), runOuts: num(fd.get('bat-ro-' + i)) };
    });
    ui.scoreDraft.bowling = ui.scoreDraft.bowling.map(function (r, i) {
      return { playerId: fd.get('bowl-player-' + i), overs: num(fd.get('bowl-overs-' + i)), maidens: num(fd.get('bowl-maidens-' + i)), runs: num(fd.get('bowl-runs-' + i)), wickets: num(fd.get('bowl-wkts-' + i)), wides: 0, noBalls: 0 };
    });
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
      case 'nav': closeModal(); ui.rollDraft = null; if (t.dataset.page === 'stats/new') { ui.scoreDraft = defaultScoreDraft(); ui.pendingScoreFile = null; } if (t.dataset.page === 'videos/new') ui.pendingVideoFile = null; if (location.hash === '#/' + t.dataset.page) render(); else go(t.dataset.page); window.scrollTo(0, 0); break;
      case 'menu': case 'more': if (ui.menuOpen) closeMenu(); else openMenu(a); break;
      case 'signout': signOut(); break;
      case 'reset': resetModal(); break;
      case 'confirm-reset': db = seed(); save(); clearMedia(); ui.rollDraft = null; ui.scoreDraft = null; closeModal(); render(); toast('Demo data reset'); break;
      case 'close-modal': closeModal(); break;
      case 'peopletab': ui.peopleTab = t.dataset.tab; render(); break;
      case 'add-player': addPlayerModal(); break;
      case 'add-coach': addCoachModal(); break;
      case 'add-session': addSessionModal(); break;
      case 'add-report': addReportModal(t.dataset.pid); break;
      case 'add-announce': addAnnounceModal(); break;
      case 'week': ui.weekOffset = t.dataset.dir === '0' ? 0 : ui.weekOffset + Number(t.dataset.dir); render(); break;
      case 'roll': closeModal(); ui.rollDraft = null; go((role === 'admin' ? 'attendance/' : 'attendance/') + t.dataset.id); break;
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
      case 'reg-back': captureRegStep(); ui.regStep = Math.max(0, (ui.regStep || 0) - 1); render(); window.scrollTo(0, 0); break;
      case 'reg-again': ui.regDone = null; ui.regDraft = emptyRegDraft(); ui.regStep = 0; render(); break;
      case 'demo-parent-login': if (t.dataset.id) setActiveParent(t.dataset.id); signIn('parent', 'Parent view opened (demo)'); break;
      case 'copy-reg-link': {
        var link = registrationUrl();
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(link).then(function () { toast('Registration link copied'); }).catch(function () { toast(link); });
        else toast(link);
        break;
      }
      case 'admin-logout':
        api('/api/admin/logout', { method: 'POST' }).then(function () { toast('Admin signed out'); refreshRegistrations(true); }).catch(function () { toast('Could not sign out'); });
        break;
      case 'refresh-regs': refreshRegistrations(true); toast('Registrations refreshed'); break;
      case 'approve-reg': {
        var approveId = t.dataset.id;
        api('/api/registrations/' + encodeURIComponent(approveId), { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'approved' }) })
          .then(function (body) { applyApprovedLocally(body.registration); return refreshRegistrations(false); })
          .then(function () { render(); toast('Registration approved'); })
          .catch(function () { toast('Could not approve registration'); });
        break;
      }
      case 'reject-reg': {
        var rejectId = t.dataset.id;
        api('/api/registrations/' + encodeURIComponent(rejectId), { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'declined' }) })
          .then(function () { return refreshRegistrations(false); })
          .then(function () { render(); toast('Registration declined'); })
          .catch(function () { toast('Could not decline registration'); });
        break;
      }
      case 'pick-child': ui.parentChild = t.dataset.id; syncParentRole(); render(); break;
      case 'statstab': ui.statsTab = t.dataset.tab; render(); break;
      case 'statscomp': ui.statsComp = t.dataset.f; render(); break;
      case 'add-bat-row': captureScoreDraft(); ui.scoreDraft.batting.push(emptyBatRow()); render(); break;
      case 'add-bowl-row': captureScoreDraft(); ui.scoreDraft.bowling.push(emptyBowlRow()); render(); break;
      case 'book-slot': bookSlotModal(t.dataset.id); break;
      case 'add-slot': addSlotModal(); break;
      case 'cancel-book': {
        var bk = db.bookings.find(function (x) { return x.id === t.dataset.id; });
        if (bk) { bk.status = 'cancelled'; save(); render(); toast('Booking cancelled (demo)'); }
        break;
      }
      case 'videofilter': ui.videoFilter = t.dataset.f; render(); break;
      case 'seek-note': {
        var vid = document.getElementById('analysis-video');
        if (vid) { vid.currentTime = Number(t.dataset.t) || 0; vid.play(); }
        break;
      }
      case 'calview': ui.calView = t.dataset.v; render(); break;
      case 'calmonth': ui.calMonth = t.dataset.dir === '0' ? 0 : ui.calMonth + Number(t.dataset.dir); render(); break;
      case 'cal-event': calEventModal(t.dataset.id, t.dataset.type); break;
      case 'cal-day': {
        var dayEvents = calendarEvents().filter(function (ev) { return ev.date === t.dataset.day; });
        modal(fmtLong(t.dataset.day), (dayEvents.map(function (ev) {
          return '<div class="item"><div class="grow"><div class="t">' + esc(ev.title) + '</div><div class="s">' + ev.start + '–' + ev.end + ' · ' + esc(ev.squad || '') + ' · ' + esc(coachName(ev.coachId)) + '</div></div>' +
            '<button class="btn btn-sm btn-ghost" data-action="cal-event" data-id="' + ev.id + '" data-type="' + ev.type + '">Open</button></div>';
        }).join('') || '<div class="empty">No sessions this day.</div>') + '<div class="modal-actions"><button class="btn btn-primary" data-action="close-modal">Close</button></div>');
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
    if (el.id === 'stats-player') { ui.statsPlayer = el.value; render(); }
    if (el.id === 'book-coach') { ui.bookCoach = el.value; render(); }
    if (el.id === 'cal-coach') { ui.calCoach = el.value; render(); }
    if (el.id === 'cal-squad') { ui.calSquad = el.value; render(); }
    if (el.id === 'sc-file' && el.files && el.files[0]) { ui.pendingScoreFile = el.files[0]; toast('Scorecard file selected (stays in this browser)'); }
    if (el.id === 'vd-file' && el.files && el.files[0]) { ui.pendingVideoFile = el.files[0]; toast('Video selected (stays in this browser)'); }
    if (el.id === 'rpl-dob') {
      captureRegStep();
      if (ui.regDraft && ui.regDraft.dob) {
        ui.regDraft.squad = suggestSquad(ui.regDraft.dob);
        ui.regDraft.packageId = packageFor(ui.regDraft.squad).id;
        ui.regDraft.fee = packageFor(ui.regDraft.squad).fee;
      }
      render();
    }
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
    if (kind === 'admin-login') {
      var password = String((document.getElementById('admin-pass') || {}).value || '');
      api('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: password }) })
        .then(function () {
          role = 'admin';
          try { localStorage.setItem(ROLE_KEY, 'admin'); } catch (e) { /* ignore */ }
          location.href = '/#/home';
        })
        .catch(function () { toast('Admin sign-in failed'); });
      return;
    }
    if (kind === 'signin') {
      var email = String((document.getElementById('li-email') || {}).value || '').trim().toLowerCase();
      var matched = (db.parents || []).find(function (p) { return String(p.email || '').toLowerCase() === email; });
      if (matched) { setActiveParent(matched.id); signIn('parent', 'Signed in as parent (demo)'); return; }
      signIn(document.getElementById('li-role').value, 'Signed in (demo)'); return;
    }
    if (kind === 'register') { location.hash = '#/register'; return; }
    if (kind === 'reg-step') {
      captureRegStep();
      var d = ui.regDraft;
      if (ui.regStep === 0 && (!d.parentName || !d.parentEmail || !d.parentPhone)) { toast('Please complete parent details'); return; }
      if (ui.regStep === 1 && (!d.playerName || !d.dob || !d.school)) { toast('Please complete player details'); return; }
      if (ui.regStep === 3 && (!d.emergencyName || !d.emergencyPhone)) { toast('Please add an emergency contact'); return; }
      if (ui.regStep === 5 && (!d.consentData || !d.consentMedia || !d.consentIndemnity)) { toast('Please tick all sample consent boxes'); return; }
      if (ui.regStep >= 6) {
        submitRegistration().then(function (ok) {
          if (!ok) { toast('Please complete the registration'); return; }
          render(); toast('Registration submitted for admin review');
        }).catch(function () { toast('Could not submit registration'); });
        return;
      }
      ui.regStep++; render(); window.scrollTo(0, 0); return;
    }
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
      db.sessions.push({ id: nextId('s'), date: date, start: fd.get('start'), end: fd.get('end'), squad: fd.get('squad'), coachId: fd.get('coachId'), title: title, venue: String(fd.get('venue') || '').trim() || 'Nets A', kind: fd.get('kind') || 'training' });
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
    if (kind === 'save-scorecard') {
      captureScoreDraft();
      var d = ui.scoreDraft; if (!d || !String(d.title || '').trim()) return;
      var rec = {
        id: nextId('sc'), date: d.date, opponent: d.opponent, venue: d.venue, competition: d.competition, format: d.format,
        squad: d.squad, title: d.title, result: d.result, notes: d.notes, batting: d.batting, bowling: d.bowling,
        extras: 0, total: d.total, wickets: d.wickets, overs: d.overs, fileName: '', fileKind: '', src: '', mediaId: null
      };
      var file = ui.pendingScoreFile;
      function finishScore() {
        db.scorecards.push(rec); save(); ui.scoreDraft = null; ui.pendingScoreFile = null; go('stats/' + rec.id); toast('Scorecard saved');
      }
      if (file) {
        rec.fileName = file.name;
        rec.fileKind = /pdf$/i.test(file.name) || file.type === 'application/pdf' ? 'pdf' : 'image';
        rec.mediaId = rec.id;
        saveMedia(rec.mediaId, file, finishScore);
      } else finishScore();
    }
    if (kind === 'pay-booking') {
      var slot = db.slots.find(function (x) { return x.id === f.dataset.id; });
      if (!slot || slotTaken(slot.id)) { closeModal(); toast('That slot is no longer open'); return; }
      db.bookings.push({
        id: nextId('bk'), slotId: slot.id, playerId: myPlayerId(), coachId: slot.coachId, date: slot.date, start: slot.start, end: slot.end,
        price: slot.price, status: 'booked', paid: true, paidOn: TODAY_ISO, method: 'Demo card', focus: slot.focus, notes: String(fd.get('notes') || '').trim()
      });
      save(); closeModal(); render(); toast('Booked and paid ' + rand(slot.price) + ' (demo, nothing charged)');
    }
    if (kind === 'add-slot') {
      db.slots.push({ id: nextId('sl'), coachId: fd.get('coachId'), date: fd.get('date'), start: fd.get('start'), end: fd.get('end'), price: num(fd.get('price')), venue: String(fd.get('venue') || 'Nets A'), focus: String(fd.get('focus') || 'Private session') });
      save(); closeModal(); render(); toast('Availability added');
    }
    if (kind === 'save-video') {
      var vt = String(fd.get('title') || '').trim(); if (!vt) return;
      var pl = player(fd.get('playerId'));
      var link = String(fd.get('link') || '').trim();
      var vrec = {
        id: nextId('v'), title: vt, playerId: fd.get('playerId'), squad: pl ? pl.squad : 'U15', coachId: role === 'coach' ? myCoachId() : 'c1',
        date: TODAY_ISO, kind: fd.get('kind') || 'training', source: ui.pendingVideoFile ? 'file' : 'link', src: '', poster: '',
        fileName: ui.pendingVideoFile ? ui.pendingVideoFile.name : '', mediaId: null, link: link, notes: []
      };
      function finishVideo() { db.videos.push(vrec); save(); ui.pendingVideoFile = null; go('videos/' + vrec.id); toast('Video saved in this browser'); }
      if (ui.pendingVideoFile) { vrec.mediaId = vrec.id; saveMedia(vrec.mediaId, ui.pendingVideoFile, finishVideo); }
      else if (link) finishVideo();
      else toast('Add a video file or a link');
    }
    if (kind === 'add-video-note') {
      var video = db.videos.find(function (x) { return x.id === f.dataset.id; }); if (!video) return;
      var text = String(fd.get('text') || '').trim(); if (!text) return;
      var vidEl = document.getElementById('analysis-video');
      var tsec = fd.get('time') !== '' && fd.get('time') != null ? num(fd.get('time')) : (vidEl ? vidEl.currentTime : 0);
      video.notes = video.notes || [];
      video.notes.push({ id: nextId('vn'), time: tsec, tag: fd.get('tag') || 'Technique', text: text, author: ROLES[role].name, date: TODAY_ISO });
      save(); render(); toast('Note saved');
    }
  });

  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeModal(); closeMenu(); } });
  window.addEventListener('hashchange', function () { ui.rollDraft = route().page === 'attendance' && route().arg ? ui.rollDraft : null; render(); });

  render();
})();
