/* ビジホスボード 本体（デモ版）
   画面はここ1か所にまとめ、チャプターごとの違いは config.js にだけ置く。 */
(function () {
  'use strict';

  var CFG = window.VHB_CONFIG || {};
  var DEMO = window.VHB_DEMO;
  var STORE_KEY = 'vhboard-demo-v3';
  var MINE_KEY = 'vhboard-mine-v1'; // 自分用（本物のデータ）。この端末のブラウザにだけ保存し、どこにも送らない
  var CONN_KEY = 'vhboard-notion'; // Notionとのつなぎ（合言葉と、必要なら受け口のURL）。この端末にだけ置く
  var MEMBER_ROLES = ['ビジホス', 'グリーター', 'ビジホスリーダー', 'オープンネットワーカー', '三役'];
  var PANEL_KEY = 'vhboard-panels';

  var ROLES = ['管理者', 'ビジホスリーダー', '三役', 'オープンネットワーカー', 'グリーター', 'ビジホス'];
  var EDITORS = ['管理者', 'ビジホスリーダー', '三役'];
  var TYPES = ['ビジター', 'ゲスト', 'ゲスト（3回以上）', 'ゲスト（元メンバー）', '他チャプター', 'DNA', '立上げ', '社員・家族', '代理'];
  var PREFIX = { 'ビジター': 'V', 'ゲスト': 'GV', 'ゲスト（3回以上）': 'GV', 'ゲスト（元メンバー）': 'GV', '他チャプター': 'GE', 'DNA': 'GD', '立上げ': 'GL', '社員・家族': 'GS', '代理': '' };
  var RANKS = ['SA', 'A', 'B', 'C', 'D'];
  var RANK_LABEL = { SA: 'すぐ入会手続き', A: '入会に興味がある', B: 'もう少し情報が欲しい', C: '今はタイミングではない', D: '友人を紹介したい' };
  var VIS_ITEMS = [
    { key: 'contact', label: '電話番号・メール' },
    { key: 'detail', label: '①〜⑩（家族構成など）' },
    { key: 'tempPre', label: '事前の温度感' },
    { key: 'after', label: '後追い（事後の温度感・コメント）' }
  ];
  var WATCH = ['name', 'kana', 'cancel', 'type', 'num', 'category', 'sponsor'];
  var WATCH_LABEL = { name: '名前', kana: 'ふりがな', cancel: '取り消し', type: '種別', num: '番号', category: 'カテゴリー', sponsor: '紹介者' };

  var DEFAULT_SETTINGS = {
    visibility: {
      contact: { '管理者': 1, 'ビジホスリーダー': 1, '三役': 1, 'ビジホス': 1 },
      detail: { '管理者': 1, 'ビジホスリーダー': 1, '三役': 1, 'ビジホス': 1 },
      tempPre: { '管理者': 1, 'ビジホスリーダー': 1, '三役': 1, 'ビジホス': 1 },
      after: { '管理者': 1, 'ビジホスリーダー': 1, '三役': 1, 'ビジホス': 1 }
    },
    notify: { roles: ['オープンネットワーカー', 'グリーター'], members: [] },
    templates: {
      open: '本日は{チャプター} オンラインビジネスミーティングにご参加いただきまして、誠にありがとうございます。\nただ今より本日お越しのビジターの皆様をご紹介させていただきます。\nお名前をお呼びいたしますので、ミュートを解除の上、大きな声で【はい】と一言だけお返事いただければ幸いです。\nなお、メンバーの皆様はミュートのまま拍手をお願いします。それでは参ります。',
      visitorsEnd: '以上の方々が本日、お越しのビジターの皆様です。\nメンバーはミュートを解除の上、盛大な拍手をお願いします。（拍手）',
      guestIntro: 'またゲストとして',
      guestEnd: 'にお越しいただいております。ありがとうございます。',
      countLead: '以上、本日の定例会は',
      countEnd: 'で進行してまいります。皆様どうぞよろしくお願いいたします。',
      presenIntro: '只今より、ビジターの皆様に15秒間のプレゼンテーションをして頂きます。\nお一人ずつ、お名前をお呼び致しますので、ご準備をお願い致します。\n２点注意事項がございます。\n１点目に、ご自身の番になりましたらミュートを外していただき、プレゼンテーションのあとはミュートをオンにしていただきますよう、ご協力をお願い致します。\n２点目に、画面上に15秒間のタイマーが表示されますので、必ず時間内に終了して頂きますようお願い致します。\nそれでは参ります！',
      presenEnd: 'ビジターの皆様、素敵なプレゼンテーションを有難うございました！\nメンバーはミュートを解除の上、盛大な拍手をお願いします！\nありがとうございました。以上です。お返しします。',
      noVoice: '〇〇様、お声が届かないようですので、改めて最後にお呼びいたします。'
    },
    schedule: '▲定例会前スケジュール\n6:10 メインルームへ移動 ウェルカム準備\n6:15〜 名前変更アンド入室 スタート\n6:25〜 ビジホスがルームにいることを確認してビジターさんをお部屋に飛ばす\n※ビジホスがいないところは飛ばさない ※いない場合は後回し、だいぶ遅れている場合はビジホスに電話\n※ビジホス移動までは残っているオープンネットワーカーとグリーターで対応、または部屋に回せるメンバーがいたら電話で依頼して、ビジターさんをお部屋飛ばし\n定例会中 メンバーウィークリープレゼン後 ビジターさんをスポット当て、スポット消し'
  };

  /* ---------- 小さな道具 ---------- */
  var ICONS = {
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    alert: '<path d="M12 3 2 20h20L12 3z"/><path d="M12 10v4M12 17h.01"/>',
    check: '<path d="m5 12 5 5L20 7"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10 21a2 2 0 0 0 4 0"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    shrink: '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4.5 4.5-7 8-7s6.5 2.5 8 7"/>',
    undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16v4z"/>',
    ban: '<circle cx="12" cy="12" r="9"/><path d="m6 6 12 12"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-4 3.6-6 6.5-6s5.5 2 6.5 6"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14c2 .7 3.2 2.6 3.5 6"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    door: '<path d="M5 21V4a1 1 0 0 1 1-1h9v18"/><path d="M15 5h3a1 1 0 0 1 1 1v15M3 21h18M12 12h.01"/>',
    flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    shuffle: '<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    chev: '<path d="m9 6 6 6-6 6"/>',
    back: '<path d="m15 6-6 6 6 6"/>',
    lockfix: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/><path d="m9.5 16 2 2 3.5-3.5"/>'
  };
  function ic(name) { return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || '') + '</svg>'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function nospace(s) { return String(s || '').replace(/[\s　]+/g, ''); }
  function half(s) {
    return String(s || '').replace(/[Ａ-Ｚａ-ｚ０-９]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); }).replace(/　/g, ' ').trim();
  }
  function digits(s) { return String(s || '').replace(/\D/g, ''); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function fmtDate(iso) {
    var p = String(iso).split('-'); if (p.length < 3) return iso;
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return (+p[1]) + '/' + (+p[2]) + '（' + '日月火水木金土'.charAt(d.getDay()) + '）';
  }
  /* 期：2026/10/1〜2027/3/31が29期。4/1と10/1に1つ上がる */
  function kiOf(iso) { var p = String(iso).split('-'); return 29 + Math.floor((((+p[0]) - 2026) * 12 + (+p[1]) - 10) / 6); }
  function kiRange(ki) {
    var idx = (ki - 29) * 6, y = 2026 + Math.floor((9 + idx) / 12), m = ((9 + idx) % 12 + 12) % 12 + 1;
    var ey = m === 10 ? y + 1 : y, em = m === 10 ? 3 : 9, ed = em === 3 ? 31 : 30;
    return y + '/' + m + '/1〜' + ey + '/' + em + '/' + ed;
  }
  function todayIso() { var d = new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function toast(msg) {
    var t = $('#toast'); t.textContent = msg; t.hidden = false;
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.hidden = true; }, 2600);
  }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* 保存できない環境でも動かす */ } }
  function busy(btn, label, ms, done) {
    var html = btn.innerHTML; btn.classList.add('busy'); btn.innerHTML = '<span class="spin"></span>' + esc(label || '読み込み中…');
    setTimeout(function () { btn.classList.remove('busy'); btn.innerHTML = html; done && done(); }, ms || 700);
  }

  /* ---------- データ ---------- */
  var data = load();
  var drafts = {}; // 閉じても書きかけを残す

  function fresh() {
    var d = clone(DEMO);
    d.entries = d.entries.concat(d.entriesExtra || []); delete d.entriesExtra; delete d.refresh;
    d.settings = clone(DEFAULT_SETTINGS);
    d.role = '管理者';
    d.tab = 'meetings';
    d.baseline = {};
    d.baseAttendance = {};
    d.lastFetch = {};
    d.imported = false;
    return d;
  }
  /* サイボウズのCSVは、Shift_JISにない字（椋など）を「&#15240;」のような文字参照で書き出すので、元の字に戻す */
  function unref(v) {
    if (typeof v !== 'string' || v.indexOf('&#') < 0) return v;
    return v.replace(/&#(x[0-9a-fA-F]+|\d+);/g, function (m, n) {
      var c = n[0] === 'x' || n[0] === 'X' ? parseInt(n.slice(1), 16) : parseInt(n, 10);
      return c > 0 && c <= 0x10FFFF ? String.fromCodePoint(c) : m;
    });
  }
  function fixRefs(d) {
    var REF_FIELDS = ['name', 'kana', 'sponsor', 'company', 'category', 'chapter', 'region', 'detail', 'hostName', 'greeterName', 'zoomManual', 'after', 'next'];
    (d.entries || []).forEach(function (e) { REF_FIELDS.forEach(function (k) { if (typeof e[k] === 'string') e[k] = unref(e[k]); }); });
    (d.members || []).forEach(function (m) { ['name', 'kana', 'category'].forEach(function (k) { if (typeof m[k] === 'string') m[k] = unref(m[k]); }); });
    return d;
  }
  function load() {
    var mine = lsGet(MINE_KEY);
    if (mine) { try { var m = JSON.parse(mine); if (m && m.entries) { m.mine = true; return fixRefs(m); } } catch (e) { } }
    var raw = lsGet(STORE_KEY);
    if (raw) { try { var d = JSON.parse(raw); if (d && d.entries && !d.imported) return d; } catch (e) { } }
    return fresh();
  }
  function save() {
    if (data.mine) lsSet(MINE_KEY, JSON.stringify(data));
    else if (!data.imported) lsSet(STORE_KEY, JSON.stringify(data));
    if (data.mine && conn()) scheduleSync();
  }

  /* ---------- Notionとのつなぎ（画面 → Vercelの受け口 /api/notion → Notion） ---------- */
  var SYNC = { state: 'off', msg: '', timer: null, running: false, again: false, last: null };
  /* Vercelで開いているときは、同じサイトの /api/notion が受け口になる（GitHub Pagesのデモにはない） */
  function sameSiteApi() { return /github\.io$/.test(location.hostname) || location.protocol === 'file:' ? '' : new URL('api/notion', location.href).href; }
  function conn() {
    try { var c = JSON.parse(lsGet(CONN_KEY) || 'null'); if (!c || !c.pass) return null; var url = c.url || sameSiteApi(); return url ? { url: url, pass: c.pass, custom: !!c.url } : null; } catch (e) { return null; }
  }
  function gas(body) {
    var c = conn(); if (!c) return Promise.reject(new Error('つながっていません'));
    body.pass = String(c.pass || '').trim();
    return fetch(c.url, { method: 'POST', body: JSON.stringify(body) }) // text/plain で送り、事前確認（CORS）を出さない
      .then(function (r) { if (!r.ok && r.status === 404) throw new Error('受け口が見つかりません。Vercelで開いているか確かめてください'); return r.json(); })
      .then(function (r) { if (!r.ok) throw new Error(API_ERR[r.error] || r.error || '失敗しました'); return r; });
  }
  var API_ERR = { passcode: '合言葉が違います（Vercelの APP_PASSCODE と同じものを入れてください）', no_passcode: 'Vercelに合言葉（APP_PASSCODE）が入っていません。入れたあと Redeploy してください', no_token: 'Notionの鍵（NOTION_TOKEN）が入っていません', busy: 'ほかの保存が終わるのを待っています。少しあとでもう一度' };
  function setSync(state, msg) { SYNC.state = state; SYNC.msg = msg || ''; var b = $('#demoBand'); if (b) renderTop(); }
  function syncLabel() {
    if (!conn() || !data.mine) return '';
    return { loading: '　Notionから読み込み中…', saving: '　Notionに保存中…', ok: '　Notionに保存済み', error: '　Notionに保存できませんでした（' + SYNC.msg + '）', off: '' }[SYNC.state] || '';
  }
  function entryOut(e) {
    var o = clone(e);
    o.hostLabel = memberName(e.host, e.hostName || ''); o.greeterLabel = memberName(e.greeter, e.greeterName || ''); o.dairiForLabel = memberName(e.dairiFor, '');
    return o;
  }
  function meetingOut(m) {
    var sh = sheetOf(m.id), c = counts(m.id);
    return { meeting: m, script: sh || null, scriptText: sh ? scriptText(sh.blocks) : '', baseline: (data.baseline || {})[m.id] || null,
      baseAttendance: (data.baseAttendance || {})[m.id] || null, lastFetch: (data.lastFetch || {})[m.id] || '', absentTotal: c.absent };
  }
  function absentOut(mid) { return absentIds(mid).map(function (id) { return { id: id, name: memberName(id, id) }; }); }
  function appOut() { return { settings: data.settings, members: data.members, memberTotal: data.memberTotal }; }
  function snapshotAll() {
    var s = { m: {}, e: {}, a: {}, app: JSON.stringify(appOut()) };
    data.meetings.forEach(function (m) { s.m[m.id] = JSON.stringify(meetingOut(m)); s.a[m.id] = JSON.stringify(absentOut(m.id)); });
    data.entries.forEach(function (e) { s.e[e.id] = JSON.stringify(entryOut(e)); });
    return s;
  }
  function scheduleSync() { clearTimeout(SYNC.timer); SYNC.timer = setTimeout(runSync, 1500); }
  function runSync() {
    if (!conn() || !data.mine || SYNC.state === 'loading') return;
    if (SYNC.running) { SYNC.again = true; return; }
    var now = snapshotAll(), last = SYNC.last || { m: {}, e: {}, a: {}, app: '' };
    var meetings = data.meetings.filter(function (m) { return now.m[m.id] !== last.m[m.id]; }).map(meetingOut);
    var entries = data.entries.filter(function (e) { return now.e[e.id] !== last.e[e.id]; }).map(entryOut);
    var del = Object.keys(last.e).filter(function (id) { return !now.e[id]; });
    var att = {}; data.meetings.forEach(function (m) { if (now.a[m.id] !== last.a[m.id]) att[m.id] = absentOut(m.id); });
    var app = now.app !== last.app ? appOut() : null;
    if (!meetings.length && !entries.length && !del.length && !Object.keys(att).length && !app) { if (SYNC.state !== 'ok') setSync('ok'); return; }
    SYNC.running = true; setSync('saving');
    var ids = data.meetings.map(function (m) { return { id: m.id, date: m.date }; });
    // 参加者が多いときは分けて送る（受け口の時間切れを避ける）
    var parts = [], first = { op: 'sync', meetings: meetings, meetingIds: ids, entries: entries.slice(0, 30), deleteEntries: del, attendance: att, app: app };
    parts.push(first);
    for (var i = 30; i < entries.length; i += 30) parts.push({ op: 'sync', meetingIds: ids, entries: entries.slice(i, i + 30) });
    var chain = Promise.resolve();
    parts.forEach(function (b) { chain = chain.then(function () { return gas(b); }); });
    chain.then(function () {
      SYNC.last = now; SYNC.running = false; setSync('ok');
      if (SYNC.again) { SYNC.again = false; scheduleSync(); }
    }, function (err) {
      SYNC.running = false; setSync('error', err.message);
      if (SYNC.again) { SYNC.again = false; }
    });
  }
  /* Notionから読み込む。Notionが空で、この端末にデータがあれば、それを全部送る */
  function loadFromNotion(opt) {
    opt = opt || {};
    setSync('loading');
    var my = SYNC.loadSeq = (SYNC.loadSeq || 0) + 1; // 古い読み込みの返事は使わない
    return gas({ op: 'load' }).then(function (r) {
      if (my !== SYNC.loadSeq) return;
      var hasData = (r.meetings && r.meetings.length) || (r.entries && r.entries.length) || (r.members && r.members.length);
      if (!hasData) {
        if (data.mine) { SYNC.last = null; setSync('saving'); runSync(); toast('Notionが空だったので、この端末のデータを送ります'); }
        else setSync('ok');
        return;
      }
      if (!data.mine) startMine();
      data.meetings = r.meetings; data.entries = r.entries; data.scripts = r.scripts || {}; data.baseline = r.baseline || {};
      data.baseAttendance = r.baseAttendance || {}; data.lastFetch = r.lastFetch || {};
      if (r.settings) data.settings = Object.assign(clone(DEFAULT_SETTINGS), r.settings);
      data.members = r.members || []; data.memberTotal = r.memberTotal || data.members.length; fixRefs(data);
      data.attendance = {}; data.meetings.forEach(function (m) { data.attendance[m.id] = { absent: [], dairi: [] }; });
      relink();
      if (data.currentMeetingId && !meeting(data.currentMeetingId)) { data.currentMeetingId = ''; data.openMeeting = false; }
      if (!data.currentMeetingId && data.meetings.length) data.currentMeetingId = data.meetings.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; })[0].id;
      lsSet(MINE_KEY, JSON.stringify(data));
      SYNC.last = snapshotAll(); setSync('ok');
      render();
      if (opt.toast) toast('Notionから読み込みました（定例会' + data.meetings.length + '回・参加者' + data.entries.length + '名）');
      // 名簿から担当を探し直した分などがあれば送る
      scheduleSync();
    }, function (err) {
      if (my !== SYNC.loadSeq) return; setSync('error', err.message);
      if (err.message === API_ERR.passcode && sameSiteApi() && !(conn() && conn().custom)) { try { localStorage.removeItem(CONN_KEY); } catch (e) { } showGate('合言葉が変わったようです。新しい合言葉を入れてください'); return; }
      if (opt.toast) toast(err.message);
    });
  }
  /* 本物のCSVか名簿を初めて入れたとき、架空のデータを消して自分用に切り替える（設定とひな型は引き継ぐ） */
  function startMine() {
    if (data.mine) return;
    data.entries = []; data.meetings = []; data.attendance = {}; data.baseline = {}; data.baseAttendance = {}; data.lastFetch = {};
    data.members = []; data.memberTotal = 0; data.scripts = {}; data.openMeeting = ''; data.currentMeetingId = '';
    data.imported = false; data.mine = true; data.role = '管理者';
  }
  /* 名簿を入れ直したあと、参加者の担当ビジホス・代理元をつなぎ直す */
  function relink() {
    data.entries.forEach(function (e) {
      if (!member(e.host) && e.hostName) { var h = memberByName(e.hostName); if (h) { e.host = h.id; e.hostName = ''; } }
      if (!member(e.greeter) && e.greeterName) { var g = memberByName(e.greeterName); if (g) { e.greeter = g.id; e.greeterName = ''; } }
      if (e.type === '代理' && !member(e.dairiFor)) { var dm = memberByName(e.sponsor); e.dairiFor = dm ? dm.id : ''; }
      var hm = member(e.host); if (hm && e.imported) { hm.roles = hm.roles || []; if (hm.roles.indexOf('ビジホス') < 0) hm.roles.push('ビジホス'); }
    });
  }

  function meeting(id) { return data.meetings.find(function (m) { return m.id === (id || data.currentMeetingId); }); }
  function entriesOf(mid) { return data.entries.filter(function (e) { return e.meetingId === (mid || data.currentMeetingId); }); }
  function member(id) { return data.members.find(function (m) { return m.id === id; }); }
  function nameKeys(name) {
    var n = nospace(name).replace(/さん$/, ''), out = [n];
    var mm = n.match(/^(.*?)[（(](.*?)[）)]$/); if (mm) { out.push(mm[1], mm[2]); }
    return out.filter(Boolean);
  }
  function memberByName(name) {
    var ks = nameKeys(name); if (!ks.length) return null;
    return data.members.find(function (m) { return nameKeys(m.name).some(function (k) { return ks.indexOf(k) >= 0; }); });
  }
  function memberName(id, fallback) { var m = member(id); return m ? m.name : (fallback || ''); }
  function hasRole(m, r) { return m && m.roles && m.roles.indexOf(r) >= 0; }
  function isEditor() { return EDITORS.indexOf(data.role) >= 0; }
  function canSee(item) { var v = data.settings.visibility[item] || {}; return !!v[data.role]; }
  function prefixOf(e) { return PREFIX[e.type] || ''; }
  function isGuest(e) { return e.type !== 'ビジター' && e.type !== '代理'; }

  function numSort(a, b) {
    var pa = prefixOf(a), pb = prefixOf(b);
    var order = ['V', 'GV', 'GE', 'GD', 'GL', 'GS', ''];
    if (pa !== pb) return order.indexOf(pa) - order.indexOf(pb);
    var na = parseInt(digits(a.num), 10) || 9999, nb = parseInt(digits(b.num), 10) || 9999;
    if (na !== nb) return na - nb;
    return (+a.id || 0) - (+b.id || 0);
  }

  /* 番号を振る：ビジターはV201から。ゲストは同じ部屋（担当ビジホス）ごとに同じ番号。手で直した番号はそのまま。 */
  function assignNumbers(mid) {
    var mt = meeting(mid); if (!mt) return;
    var list = entriesOf(mid).slice().sort(function (a, b) { return (+a.id || 0) - (+b.id || 0); });
    var vis = list.filter(function (e) { return e.type === 'ビジター'; });
    var used = {};
    vis.forEach(function (e) { if (e.numManual && e.num) used[e.num] = 1; });
    if (!mt.vhFixed) {
      var n = 201;
      vis.forEach(function (e) {
        if (e.numManual) return;
        if (e.cancel) { e.num = ''; return; }
        while (used['V' + n]) n++;
        e.num = 'V' + n; used[e.num] = 1; n++;
      });
    } else {
      vis.forEach(function (e) { if (e.num) used[e.num] = 1; });
      var max = 200; Object.keys(used).forEach(function (k) { max = Math.max(max, parseInt(digits(k), 10) || 0); });
      vis.forEach(function (e) { if (!e.num && !e.cancel && !e.numManual) { max++; e.num = 'V' + max; } });
    }
    ['GV', 'GE', 'GD', 'GL', 'GS'].forEach(function (p) {
      var gs = list.filter(function (e) { return prefixOf(e) === p; });
      var rooms = {}, count = 0;
      gs.forEach(function (e) { if ((e.numManual || mt.vhFixed) && e.num) { var k = e.host || e.hostName || e.id; if (!rooms[k]) rooms[k] = e.num; count = Math.max(count, parseInt(digits(e.num), 10) || 0); } });
      if (!mt.vhFixed) { rooms = {}; count = 0; gs.forEach(function (e) { if (e.numManual && e.num) { rooms[e.host || e.hostName || e.id] = e.num; count = Math.max(count, parseInt(digits(e.num), 10) || 0); } }); }
      gs.forEach(function (e) {
        if (e.numManual) return;
        if (mt.vhFixed && e.num) return;
        if (e.cancel && !mt.vhFixed) { e.num = e.num || ''; }
        var k = e.host || e.hostName || ('solo-' + e.id);
        if (!rooms[k]) { count++; rooms[k] = p + pad2(count); }
        e.num = rooms[k];
      });
    });
    list.forEach(function (e) { if (e.type === '代理' && !e.numManual) e.num = ''; });
  }

  function snapshot(mid) {
    var m = {}; entriesOf(mid).forEach(function (e) { var o = {}; WATCH.forEach(function (k) { o[k] = e[k] || ''; }); m[e.id] = o; });
    return m;
  }
  function diffs(mid) {
    var base = data.baseline[mid]; var out = {};
    if (!base) return out;
    entriesOf(mid).forEach(function (e) {
      var b = base[e.id];
      if (!b) { out[e.id] = { kind: 'new', fields: [] }; return; }
      var f = WATCH.filter(function (k) { return unref(String(b[k] || '')) !== unref(String(e[k] || '')); });
      if (f.length) out[e.id] = { kind: 'changed', fields: f, before: b };
    });
    return out;
  }
  function attendanceDiff(mid) {
    var base = data.baseAttendance[mid]; var cur = data.attendance[mid];
    if (!base || !cur) return [];
    var res = [];
    cur.absent.forEach(function (id) { if (base.absent.indexOf(id) < 0) res.push(memberName(id) + 'さんが欠席'); });
    base.absent.forEach(function (id) { if (cur.absent.indexOf(id) < 0) res.push(memberName(id) + 'さんの欠席が取り消し'); });
    return res;
  }

  function revisits(e) {
    var ph = digits(e.phone), em = String(e.email || '').trim().toLowerCase();
    var mt = meeting(e.meetingId); if (!mt) return [];
    return data.entries.filter(function (o) {
      if (o === e || o.meetingId === e.meetingId) return false;
      var om = meeting(o.meetingId); if (!om || om.date >= mt.date) return false;
      return (ph && ph.length >= 9 && digits(o.phone) === ph) || (/@/.test(em) && String(o.email || '').trim().toLowerCase() === em);
    }).map(function (o) { return meeting(o.meetingId).date; }).sort();
  }

  /* メンバーの呼び方：ふりがながあれば名字のふりがな、なければ名字（空白がなければ名前全体） */
  function memberReading(m) {
    if (m.kana) return m.kana.split(/[\s　]+/)[0];
    return String(m.name || '').trim().split(/[\s　]+/)[0];
  }
  /* 苗字だけにする：空白があれば前の部分。空白がなく漢字だけの3文字以上の名前は、前の2文字を苗字とみなす */
  function surnameOf(n) {
    n = String(n || '').trim().replace(/さん$/, '');
    var p = n.split(/[\s　]+/);
    if (p.length > 1) return p[0];
    if (/^[\u3400-\u9FFF\uF900-\uFAFF々〆ヶ]{3,}$/.test(n)) return n.slice(0, 2);
    var k = n.match(/^([\u3400-\u9FFF\uF900-\uFAFF々〆ヶ]+)[\u3040-\u30FF]/); // 寺坂たくみ → 寺坂
    if (k) return k[1];
    return n;
  }
  function sponsorReading(e) {
    var s = (e.sponsor || '').trim();
    if (!s || s === '*') return '';
    if (/^[GＧ]$/.test(s)) return 'G';
    var m = memberByName(s);
    if (m && m.name && /[\s　]/.test(String(m.name).trim())) return String(m.name).trim().split(/[\s　]+/)[0];
    return surnameOf(m ? m.name : s);
  }
  /* Zoomの表示名：手で直した名前があればそれを使い、なければ命名規則で自動で作る */
  function zoomName(e) { return (e.zoomManual && String(e.zoomManual).trim()) || zoomAuto(e); }
  function zoomAuto(e) {
    var nm = nospace(e.name), cat = e.category || '', han = half(e.han || '*') || '*';
    var p = prefixOf(e);
    if (e.type === '代理') return '代理人/' + han + '/' + nm + '/' + cat;
    if (p === 'GE') return (e.num || 'GE??') + '/' + (e.chapter || e.company || '*') + '/' + nm + '/' + cat;
    if (p === 'GD') return (e.num || 'GD??') + '/' + nm + '/' + cat;
    if (p === 'GL') return (e.num || 'GL??') + '/' + (e.company || 'グループ名') + '/' + nm;
    return (e.num || p + '???') + '/' + han + '/' + nm + '/' + cat;
  }
  function hostZoom(e) {
    var m = member(e.host); if (!m) return '';
    var mid;
    if (e.type === '代理') { var dm = member(e.dairiFor); mid = 'D' + (dm ? dm.num : '???'); }
    else if (e.type === 'ビジター') mid = 'VH' + digits(e.num);
    else mid = 'VH' + (e.num || '');
    return (m.num || '*') + '/' + mid + '/' + (m.han || '*') + '/' + nospace(m.name) + '/' + (m.category || '');
  }
  function typeTag(e) {
    if (e.cancel) return '<span class="tag t-cancel">キャンセル</span>';
    var cls = e.type === 'ビジター' ? 't-visitor' : e.type === '代理' ? 't-dairi' : e.type === '他チャプター' ? 't-ge' : 't-guest';
    return '<span class="tag ' + cls + '">' + esc(e.type) + '</span>';
  }
  /* ふりがな欄に「確認」「要確認」「?」などの書き込みだけがあるときは、ふりがなが無いものとして扱う */
  function realKana(e) { var k = String(e.kana || '').trim(); return /^(要?確認|未確認|確認中|不明|未定|[?？]+|[-－ー―]+)$/.test(k) ? '' : k; }
  /* 同じ定例会で、キャンセルでない人どうしの番号が重なっている */
  function dupNum(e) { if (e.cancel || !e.num || e.type !== 'ビジター') return false; return entriesOf(e.meetingId).some(function (o) { return o !== e && !o.cancel && o.num === e.num; }); }
  function needsCheck(e) { return !e.cancel && (!realKana(e) || !e.kanaOk || !e.typeOk || dupNum(e)); }

  function absentIds(mid) {
    var mt = meeting(mid) || {}, att = data.attendance[mid || data.currentMeetingId] || { absent: [] };
    var out = att.absent.slice();
    (mt.absentIds || []).forEach(function (id) { if (out.indexOf(id) < 0) out.push(id); });
    return out;
  }
  function dairiFrom(mid) { return entriesOf(mid).filter(function (e) { return !e.cancel && e.type === '代理' && e.dairiFor; }).map(function (e) { return e.dairiFor; }); }
  function absentSearch(mid, q) {
    q = (q || '').trim().toLowerCase();
    var abs = absentIds(mid), dairi = dairiFrom(mid);
    var hit = data.members.filter(function (m) {
      if (!q) return false;
      return [m.name, m.name.replace(/\s/g, ''), m.kana || '', (m.kana || '').replace(/\s/g, ''), m.category || '', m.han || '', m.num || ''].some(function (t) { return t.toLowerCase().indexOf(q) >= 0; });
    }).slice(0, 8);
    if (!q) return '';
    if (!hit.length) return '<div class="abs-empty">名簿に見つかりません</div>';
    return hit.map(function (m) {
      var done = abs.indexOf(m.id) >= 0, dr = dairi.indexOf(m.id) >= 0;
      return '<button type="button" class="abs-hit" data-absadd="' + m.id + '"' + (done || dr ? ' disabled' : '') + '><b>' + esc(m.name) + '</b><small>' + esc((m.kana || '') + '／' + (m.category || '') + '／' + (m.han || '')) + '</small>' +
        (done ? '<span class="tag t-cancel">登録済み</span>' : dr ? '<span class="tag t-dairi">代理を出しています</span>' : '<span class="abs-plus">' + ic('plus') + '</span>') + '</button>';
    }).join('');
  }
  /* 在籍数は、開催日にその日のメンバー数で固定する（あとで退会・入会があっても動かない）。本番では水曜4:30の取り直しでメンバーDBの在籍人数を定例会DBの「在籍数」に書く */
  function freezeMembers() {
    var t = todayIso(), changed = false;
    data.meetings.forEach(function (m) {
      if (m.date <= t && !m.memberFixed && (data.memberTotal || (m.memberTotal !== undefined && m.memberTotal !== null && m.memberTotal !== ''))) { if (m.memberTotal === undefined || m.memberTotal === null || m.memberTotal === '') m.memberTotal = data.memberTotal; m.memberFixed = m.date; changed = true; }
    });
    if (changed) save();
  }
  function counts(mid) {
    var list = entriesOf(mid).filter(function (e) { return !e.cancel; });
    var att = data.attendance[mid] || { absent: [], dairi: [] };
    var v = list.filter(function (e) { return e.type === 'ビジター'; }).length;
    var d = list.filter(function (e) { return e.type === '代理'; }).length;
    var g = list.length - v - d;
    var mt = meeting(mid) || {};
    // 欠席の人数は定例会ごとに登録する。未登録なら久保田さんの仕組みから受け取った人数を使う
    // 欠席は名簿から登録した人と、久保田さんの仕組みから受け取った人を合わせて数える
    var absentNamed = absentIds(mid).length, absentExtra = +(mt.absentExtra || 0);
    var absent = absentNamed + absentExtra;
    var enrolled = (mt.memberTotal !== undefined && mt.memberTotal !== null && mt.memberTotal !== '') ? +mt.memberTotal : data.memberTotal;
    var mem = enrolled - absent - d; // 代理を出したメンバーは、代理の人数と同じ
    return { visitor: v, guest: g, dairi: d, member: mem, absent: absent, enrolled: enrolled, absentFromLink: att.absent.length, absentNamed: absentNamed, absentExtra: absentExtra, total: mem + v + g + d };
  }

  /* ---------- 画面の土台 ---------- */
  var TABS = ['meetings', 'follow', 'import', 'settings'];
  var SUBS = ['summary', 'list', 'assign', 'script', 'greeter'];
  var SUB_LABEL = { summary: '概要', list: '参加者', assign: '担当決め', script: '読み上げ', greeter: 'グリーター' };
  var SUB_ICON = { summary: 'chart', list: 'users', assign: 'shuffle', script: 'mic', greeter: 'door' };
  var PAGE_TITLE = { meetings: '定例会', follow: '後追い', import: '取り込み', settings: '設定' };
  function visibleSubs() { return SUBS.slice(); }
  function openMeetingPage(mid, sub) {
    if (mid) data.currentMeetingId = mid;
    data.tab = 'meetings'; data.openMeeting = true; data.sub = sub || 'list';
  }
  function visibleTabs() {
    return TABS.filter(function (t) {
      if (t === 'settings' || t === 'import') return isEditor() || data.role === 'オープンネットワーカー';
      if (t === 'follow') return canSee('after');
      return true;
    });
  }

  function renderTop() {
    if (data.tab === 'after' || data.sub === 'after') { data.tab = 'follow'; data.sub = 'list'; data.openMeeting = false; } // 以前の保存データ
    if (SUBS.indexOf(data.tab) >= 0) { data.sub = data.tab; data.tab = 'meetings'; data.openMeeting = true; }
    if (!meeting()) { data.openMeeting = false; if (data.meetings[0]) data.currentMeetingId = data.meetings[0].id; }
    $('#roleSelect').innerHTML = ROLES.map(function (r) { return '<option' + (r === data.role ? ' selected' : '') + '>' + r + '</option>'; }).join('');
    var band = $('#demoBand');
    band.hidden = CFG.mode !== 'demo';
    band.classList.toggle('mine', !!data.mine);
    band.textContent = data.mine ? (conn() ? '自分用：Notionにつないで保存しています。' + syncLabel() : '自分用：データはこの端末のブラウザにだけ保存しています（どこにも送りません）。') + (data.members.length ? '' : 'メンバー名簿がまだ入っていません（取り込みから入れられます）。') : 'デモ版：架空のデータで動いています。ログインは「見る人」の切り替えで代わりに試せます。';
    band.classList.toggle('err', SYNC.state === 'error' && !!conn());
    var vt = visibleTabs();
    if (vt.indexOf(data.tab) < 0) data.tab = 'meetings';
    $$('#tabs button').forEach(function (b) {
      b.hidden = vt.indexOf(b.dataset.tab) < 0;
      b.setAttribute('aria-selected', b.dataset.tab === data.tab ? 'true' : 'false');
    });
    $$('.side-item').forEach(function (b) {
      b.hidden = vt.indexOf(b.dataset.tab) < 0;
      b.classList.toggle('on', b.dataset.tab === data.tab);
      if (b.dataset.tab === data.tab) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    var sd = data.tab === 'settings' && settingDef(data.settingsPage);
    var om = data.tab === 'meetings' && data.openMeeting && meeting();
    $('#pageTitle').textContent = sd ? '設定｜' + sd.label : om ? kiOf(om.date) + '期　' + fmtDate(om.date) + (om.no ? ' 第' + om.no + '回' : '') + 'の定例会' : (PAGE_TITLE[data.tab] || '');
    moveInk();
  }
  function moveInk() { placeInk(); requestAnimationFrame(placeInk); setTimeout(placeInk, 350); }
  function placeInk() {
    var b = $('#tabs button[aria-selected="true"]'); var ink = $('#tabInk');
    if (!b) return;
    // 黒い塗りつぶしを、選んだ項目の位置まですべらせる
    ink.style.width = b.offsetWidth + 'px'; ink.style.height = b.offsetHeight + 'px';
    ink.style.transform = 'translate(' + b.offsetLeft + 'px,' + b.offsetTop + 'px)';
  }

  /* スマホ：画面を左右にすべらせて、下のメニューを切り替える */
  function goTab(tab, dir) {
    if (tab === 'settings') data.settingsPage = '';
    if (tab === 'meetings') data.openMeeting = false;
    data.tab = tab; save();
    var mn = $('#main');
    if (dir && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      mn.classList.remove('slide-l', 'slide-r'); void mn.offsetWidth;
      mn.classList.add(dir > 0 ? 'slide-l' : 'slide-r');
      setTimeout(function () { mn.classList.remove('slide-l', 'slide-r'); }, 320);
    }
    render(); window.scrollTo(0, 0);
  }
  /* 定例会のページ：中のメニュー（参加者・担当決め・読み上げ・グリーター）も左右で切り替える */
  var subInkFrom = null;
  function onMeetingPage() { return data.tab === 'meetings' && data.openMeeting && meeting(); }
  function goSub(sub, dir, opt) {
    opt = opt || {};
    if (sub === data.sub) return;
    var on = $('.subtabs [aria-selected="true"]'); subInkFrom = opt.inkFrom || (on ? { x: on.offsetLeft, w: on.offsetWidth } : null);
    data.sub = sub; save(); render();
    var sb = $('#subBody');
    if (dir && sb && !opt.still && !matchMedia('(prefers-reduced-motion: reduce)').matches) { sb.classList.add(dir > 0 ? 'slide-l' : 'slide-r'); setTimeout(function () { sb.classList.remove('slide-l', 'slide-r'); }, 320); }
    var bar = $('.subtabs'), body = $('#mtSheetBody');
    if (bar && body && bar.getBoundingClientRect().top < body.getBoundingClientRect().top) bar.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
  function bindSubBarDrag() {
    var bar = $('.subtabs'), ink = $('#subInk'); if (!bar || !ink) return;
    var on = false, moved = false, bx = 0;
    function btnAt(x) { var hit = null; $$('.subtabs button').forEach(function (b) { var r = b.getBoundingClientRect(); if (x >= r.left && x <= r.right) hit = b; }); return hit; }
    bar.addEventListener('touchstart', function (ev) { on = true; moved = false; bx = ev.touches[0].clientX; }, { passive: true });
    bar.addEventListener('touchmove', function (ev) {
      if (!on) return; var x = ev.touches[0].clientX; if (Math.abs(x - bx) > 8) moved = true; if (!moved) return;
      if (ev.cancelable) ev.preventDefault();
      var b = btnAt(x); if (!b) return;
      // 指の位置に、すぐついてくる（遅れて追いかけない）
      var br = bar.getBoundingClientRect(), w = b.offsetWidth, left = Math.max(4, Math.min(bar.clientWidth - w - 4, x - br.left - w / 2));
      ink.style.transition = 'none'; ink.style.width = w + 'px'; ink.style.transform = 'translateX(' + left + 'px)';
      $$('.subtabs button').forEach(function (o) { o.classList.toggle('hover', o === b); });
    }, { passive: false });
    bar.addEventListener('touchend', function (ev) {
      if (!on) return; on = false;
      $$('.subtabs button').forEach(function (o) { o.classList.remove('hover'); });
      if (!moved) return; ev.preventDefault();
      var b = btnAt(ev.changedTouches[0].clientX) || $('.subtabs [aria-selected="true"]'), vs = visibleSubs();
      // 離したところから、いちばん近い項目にすっと収まる（前の位置には戻らない）
      var m = /translateX\(([-\d.]+)px\)/.exec(ink.style.transform), from = { x: m ? +m[1] : b.offsetLeft, w: ink.offsetWidth };
      ink.style.transition = '';
      if (b.dataset.sub === data.sub) { ink.style.width = b.offsetWidth + 'px'; ink.style.transform = 'translateX(' + b.offsetLeft + 'px)'; return; }
      goSub(b.dataset.sub, vs.indexOf(b.dataset.sub) - vs.indexOf(data.sub), { inkFrom: from, still: true });
    }, { passive: false });
  }
  function bindSwipe() {
    var el = document, mn = $('#main');
    var sx = 0, sy = 0, st = 0, ok = false, mode = '';
    var tgt = mn, sub = false;
    function neighbor(d) { var vt = sub ? visibleSubs() : visibleTabs(), j = vt.indexOf(sub ? data.sub : data.tab) + d; return j >= 0 && j < vt.length ? vt[j] : null; }
    function canStart(t) {
      if (innerWidth >= 1024 || !$('#sheet').hidden) return false;
      var inMt = !!t.closest('#mtSheet');
      if (!inMt && (!t.closest('.content') || !$('#mtSheet').hidden)) return false;
      if (t.closest('input, textarea, select, .subtabs, [data-noswipe]')) return false;
      // 横にスクロールできる場所（auto/scroll）の中では切り替えない
      for (var n = t; n && n !== document.body; n = n.parentElement) { if (n.classList && n.classList.contains('sheet-body')) break; var ox = getComputedStyle(n).overflowX; if ((ox === 'auto' || ox === 'scroll') && n.scrollWidth > n.clientWidth + 2) return false; }
      return true;
    }
    // 1) 画面を左右にすべらせる：指についてくる → 離した位置で隣のメニューへ
    el.addEventListener('touchstart', function (ev) {
      ok = false; mode = '';
      if (ev.touches.length !== 1 || !canStart(ev.target)) return;
      sub = !!ev.target.closest('#mtSheet'); tgt = sub ? ($('#subBody') || mn) : mn;
      if (sub && !ev.target.closest('#subBody')) return; // 定例会のページでは、中のメニューの下だけで切り替える
      sx = ev.touches[0].clientX; sy = ev.touches[0].clientY; st = Date.now(); ok = true;
    }, { passive: true });
    el.addEventListener('touchmove', function (ev) {
      if (!ok) return;
      var dx = ev.touches[0].clientX - sx, dy = ev.touches[0].clientY - sy;
      if (!mode) { if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return; mode = Math.abs(dx) > Math.abs(dy) * 1.3 ? 'x' : 'y'; }
      if (mode !== 'x') return;
      if (ev.cancelable) ev.preventDefault();
      var edge = !neighbor(dx < 0 ? 1 : -1);
      tgt.style.transition = 'none';
      tgt.style.transform = 'translateX(' + (edge ? dx * 0.2 : dx) + 'px)';
      tgt.style.opacity = String(1 - Math.min(0.6, Math.abs(dx) / 500));
    }, { passive: false });
    function release(ev) {
      if (!ok) return; ok = false;
      if (mode !== 'x') { mode = ''; return; }
      mode = '';
      var dx = ev.changedTouches[0].clientX - sx, fast = Math.abs(dx) > 30 && Date.now() - st < 250;
      var next = neighbor(dx < 0 ? 1 : -1);
      var t = tgt;
      t.style.transition = 'transform .2s ease, opacity .2s ease';
      if (next && (Math.abs(dx) > innerWidth * 0.22 || fast)) {
        // 離したら、その場で次の画面に入れ替える（戻る動きを入れない）
        t.style.transition = 'none'; t.style.transform = ''; t.style.opacity = '';
        if (sub) goSub(next, dx < 0 ? 1 : -1, { still: true }); else goTab(next, 0);
        var nt = sub ? $('#subBody') : mn; if (nt) { nt.classList.add('pop-in'); setTimeout(function () { nt.classList.remove('pop-in'); }, 200); }
      } else {
        t.style.transform = ''; t.style.opacity = '';
        setTimeout(function () { t.style.transition = ''; }, 220);
      }
    }
    el.addEventListener('touchend', release, { passive: true });
    el.addEventListener('touchcancel', release, { passive: true });

    // 2) 下のメニューの上を指でなぞる：黒い塗りつぶしが指についてきて、離したところに切り替わる
    var bar = $('#tabs'), ink = $('#tabInk'), barOn = false, barMoved = false, bx = 0;
    function btnAt(x) { var hit = null; $$('#tabs button').forEach(function (b) { if (b.hidden) return; var r = b.getBoundingClientRect(); if (x >= r.left && x <= r.right) hit = b; }); return hit; }
    bar.addEventListener('touchstart', function (ev) { barOn = true; barMoved = false; bx = ev.touches[0].clientX; }, { passive: true });
    bar.addEventListener('touchmove', function (ev) {
      if (!barOn) return;
      var x = ev.touches[0].clientX; if (Math.abs(x - bx) > 8) barMoved = true;
      if (!barMoved) return;
      if (ev.cancelable) ev.preventDefault();
      var b = btnAt(x); if (!b) return;
      var br = bar.getBoundingClientRect(), w = b.offsetWidth, left = Math.max(4, Math.min(bar.clientWidth - w - 4, x - br.left - w / 2));
      ink.style.transition = 'none'; ink.style.transform = 'translate(' + left + 'px,' + b.offsetTop + 'px)';
      $$('#tabs button').forEach(function (o) { o.classList.toggle('hover', o === b); });
    }, { passive: false });
    bar.addEventListener('touchend', function (ev) {
      if (!barOn) return; barOn = false;
      $$('#tabs button').forEach(function (o) { o.classList.remove('hover'); });
      if (!barMoved) return; // ふつうに押したときは、ボタンのクリックで切り替わる
      ev.preventDefault();
      var b = btnAt(ev.changedTouches[0].clientX);
      ink.style.transition = '';
      if (!b || b.dataset.tab === data.tab) { moveInk(); return; }
      goTab(b.dataset.tab, 0); // 画面はその場で切り替える（横に流さない）
    }, { passive: false });
  }

  function render() {
    renderTop();
    var key = data.tab;
    var fn = { meetings: renderMeetings, follow: renderFollow, import: renderImport, settings: renderSettings }[key];
    $('#main').innerHTML = fn();
    bindPanels();
    (BIND[key] || function () { })();
    // 定例会の詳細は、下からせり出すポップアップで開く
    if (data.tab === 'meetings' && data.openMeeting && meeting()) showMeetingSheet(); else hideMeetingSheet();
  }

  /* 開いたり閉じたりできるパネル */
  function panelState() { try { return JSON.parse(lsGet(PANEL_KEY) || '{}'); } catch (e) { return {}; } }
  function panel(id, title, count, body, tools) {
    var closed = panelState()[id] === 'closed';
    if (tools && typeof tools === 'object') return panelCard(id, title, count, body, tools, closed);
    return '<section class="panel' + (closed ? ' closed' : '') + '" data-panel="' + id + '">' +
      '<div class="panel-head"><h3>' + title + '</h3>' + (count != null ? '<span class="count">（' + count + '）</span>' : '') +
      '<span class="spacer"></span>' + (tools || '') + '<button class="toggle" type="button">' + (closed ? '開く' : '閉じる') + '</button></div>' +
      '<div class="panel-body">' + body + '</div></section>';
  }
  /* 左に開け閉めのボタンとアイコン、見出しの下に説明を置くパネル（opt: { icon, tone, desc, tools }） */
  function panelCard(id, title, count, body, opt, closed) {
    if (opt.noToggle) closed = false; // 開け閉めなし（いつも開いている）
    return '<section class="panel pcard' + (closed ? ' closed' : '') + (opt.noToggle ? ' no-toggle' : '') + '" data-panel="' + id + '">' +
      '<div class="pcard-head">' + (opt.noToggle ? '' : '<button class="toggle pc-toggle" type="button" aria-expanded="' + (!closed) + '" aria-label="' + (closed ? '開く' : '閉じる') + '">' + ic('chev') + '</button>') +
      '<span class="pc-icon tone-' + (opt.tone || 'gray') + '">' + ic(opt.icon || 'users') + '</span>' +
      '<div class="pc-text"><h3>' + title + (count != null ? '<span class="count">（' + count + '）</span>' : '') + '</h3>' + (opt.desc ? '<p>' + opt.desc + '</p>' : '') + '</div>' +
      (opt.tools ? '<div class="pc-tools">' + opt.tools + '</div>' : '') + '</div>' +
      '<div class="panel-body">' + body + '</div></section>';
  }
  /* 開け閉めしても画面が上に飛ばないようにする。
     閉じると中身が短くなり、ブラウザがスクロール位置を下限に合わせて縮めるので、
     下に一時的な余白を足して位置を保ち、押した見出しが同じ場所に残るように合わせる。
     余白は上にスクロールして要らなくなった分だけ減らす。 */
  function scrollBox(el) {
    for (var n = el.parentElement; n && n !== document.body; n = n.parentElement) {
      var oy = getComputedStyle(n).overflowY;
      if ((oy === 'auto' || oy === 'scroll') && n.scrollHeight > n.clientHeight) return n;
    }
    return null;
  }
  function keepPlace(anchor, fn) {
    var box = scrollBox(anchor), win = !box;
    var top0 = anchor.getBoundingClientRect().top, st0 = win ? window.scrollY : box.scrollTop;
    var host = win ? document.body : box;
    var sp = host.querySelector(':scope > .keep-spacer');
    if (!sp) { sp = document.createElement('div'); sp.className = 'keep-spacer'; host.appendChild(sp); }
    sp.style.height = (sp.offsetHeight + (win ? document.documentElement.scrollHeight : box.scrollHeight)) + 'px';
    fn();
    var diff = anchor.getBoundingClientRect().top - top0;
    if (win) window.scrollTo(0, st0 + diff); else box.scrollTop = st0 + diff;
    trimSpacer(host, box);
    if (!host._keepBound) {
      host._keepBound = true;
      (win ? window : box).addEventListener('scroll', function () { trimSpacer(host, box); }, { passive: true });
    }
  }
  function trimSpacer(host, box) {
    var sp = host.querySelector(':scope > .keep-spacer'); if (!sp) return;
    var win = !box, h = sp.offsetHeight;
    var view = win ? window.innerHeight : box.clientHeight, st = win ? window.scrollY : box.scrollTop;
    var full = win ? document.documentElement.scrollHeight : box.scrollHeight;
    var need = Math.max(0, Math.ceil(st + view - (full - h)));
    if (need < h) sp.style.height = need + 'px';
  }
  function keepOnToggle(sel) {
    $$(sel).forEach(function (el) {
      var f = el.onclick; if (!f || f._kept) return;
      var g = function (ev) { var self = this; keepPlace(el, function () { f.call(self, ev); }); };
      g._kept = true; el.onclick = g;
    });
  }
  function bindPanels() {
    $$('.panel .toggle').forEach(function (b) {
      b.onclick = function () {
        var p = b.closest('.panel'); var st = panelState();
        var closed = !p.classList.contains('closed'); p.classList.toggle('closed', closed);
        if (b.classList.contains('pc-toggle')) { b.setAttribute('aria-expanded', String(!closed)); b.setAttribute('aria-label', closed ? '開く' : '閉じる'); }
        else b.textContent = closed ? '開く' : '閉じる';
        st[p.dataset.panel] = closed ? 'closed' : 'open'; lsSet(PANEL_KEY, JSON.stringify(st));
      };
    });
    keepOnToggle('.panel .toggle');
    // 見出しのところを押しても開け閉めできる（ボタンやリンクは除く）
    $$('.pcard-head').forEach(function (h) {
      h.onclick = function (ev) { if (ev.target.closest('button, a, input, select, label')) return; var t = $('.pc-toggle', h); if (t) t.click(); };
    });
  }

  /* ---------- 変更のお知らせ ---------- */
  function noticeHtml(mid) {
    var me = data.role;
    var notifyOn = data.settings.notify.roles.indexOf(me) >= 0 || isEditor();
    if (!notifyOn) return '';
    var d = diffs(mid); var ids = Object.keys(d); var att = attendanceDiff(mid);
    if (!ids.length && !att.length) return '';
    var lines = ids.map(function (id) {
      var e = data.entries.find(function (x) { return x.id === id; }); var x = d[id];
      var nm = esc(e.name);
      if (x.kind === 'new') return nm + 'さんが追加（' + esc(e.num || e.type) + '）';
      return x.fields.map(function (f) {
        if (f === 'cancel') return nm + 'さんが' + (e.cancel ? 'キャンセル' : 'キャンセルの取り消し');
        return nm + 'さんの' + WATCH_LABEL[f] + 'が「' + esc(x.before[f] || '空') + '」→「' + esc(e[f] || '空') + '」';
      }).join('、');
    }).concat(att.map(esc));
    return '<div class="notice"><h4>' + ic('bell') + (esc(data.lastFetch[mid] || '前回の取得')) + 'から変わったところ（' + lines.length + '件）</h4><ul>' +
      lines.map(function (l) { return '<li>' + l + '</li>'; }).join('') + '</ul>' +
      '<button class="btn small" id="ackChanges" type="button">' + ic('check') + '確認した</button></div>';
  }

  /* ---------- 定例会ごとのビジター（期でまとめる） ---------- */
  var BIND = {};
  var mtOpen = {}; // 開いている定例会（この画面の中だけ）
  var mtFilter = { ki: null, q: '' }; // null＝はじめは今期
  function renderMeetings() {
    var curKi = kiOf(todayIso());
    var kis = {}; data.meetings.forEach(function (m) { kis[kiOf(m.date)] = 1; });
    var kiList = Object.keys(kis).map(Number).sort(function (a, b) { return b - a; });
    var q = nospace(mtFilter.q);
    var st = panelState();
    if (mtFilter.ki === null) mtFilter.ki = kiList.indexOf(curKi) >= 0 ? String(curKi) : '';
    var h = (isEditor() ? '<div class="list-tools"><button class="btn small primary" type="button" id="addMeeting">' + ic('plus') + '定例会を追加</button></div>' : '') + '<div class="filter-row"><select id="kiFilter"><option value="">すべての期</option>' + kiList.map(function (k) { return '<option value="' + k + '"' + (String(k) === String(mtFilter.ki) ? ' selected' : '') + '>' + k + '期' + (k === curKi ? '（今期）' : '') + '</option>'; }).join('') + '</select>' +
      '<input type="search" id="mtSearch" placeholder="ビジターの名前・ふりがな・カテゴリーで探す" value="' + esc(mtFilter.q) + '"></div>';
    var shown = 0;
    kiList.forEach(function (k) {
      if (mtFilter.ki && String(k) !== String(mtFilter.ki)) return;
      var ms = data.meetings.filter(function (m) { return kiOf(m.date) === k; }).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
      var rows = '', lastMonth = '', monthCount = {};
      ms.forEach(function (m) { var ym = m.date.slice(0, 7); monthCount[ym] = (monthCount[ym] || 0) + 1; });
      ms.forEach(function (m) {
        var list = entriesOf(m.id).slice().sort(numSort);
        if (q) list = list.filter(function (e) { return nospace(e.name + e.kana + e.category + e.company).indexOf(q) >= 0; });
        if (q && !list.length) return;
        var c = counts(m.id);
        var ym = m.date.slice(0, 7);
        if (ym !== lastMonth) {
          var moClosed = st['mo-' + ym] === 'closed';
          rows += (lastMonth ? '</div>' : '') + '<button type="button" class="month-head' + (moClosed ? ' closed' : '') + '" data-mo="' + ym + '" aria-expanded="' + !moClosed + '"><span class="caret"></span><b>' + (+ym.slice(0, 4)) + '年' + (+ym.slice(5, 7)) + '月</b><span class="mo-n">' + monthCount[ym] + '回</span></button><div class="month-body' + (moClosed ? ' closed' : '') + '">';
          lastMonth = ym;
        }
        var cancels = entriesOf(m.id).filter(function (e) { return e.cancel; }).length;
        var sa = entriesOf(m.id).filter(function (e) { return e.after && (e.after.rank === 'SA' || e.after.rank === 'A'); }).length;
        rows += '<div class="mt-row' + (m.id === data.currentMeetingId ? ' current' : '') + '" data-mt="' + m.id + '">' +
          '<div class="mt-top" data-open="' + m.id + '"><span class="date">' + fmtDate(m.date) + '</span><span class="note" style="margin:0">' + (m.no ? '第' + m.no + '回' : '回数未設定') + '</span>' +
          (m.vhFixed ? '<span class="tag t-dark">VH確定</span>' : '') + (sheetOf(m.id) ? '<span class="tag t-dark">原稿あり</span>' : '') +
          '<span class="nums"><span class="tag t-visitor">ビジター ' + c.visitor + '</span><span class="tag t-guest">ゲスト ' + c.guest + '</span>' + (c.dairi ? '<span class="tag t-dairi">代理 ' + c.dairi + '</span>' : '') +
          '<span class="tag t-cancel">欠席 ' + c.absent + '</span><span class="tag t-cancel">総勢 ' + c.total + '</span>' + (sa && canSee('after') ? '<span class="tag t-new">SA・A ' + sa + '</span>' : '') + '</span>' + ic('chev') + '</div>' +
          (q ? '<div class="mt-list">' + list.map(function (e) {
            return '<div class="mt-person' + (e.cancel ? ' cancel' : '') + '"><span class="num" style="font-weight:700">' + esc(e.num || (e.type === '代理' ? '代理' : '―')) + '</span>' +
              '<span><span class="nm">' + esc(e.name) + '</span>　<span class="note" style="margin:0">' + esc(e.kana || '') + '</span> ' + typeTag(e) + '</span><span></span>' +
              '<span class="sub">' + esc(e.category || '') + '／紹介者：' + esc(e.type === '代理' ? memberName(e.dairiFor, e.sponsor) : (e.sponsor || '―')) + '</span></div>';
          }).join('') + '</div>' : '') +
          '</div>';
        shown++;
      });
      if (rows) rows += '</div>';
      if (!rows) return;
      var closed = st['ki-' + k] === 'closed';
      h += '<div class="ki-head' + (closed ? ' closed' : '') + '" data-ki="' + k + '"><h3><span class="caret"></span>' + k + '期' + (k === curKi ? ' <span class="tag t-visitor">今期</span>' : '') + '</h3><span class="range">' + kiRange(k) + '</span>' +
        '</div>' +
        '<div class="ki-body' + (closed ? ' closed' : '') + '">' + rows + '</div>';
    });
    if (!shown) h += '<div class="empty">当てはまる定例会がありません。</div>';
    return h;
  }
  BIND.meetings = function () {
    $('#kiFilter').onchange = function (ev) { mtFilter.ki = ev.target.value; render(); };
    var srch = $('#mtSearch');
    srch.oninput = function () { mtFilter.q = srch.value; clearTimeout(srch._t); srch._t = setTimeout(function () { render(); var s2 = $('#mtSearch'); s2.focus(); s2.setSelectionRange(s2.value.length, s2.value.length); }, 250); };
    $$('.ki-head').forEach(function (hd) {
      hd.onclick = function () { var st = panelState(), k = 'ki-' + hd.dataset.ki; var c = !hd.classList.contains('closed'); hd.classList.toggle('closed', c); hd.nextElementSibling.classList.toggle('closed', c); st[k] = c ? 'closed' : 'open'; lsSet(PANEL_KEY, JSON.stringify(st)); };
    });
    keepOnToggle('.ki-head');
    $$('[data-open]').forEach(function (t) { t.onclick = function () { openMeetingPage(t.dataset.open, 'list'); save(); render(); }; });
    // 月ごとに開いたり閉じたりできる
    $$('.month-head').forEach(function (hd) {
      hd.onclick = function () { var st = panelState(), k = 'mo-' + hd.dataset.mo, c = !hd.classList.contains('closed'); hd.classList.toggle('closed', c); hd.setAttribute('aria-expanded', String(!c)); hd.nextElementSibling.classList.toggle('closed', c); st[k] = c ? 'closed' : 'open'; lsSet(PANEL_KEY, JSON.stringify(st)); };
    });
    keepOnToggle('.month-head');
    var am = $('#addMeeting'); if (am) am.onclick = openAddMeeting;
  };
  /* 定例会の追加：次の水曜日と回数を自動で入れておき、直せるようにする */
  function isoAdd(iso, days) { var d = new Date(iso + 'T00:00:00'); d.setDate(d.getDate() + days); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function openAddMeeting() {
    var sorted = data.meetings.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    var last = sorted[0];
    var date = last ? isoAdd(last.date, 7) : (function () { var d = todayIso(); while (new Date(d + 'T00:00:00').getDay() !== 3) d = isoAdd(d, 1); return d; })();
    function guessNo(d) { if (!last || !last.no) return ''; return last.no + Math.round((new Date(d + 'T00:00:00') - new Date(last.date + 'T00:00:00')) / 864e5 / 7); }
    var h = '<form id="mtForm"><p class="note">ふだんは自動でできます（本番では、サイボウズに新しい開催日のビジターが入ったときと、毎週の取り直しのときに、次の定例会を作ります）。ここでは、手で先に作りたいときに追加します。</p>' +
      '<div class="two"><div class="field"><label>開催日</label><input type="date" name="date" value="' + date + '" required></div>' +
      '<div class="field"><label>第何回</label><input type="number" name="no" min="1" value="' + guessNo(date) + '"></div></div>' +
      '<p class="note" id="mtKi">' + kiOf(date) + '期に入ります。在籍数と欠席は、定例会のページで入れます。</p>' +
      '<div class="form-actions"><button class="btn" type="button" id="mtCancel">閉じる</button><button class="btn primary" type="submit">追加</button></div></form>';
    openSheet('定例会を追加', h, function (body) {
      var f = $('#mtForm', body), noEdited = false;
      f.no.oninput = function () { noEdited = true; };
      f.date.onchange = function () { if (!noEdited) f.no.value = guessNo(f.date.value); $('#mtKi', body).textContent = (f.date.value ? kiOf(f.date.value) + '期に入ります。' : '') + '在籍数と欠席は、定例会のページで入れます。'; };
      $('#mtCancel', body).onclick = function () { closeSheet(); };
      f.onsubmit = function (ev) {
        ev.preventDefault();
        var d = f.date.value; if (!d) { toast('開催日を入れてください'); return; }
        if (data.meetings.some(function (m) { return m.date === d; })) { toast(fmtDate(d) + 'の定例会はもうあります'); return; }
        var m = { id: 'mt-' + d.replace(/-/g, ''), date: d, no: f.no.value ? +f.no.value : null, vhFixed: false };
        data.meetings.push(m); data.attendance[m.id] = { absent: [], dairi: [] };
        if (String(mtFilter.ki) !== String(kiOf(d))) mtFilter.ki = String(kiOf(d));
        save(); closeSheet(true); render(); toast(fmtDate(d) + (m.no ? ' 第' + m.no + '回' : '') + 'の定例会を追加しました');
      };
    });
  }

  /* 定例会の概要を編集する（第何回・在籍数・名前なしの欠席）。開催日は参加者とつながっているので、ここでは変えない */
  function openMeetingEdit(mt, focus) {
    var c = counts(mt.id);
    var h = '<form id="mtEditForm">' +
      '<div class="field"><label>開催日</label><p style="margin:4px 0 0;font-weight:700">' + fmtDate(mt.date) + '（' + kiOf(mt.date) + '期）</p><p class="note">開催日は参加者とつながっているので、ここでは変えられません。</p></div>' +
      '<div class="two"><div class="field"><label for="meNo">第何回</label><input type="number" class="inp" id="meNo" name="no" min="1" inputmode="numeric" value="' + (mt.no || '') + '" placeholder="例：285"></div>' +
      '<div class="field"><label for="meTotal">在籍数</label><input type="number" class="inp" id="meTotal" name="total" min="0" inputmode="numeric" value="' + c.enrolled + '"></div></div>' +
      '<div class="field"><label for="meAbx">名前なしの欠席</label><input type="number" class="inp" id="meAbx" name="abx" min="0" inputmode="numeric" value="' + (+mt.absentExtra || 0) + '" style="max-width:200px"><p class="note">名前のわからない欠席の人数です。名前のある欠席は概要のタブで入れます。</p></div>' +
      '<div class="form-actions"><button class="btn" type="button" id="meCancel">閉じる</button><button class="btn primary" type="submit">保存</button></div></form>';
    openSheet('定例会の概要を編集', h, function (body) {
      var f = $('#mtEditForm', body), fNo = $('#meNo', body), fTotal = $('#meTotal', body), fAbx = $('#meAbx', body);
      var first = focus === 'no' || !mt.no ? fNo : null; if (first) setTimeout(function () { first.focus(); }, 60);
      $('#meCancel', body).onclick = function () { closeSheet(); };
      f.onsubmit = function (ev) {
        ev.preventDefault();
        var n = parseInt(half(fNo.value), 10); mt.no = n > 0 ? n : '';
        var t = parseInt(half(fTotal.value), 10);
        if (!isNaN(t) && t !== c.enrolled) { mt.memberTotal = Math.max(0, t); mt.memberFixed = 'manual'; }
        var x = parseInt(half(fAbx.value), 10); mt.absentExtra = isNaN(x) ? 0 : Math.max(0, x);
        save(); closeSheet(true); render(); toast('定例会の概要を保存しました');
      };
    });
  }

  /* ---------- 定例会のページ（この回の情報をまとめて見る） ---------- */
  function renderMeetingPage() {
    var mt = meeting(), mid = mt.id, c = counts(mid), subs = visibleSubs();
    if (subs.indexOf(data.sub) < 0) data.sub = 'list';
    var sorted = data.meetings.slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    var i = sorted.indexOf(mt), prev = sorted[i - 1], next = sorted[i + 1];
    var canAbs = isEditor() || data.role === 'オープンネットワーカー';
    var dis = canAbs ? '' : ' disabled';
    var list = entriesOf(mid);
    var cancels = list.filter(function (e) { return e.cancel; }).length, checks = list.filter(needsCheck).length;
    var att = data.attendance[mid] || { absent: [], dairi: [] };
    var h = '<nav class="crumb"><span class="spacer"></span>' +
      '<button class="btn small" type="button" id="mtPrev"' + (prev ? '' : ' disabled') + '>' + ic('back') + '前の回</button>' +
      '<button class="btn small" type="button" id="mtNext"' + (next ? '' : ' disabled') + '>次の回' + ic('chev') + '</button></nav>';
    h += '<section class="mt-summary"><div class="mt-sum-head"><h2>' + fmtDate(mt.date) + '</h2>' + (isEditor() ? '<button type="button" class="linkish note" id="mtNoEdit" style="margin:0" title="第何回かを直す">' + (mt.no ? '第' + mt.no + '回' : '回数未設定（押して入れる）') + '</button>' : '<span class="note" style="margin:0">' + (mt.no ? '第' + mt.no + '回' : '回数未設定') + '</span>') +
      '<span class="tag t-visitor">' + kiOf(mt.date) + '期</span>' + (mt.vhFixed ? '<span class="tag t-dark">VH確定</span>' : '<span class="tag t-cancel">VH未確定</span>') +
      (cancels ? '<span class="tag t-cancel">キャンセル ' + cancels + '</span>' : '') + (checks ? '<span class="tag t-warn">確認が要る ' + checks + '</span>' : '') +
      (sheetOf(mid) ? '<span class="tag t-dark">原稿あり</span>' : '') + '</div>' +
      (isEditor() ? '<button type="button" class="card-edit mt-edit" id="mtEdit" aria-label="定例会の概要を編集" title="定例会の概要を編集">' + ic('edit') + '</button>' : '') +
      '</section>';
    // タブの下の数字：概要＝総勢、参加者＝キャンセルを除いた人数、担当決め＝ビジホスが未定の人数（読み上げ・グリーターは名前だけ）
    var live = list.filter(function (e) { return !e.cancel; });
    var subCounts = { summary: c.total, list: live.length, assign: live.filter(function (e) { return !e.host && !e.hostName; }).length };
    h += '<div class="sub-wrap"><div class="subtabs" role="tablist">' + subs.map(function (x) {
      var n = subCounts[x];
      return '<button type="button" role="tab" data-sub="' + x + '" aria-selected="' + (x === data.sub) + '">' + ic(SUB_ICON[x]) + '<span>' + SUB_LABEL[x] + '</span>' + (n != null ? '<span class="sub-count">' + n + '</span>' : '') + '</button>';
    }).join('') + '<span class="sub-ink" id="subInk"></span></div>';
    h += '<div id="subBody">' + { summary: function () { return tallyHtml(meeting()); }, list: renderList, assign: renderAssign, script: renderScript, greeter: renderGreeter }[data.sub]() + '</div></div>';
    return h;
  }
  /* 総勢・人数・欠席者（参加者のタブで、確認が要る人とビジターの間に出す） */
  function tallyHtml(mt) {
    var mid = mt.id, c = counts(mid);
    var canAbs = isEditor() || data.role === 'オープンネットワーカー';
    var dis = canAbs ? '' : ' disabled';
    var att = data.attendance[mid] || { absent: [], dairi: [] };
    return '<section class="mt-summary mt-tally">' +
      '<div class="tally"><div class="tally-total"><span>総勢</span><b>' + c.total + '<small>名</small></b></div>' +
      '<p class="tally-formula">メンバー ' + c.member + '＋ビジター ' + c.visitor + '＋ゲスト ' + c.guest + '＋代理 ' + c.dairi + '</p></div>' +
      '<div class="tally-row">' +
      '<div><b>' + c.visitor + '</b><span>ビジター</span></div>' +
      '<div><b>' + c.guest + '</b><span>ゲスト</span></div>' +
      '<div><b>' + c.dairi + '</b><span>代理</span></div>' +
      '<div class="abs"><b>' + c.absent + '</b><span>欠席</span></div>' +
      '<div><b>' + c.member + '</b><span>メンバー</span></div></div>' +
      '<p class="tally-note">' + (mt.memberFixed
        ? '在籍 <input type="number" id="enrolledInput" class="mini" min="0" value="' + c.enrolled + '"' + dis + ' aria-label="この回の在籍数">名（' + (mt.memberFixed === 'manual' ? '手で直した数' : fmtDate(mt.memberFixed) + 'の人数で固定') + '）− 欠席 ' + c.absent + (c.absentExtra ? '（うち名前なし ' + c.absentExtra + '）' : '') + ' − 代理 ' + c.dairi
        : '在籍 ' + c.enrolled + '名（今の人数。開催日に、その日の人数で固定します）− 欠席 ' + c.absent + ' − 代理 ' + c.dairi) + '</p>' +
      absentBlock(mid, mt, att, canAbs, c, dis) + '</section>';
  }
  function absentBlock(mid, mt, att, canAbs, c, dis) {
    var mine = mt.absentIds || [], all = absentIds(mid);
    var chips = all.map(function (id) {
      var link = att.absent.indexOf(id) >= 0;
      return '<span class="abs-chip' + (link ? ' link' : '') + '">' + esc(memberName(id)) + (link ? '<small>久保田さんの仕組み</small>' : '') +
        (!link && canAbs ? '<button type="button" data-absdel="' + id + '" aria-label="' + esc(memberName(id)) + 'さんを欠席から外す">' + ic('x') + '</button>' : '') + '</span>';
    }).join('');
    return '<div class="abs-box"><div class="abs-head">' + ic('user') + '<b>欠席者</b><span class="note" style="margin:0">' + all.length + '名</span></div>' +
      '<div class="abs-chips">' + (chips || '<span class="note" style="margin:0">まだ登録されていません</span>') + '</div>' +
      (canAbs ? '<div class="abs-search"><label class="abs-guide" for="absQ">下のボックスに欠席する人の名前を入れて、出てきた候補を押すと欠席者に登録されます（ふりがな・カテゴリー・班でも探せます）。</label><input type="search" class="inp" id="absQ" placeholder="例：やまもと、山本" autocomplete="off"><div class="abs-results" id="absResults"></div></div>'
        : '<p class="note" style="margin:8px 0 0">欠席者を登録できるのは、管理者・ビジホスのリーダー・三役・オープンネットワーカーです。</p>') +
      '<div class="abs-extra"><span>名前のわからない欠席</span><div class="stepper"><button type="button" data-abx="-1" aria-label="1人減らす"' + dis + '>−</button>' +
      '<input type="number" id="abxInput" min="0" value="' + c.absentExtra + '"' + dis + ' aria-label="名前のわからない欠席の人数"><button type="button" data-abx="1" aria-label="1人増やす"' + dis + '>＋</button></div><small>「あと1人休み」とだけ聞いたときに使います</small></div>' +
      (all.length && mine.length !== all.length ? '<p class="note" style="margin:6px 0 0">「久保田さんの仕組み」の印がある人は、向こうで登録された欠席です。ここでは外せません。</p>' : '') + '</div>';
  }
  BIND.meetingPage = function () {
    var mt = meeting();
    var sorted = data.meetings.slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    var i = sorted.indexOf(mt);
    var ne = $('#mtNoEdit'); if (ne) ne.onclick = function () { openMeetingEdit(mt, 'no'); };
    var me = $('#mtEdit'); if (me) me.onclick = function () { openMeetingEdit(mt); };
    $('#mtPrev').onclick = function () { if (sorted[i - 1]) { openMeetingPage(sorted[i - 1].id, data.sub); save(); render(); } };
    $('#mtNext').onclick = function () { if (sorted[i + 1]) { openMeetingPage(sorted[i + 1].id, data.sub); save(); render(); } };
    function setAbx(n) { mt.absentExtra = Math.max(0, n); save(); render(); }
    $$('[data-abx]').forEach(function (b) { b.onclick = function () { setAbx((+mt.absentExtra || 0) + (+b.dataset.abx)); }; });
    var bx = $('#abxInput'); if (bx) bx.onchange = function () { setAbx(parseInt(bx.value, 10) || 0); };
    var aq = $('#absQ'), ar = $('#absResults');
    function bindHits() {
      $$('[data-absadd]', ar).forEach(function (b) { b.onclick = function () {
        mt.absentIds = mt.absentIds || []; if (mt.absentIds.indexOf(b.dataset.absadd) < 0) mt.absentIds.push(b.dataset.absadd);
        save(); render(); toast(memberName(b.dataset.absadd) + 'さんを欠席に登録しました');
        var q2 = $('#absQ'); if (q2) q2.focus();
      }; });
    }
    if (aq) { aq.oninput = function () { ar.innerHTML = absentSearch(mt.id, aq.value); bindHits(); };
      aq.onkeydown = function (ev) { if (ev.key === 'Enter') { var f = $('[data-absadd]:not([disabled])', ar); if (f) { ev.preventDefault(); f.click(); } } }; }
    $$('[data-absdel]').forEach(function (b) { b.onclick = function () { mt.absentIds = (mt.absentIds || []).filter(function (x) { return x !== b.dataset.absdel; }); save(); render(); }; });
    var ei = $('#enrolledInput'); if (ei) ei.onchange = function () { mt.memberTotal = Math.max(0, parseInt(ei.value, 10) || 0); mt.memberFixed = 'manual'; save(); render(); };
    $$('[data-sub]').forEach(function (b) { b.onclick = function () { var vs = visibleSubs(); goSub(b.dataset.sub, vs.indexOf(b.dataset.sub) - vs.indexOf(data.sub)); }; });
    var on = $('.subtabs [aria-selected="true"]'), ink = $('#subInk');
    if (on && ink) {
      // 前に選んでいた位置から、新しい位置へすべらせる
      if (subInkFrom) { ink.style.transition = 'none'; ink.style.width = subInkFrom.w + 'px'; ink.style.transform = 'translateX(' + subInkFrom.x + 'px)'; void ink.offsetWidth; ink.style.transition = ''; }
      ink.style.width = on.offsetWidth + 'px'; ink.style.transform = 'translateX(' + on.offsetLeft + 'px)';
    }
    subInkFrom = null;
    bindSubBarDrag();
    (BIND[data.sub] || function () { })();
  };

  /* ---------- ビジター一覧 ---------- */
  function cardHtml(e, d) {
    var rv = revisits(e);
    var host = memberName(e.host, e.hostName);
    var tags = [typeTag(e)];
    if (d && d.kind === 'new') tags.push('<span class="tag t-new">追加</span>');
    else if (d) tags.push('<span class="tag t-new">変更あり</span>');
    if (!e.cancel && (!e.kana || !e.kanaOk)) tags.push('<span class="tag t-warn">' + ic('alert') + 'ふりがな未確認</span>');
    if (!e.cancel && !e.typeOk) tags.push('<span class="tag t-warn">区分未確認</span>');
    if (dupNum(e)) tags.push('<span class="tag t-warn">' + ic('alert') + '番号が重なっています</span>');
    if (rv.length) tags.push('<span class="tag t-revisit">再訪（' + rv.map(fmtDate).join('・') + '）</span>');
    var kana = realKana(e) ? (d && d.fields && d.fields.indexOf('kana') >= 0 ? '<mark>' + esc(e.kana) + '</mark>' : esc(e.kana)) : '<span style="color:var(--red)">ふりがな未入力' + (e.kana ? '（「' + esc(e.kana) + '」）' : '') + '</span>';
    return '<article class="card' + (e.cancel ? ' cancel' : '') + (d ? ' changed' : '') + '" data-id="' + e.id + '">' +
      '<div class="row1"><span class="num">' + esc(e.num || (e.type === '代理' ? '代理' : '―')) + (e.numManual ? '<small title="手で直した番号"> *</small>' : '') + '</span>' +
      '<span class="name">' + esc(e.name) + '</span><span class="kana">' + kana + '</span>' + tags.join('') +
      '<span class="card-acts"><button type="button" class="card-edit" data-cedit="' + e.id + '" aria-label="' + esc(e.name) + 'を編集" title="編集">' + ic('edit') + '</button>' +
      '<button type="button" class="card-menu" data-cmenu="' + e.id + '" aria-label="' + esc(e.name) + 'のメニュー">' + ic('menu') + '</button></span></div>' +
      '<div class="row2"><span>' + esc(e.category || '') + '</span>' +
      '<span>紹介者 <b>' + esc(e.type === '代理' ? memberName(e.dairiFor, e.sponsor) + '（代理元）' : (e.sponsor || '―')) + '</b></span>' +
      '<span>ビジホス <b>' + esc(host || '未定') + '</b></span>' +
      '<span>グリーター <b>' + esc(memberName(e.greeter) || '未定') + '</b></span>' +
      (canSee('tempPre') && e.tempPre && e.tempPre !== '*' && e.tempPre !== '-' ? '<span>事前 <b>' + esc(e.tempPre) + '</b></span>' : '') +
      '</div></article>';
  }

  /* 参加者の区分ごとの検索・絞り込み（この端末の画面だけ。保存はしない） */
  var listFilter = {};
  function filterOn(f) { return !!(f && (f.name || f.sponsor || f.q)); }
  function filterLabel(f) {
    var p = []; if (f.name) p.push('名前「' + f.name + '」'); if (f.sponsor) p.push('紹介者「' + f.sponsor + '」'); if (f.q) p.push('「' + f.q + '」');
    return p.join('・') + 'で絞り込み中';
  }
  function hasText(hay, needle) { return nospace(hay).toLowerCase().indexOf(nospace(needle).toLowerCase()) >= 0; }
  function matchFilter(e, f) {
    if (f.name && !hasText((e.name || '') + (e.kana || ''), f.name)) return false;
    var sp = e.type === '代理' ? memberName(e.dairiFor, e.sponsor) : (e.sponsor || '');
    var spm = memberByName(sp);
    if (f.sponsor && !hasText(sp + (spm && spm.kana ? spm.kana : ''), f.sponsor)) return false;
    if (f.q) {
      var all = [e.num, e.type, e.name, e.kana, e.category, e.company, e.chapter, e.region, sp, memberName(e.host, e.hostName), memberName(e.greeter), e.han, zoomName(e), e.tempPre,
        canSee('contact') ? e.phone : '', canSee('contact') ? e.email : '', canSee('detail') ? e.detail : ''].join(' ');
      if (!hasText(all, f.q)) return false;
    }
    return true;
  }
  function openFilter(group) {
    var f = listFilter[group] || {};
    var h = '<form class="form" id="lgFilterForm" autocomplete="off">' +
      '<div class="field"><label for="lfName">名前で絞り込む</label><div class="inp-icon">' + ic('search') + '<input type="search" class="inp" id="lfName" value="' + esc(f.name || '') + '" placeholder="名前・ふりがなを入れる"></div></div>' +
      '<div class="field"><label for="lfSponsor">紹介者で絞り込む</label><div class="inp-icon">' + ic('user') + '<input type="search" class="inp" id="lfSponsor" value="' + esc(f.sponsor || '') + '" placeholder="紹介者の名前を入れる" list="lfSponsors"></div>' +
      '<datalist id="lfSponsors">' + data.members.map(function (m) { return '<option value="' + esc(m.name) + '">'; }).join('') + '</datalist></div>' +
      '<div class="field"><label for="lfQ">フリーワードで絞り込む</label><div class="inp-icon">' + ic('search') + '<input type="search" class="inp" id="lfQ" value="' + esc(f.q || '') + '" placeholder="カテゴリー・会社名・番号・担当など、何でも"></div></div>' +
      '<div class="form-actions filter-actions"><button class="btn" type="button" id="lfClear">条件を消す</button><button class="btn primary" type="submit">この条件で表示</button></div></form>';
    openSheet(group + 'の検索・絞り込み', h, function (body) {
      var fm = $('#lgFilterForm', body);
      setTimeout(function () { var n = $('#lfName', body); if (n) n.focus(); }, 250);
      fm.onsubmit = function (ev) {
        ev.preventDefault();
        listFilter[group] = { name: $('#lfName', body).value.trim(), sponsor: $('#lfSponsor', body).value.trim(), q: $('#lfQ', body).value.trim() };
        closeSheet(); openGroup(group); render();
      };
      $('#lfClear', body).onclick = function () { delete listFilter[group]; closeSheet(); render(); };
    });
  }
  function openGroup(group) { var st = panelState(); if (st['lg-' + group] === 'closed') { st['lg-' + group] = 'open'; lsSet(PANEL_KEY, JSON.stringify(st)); } }
  function renderList() {
    var mid = data.currentMeetingId, mt = meeting(), list = entriesOf(mid).slice().sort(numSort);
    var d = diffs(mid), c = counts(mid);
    var checks = list.filter(needsCheck);
    var cancels = list.filter(function (e) { return e.cancel; });
    var h = noticeHtml(mid);
    var checkBody = checks.length ? checks.map(function (e) {
      var sp = memberByName(e.type === '代理' ? memberName(e.dairiFor) : e.sponsor);
      var why = []; if (!realKana(e)) why.push(e.kana ? 'ふりがな欄が「' + e.kana + '」のまま' : 'ふりがな未入力'); else if (!e.kanaOk) why.push('ふりがな未確認'); if (!e.typeOk) why.push('区分未確認'); if (dupNum(e)) why.push('番号が重なっている（≡の「番号を手で直す」で直せます）');
      return '<div class="check-row"><div class="who"><button type="button" class="check-name" data-cedit-check="' + e.id + '" title="押すと編集できます"><b>' + esc(e.num || '代理') + ' ' + esc(e.name) + '</b>（' + esc(e.kana || 'ふりがななし') + '）' + ic('edit') + '</button><small>' + why.join('・') + '／紹介者：' + esc(sp ? sp.name : (e.sponsor || '―')) + '</small></div>' +
        (sp && sp.phone ? '<a class="tel" href="tel:' + esc(sp.phone) + '">' + ic('phone') + esc(sp.phone) + '</a>' : '<span class="note">紹介者の電話番号なし</span>') +
        '<button class="btn small" data-ok="' + e.id + '" type="button">' + ic('check') + '確認済みにする</button></div>';
    }).join('') : '<div class="empty">確認が要る人はいません。</div>';
    h += panel('checks', '確認が要る人', checks.length, checkBody,
      { icon: 'alert', tone: 'yellow', noToggle: true, desc: 'ふりがなと区分は、紹介者（スポンサー）に電話で確かめてから「確認済み」にします' });

    var vh = mt.vhFixed
      ? '<span class="tag t-ok lg-vh">' + ic('lockfix') + 'VH番号 確定済み</span>'
      : '<button class="btn small lg-vh" id="fixVH" type="button">' + ic('lock') + 'VH番号を確定する</button>';
    // 区分ごとの見出し（左に開け閉め、色付きアイコンと「ビジター（22名）」、右に追加、下に黒い線）
    var groups = [
      { name: 'ビジター', type: 'ビジター', icon: 'user', tone: 'orange', list: list.filter(function (e) { return !e.cancel && e.type === 'ビジター'; }) },
      { name: 'ゲスト', type: 'ゲスト', icon: 'users', tone: 'blue', list: list.filter(function (e) { return !e.cancel && isGuest(e); }) },
      { name: '代理', type: '代理', icon: 'user', tone: 'purple', list: list.filter(function (e) { return !e.cancel && e.type === '代理'; }) },
      { name: 'キャンセル', icon: 'ban', tone: 'gray', list: cancels }
    ];
    var gst = panelState();
    var body = groups.map(function (g) {
        if (g.name === 'キャンセル' && !g.list.length) return '';
        var k = 'lg-' + g.name, closed = gst[k] ? gst[k] === 'closed' : g.name === 'キャンセル';
        var f = listFilter[g.name], on = filterOn(f), shown = on ? g.list.filter(function (e) { return matchFilter(e, f); }) : g.list;
        var tools = '<button class="lg-search' + (on ? ' on' : '') + '" type="button" data-lgsearch="' + g.name + '" aria-label="' + g.name + 'を検索・絞り込み" title="検索・絞り込み">' + ic('search') + '</button>' +
          (g.name === 'ビジター' ? vh : '') + (g.type ? '<button class="btn small primary" type="button" data-add="' + g.type + '">' + ic('plus') + '追加</button>' : '');
        return '<div class="lgroup' + (closed ? ' closed' : '') + '" data-lg="' + g.name + '">' +
          '<div class="lg-head"><button class="lg-toggle" type="button" aria-expanded="' + (!closed) + '" aria-label="' + g.name + 'を' + (closed ? '開く' : '閉じる') + '">' + ic('chev') + '</button>' +
          '<span class="lg-icon tone-' + g.tone + '">' + ic(g.icon) + '</span>' +
          '<h3 class="lg-name">' + g.name + '（' + g.list.length + '名）</h3>' +
          (tools ? '<div class="lg-tools">' + tools + '</div>' : '') + '</div>' +
          (on ? '<div class="lg-filter">' + ic('search') + '<span>' + esc(filterLabel(f)) + '：' + shown.length + '名</span><button type="button" class="linkish" data-lgclear="' + g.name + '">条件を消す</button></div>' : '') +
          '<div class="cards lg-body">' + (shown.length ? shown.map(function (e) { return cardHtml(e, d[e.id]); }).join('') : '<div class="empty">' + (on ? '条件に合う人はいません。' : 'まだいません。') + '</div>') + '</div></div>';
      }).join('');
    h += '<section class="panel plist" data-panel="list">' + body + '</section>';
    return h;
  }

  BIND.list = function () {
    var ack = $('#ackChanges'); if (ack) ack.onclick = ackChanges;
    var fx = $('#fixVH'); if (fx) fx.onclick = function () {
      meeting().vhFixed = true; assignNumbers(); save(); render(); toast('VH番号を確定しました。このあとの追加は続きの番号、キャンセルは欠番になります');
    };
    $$('[data-cedit-check]').forEach(function (b) { b.onclick = function (ev) { ev.stopPropagation(); openEntry(b.dataset.ceditCheck, 'kana'); }; });
    $$('[data-add]').forEach(function (b) { b.onclick = function (ev) { ev.stopPropagation(); openEntry(null, null, b.dataset.add); }; });
    $$('[data-lgsearch]').forEach(function (b) { b.onclick = function (ev) { ev.stopPropagation(); openFilter(b.dataset.lgsearch); }; });
    $$('[data-lgclear]').forEach(function (b) { b.onclick = function (ev) { ev.stopPropagation(); delete listFilter[b.dataset.lgclear]; render(); }; });
    // ビジター・ゲスト・代理・キャンセルのまとまりごとに開け閉め（見出しのどこを押してもよい）
    $$('.lg-head').forEach(function (hd) {
      hd.onclick = function (ev) {
        if (ev && ev.target.closest('.lg-tools')) return;
        var g = hd.closest('.lgroup'), st = panelState(), c = !g.classList.contains('closed'), t = $('.lg-toggle', hd), name = g.dataset.lg;
        g.classList.toggle('closed', c); t.setAttribute('aria-expanded', String(!c)); t.setAttribute('aria-label', name + 'を' + (c ? '開く' : '閉じる'));
        st['lg-' + name] = c ? 'closed' : 'open'; lsSet(PANEL_KEY, JSON.stringify(st));
      };
    });
    keepOnToggle('.lg-head');
    $$('[data-ok]').forEach(function (b) {
      b.onclick = function (ev) { ev.stopPropagation(); var e = getEntry(b.dataset.ok); e.kanaOk = true; e.typeOk = true; save(); render(); toast(e.name + 'さんを確認済みにしました'); };
    });
    $$('.card').forEach(bindCard);
  };
  function ackChanges() {
    data.baseline[data.currentMeetingId] = snapshot(); data.baseAttendance[data.currentMeetingId] = clone(data.attendance[data.currentMeetingId] || { absent: [], dairi: [] });
    data.lastFetch[data.currentMeetingId] = '確認した時点';
    save(); render();
  }
  function getEntry(id) { return data.entries.find(function (e) { return e.id === id; }); }

  /* 長押しメニュー */
  function bindCard(card) {
    var timer, moved = false, long = false;
    var mb = $('.card-menu', card);
    if (mb) {
      mb.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); });
      mb.addEventListener('click', function (ev) { ev.stopPropagation(); var r = mb.getBoundingClientRect(); showMenu(card.dataset.id, r.right - 220, r.bottom + 4); });
    }
    card.addEventListener('pointerdown', function (ev) {
      moved = false; long = false; var x = ev.clientX, y = ev.clientY;
      timer = setTimeout(function () { long = true; if (navigator.vibrate) navigator.vibrate(12); showMenu(card.dataset.id, x, y); }, 250);
    });
    card.addEventListener('pointermove', function () { moved = true; clearTimeout(timer); });
    card.addEventListener('pointerup', function () { clearTimeout(timer); });
    card.addEventListener('pointercancel', function () { clearTimeout(timer); });
    card.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
    var eb = $('.card-edit', card);
    if (eb) {
      eb.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); });
      eb.addEventListener('click', function (ev) { ev.stopPropagation(); openEntry(card.dataset.id); });
    }
    card.addEventListener('click', function () { if (long || moved) return; openDetail(card.dataset.id); });
  }
  function showMenu(id, x, y) {
    var e = getEntry(id), m = $('#pressMenu');
    m.innerHTML = '<button data-act="edit">' + ic('edit') + '編集する</button>' +
      '<button data-act="cancel">' + ic(e.cancel ? 'undo' : 'ban') + (e.cancel ? 'キャンセルを取り消す' : 'キャンセルにする') + '</button>' +
      '<button data-act="ok">' + ic('check') + 'ふりがな・区分を確認済みにする</button>' +
      '<button data-act="num">' + ic('edit') + '番号を手で直す</button>' +
      (isEditor() || data.role === 'オープンネットワーカー' ? '<button data-act="del" class="danger">' + ic('trash') + '削除する</button>' : '');
    m.hidden = false;
    var w = m.offsetWidth, hgt = m.offsetHeight;
    m.style.left = Math.min(x, innerWidth - w - 8) + 'px'; m.style.top = Math.min(y, innerHeight - hgt - 8) + 'px';
    $$('button', m).forEach(function (b) {
      b.onclick = function () {
        m.hidden = true;
        if (b.dataset.act === 'cancel') { e.cancel = !e.cancel; assignNumbers(e.meetingId); }
        if (b.dataset.act === 'ok') { e.kanaOk = true; e.typeOk = true; }
        if (b.dataset.act === 'num') { openEntry(id, 'num'); return; }
        if (b.dataset.act === 'edit') { openEntry(id, 'name'); return; }
        if (b.dataset.act === 'del') {
          var msg = (e.num ? e.num + ' ' : '') + e.name + 'さんを削除します。元に戻せません。' + (e.imported ? '\nサイボウズから取り込んだ人なので、次にCSVを入れ直すと、また追加されます。キャンセル扱いにするだけなら「キャンセルにする」を使ってください。' : '') + (conn() ? '\nNotionのページはゴミ箱に移ります。' : '');
          if (!confirm(msg)) return;
          data.entries = data.entries.filter(function (x) { return x !== e; }); delete drafts[e.id];
          assignNumbers(e.meetingId); save(); render(); toast(e.name + 'さんを削除しました'); return;
        }
        save(); render();
      };
    });
    setTimeout(function () { document.addEventListener('pointerdown', closeMenu, { once: true }); }, 0);
  }
  function closeMenu(ev) { var m = $('#pressMenu'); if (ev && m.contains(ev.target)) { document.addEventListener('pointerdown', closeMenu, { once: true }); return; } m.hidden = true; }

  /* ---------- 詳しい画面（ポップアップ） ---------- */
  function opt(list, val, empty) {
    return (empty != null ? '<option value="">' + empty + '</option>' : '') + list.map(function (o) {
      var v = typeof o === 'string' ? o : o.v, l = typeof o === 'string' ? o : o.l;
      return '<option value="' + esc(v) + '"' + (String(v) === String(val || '') ? ' selected' : '') + '>' + esc(l) + '</option>';
    }).join('');
  }
  /* カードを押したときの詳細（見るだけ）。直すときは「編集する」かカード右上の編集アイコンから */
  function openDetail(id) {
    var e = getEntry(id); if (!e) return;
    var rv = revisits(e), host = memberName(e.host, e.hostName), greeter = memberName(e.greeter);
    function row(label, val) { return '<div class="dt-row"><dt>' + label + '</dt><dd>' + (val === '' || val == null ? '<span class="dt-none">―</span>' : val) + '</dd></div>'; }
    function okMark(ok) { return ok ? ' <span class="ok-pill">' + ic('check') + '確認済み</span>' : ' <span class="tag t-warn">未確認</span>'; }
    var lock = function (what) { return '<div class="hidden-info">' + ic('lock') + esc(what) + 'は、この役では見られません（設定で変えられます）</div>'; };
    var zn = zoomName(e);
    var h = '<div class="detail-view">' +
      (e.cancel ? '<div class="hidden-info" style="color:var(--red)">' + ic('ban') + 'キャンセル（読み上げと人数から外しています）</div>' : '') +
      (rv.length ? '<div class="hidden-info" style="color:var(--blue)">' + ic('user') + '再訪です。前回：' + rv.map(fmtDate).join('・') + '</div>' : '') +
      '<dl class="dt">' +
      row('番号', esc(e.num || '') + (e.numManual ? ' <small class="dt-none">（手で直した番号）</small>' : '')) +
      row('種別', typeTag(e) + okMark(e.typeOk)) +
      row('名前', '<b>' + esc(e.name) + '</b>') +
      row('ふりがな', (e.kana ? esc(e.kana) : '<span style="color:var(--red)">未入力</span>') + okMark(e.kana && e.kanaOk)) +
      row('カテゴリー', esc(e.category || '')) +
      row('班番号', esc(e.han || '')) +
      row(e.type === '代理' ? '代理元のメンバー' : '紹介者', esc(e.type === '代理' ? memberName(e.dairiFor, e.sponsor) : (e.sponsor || ''))) +
      row('会社名・チャプター', esc(e.company || '')) +
      row('担当ビジホス', esc(host || '未定')) +
      row('担当グリーター', esc(greeter || '未定')) +
      row('Zoomの表示名', '<span class="dt-zoom">' + esc(zn) + '</span> <button class="btn small" type="button" id="dtZoomCopy">' + ic('copy') + 'コピー</button>') +
      (canSee('contact') ? row('電話番号', e.phone ? (String(e.phone).replace(/[^0-9]/g, '').length >= 9 ? '<a href="tel:' + esc(String(e.phone).replace(/[^0-9+]/g, '')) + '">' + esc(e.phone) + '</a>' : esc(e.phone)) : '') + row('メール', e.email ? (/@/.test(e.email) ? '<a href="mailto:' + esc(e.email) + '">' + esc(e.email) + '</a>' : esc(e.email)) : '') : '') +
      (canSee('tempPre') ? row('事前の温度感', esc(e.tempPre || '')) : '') +
      '</dl>' +
      (canSee('contact') ? '' : lock('電話番号・メール')) +
      (canSee('detail') ? '<div class="field"><label>①〜⑩・ビジホス記入欄</label>' + (e.detail ? '<div class="detail-text">' + esc(e.detail) + '</div>' : '<div class="dt-none">まだ書かれていません</div>') + '</div>' : lock('①〜⑩（家族構成など）')) +
      '<div class="form-actions"><button class="btn" type="button" id="dtClose">閉じる</button><button class="btn primary" type="button" id="dtEdit">' + ic('edit') + '編集する</button></div></div>';
    openSheet((e.num ? e.num + ' ' : '') + e.name, h, function (body) {
      $('#dtZoomCopy', body).onclick = function () { copyText(zn, 'Zoomの表示名をコピーしました'); };
      $('#dtClose', body).onclick = function () { closeSheet(); };
      $('#dtEdit', body).onclick = function () { closeSheet(true); openEntry(id); };
    });
  }
  function openEntry(id, focus, newType) {
    var isNew = !id;
    var e = isNew ? { id: 'n' + Date.now(), meetingId: data.currentMeetingId, type: newType || 'ビジター', name: '', kana: '', kanaOk: false, typeOk: true, category: '', sponsor: '', host: '', greeter: '', han: '' } : getEntry(id);
    var dr = drafts[e.id] || {};
    function v(k) { return dr[k] != null ? dr[k] : e[k]; }
    var hosts = data.members.filter(function (m) { return hasRole(m, 'ビジホス'); }).map(function (m) { return { v: m.id, l: m.name + (m.han ? '（' + m.han + '）' : '') }; });
    var greeters = data.members.filter(function (m) { return hasRole(m, 'グリーター'); }).map(function (m) { return { v: m.id, l: m.name }; });
    var allMembers = data.members.map(function (m) { return { v: m.id, l: m.name }; });
    var rv = isNew ? [] : revisits(e);
    var lockNote = function (what) { return '<div class="hidden-info">' + ic('lock') + esc(what) + 'は、この役では見られません（設定で変えられます）</div>'; };
    var h = '<form class="form" id="entryForm" autocomplete="off">' +
      (rv.length ? '<div class="hidden-info" style="color:var(--blue)">' + ic('user') + '再訪です。前回：' + rv.map(fmtDate).join('・') + '（電話番号・メールで照合）</div>' : '') +
      '<div class="two"><div class="field"><label>番号</label><div class="inline"><input type="text" name="num" value="' + esc(v('num')) + '" placeholder="自動で振ります">' +
      (e.numManual ? '<button class="btn small" type="button" id="numAuto">自動に戻す</button>' : '') + '</div></div>' +
      '<div class="field"><label>種別</label><div class="inline"><select name="type">' + opt(TYPES, v('type')) + '</select>' +
      '<label class="chk"><input type="checkbox" name="typeOk"' + (v('typeOk') ? ' checked' : '') + '>確認済み</label></div></div></div>' +
      '<div class="two"><div class="field"><label>名前</label><input type="text" name="name" value="' + esc(v('name')) + '"></div>' +
      '<div class="field"><label>ふりがな</label><div class="inline"><input type="text" name="kana" value="' + esc(v('kana')) + '">' +
      '<label class="chk"><input type="checkbox" name="kanaOk"' + (v('kanaOk') ? ' checked' : '') + '>確認済み</label></div><p class="note" style="margin:4px 0 0">サイボウズのふりがなは確認済みで入ります。怪しいときは外します。</p></div></div>' +
      '<div class="two"><div class="field"><label>カテゴリー</label><input type="text" name="category" value="' + esc(v('category')) + '"></div>' +
      '<div class="field"><label>班番号</label><input type="text" name="han" value="' + esc(v('han')) + '"></div></div>' +
      '<div class="two"><div class="field"><label>' + (v('type') === '代理' ? '代理元のメンバー' : '紹介者（スポンサー）') + '</label>' +
      (v('type') === '代理' ? '<select name="dairiFor">' + opt(allMembers, v('dairiFor'), '選ぶ') + '</select>' : '<input type="text" name="sponsor" value="' + esc(v('sponsor')) + '" list="memberNames">') + '</div>' +
      '<div class="field"><label>会社名・チャプター</label><input type="text" name="company" value="' + esc(v('company')) + '"></div></div>' +
      '<datalist id="memberNames">' + data.members.map(function (m) { return '<option value="' + esc(m.name) + '">'; }).join('') + '<option value="G"></datalist>' +
      '<div class="two"><div class="field"><label>担当ビジホス</label><select name="host">' + opt(hosts, v('host'), e.hostName ? e.hostName + '（メンバーDBにない名前）' : '未定') + '</select></div>' +
      '<div class="field"><label>担当グリーター</label><select name="greeter">' + opt(greeters, v('greeter'), '未定') + '</select></div></div>' +
      '<div class="field"><label class="chk"><input type="checkbox" name="cancel"' + (v('cancel') ? ' checked' : '') + '>キャンセル（読み上げと人数から外す）</label></div>' +
      '<div class="field"><label for="zoomInput">Zoomの表示名<span id="zoomMode" class="note" style="margin:0 0 0 6px;font-weight:400">' + (e.zoomManual ? '（手で直した名前）' : '（自動）') + '</span></label>' +
      '<div class="inline"><input type="text" name="zoom" id="zoomInput" value="' + esc(dr.zoom != null ? dr.zoom : zoomName(Object.assign({}, e, dr))) + '" autocomplete="off">' +
      '<button class="btn small" type="button" id="zoomCopy">' + ic('copy') + 'コピー</button>' +
      '<button class="btn small" type="button" id="zoomAuto"' + (e.zoomManual || dr.zoom != null ? '' : ' hidden') + '>自動に戻す</button></div>' +
      '<p class="note" style="margin:4px 0 0">番号・班・名前・カテゴリーから自動で作ります。直すと、その名前がグリーター資料にも出ます。</p></div>' +
      (canSee('contact') ? '<div class="two"><div class="field"><label>電話番号</label><input type="text" inputmode="tel" name="phone" value="' + esc(v('phone')) + '"></div><div class="field"><label>メール</label><input type="text" inputmode="email" name="email" value="' + esc(v('email')) + '"><p class="note" style="margin:4px 0 0">「あとで」などの文字でも保存できます。</p></div></div>' : lockNote('電話番号・メール')) +
      (canSee('tempPre') ? '<div class="field"><label>事前の温度感</label><select name="tempPre">' + opt(['A', 'B', 'C', 'D', '-', '*'], v('tempPre'), '―') + '</select></div>' : lockNote('事前の温度感')) +
      (canSee('detail') ? '<div class="field"><label>①〜⑩・ビジホス記入欄</label><textarea name="detail" rows="6">' + esc(v('detail')) + '</textarea></div>' : lockNote('①〜⑩（家族構成など）')) +
      '<div class="form-actions"><button class="btn" type="button" id="entryCancel">閉じる</button><button class="btn primary" type="submit">保存</button></div></form>';
    openSheet(isNew ? '参加者を追加' : (e.num ? e.num + ' ' : '') + e.name, h, function (body) {
      var f = $('#entryForm', body);
      if (focus === 'num') setTimeout(function () { f.num.focus(); f.num.select(); }, 250);
      if (focus === 'name') setTimeout(function () { var nf = f.querySelector('[name=name]'); nf.focus(); nf.select(); }, 250);
      if (focus === 'kana') setTimeout(function () { var kf = f.querySelector('[name=kana]'); kf.focus(); kf.select(); }, 250);
      var zi = $('#zoomInput', body), zAuto = $('#zoomAuto', body), zMode = $('#zoomMode', body);
      var zoomEdited = !!e.zoomManual || dr.zoom != null;
      function autoNow() { var tmp = Object.assign({}, e, dr); delete tmp.zoomManual; return zoomAuto(tmp); }
      f.addEventListener('input', function (ev) {
        var t = ev.target; if (!t.name) return; dr[t.name] = t.type === 'checkbox' ? t.checked : t.value; drafts[e.id] = dr;
        if (t.name === 'num' || t.name === 'name') { var st = $('#sheetTitle'); if (st) st.textContent = ((f.querySelector('[name=num]').value || '') + ' ' + f.querySelector('[name=name]').value).trim() || '参加者'; }
        if (t.name === 'zoom') { zoomEdited = true; zAuto.hidden = false; zMode.textContent = '（手で直した名前）'; return; }
        if (!zoomEdited) zi.value = autoNow();
      });
      $('#zoomCopy', body).onclick = function () { copyText(zi.value, 'Zoomの表示名をコピーしました'); };
      zAuto.onclick = function () { zoomEdited = false; delete dr.zoom; dr.zoomReset = true; drafts[e.id] = dr; zi.value = autoNow(); zAuto.hidden = true; zMode.textContent = '（自動）'; };
      f.addEventListener('change', function (ev) { if (ev.target.name === 'type') { dr.type = ev.target.value; drafts[e.id] = dr; closeSheet(true); openEntry(isNew ? null : id, null, dr.type); } });
      var na = $('#numAuto', body); if (na) na.onclick = function () { e.numManual = false; e.num = ''; delete dr.num; assignNumbers(e.meetingId); save(); closeSheet(true); render(); openEntry(id); };
      $('#entryCancel', body).onclick = function () { closeSheet(); };
      f.onsubmit = function (ev) {
        ev.preventDefault();
        var fd = new FormData(f);
        ['num', 'type', 'name', 'kana', 'category', 'han', 'sponsor', 'company', 'host', 'greeter', 'phone', 'email', 'tempPre', 'detail', 'dairiFor'].forEach(function (k) { if (fd.has(k)) e[k] = String(fd.get(k)).trim(); });
        e.typeOk = !!fd.get('typeOk'); e.kanaOk = !!fd.get('kanaOk'); e.cancel = !!fd.get('cancel');
        if (e.host && member(e.host)) e.hostName = '';
        if (dr.num != null) e.numManual = !!e.num;
        var zv = String(fd.get('zoom') || '').trim(), za = zoomAuto(Object.assign({}, e, { zoomManual: '' }));
        if (dr.zoomReset && dr.zoom == null) delete e.zoomManual;
        if (dr.zoom != null) { if (!zv || zv === za) delete e.zoomManual; else e.zoomManual = zv; }
        if (isNew) { if (!e.name) { toast('名前を入れてください'); return; } data.entries.push(e); }
        delete drafts[e.id];
        assignNumbers(e.meetingId); save(); closeSheet(true); render(); toast('保存しました');
      };
    });
  }

  /* 定例会の詳細のポップアップ（下からせり出す。PCは画面の真ん中） */
  function showMeetingSheet() {
    var s = $('#mtSheet'), bd = $('#mtSheetBackdrop'), body = $('#mtSheetBody'), mt = meeting();
    var opening = s.hidden, keep = opening ? 0 : body.scrollTop, sameMt = s.dataset.mt === mt.id;
    $('#mtSheetTitle').textContent = kiOf(mt.date) + '期　' + fmtDate(mt.date) + (mt.no ? ' 第' + mt.no + '回' : '');
    if (opening) { s.hidden = false; bd.hidden = false; } // 先に出しておく（中の幅を正しく測るため）
    body.innerHTML = renderMeetingPage();
    s.dataset.mt = mt.id;
    $$('#mtSheetBody .panel .toggle').length && bindPanels();
    BIND.meetingPage();
    body.scrollTop = sameMt ? keep : 0;
    if (opening) {
      $('#mtSheetExpand').innerHTML = ic(s.classList.contains('full') ? 'shrink' : 'expand'); $('#mtSheetClose').innerHTML = ic('x');
      s.style.transform = ''; document.body.classList.add('no-scroll');
      requestAnimationFrame(function () { s.classList.add('show'); bd.classList.add('show'); });
    }
  }
  function hideMeetingSheet() {
    var s = $('#mtSheet'), bd = $('#mtSheetBackdrop'); if (s.hidden) return;
    s.classList.remove('show'); bd.classList.remove('show'); s.style.transform = ''; document.body.classList.remove('no-scroll');
    setTimeout(function () { if (!s.classList.contains('show')) { s.hidden = true; bd.hidden = true; s.classList.remove('full'); } }, 240);
  }
  function closeMeeting() { data.openMeeting = false; save(); render(); }
  function bindMeetingSheet() {
    var s = $('#mtSheet');
    $('#mtSheetBackdrop').onclick = closeMeeting;
    $('#mtSheetClose').onclick = closeMeeting;
    $('#mtSheetExpand').onclick = function () { var f = s.classList.toggle('full'); $('#mtSheetExpand').innerHTML = ic(f ? 'shrink' : 'expand'); };
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !s.hidden && $('#sheet').hidden) closeMeeting(); });
    // つまみと見出しの帯：上へスライドで画面いっぱい、下へスライドで閉じる
    var head = $('#mtSheetHead'), y0 = null, dy = 0;
    head.addEventListener('touchstart', function (ev) { y0 = ev.touches[0].clientY; dy = 0; s.style.transition = 'none'; }, { passive: true });
    head.addEventListener('touchmove', function (ev) { if (y0 == null) return; dy = ev.touches[0].clientY - y0; if (dy > 0) s.style.transform = 'translateY(' + dy + 'px)'; }, { passive: true });
    head.addEventListener('touchend', function () {
      s.style.transition = '';
      if (dy > 80) { s.style.transform = ''; closeMeeting(); }
      else { s.style.transform = ''; if (dy < -40) { s.classList.add('full'); $('#mtSheetExpand').innerHTML = ic('shrink'); } }
      y0 = null;
    });
  }

  var sheetState = { onClose: null };
  function openSheet(title, html, mount) {
    var s = $('#sheet'), bd = $('#sheetBackdrop');
    clearTimeout(sheetHideTimer); sheetHideTimer = null; // 直前に閉じかけていても、こちらを開いたままにする
    $('#sheetTitle').textContent = title; $('#sheetBody').innerHTML = html;
    $('#sheetExpand').innerHTML = ic('expand'); $('#sheetClose').innerHTML = ic('x');
    s.classList.remove('full'); s.style.transform = '';
    s.hidden = false; bd.hidden = false;
    requestAnimationFrame(function () { s.classList.add('show'); bd.classList.add('show'); });
    mount && mount($('#sheetBody'));
  }
  var sheetHideTimer = null;
  function closeSheet(instant) {
    var s = $('#sheet'), bd = $('#sheetBackdrop');
    s.classList.remove('show'); bd.classList.remove('show'); s.style.transform = '';
    clearTimeout(sheetHideTimer);
    sheetHideTimer = setTimeout(function () { sheetHideTimer = null; s.hidden = true; bd.hidden = true; }, instant ? 0 : 220);
  }
  function bindSheet() {
    var s = $('#sheet');
    $('#sheetBackdrop').onclick = function () { closeSheet(); };
    $('#sheetClose').onclick = function () { closeSheet(); };
    $('#sheetExpand').onclick = function () { var f = s.classList.toggle('full'); $('#sheetExpand').innerHTML = ic(f ? 'shrink' : 'expand'); };
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !s.hidden) closeSheet(); });
    // つまみと見出しの帯：上へスライドで画面いっぱい、下へスライドで閉じる
    var head = $('#sheetHead'), y0 = null, dy = 0;
    head.addEventListener('touchstart', function (ev) { y0 = ev.touches[0].clientY; dy = 0; s.style.transition = 'none'; }, { passive: true });
    head.addEventListener('touchmove', function (ev) { if (y0 == null) return; dy = ev.touches[0].clientY - y0; if (dy > 0) s.style.transform = 'translateY(' + dy + 'px)'; }, { passive: true });
    head.addEventListener('touchend', function () {
      s.style.transition = ''; s.style.transform = '';
      if (dy > 80) closeSheet(); else if (dy < -40) { s.classList.add('full'); $('#sheetExpand').innerHTML = ic('shrink'); }
      y0 = null;
    });
    // 左はしからの右スワイプで閉じる
    var x0 = null;
    s.addEventListener('touchstart', function (ev) { var t = ev.touches[0]; x0 = t.clientX < 24 ? t.clientX : null; }, { passive: true });
    s.addEventListener('touchend', function (ev) { if (x0 == null) return; var t = ev.changedTouches[0]; if (t.clientX - x0 > 80) closeSheet(); x0 = null; });
  }

  /* ---------- 読み上げ ---------- */
  function buildScript(mid) {
    var t = data.settings.templates, list = entriesOf(mid).filter(function (e) { return !e.cancel; }).sort(numSort);
    var d = diffs(mid);
    var visitors = list.filter(function (e) { return e.type === 'ビジター'; });
    var dairi = list.filter(function (e) { return e.type === '代理'; });
    var ge = list.filter(function (e) { return e.type === '他チャプター'; });
    var others = list.filter(function (e) { return isGuest(e) && e.type !== '他チャプター'; });
    var omitCat = visitors.length >= 15; // 15名以上は紹介者（〇〇さんご紹介）を省き、カテゴリーは読む
    var c = counts(mid);
    var B = [];
    function changed(e, f) { var x = d[e.id]; return x && (x.kind === 'new' || (x.fields && x.fields.indexOf(f) >= 0)); }
    function kanaOf(e) { return realKana(e) || '（ふりがな未入力）'; }
    function redOf(e) { return realKana(e) && !e.kanaOk ? realKana(e) : ''; } // まだ確認できていないふりがなは赤文字

    B.push({ k: 'head', sec: 'open', t: 'あいさつ' });
    B.push({ k: 'p', t: t.open.replace('{チャプター}', CFG.chapterReading || CFG.chapterName || '') });
    B.push({ k: 'head', sec: 'visitors', t: 'ビジターの紹介（' + visitors.length + '名）' + (omitCat ? '　15名以上なので紹介者は読まない' : '') });
    B.push({ k: 'hint', t: '返事がない場合は呼びかけない' });
    if (!visitors.length) B.push({ k: 'hint', t: '今回はビジターがいません' });
    visitors.forEach(function (e) {
      var sp = sponsorReading(e);
      B.push({ k: 'person', num: e.num, sub: omitCat ? (e.category || '') : (sp ? sp + 'さんご紹介' : '') + '　' + (e.category || ''), who: kanaOf(e) + '　様', mark: changed(e, 'kana') || changed(e, 'name'), red: redOf(e) });
    });
    B.push({ k: 'p', t: t.visitorsEnd });
    if (dairi.length || ge.length || others.length) {
      B.push({ k: 'head', sec: 'guests', t: 'ゲストの紹介（' + (dairi.length + ge.length + others.length) + '名）' });
      B.push({ k: 'p', t: t.guestIntro });
      dairi.forEach(function (e) {
        var m = member(e.dairiFor); var mk = m ? memberReading(m) : sponsorReading(e);
        B.push({ k: 'person', num: '代理', sub: '本日は、' + mk + ' さんの代理として', who: kanaOf(e) + '　様', mark: changed(e, 'kana') || changed(e, 'name'), red: redOf(e) });
      });
      var byCh = {};
      ge.forEach(function (e) { var key = (e.region || '') + '|' + (e.chapter || e.company || ''); (byCh[key] = byCh[key] || []).push(e); });
      Object.keys(byCh).forEach(function (key) {
        var p = key.split('|');
        byCh[key].forEach(function (e, i) {
          B.push({ k: 'person', num: e.num, sub: i === 0 ? (p[0] ? p[0] + 'リージョン　' : '') + (p[1] ? p[1] + 'チャプターより' : '他チャプターより') : '', who: kanaOf(e) + '　様', mark: changed(e, 'kana') || changed(e, 'name'), red: redOf(e) });
        });
      });
      others.forEach(function (e) { B.push({ k: 'person', num: e.num, sub: e.type, who: kanaOf(e) + '　様', mark: changed(e, 'kana') || changed(e, 'name'), red: redOf(e) }); });
      B.push({ k: 'p', t: t.guestEnd });
    }
    B.push({ k: 'head', sec: 'counts', t: '人数' });
    B.push({ k: 'p', t: t.countLead });
    B.push({ k: 'counts', c: c });
    B.push({ k: 'p', t: t.countEnd });
    B.push({ k: 'head', sec: 'presen', t: '15秒プレゼン（ビジターのみ・番号順）' });
    B.push({ k: 'p', t: t.presenIntro });
    visitors.forEach(function (e, i) {
      B.push({ k: 'person', num: (i + 1) + '人目', sub: e.num, who: (i === 0 ? 'ではお一人目の ' : '') + kanaOf(e) + '　様' + (i === 0 ? '、ご準備はよろしいでしょうか？' : ''), mark: changed(e, 'kana') || changed(e, 'name'), red: redOf(e) });
    });
    B.push({ k: 'hint', t: '声が届かないとき：' + t.noVoice });
    B.push({ k: 'p', t: t.presenEnd });
    return B;
  }
  /* 原稿はセクションごとのカードに分け、いらないセクションは×で外せる（定例会ごとに覚える。あとで戻せる） */
  function hiddenSecs(mid) { var m = meeting(mid); return (m && m.scriptHidden) || []; }
  function splitSecs(B) { var out = [], cur = null; B.forEach(function (b) { if (b.k === 'head') { cur = { sec: b.sec || b.t, title: b.t, blocks: [] }; out.push(cur); } else if (cur) cur.blocks.push(b); }); return out; }
  function visibleBlocks(B, hidden) { var out = [], skip = false; B.forEach(function (b) { if (b.k === 'head') skip = hidden.indexOf(b.sec || b.t) >= 0; if (!skip) out.push(b); }); return out; }
  function scriptCards(B, editable, hidden) {
    hidden = hidden || [];
    var secs = splitSecs(B);
    var cards = secs.filter(function (x) { return hidden.indexOf(x.sec) < 0; }).map(function (x) {
      return '<section class="script say-card"><div class="say-card-head"><span>' + esc(x.title) + '</span>' +
        (editable ? '<button type="button" class="icon-btn say-x" data-hidesec="' + esc(x.sec) + '" aria-label="「' + esc(x.title) + '」を原稿から外す">' + ic('x') + '</button>' : '') + '</div>' +
        scriptHtml(x.blocks) + '</section>';
    }).join('');
    var gone = secs.filter(function (x) { return hidden.indexOf(x.sec) >= 0; });
    var bar = editable && gone.length ? '<div class="say-hidden"><span>外したところ（読み上げ・コピーに入りません）：</span>' + gone.map(function (x) {
      return '<button type="button" class="btn small" data-showsec="' + esc(x.sec) + '">' + ic('undo') + esc(x.title.replace(/（.*$/, '')) + 'を戻す</button>';
    }).join('') + '</div>' : '';
    return bar + (cards || '<div class="empty">すべてのセクションを外しています。上のボタンで戻せます。</div>');
  }
  function scriptHtml(B) {
    return B.map(function (b) {
      if (b.k === 'head') return '<div class="say-head">' + esc(b.t) + '</div>';
      if (b.k === 'hint') return '<p class="hint">' + esc(b.t) + '</p>';
      if (b.k === 'p') return '<p>' + esc(b.t).replace(/\n/g, '<br>') + '</p>';
      if (b.k === 'counts') {
        var c = b.c;
        return '<div class="counts"><div><span>ビジター</span> <b>' + c.visitor + '名</b></div>' + (c.guest ? '<div><span>ゲスト</span> <b>' + c.guest + '名</b></div>' : '') + (c.dairi ? '<div><span>代理</span> <b>' + c.dairi + '名</b></div>' : '') + '<div><span>メンバー</span> <b>' + c.member + '名</b></div><div><span>総勢</span> <b>' + c.total + '名</b></div></div>' +
          '<p class="hint">メンバー＝在籍' + c.enrolled + '名 − 欠席' + c.absent + '名' + (c.dairi ? ' − 代理を出した人' + c.dairi + '名' : '') + '</p>';
      }
      if (b.k === 'person') {
        var who = paintRed(esc(redWho(b.who, b.red))); if (b.mark) who = '<mark>' + who + '</mark>';
        return '<div class="person"><div class="sub">' + esc(b.num || '') + '</div><div><div class="sub">' + esc(b.sub || '') + '</div><div class="who">' + who + (b.memo ? '<span class="tag-unconfirmed">' + esc(b.memo) + '</span>' : '') + '</div></div></div>';
      }
      return '';
    }).join('');
  }
  function scriptText(B) {
    return B.map(function (b) {
      if (b.k === 'head') return '\n■' + b.t;
      if (b.k === 'hint') return '（' + b.t + '）';
      if (b.k === 'p') return b.t;
      if (b.k === 'counts') { var c = b.c; return 'ビジター ' + c.visitor + '名　ゲスト ' + c.guest + '名　代理 ' + c.dairi + '名　メンバー ' + c.member + '名　総勢 ' + c.total + '名'; }
      if (b.k === 'person') return [b.num, b.sub, b.who].filter(Boolean).join('　');
      return '';
    }).join('\n').trim();
  }
  /* 読み上げ原稿は定例会ごとに1枚ずつ残す。同じ回の中では最新で上書きし、ほかの回の原稿は変えない */
  function fmtStamp(iso) {
    var d = new Date(iso); if (isNaN(d)) return '';
    return (d.getMonth() + 1) + '/' + d.getDate() + '（' + '日月火水木金土'.charAt(d.getDay()) + '）' + d.getHours() + ':' + pad2(d.getMinutes());
  }
  function versions(mid) { data.scripts = data.scripts || {}; var v = data.scripts[mid]; return v ? (Array.isArray(v) ? v.slice(-1) : [v]) : []; }
  function sheetOf(mid) { return versions(mid)[0] || null; }
  function saveScript(mid, label, at) {
    data.scripts = data.scripts || {};
    var v = { label: label, at: at || new Date().toISOString(), by: data.role, blocks: visibleBlocks(buildScript(mid), hiddenSecs(mid)) };
    data.scripts[mid] = v; // その回の1枚を上書き
    return v;
  }
  function renderScript() {
    var mid = data.currentMeetingId, mt = meeting();
    var sh = sheetOf(mid), past = mt.date < todayIso();
    var frozen = past && sh; // 終わった回は、残した1枚を見せる
    var B = frozen ? sh.blocks : buildScript(mid);
    var h = frozen ? '' : noticeHtml(mid);
    if (frozen) {
      h += '<div class="notice"><h4>' + ic('lock') + 'この回の原稿（' + fmtStamp(sh.at) + ' 保存）</h4>' +
        '<p class="note" style="margin:0">終わった回の原稿です。あとでデータやひな型を直しても、この1枚は変わりません。</p></div>';
    }
    h += '<div class="script-tools"><button class="btn small" id="copyScript" type="button">' + ic('copy') + '全文をコピー</button>' +
      '<button class="btn small" id="pdfScript" type="button">' + ic('upload') + 'PDFで保存</button>' +
      (frozen ? '' : '<button class="btn small primary" id="saveScript" type="button">' + ic('check') + 'この回の原稿として保存</button>') +
      '<span class="note" style="margin:0">' + (frozen ? '' : (sh ? '保存済み：' + fmtStamp(sh.at) + '（保存すると上書き）。' : 'まだ保存していません。') + '変わったところはオレンジの印。') + '</span></div>';
    h += '<div class="script-cards">' + scriptCards(B, !frozen, frozen ? [] : hiddenSecs(mid)) + '</div><div style="height:14px"></div>';
    var all = data.meetings.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }).filter(function (m) { return sheetOf(m.id); });
    var hist = all.length ? all.map(function (m) {
      var v = sheetOf(m.id), on = m.id === mid;
      return '<div class="ver-row' + (on ? ' on' : '') + '"><div class="ver-main"><b>' + kiOf(m.date) + '期 ' + fmtDate(m.date) + (m.no ? ' 第' + m.no + '回' : '') + '</b><small>' + fmtStamp(v.at) + ' 保存' + (v.by ? '／' + esc(v.by) : '') + '</small></div>' +
        '<button class="btn small" data-vmt="' + m.id + '" type="button"' + (on ? ' disabled' : '') + '>' + (on ? '表示中' : '開く') + '</button>' +
        '<button class="btn small" data-vcopy="' + m.id + '" type="button" aria-label="この回の原稿をコピー">' + ic('copy') + '</button></div>';
    }).join('') : '<div class="empty">まだ保存した原稿はありません。決まった時刻の取り直しのたびに自動で残し、「この回の原稿として保存」でも残せます。</div>';
    h += panel('scriptHist', ic('clock') + '定例会ごとの原稿', all.length + '回分',
      '<p class="note">原稿は定例会ごとに1枚ずつ残ります。同じ回は最新で上書きし、ほかの回の原稿は変わりません。本番では定例会データベースの各回のページに保存します。</p>' + hist);
    return h;
  }
  /* 読み上げ原稿をPDFにする（印刷の画面で「PDFとして保存」を選ぶ）。画面のCSSは使わず、A4の書類として組む */
  var PRINT_CSS = '@page{size:A4;margin:11mm 13mm 12mm}' +
    '*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
    'body{margin:0;color:#37352F;font-family:"Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic","Meiryo","Noto Sans JP",sans-serif;font-size:10.5pt;line-height:1.6}' +
    '.doc-head{border-bottom:2px solid #D9730D;padding-bottom:4px;margin-bottom:8px;display:flex;align-items:baseline;justify-content:space-between;gap:12px}' +
    '.doc-head h1{font-size:15pt;margin:0;line-height:1.3}.doc-head h1 small{font-size:10.5pt;font-weight:700;margin-left:10px}' +
    '.doc-head .meta{font-size:8.5pt;color:#787774;text-align:right;line-height:1.4}' +
    '.sec{margin:0 0 48px}.sec:last-child{margin-bottom:0}' +
    '.sec h2{font-size:9.5pt;color:#D9730D;margin:0 0 6px;padding:1px 0 1px 7px;border-left:3px solid #D9730D;line-height:1.5;break-after:avoid;page-break-after:avoid}' +
    '.sec h2 .hint{display:inline;font-weight:400;margin-left:8px}' +
    '.sec p{margin:0 0 3px}' +
    '.hint{font-size:8.5pt;color:#787774;margin:0 0 3px}' +
    '.people{margin:2px 0 4px}.people.two{column-count:2;column-gap:8mm;column-rule:1px solid #E3E2DF}' +
    '.prow{display:inline-flex;width:100%;align-items:baseline;gap:8px;border-bottom:1px solid #EDECE9;padding:2px 4px;break-inside:avoid;page-break-inside:avoid;vertical-align:top}' +
    '.prow .no{flex:none;min-width:3.2em;font-weight:700;font-size:9pt;color:#787774}' +
    '.prow .lead{flex:0 1 auto;min-width:0;font-size:9pt;color:#55534E}.nw{white-space:nowrap}' +
    '.prow .who{flex:1;font-size:13pt;font-weight:700;line-height:1.45}' +
    '.people.two .who{font-size:12pt}' +
    '.kana-red{color:#D44C47}.prow .memo{display:inline-block;font-size:7.5pt;line-height:1.3;color:#fff;background:#D44C47;border-radius:3px;padding:0 4px;font-weight:700;margin-left:6px;vertical-align:middle}' +
    'table.counts{border-collapse:collapse;margin:2px 0 3px}' +
    'table.counts td{border:1px solid #E3E2DF;padding:2px 12px;text-align:center;font-size:8.5pt;color:#787774;line-height:1.35}' +
    'table.counts td b{font-size:12.5pt;color:#37352F;margin-left:4px}' +
    'table.counts td.total{background:#37352F;color:#fff;border-color:#37352F}table.counts td.total b{color:#fff}';
  /* 読み上げの名前のうち、まだ確認できていないふりがなを赤文字にする（語ごとに印を付け、エスケープのあとでspanに変える） */
  function redWho(who, red) {
    var s = String(who || ''); if (!red) return s;
    var i = s.indexOf(red); if (i < 0) return s;
    return s.slice(0, i) + red.replace(/[^\s\u3000]+/g, function (t) { return '\u0001' + t + '\u0002'; }) + s.slice(i + red.length);
  }
  function paintRed(h) { return h.replace(/\u0001/g, '<span class="kana-red">').replace(/\u0002/g, '</span>'); }
  function printBody(B) {
    var out = '', rows = [], firstLong = false, curSec = '';
    function flush() {
      if (!rows.length) return;
      // ビジターの紹介は段組みにせず、1人1行で並べる
      if (curSec === 'visitors') { out += '<div class="people">' + rows.join('') + '</div>'; rows = []; firstLong = false; return; }
      if (rows.length > 10 && firstLong) { out += '<div class="people lead-row">' + rows[0] + '</div>'; rows = rows.slice(1); }
      out += '<div class="people' + (rows.length > 10 ? ' two' : '') + '">' + rows.join('') + '</div>'; rows = []; firstLong = false;
    }
    B.forEach(function (b) {
      if (b.k !== 'person') flush();
      if (b.k === 'head') { curSec = b.sec || ''; out += (out ? '</section>' : '') + '<section class="sec"><h2>' + esc(b.t) + '</h2>'; }
      else if (b.k === 'hint') { if (/<\/h2>$/.test(out)) out = out.replace(/<\/h2>$/, '<span class="hint">' + esc(b.t) + '</span></h2>'); else out += '<p class="hint">' + esc(b.t) + '</p>'; }
      else if (b.k === 'p') out += '<p>' + esc(b.t).replace(/\n/g, '<br>') + '</p>';
      else if (b.k === 'counts') {
        var c = b.c, cell = function (l, n, cls) { return '<td' + (cls ? ' class="' + cls + '"' : '') + '>' + l + '<b>' + n + '</b>名</td>'; };
        out += '<table class="counts"><tr>' + cell('ビジター', c.visitor) + (c.guest ? cell('ゲスト', c.guest) : '') + (c.dairi ? cell('代理', c.dairi) : '') + cell('メンバー', c.member) + cell('総勢', c.total, 'total') + '</tr></table>' +
          '<p class="hint">メンバー＝在籍' + c.enrolled + '名 − 欠席' + c.absent + '名' + (c.dairi ? ' − 代理を出した人' + c.dairi + '名' : '') + '</p>';
      }
      else if (b.k === 'person' && !rows.length) firstLong = String(b.who || '').length > 18;
      if (b.k === 'person') rows.push('<div class="prow"><span class="no">' + esc(b.num || '') + '</span>' + (b.sub ? '<span class="lead">' + esc(b.sub) + '</span>' : '') +
        '<span class="who' + (String(b.who || '').length <= 18 ? ' nw' : '') + '">' + paintRed(esc(redWho(b.who, b.red)).replace(/([^\s\u3000]+)[\s\u3000]+様/g, '<span class="nw">$1\u3000様</span>')) + (b.memo ? '<span class="memo">' + esc(b.memo) + '</span>' : '') + '</span></div>');
    });
    flush();
    return out + (out ? '</section>' : '');
  }
  function printScript(mid) {
    var mt = meeting(mid), sh = sheetOf(mid), frozen = mt.date < todayIso() && sh;
    var B = frozen ? sh.blocks : visibleBlocks(buildScript(mid), hiddenSecs(mid));
    var title = '読み上げ原稿_' + mt.date + (mt.no ? '_第' + mt.no + '回' : '');
    var html = '<!doctype html><html lang="ja"><head><meta charset="utf-8"><title>' + esc(title) + '</title><style>' + PRINT_CSS + '</style></head><body>' +
      '<header class="doc-head"><h1>読み上げ原稿<small>' + esc(kiOf(mt.date) + '期　' + fmtDate(mt.date) + (mt.no ? '　第' + mt.no + '回' : '')) + '</small></h1><div class="meta">' +
      esc(CFG.chapterName || '') + '<br>' + (frozen ? '保存した原稿（' + esc(fmtStamp(sh.at)) + '）' : esc(fmtStamp(new Date().toISOString())) + ' 時点') + '</div></header>' +
      printBody(B) + '</body></html>';
    var old = $('#printFrame'); if (old) old.remove();
    var fr = document.createElement('iframe'); fr.id = 'printFrame';
    fr.setAttribute('aria-hidden', 'true'); fr.style.cssText = 'position:fixed;left:-10000px;top:0;width:800px;height:1100px;border:0';
    document.body.appendChild(fr);
    var doc = fr.contentWindow.document; doc.open(); doc.write(html); doc.close();
    var oldTitle = document.title;
    setTimeout(function () {
      document.title = title; // 保存するファイル名に使われる
      try { fr.contentWindow.focus(); fr.contentWindow.print(); } catch (e) { toast('印刷の画面を開けませんでした'); }
      setTimeout(function () { document.title = oldTitle; }, 1500);
    }, 300);
    toast('印刷の画面で「PDFとして保存」を選んでください');
    return html;
  }
  function copyText(txt, msg) {
    (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { toast(msg); }, function () { toast('コピーできませんでした'); });
  }
  BIND.script = function () {
    var mid = data.currentMeetingId;
    var pb = $('#pdfScript'); if (pb) pb.onclick = function () { printScript(mid); };
    var ack = $('#ackChanges'); if (ack) ack.onclick = ackChanges;
    $('#copyScript').onclick = function () {
      var sh = sheetOf(mid), frozen = sh && meeting(mid).date < todayIso();
      copyText(scriptText(frozen ? sh.blocks : visibleBlocks(buildScript(mid), hiddenSecs(mid))), '読み上げの全文をコピーしました');
    };
    $$('[data-hidesec]').forEach(function (b) { b.onclick = function () {
      var m = meeting(mid); m.scriptHidden = (m.scriptHidden || []).concat([b.dataset.hidesec]); save(); render(); toast('原稿から外しました。上の「戻す」でいつでも戻せます');
    }; });
    $$('[data-showsec]').forEach(function (b) { b.onclick = function () {
      var m = meeting(mid); m.scriptHidden = (m.scriptHidden || []).filter(function (x) { return x !== b.dataset.showsec; }); save(); render(); toast('原稿に戻しました');
    }; });
    var sv = $('#saveScript'); if (sv) sv.onclick = function () {
      busy(sv, '保存中…', 600, function () { saveScript(mid, '手で保存'); save(); render(); toast('この回の原稿を保存しました（上書き）'); });
    };
    $$('[data-vmt]').forEach(function (b) { b.onclick = function () { openMeetingPage(b.dataset.vmt, 'script'); save(); render(); }; });
    $$('[data-vcopy]').forEach(function (b) { b.onclick = function () { var v = sheetOf(b.dataset.vcopy), m = meeting(b.dataset.vcopy); if (v) copyText(scriptText(v.blocks), fmtDate(m.date) + 'の原稿をコピーしました'); }; });
  };

  /* ---------- グリーター ---------- */
  function renderGreeter() {
    var mid = data.currentMeetingId, mt = meeting();
    var list = entriesOf(mid).slice().sort(numSort);
    var live = list.filter(function (e) { return !e.cancel; }), cancels = list.filter(function (e) { return e.cancel; });
    var d = diffs(mid);
    var sched = esc(data.settings.schedule).split('\n').map(function (l) {
      return l.replace(/^(\d{1,2}:\d{2}〜?)/, '<span class="time">$1</span>').replace(/(※)/g, '<span class="alert">$1</span>');
    }).join('\n');
    function zoomBtn(text, cls, marked) {
      return '<button type="button" class="zbtn ' + cls + '" data-copy="' + esc(text) + '" title="押すとコピー">' +
        '<span class="ztext">' + (marked ? '<mark>' + esc(text) + '</mark>' : esc(text)) + '</span><span class="zicon">' + ic('copy') + '</span></button>';
    }
    function card(e) {
      var host = member(e.host);
      return '<div class="g-card' + (e.cancel ? ' cancel' : '') + '">' + (e.cancel ? '<span class="tag t-cancel">キャンセル</span>' : '') +
        zoomBtn(zoomName(e), 'zmain', !!d[e.id]) +
        '<dl><dt>紹介者</dt><dd>' + esc(e.type === '代理' ? memberName(e.dairiFor, e.sponsor) + '（代理元）' : (e.sponsor || '―')) + '</dd>' +
        '<dt>担当VH</dt><dd>' + esc(host ? host.name : (e.hostName || '未定')) + '</dd></dl>' +
        (host ? zoomBtn(hostZoom(e), 'zsub', false) : '') + '</div>';
    }
    // グリーターごとにまとめる（メンバーDBの並び順、未定は最後）
    var groups = [], byG = {};
    live.forEach(function (e) { var k = e.greeter || ''; if (!byG[k]) { byG[k] = []; groups.push(k); } byG[k].push(e); });
    groups.sort(function (a, b) {
      if (!a) return 1; if (!b) return -1;
      return data.members.findIndex(function (m) { return m.id === a; }) - data.members.findIndex(function (m) { return m.id === b; });
    });
    var h = noticeHtml(mid);
    h += '<div class="schedule">' + sched + '</div>';
    h += '<p class="note">Zoomの表示名は、押すとそのままコピーできます。名前変更のときに貼りつけてください。</p>';
    groups.forEach(function (k) {
      var gm = member(k);
      h += panel('greeter-' + (k || 'none'), ic('user') + (gm ? esc(gm.name) + 'さんの担当' : 'グリーター未定'), byG[k].length + '名',
        '<div class="g-grid">' + byG[k].map(card).join('') + '</div>');
    });
    if (!live.length) h += '<div class="empty">この回のビジター・ゲストはいません。</div>';
    if (cancels.length) h += panel('greeter-cancel', 'キャンセル', cancels.length + '名', '<div class="g-grid">' + cancels.map(card).join('') + '</div>');
    var rules = [['ビジター', 'V＋ビジター番号/班番号/名前/カテゴリー'], ['ビジターホスト', 'メンバー番号/VH＋担当ビジター番号/班番号/名前/カテゴリー'], ['代理', '代理人/班番号/名前/カテゴリー'],
      ['代理担当VH', 'メンバー番号/D＋代理メンバー番号/班番号/名前/カテゴリー'], ['DNA', 'GD＋数字/名前/カテゴリー'], ['他チャプターメンバー', 'GE＋数字/チャプター名/名前/カテゴリー（部屋ごとに同じ番号）'],
      ['立上げ準備グループ', 'GL＋数字/グループ名/名前'], ['社員・家族・他', 'GS＋数字/班番号/名前/カテゴリー'], ['元メンバー・ゲスト（3回以上）', 'GV＋数字/班番号/名前/カテゴリー']];
    h += panel('rules', '名前の表記', null, '<table class="rules"><tbody>' + rules.map(function (r) { return '<tr><th>' + r[0] + '</th><td>' + r[1] + '</td></tr>'; }).join('') + '</tbody></table>');
    return h;
  }
  BIND.greeter = function () {
    var ack = $('#ackChanges'); if (ack) ack.onclick = ackChanges;
    $$('[data-copy]').forEach(function (b) {
      b.onclick = function () {
        var t = b.dataset.copy;
        (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () {
          $$('.zbtn.copied').forEach(function (x) { x.classList.remove('copied'); });
          b.classList.add('copied'); clearTimeout(b._t); b._t = setTimeout(function () { b.classList.remove('copied'); }, 1600);
          toast('コピーしました：' + t);
        }, function () { toast('コピーできませんでした'); });
      };
    });
  };

  /* ---------- 後追い ---------- */
  /* ---------- 後追い（定例会をまたいで一覧にする） ---------- */
  var followFilter = { rank: 'open', ki: '', q: '' };
  function followRows() {
    var q = nospace(followFilter.q);
    return data.entries.filter(function (e) {
      var m = meeting(e.meetingId); if (!m || e.cancel || e.type === '他チャプター' || e.type === '代理') return false;
      var r = (e.after && e.after.rank) || '';
      if (followFilter.rank === 'open' && (r === 'C' || r === 'D' || /入会済み|後追い無し/.test((e.after && e.after.plan) || ''))) return false;
      if (followFilter.rank === 'none' && r) return false;
      if (RANKS.indexOf(followFilter.rank) >= 0 && r !== followFilter.rank) return false;
      if (followFilter.ki && String(kiOf(m.date)) !== String(followFilter.ki)) return false;
      if (q && nospace(e.name + e.kana + e.category + e.company + e.sponsor).indexOf(q) < 0) return false;
      return true;
    }).sort(function (a, b) { var da = meeting(a.meetingId).date, db = meeting(b.meetingId).date; return da < db ? 1 : da > db ? -1 : numSort(a, b); });
  }
  function renderFollow() {
    var all = data.entries.filter(function (e) { return meeting(e.meetingId) && !e.cancel && e.type !== '他チャプター' && e.type !== '代理'; });
    var tally = { none: 0 }; RANKS.forEach(function (r) { tally[r] = 0; });
    all.forEach(function (e) { var r = e.after && e.after.rank; if (r) tally[r]++; else tally.none++; });
    var kis = {}; data.meetings.forEach(function (m) { kis[kiOf(m.date)] = 1; });
    var opts = [['open', '後追い中（C・D・入会済みを除く）'], ['all', 'すべて'], ['none', '未評価'] ].concat(RANKS.map(function (r) { return [r, r + '　' + RANK_LABEL[r]]; }));
    var h = '<div class="stats">' + RANKS.map(function (r) { return '<button type="button" class="stat stat-btn' + (followFilter.rank === r ? ' on' : '') + '" data-frank="' + r + '"><b>' + tally[r] + '</b><span>' + r + '　' + RANK_LABEL[r] + '</span></button>'; }).join('') + '</div>';
    h += '<div class="filter-row"><select id="fRank">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (followFilter.rank === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>' +
      '<select id="fKi"><option value="">すべての期</option>' + Object.keys(kis).sort(function (a, b) { return b - a; }).map(function (k) { return '<option value="' + k + '"' + (String(k) === String(followFilter.ki) ? ' selected' : '') + '>' + k + '期</option>'; }).join('') + '</select>' +
      '<input type="search" id="fQ" placeholder="名前・ふりがな・カテゴリー・紹介者で探す" value="' + esc(followFilter.q) + '"></div>';
    var rows = followRows();
    var body = rows.length ? rows.map(function (e) {
      var a = e.after || {}, host = memberName(e.host, e.hostName), m = meeting(e.meetingId), rv = revisits(e);
      return '<div class="after-row" data-id="' + e.id + '"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b>' + esc(e.name) + '</b><span class="note" style="margin:0">' + esc(e.kana || '') + '</span>' + typeTag(e) +
        (rv.length ? '<span class="tag t-revisit">' + (rv.length + 1) + '回目</span>' : '') +
        '<button type="button" class="linkish" data-gomt="' + m.id + '">' + kiOf(m.date) + '期 ' + fmtDate(m.date) + (m.no ? ' 第' + m.no + '回' : '') + '</button></div>' +
        '<div class="note" style="margin:0">' + esc(e.category || '') + '／紹介者：' + esc(e.sponsor || '―') + '／ビジホス：' + esc(host || '未定') + (canSee('tempPre') && e.tempPre ? '／事前：' + esc(e.tempPre) : '') + '</div>' +
        '<div class="rank">' + RANKS.map(function (r) { return '<button type="button" data-rank="' + r + '" class="' + (a.rank === r ? 'on' : '') + '" title="' + RANK_LABEL[r] + '">' + r + '</button>'; }).join('') + '</div>' +
        '<input class="inp" type="text" data-plan placeholder="次の動き・時期（例：来週中、長期）" value="' + esc(a.plan || '') + '">' +
        '<textarea data-comment placeholder="どんな状況か">' + esc(a.comment || '') + '</textarea></div>';
    }).join('') : '<div class="empty">当てはまる人はいません。</div>';
    h += panel('follow', '後追いの一覧', rows.length + '名', '<p class="note">定例会をまたいで、来てくれたビジター・ゲストを新しい順に並べます。事後の温度感（SA＝すぐ入会手続き、A〜D）と状況を入れると、その場で保存されます。日付を押すとその回のページを開きます。</p>' + body);
    return h;
  }
  BIND.follow = function () {
    function rerender() { render(); }
    $('#fRank').onchange = function (ev) { followFilter.rank = ev.target.value; rerender(); };
    $('#fKi').onchange = function (ev) { followFilter.ki = ev.target.value; rerender(); };
    var fq = $('#fQ'); fq.oninput = function () { followFilter.q = fq.value; clearTimeout(fq._t); fq._t = setTimeout(function () { rerender(); var f2 = $('#fQ'); f2.focus(); f2.setSelectionRange(f2.value.length, f2.value.length); }, 250); };
    $$('[data-frank]').forEach(function (b) { b.onclick = function () { followFilter.rank = followFilter.rank === b.dataset.frank ? 'open' : b.dataset.frank; rerender(); }; });
    $$('[data-gomt]').forEach(function (b) { b.onclick = function () { openMeetingPage(b.dataset.gomt, 'list'); save(); render(); window.scrollTo(0, 0); }; });
    $$('.after-row').forEach(function (row) {
      var e = getEntry(row.dataset.id);
      function a() { e.after = e.after || {}; return e.after; }
      $$('[data-rank]', row).forEach(function (b) { b.onclick = function () { a().rank = a().rank === b.dataset.rank ? '' : b.dataset.rank; save(); render(); }; });
      $('[data-plan]', row).oninput = function (ev) { a().plan = ev.target.value; save(); };
      $('[data-comment]', row).oninput = function (ev) { a().comment = ev.target.value; save(); };
    });
  };

  /* ---------- 担当決め（定例会ごと） ---------- */
  function renderAssign() {
    var mid = data.currentMeetingId, ed = isEditor(), dis = ed ? '' : ' disabled';
    var list = entriesOf(mid).filter(function (e) { return !e.cancel; }).sort(numSort);
    var hosts = data.members.filter(function (m) { return hasRole(m, 'ビジホス'); });
    var greeters = data.members.filter(function (m) { return hasRole(m, 'グリーター'); });
    function load(field, id) { return list.filter(function (e) { return e[field] === id; }).length; }
    function hostOf(id) { return list.filter(function (e) { return e.host === id; }); }
    // ビジターと代理は1人に1人。ゲストは同じ番号（同じ部屋）なら1人のビジホスでまとめて担当できる
    function unitKey(e) { return e.type === 'ビジター' || e.type === '代理' || !e.num ? 'p:' + e.id : 'g:' + e.num; }
    function unitsOf(id) { var u = []; hostOf(id).forEach(function (e) { var k = unitKey(e); if (u.indexOf(k) < 0) u.push(k); }); return u; }
    var noHost = list.filter(function (e) { return !e.host; }).length, noGreeter = list.filter(function (e) { return !e.greeter; }).length;
    var freeHosts = hosts.filter(function (m) { return !hostOf(m.id).length; }).length;
    var h = ed ? '' : '<div class="hidden-info" style="margin-bottom:12px">' + ic('lock') + '担当を決められるのは、管理者・ビジホスのリーダー・三役です。今は見るだけです。</div>';
    // ビジホス：1人に1人つく。誰を担当しているかを出す
    h += '<div class="assign-load"><div class="load-col"><div class="load-head">' + ic('user') + 'ビジホス<small class="load-sub">ビジターは1人に1人／ゲストは部屋ごと</small>' + (noHost ? '<span class="tag t-warn">未定 ' + noHost + '</span>' : '<span class="tag t-ok">全員決定</span>') + '</div>' +
      hosts.map(function (m) {
        var mine = hostOf(m.id), dup = unitsOf(m.id).length > 1;
        return '<div class="vh-row' + (mine.length ? '' : ' free') + (dup ? ' dup' : '') + '"><span>' + esc(m.name) + '</span><span>' +
          (mine.length ? mine.map(function (e) { return esc((e.num || '代理') + ' ' + e.name); }).join('、') + (dup ? ' <span class="tag t-warn">2組以上</span>' : '') : '空き') + '</span></div>';
      }).join('') + '<p class="load-foot">空きのビジホス：' + freeHosts + '名</p></div>' +
      '<div class="load-col"><div class="load-head">' + ic('door') + 'グリーター<small class="load-sub">担当している人数</small>' + (noGreeter ? '<span class="tag t-warn">未定 ' + noGreeter + '</span>' : '<span class="tag t-ok">全員決定</span>') + '</div>' +
      greeters.map(function (m) { var n = load('greeter', m.id); return '<div class="load-row"><span>' + esc(m.name) + '</span><span class="bar"><i style="width:' + Math.min(100, n * 20) + '%"></i></span><b>' + n + '人</b></div>'; }).join('') + '</div></div>';
    var tools = ed ? '<button class="btn small" type="button" id="autoAssign">' + ic('shuffle') + '未定の人を自動で振り分ける</button>' : '';
    var rows = list.map(function (e) {
      var hostOpts = hosts.map(function (m) {
        var other = hostOf(m.id).filter(function (o) { return o !== e && unitKey(o) !== unitKey(e); });
        var same = hostOf(m.id).filter(function (o) { return o !== e && unitKey(o) === unitKey(e); });
        return { v: m.id, l: m.name + (other.length ? '（' + (other[0].num || '代理') + 'を担当中）' : same.length ? '（同じ部屋を担当中）' : '') };
      });
      return '<div class="as-row" data-id="' + e.id + '"><div class="as-who"><b>' + esc(e.num || '代理') + '</b> ' + esc(e.name) + ' ' + typeTag(e) +
        '<small>' + esc(e.category || '') + '／紹介者：' + esc(e.type === '代理' ? memberName(e.dairiFor, e.sponsor) : (e.sponsor || '―')) + '</small></div>' +
        '<label class="as-field"><span>番号</span><input type="text" class="inp" data-asnum value="' + esc(e.num || '') + '"' + (e.type === '代理' ? ' disabled placeholder="代理人"' : dis) + '></label>' +
        '<label class="as-field f-host"><span>' + ic('user') + 'ビジホス</span><select class="inp' + (e.host ? '' : ' empty-sel') + '" data-ashost' + dis + '>' + opt(hostOpts, e.host, e.hostName ? e.hostName + '（DBにない名前）' : '未定') + '</select></label>' +
        '<label class="as-field f-greeter"><span>' + ic('door') + 'グリーター</span><select class="inp' + (e.greeter ? '' : ' empty-sel') + '" data-asgreeter' + dis + '>' + opt(greeters.map(function (m) { return { v: m.id, l: m.name + '（' + load('greeter', m.id) + '人）' }; }), e.greeter, '未定') + '</select></label></div>';
    }).join('');
    h += panel('assign', '担当の割り振り', list.length + '名', '<p class="note">ビジターとゲストごとに、担当ビジホスと担当グリーターを決めます。ビジターには1人に1人、ゲストは同じ部屋（同じ番号）に1人のビジホスがつきます。ほかの人を担当中のビジホスには「○○を担当中」と出ます（決まりと違う組み方も手で選べます）。グリーターのかっこの中は、いま何人担当しているかです。決めた担当は、グリーター資料とZoomの表示名にすぐ反映されます。</p>' +
      (rows || '<div class="empty">この回のビジター・ゲストはいません。</div>'), tools);
    return h;
  }
  BIND.assign = function () {
    $$('.as-row').forEach(function (row) {
      var e = getEntry(row.dataset.id);
      var hs = $('[data-ashost]', row); hs.onchange = function () {
        var uk = function (o) { return o.type === 'ビジター' || o.type === '代理' || !o.num ? 'p:' + o.id : 'g:' + o.num; };
        var prev = hs.value && entriesOf(e.meetingId).find(function (o) { return o !== e && !o.cancel && o.host === hs.value && uk(o) !== uk(e); });
        e.host = hs.value; if (e.host) e.hostName = '';
        save(); render();
        if (prev) toast(memberName(e.host) + 'さんは ' + (prev.num || '代理') + ' ' + prev.name + 'さんも担当しています。どちらかを変えてください');
      };
      var gs = $('[data-asgreeter]', row); gs.onchange = function () { e.greeter = gs.value; save(); render(); };
      var ns = $('[data-asnum]', row); ns.onchange = function () { e.num = ns.value.trim().toUpperCase(); e.numManual = !!e.num; assignNumbers(e.meetingId); save(); render(); };
    });
    var au = $('#autoAssign'); if (au) au.onclick = function () {
      busy(au, '振り分け中…', 500, function () {
        var list = entriesOf().filter(function (e) { return !e.cancel; }).sort(numSort);
        var hosts = data.members.filter(function (m) { return hasRole(m, 'ビジホス'); });
        var greeters = data.members.filter(function (m) { return hasRole(m, 'グリーター'); });
        function least(arr, field) { var best = null, bn = 1e9; arr.forEach(function (m) { var n = list.filter(function (e) { return e[field] === m.id; }).length; if (n < bn) { bn = n; best = m; } }); return best; }
        var n = 0, short = 0;
        list.forEach(function (e) {
          if (!e.host && !e.hostName) {
            // ゲストは同じ部屋の人と同じビジホス。それ以外は、まだ誰も担当していないビジホスをあてる
            var mate = e.num && /^G/.test(e.num) && e.type !== 'ビジター' && list.find(function (o) { return o !== e && o.num === e.num && o.host; });
            var free = mate ? null : hosts.find(function (m) { return !list.some(function (o) { return o.host === m.id; }); });
            if (mate) { e.host = mate.host; n++; } else if (free) { e.host = free.id; n++; } else short++;
          }
          if (!e.greeter && greeters.length) { e.greeter = least(greeters, 'greeter').id; n++; }
        });
        assignNumbers(); save(); render();
        toast((n ? '未定だった担当を振り分けました（' + n + '件）。' : '未定の担当はありませんでした。') + (short ? 'ビジホスが' + short + '名足りません' : ''));
      });
    };
  };

  /* ---------- 取り込み ---------- */
  var importState = null;
  function parseCSV(text) {
    var rows = [], row = [], cur = '', q = false;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (q) { if (ch === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; }
      else if (ch === '"') q = true;
      else if (ch === ',') { row.push(cur); cur = ''; }
      else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; }
      else cur += ch;
    }
    if (cur || row.length) { row.push(cur); rows.push(row); }
    return rows.filter(function (r) { return r.length > 3; }).map(function (r) { return r.map(unref); });
  }
  function typeFrom(k) {
    k = k || '';
    if (/代理/.test(k)) return '代理';
    if (/他チャプター/.test(k)) return '他チャプター';
    if (/元メンバー/.test(k)) return 'ゲスト（元メンバー）';
    if (/3回以上|３回以上/.test(k)) return 'ゲスト（3回以上）';
    if (/立上げ|立ち上げ/.test(k)) return '立上げ';
    if (/DNA/i.test(k)) return 'DNA';
    if (/ビジター/.test(k)) return 'ビジター';
    return 'ゲスト';
  }
  function isoDate(s) { var p = String(s).split('/'); return p.length === 3 ? p[0] + '-' + pad2(+p[1]) + '-' + pad2(+p[2]) : s; }
  function rowToEntry(r) {
    var rawNum = half(r[3]);
    var cancel = /キャンセル/.test(rawNum);
    var m = rawNum.match(/(GV|GE|GD|GL|GS|V)\s*0*(\d+)/i);
    var type = typeFrom(r[1]);
    var num = '';
    if (m) { var p = m[1].toUpperCase(); num = p === 'V' ? 'V' + m[2] : p + pad2(+m[2]); }
    var host = memberByName(r[19]);
    var e = {
      id: String(r[0]).trim(), type: type, num: num, cancel: cancel, name: (r[4] || '').trim(), kana: half(r[5]).replace(/\s+/g, ' ').trim(),
      category: (r[8] || '').trim(), company: (r[9] || '').trim(), tempPre: half(r[10]).toUpperCase().slice(0, 1), phone: (r[11] || '').trim(), email: (r[12] || '').trim(),
      sponsor: (r[13] || '').trim(), visit: (r[14] || '').trim(), host: host ? host.id : '', hostName: host ? '' : nospace(r[19]), han: half(r[20]).toUpperCase(),
      detail: r[22] || '', imported: true
    };
    if (/^\s*$/.test(e.tempPre)) e.tempPre = '';
    if (type === '他チャプター') { var sp = e.company.split('/'); e.region = (sp[0] || '').trim(); e.chapter = (sp[1] || '').trim(); }
    if (type === '代理') { var dm = memberByName(e.sponsor); e.dairiFor = dm ? dm.id : ''; }
    var rk = half(r[23]).toUpperCase().match(/^(SA|A|B|C|D)/);
    if (rk || r[24] || r[25]) e.after = { rank: rk ? rk[1] : '', comment: (r[24] || '').trim(), plan: (r[25] || '').trim() };
    return e;
  }
  function renderImport() {
    var mid = data.currentMeetingId;
    var h = '';
    if (CFG.mode === 'demo' && meeting('mt-1209')) {
      h += panel('refresh', ic('refresh') + '決まった時刻の取り直し（デモ）', null,
        '<p class="note">本番では、GASが<b>前日の火曜16:00</b>と<b>当日の水曜4:30</b>に自動で取り直し、変わったところを画面でお知らせします。ここでは、その動きを押して試せます。</p>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="refTue" type="button">' + ic('refresh') + '火曜16:00の取り直しを試す</button>' +
        '<button class="btn" id="refWed" type="button">' + ic('refresh') + '水曜4:30の取り直しを試す</button>' +
        '<button class="btn" id="resetDemo" type="button">' + ic('undo') + 'デモデータに戻す</button></div>');
    }
    var body = '<p class="note">サイボウズの「CSVに書き出す」で出したファイルを入れます。開催日でしぼり、レコード番号を目印に、編集は上書き・なくなったものはキャンセル・新しい番号は追加にします。<br><b>読み込んだ内容はこの端末のブラウザにだけ保存し、どこにも送りません。</b>' + (data.mine ? '' : '入れると架空のデータは消え、自分用に切り替わります。') + '</p>' +
      '<label class="dropzone" id="drop">' + ic('upload') + ' CSVファイルを選ぶ（またはここに置く）<input type="file" id="csvFile" accept=".csv,text/csv" hidden></label>';
    if (importState) {
      var s = importState;
      body += '<div style="margin-top:12px" class="field"><label>取り込む開催日（' + s.dates.length + '回分が入っています）</label><select id="impDate">' +
        s.dates.slice().reverse().map(function (d) { return '<option value="' + d + '"' + (d === s.date ? ' selected' : '') + '>' + d + '（' + s.byDate[d].length + '件）</option>'; }).join('') + '</select></div>';
      var p = previewImport();
      body += '<ul class="diff-list"><li>追加：' + p.add.length + '件</li><li>上書き（変わったところあり）：' + p.upd.length + '件</li><li>なくなったのでキャンセル：' + p.gone.length + '件</li><li>変わらない：' + p.same + '件</li></ul>' +
        '<button class="btn primary" id="applyImport" type="button">' + ic('upload') + 'この内容で取り込む</button>';
    }
    h += panel('import', 'サイボウズのCSVを取り込む', null, body);
    h += memberImportPanel();
    h += minePanel();
    return h;
  }
  function previewImport() {
    var s = importState, rows = s.byDate[s.date].map(rowToEntry);
    var mt = data.meetings.find(function (m) { return m.date === isoDate(s.date); });
    var exist = mt ? entriesOf(mt.id) : [];
    var add = [], upd = [], same = 0;
    rows.forEach(function (e) {
      var o = exist.find(function (x) { return x.id === e.id; });
      if (!o) add.push(e);
      else if (WATCH.some(function (k) { return k !== 'num' && String(o[k] || '') !== String(e[k] || ''); })) upd.push(e); else same++;
    });
    var ids = rows.map(function (e) { return e.id; });
    var gone = exist.filter(function (x) { return x.imported && !x.cancel && ids.indexOf(x.id) < 0; });
    return { rows: rows, mt: mt, add: add, upd: upd, gone: gone, same: same };
  }
  function applyImport() {
    startMine();
    var p = previewImport(), s = importState, iso = isoDate(s.date);
    var mt = p.mt;
    if (!mt) {
      var maxNo = Math.max.apply(null, data.meetings.map(function (m) { return m.no || 0; }));
      // 第何回は、回数が入っているいちばん近い回から週の差で見当をつける（あとで直せる）
      var guess = '', best = null;
      data.meetings.forEach(function (m) { if (!m.no) return; var wk = Math.round((new Date(iso + 'T00:00:00') - new Date(m.date + 'T00:00:00')) / 864e5 / 7); if (!best || Math.abs(wk) < Math.abs(best.wk)) best = { wk: wk, no: m.no }; });
      if (best) guess = best.no + best.wk;
      mt = { id: 'mt-' + iso.replace(/-/g, ''), date: iso, no: guess > 0 ? guess : '', vhFixed: false }; data.meetings.push(mt);
      data.attendance[mt.id] = { absent: [], dairi: [] };
    }
    var firstTime = !data.baseline[mt.id] && !entriesOf(mt.id).length;
    if (!data.baseline[mt.id] && !firstTime) { data.baseline[mt.id] = snapshot(mt.id); data.baseAttendance[mt.id] = clone(data.attendance[mt.id] || { absent: [], dairi: [] }); }
    p.rows.forEach(function (e) {
      var o = data.entries.find(function (x) { return x.id === e.id && x.meetingId === mt.id; });
      e.meetingId = mt.id;
      if (o) {
        // サイボウズのふりがなは確認済みとして使う。同じふりがなのままなら、手で外した「未確認」はそのまま残す
        var keepOk = o.kana === e.kana ? o.kanaOk : !!e.kana;
        var keep = { greeter: o.greeter, kanaOk: keepOk, typeOk: o.typeOk, numManual: o.numManual, num: o.numManual ? o.num : (e.num || o.num) };
        Object.assign(o, e, keep);
        if (!o.after && e.after) o.after = e.after;
      } else {
        e.kanaOk = !!e.kana; e.typeOk = true; e.greeter = ''; data.entries.push(e);
      }
    });
    p.gone.forEach(function (x) { x.cancel = true; });
    // 番号がまだない人に振る（CSVに番号があれば、それを確定済みとして使う）
    var anyNum = p.rows.some(function (e) { return e.num; });
    if (anyNum) mt.vhFixed = true;
    assignNumbers(mt.id);
    data.currentMeetingId = mt.id;
    if (firstTime) { data.baseline[mt.id] = snapshot(mt.id); data.baseAttendance[mt.id] = clone(data.attendance[mt.id]); data.lastFetch[mt.id] = 'はじめての取り込み'; }
    else data.lastFetch[mt.id] = '前回の取り込み';
    relink(); freezeMembers();
    openMeetingPage(mt.id, 'list');
    importState = null;
    save();
    render();
    toast('取り込みました（追加' + p.add.length + '・上書き' + p.upd.length + '・キャンセル' + p.gone.length + '）。この端末に保存しました');
  }
  function decodeText(buf) {
    var u = new Uint8Array(buf);
    if (u[0] === 0xEF && u[1] === 0xBB && u[2] === 0xBF) return new TextDecoder('utf-8').decode(buf);
    try { return new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch (e) { }
    try { return new TextDecoder('shift_jis', { fatal: true }).decode(buf); } catch (e) { return new TextDecoder('utf-8').decode(buf); }
  }

  /* ---------- メンバー名簿（NotionのCSV） ---------- */
  var memberState = null;
  var ENROLLED = ['在籍中', '退会予定', '移籍予定'];
  function headIndex(head, names) {
    for (var i = 0; i < head.length; i++) { var h = nospace(head[i]).replace(/^\uFEFF/, ''); if (names.some(function (n) { return h === n; })) return i; }
    for (var j = 0; j < head.length; j++) { var h2 = nospace(head[j]); if (names.some(function (n) { return h2.indexOf(n) >= 0; })) return j; }
    return -1;
  }
  function parseMembers(text) {
    var rows = parseCSVAll(text); if (rows.length < 2) return null;
    var head = rows[0];
    var ix = {
      name: headIndex(head, ['氏名', '名前', 'メンバー名']), kana: headIndex(head, ['ふりがな', 'フリガナ', 'よみがな', 'よみ']),
      category: headIndex(head, ['カテゴリー', 'カテゴリ']), han: headIndex(head, ['班番号', '班']), num: headIndex(head, ['メンバー番号', '番号']),
      status: headIndex(head, ['在籍状況', 'ステータス']), phone: headIndex(head, ['電話番号', '電話', '携帯']), roles: headIndex(head, ['現役職', '役職'])
    };
    if (ix.name < 0) return null;
    var list = [], skipped = 0;
    rows.slice(1).forEach(function (r) {
      var name = (r[ix.name] || '').trim(); if (!name) return;
      var st = ix.status >= 0 ? nospace(r[ix.status]) : '在籍中';
      if (ENROLLED.indexOf(st) < 0) { skipped++; return; }
      var roles = ix.roles >= 0 ? MEMBER_ROLES.filter(function (x) { return (r[ix.roles] || '').indexOf(x) >= 0; }) : [];
      list.push({ name: name, kana: ix.kana >= 0 ? half(r[ix.kana]).replace(/\s+/g, ' ').trim() : '', category: ix.category >= 0 ? (r[ix.category] || '').trim() : '',
        han: ix.han >= 0 ? half(r[ix.han]).toUpperCase() : '', num: ix.num >= 0 ? half(r[ix.num]) : '', phone: ix.phone >= 0 ? (r[ix.phone] || '').trim() : '', roles: roles });
    });
    return { list: list, skipped: skipped, cols: Object.keys(ix).filter(function (k) { return ix[k] >= 0; }) };
  }
  function parseCSVAll(text) {
    var rows = [], row = [], cur = '', q = false;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (q) { if (ch === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; }
      else if (ch === '"') q = true;
      else if (ch === ',') { row.push(cur); cur = ''; }
      else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; }
      else cur += ch;
    }
    if (cur || row.length) { row.push(cur); rows.push(row); }
    return rows.filter(function (r) { return r.some(function (c) { return String(c).trim(); }); }).map(function (r) { return r.map(unref); });
  }
  var COL_LABEL = { name: '氏名', kana: 'ふりがな', category: 'カテゴリー', han: '班', num: 'メンバー番号', status: '在籍状況', phone: '電話番号', roles: '役職' };
  function memberImportPanel() {
    var body = '<p class="note">NotionのメンバーDBを「CSVで書き出す」したファイルを入れます。氏名・ふりがな・カテゴリー・班・在籍状況・役職の列があれば読みます（ない列は空のまま）。在籍中・退会予定・移籍予定の人を在籍数に数えます。<br>入れ直すと名簿を入れ替えます。アプリで付けた役（ビジホス・グリーター）・ふりがな・班は、同じ名前の人に引き継ぎます。</p>' +
      '<label class="dropzone" id="memDrop">' + ic('users') + ' 名簿のCSVを選ぶ（またはここに置く）<input type="file" id="memFile" accept=".csv,text/csv" hidden></label>';
    if (memberState) {
      var ms = memberState;
      body += '<ul class="diff-list"><li>在籍：' + ms.list.length + '名</li>' + (ms.skipped ? '<li>退会・移籍などで外す：' + ms.skipped + '名</li>' : '') +
        '<li>読めた列：' + ms.cols.map(function (k) { return COL_LABEL[k]; }).join('・') + '</li></ul>' +
        '<button class="btn primary" id="applyMembers" type="button">' + ic('users') + 'この名簿にする</button>';
    } else if (data.mine && data.members.length) {
      body += '<p class="note">今の名簿：在籍' + data.memberTotal + '名。役・ふりがな・班は「設定 → メンバー」で直せます。</p>';
    }
    return panel('members', 'メンバー名簿を取り込む', null, body);
  }
  function applyMembers() {
    startMine();
    var old = {}; data.members.forEach(function (m) { old[nospace(m.name)] = m; });
    data.members = memberState.list.map(function (n, i) {
      var o = old[nospace(n.name)] || {};
      var roles = (o.roles || []).slice(); n.roles.forEach(function (r) { if (roles.indexOf(r) < 0) roles.push(r); });
      return { id: o.id || ('mb-' + nospace(n.name)), num: n.num || o.num || '', name: n.name, kana: n.kana || o.kana || '', category: n.category || o.category || '',
        han: n.han || o.han || '', phone: n.phone || o.phone || '', roles: roles };
    });
    data.memberTotal = data.members.length;
    // 在籍数が0のまま固まっていた回は、固定を外して今の人数で数え直す
    data.meetings.forEach(function (m) { if (m.memberFixed && m.memberFixed !== 'manual' && !+m.memberTotal) { m.memberFixed = ''; m.memberTotal = ''; } });
    relink(); freezeMembers();
    var n = data.members.length; memberState = null; save(); render();
    toast('名簿を入れました（在籍' + n + '名）。この端末に保存しました');
  }
  function readMemberFile(file) {
    var fr = new FileReader();
    fr.onload = function () {
      var r = parseMembers(decodeText(fr.result));
      if (!r || !r.list.length) { toast('名簿として読める行がありませんでした（1行目に「氏名」の列が要ります）'); return; }
      memberState = r; render();
    };
    fr.readAsArrayBuffer(file);
  }

  /* ---------- この端末のデータ（バックアップ・消す） ---------- */
  function minePanel() {
    // デモのときも、ほかの端末やサイトで書き出したバックアップは読み込めるようにする（書き出し・消すは自分用のときだけ）
    if (!data.mine) {
      return panel('mine', 'バックアップを読み込む', null,
        '<p class="note">ほかの端末やサイト（デモのページなど）で書き出したバックアップを読み込むと、この端末で自分用として使えます。' +
        (conn() ? 'Notionにつないでいるので、読み込んだデータはそのままNotionにも保存します。' : 'Notionにつなぐと、読み込んだデータはNotionにも保存されます。') + '</p>' +
        '<label class="btn primary" style="cursor:pointer">' + ic('upload') + 'バックアップを読み込む<input type="file" id="mineImport" accept=".json,application/json" hidden></label>');
    }
    var body = '<p class="note">データはこの端末のブラウザにだけあります。ほかの端末で使うときは、ここで書き出したファイルを向こうで読み込みます（ファイルにはビジターの個人情報が入るので、扱いに気をつけてください）。</p>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="mineExport" type="button">' + ic('copy') + 'バックアップを書き出す</button>' +
      '<label class="btn" style="cursor:pointer">' + ic('upload') + 'バックアップを読み込む<input type="file" id="mineImport" accept=".json,application/json" hidden></label>' +
      '<button class="btn" id="mineClear" type="button">' + ic('undo') + 'この端末のデータを消してデモに戻す</button></div>';
    return panel('mine', 'この端末のデータ', null, body);
  }
  function exportMine() {
    var blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'vhboard-backup-' + todayIso() + '.json';
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function importMine(file) {
    var fr = new FileReader();
    fr.onload = function () {
      try { var d = JSON.parse(decodeText(fr.result)); if (!d || !d.entries || !d.members) throw 0; d.mine = true; d.imported = false; data = fixRefs(d); if (conn()) SYNC.last = null; save(); render(); toast(conn() ? 'バックアップを読み込みました。Notionにも保存します' : 'バックアップを読み込みました'); }
      catch (e) { toast('ビジホスボードのバックアップとして読めませんでした'); }
    };
    fr.readAsArrayBuffer(file);
  }

  function readFile(file) {
    var fr = new FileReader();
    fr.onload = function () {
      var buf = fr.result, text;
      text = decodeText(buf);
      var rows = parseCSV(text).filter(function (r) { return /^\d+$/.test(String(r[0]).trim()) && /\d{4}\/\d{1,2}\/\d{1,2}/.test(r[2]) && !/サンプル/.test(r[3] || ''); }); // 「サンプル（消さないで！）」の行は除く
      if (!rows.length) { toast('読み取れる行がありませんでした'); return; }
      var byDate = {};
      rows.forEach(function (r) { var d = r[2].trim(); (byDate[d] = byDate[d] || []).push(r); });
      var dates = Object.keys(byDate).sort(function (a, b) { return isoDate(a) < isoDate(b) ? -1 : 1; });
      importState = { byDate: byDate, dates: dates, date: dates[dates.length - 1] };
      render();
    };
    fr.readAsArrayBuffer(file);
  }
  function applyRefresh(kind) {
    var R = DEMO.refresh[kind], mid = 'mt-1209';
    if (kind === 'wed' && !data.baseline[mid]) applyRefresh('tue');
    R.changes.forEach(function (c) {
      if (c.add) { if (!getEntry(c.add.id)) data.entries.push(clone(c.add)); return; }
      var e = getEntry(c.id); if (!e) return;
      Object.keys(c.set).forEach(function (k) { e[k] = c.set[k]; if (k === 'kana') e.kanaOk = !!c.set[k]; });
    });
    if (R.absentAdd) { var a = data.attendance[mid]; R.absentAdd.forEach(function (id) { if (a.absent.indexOf(id) < 0) a.absent.push(id); }); }
    assignNumbers(mid);
    if (kind === 'tue') {
      data.baseline[mid] = snapshot(mid); data.baseAttendance[mid] = clone(data.attendance[mid]);
      data.lastFetch[mid] = '火曜16:00の取得';
    }
    data.currentMeetingId = mid;
    var md = meeting(mid).date.split('-'), dd = new Date(+md[0], +md[1] - 1, +md[2]);
    if (kind === 'tue') { dd.setDate(dd.getDate() - 1); dd.setHours(16, 0, 0); } else dd.setHours(4, 30, 0);
    saveScript(mid, R.label + '（自動）', dd.toISOString());
    save();
  }
  BIND.import = function () {
    var f = $('#csvFile'), drop = $('#drop');
    f.onchange = function () { if (f.files[0]) readFile(f.files[0]); };
    drop.addEventListener('dragover', function (ev) { ev.preventDefault(); drop.classList.add('drag'); });
    drop.addEventListener('dragleave', function () { drop.classList.remove('drag'); });
    drop.addEventListener('drop', function (ev) { ev.preventDefault(); drop.classList.remove('drag'); if (ev.dataTransfer.files[0]) readFile(ev.dataTransfer.files[0]); });
    var sel = $('#impDate'); if (sel) sel.onchange = function () { importState.date = sel.value; render(); };
    var ap = $('#applyImport'); if (ap) ap.onclick = function () { busy(ap, '取り込み中…', 800, applyImport); };
    var t = $('#refTue'); if (t) t.onclick = function () { busy(t, '取り直し中…', 800, function () { applyRefresh('tue'); openMeetingPage('mt-1209', 'list'); render(); toast('火曜16:00の内容にしました。ここを基準に、変わったところをお知らせします'); }); };
    var w = $('#refWed'); if (w) w.onclick = function () { busy(w, '取り直し中…', 800, function () { applyRefresh('wed'); openMeetingPage('mt-1209', 'list'); render(); toast('水曜4:30の内容にしました。変わったところを上に出しています'); }); };
    var r = $('#resetDemo'); if (r) r.onclick = function () { busy(r, '戻しています…', 500, function () { data = fresh(); importState = null; save(); render(); toast('デモデータに戻しました'); }); };
    var mf = $('#memFile'), md = $('#memDrop');
    if (mf) {
      mf.onchange = function () { if (mf.files[0]) readMemberFile(mf.files[0]); };
      md.addEventListener('dragover', function (ev) { ev.preventDefault(); md.classList.add('drag'); });
      md.addEventListener('dragleave', function () { md.classList.remove('drag'); });
      md.addEventListener('drop', function (ev) { ev.preventDefault(); md.classList.remove('drag'); if (ev.dataTransfer.files[0]) readMemberFile(ev.dataTransfer.files[0]); });
    }
    var am = $('#applyMembers'); if (am) am.onclick = function () { busy(am, '入れています…', 500, applyMembers); };
    var ex = $('#mineExport'); if (ex) ex.onclick = exportMine;
    var mi = $('#mineImport'); if (mi) mi.onchange = function () { if (mi.files[0]) importMine(mi.files[0]); };
    var mc = $('#mineClear'); if (mc) mc.onclick = function () {
      if (!confirm('この端末に保存したビジター・名簿・原稿をすべて消して、デモに戻します。よろしいですか？（バックアップを書き出していない分は戻せません）')) return;
      try { localStorage.removeItem(MINE_KEY); } catch (e) { }
      data = fresh(); importState = null; memberState = null; save(); render(); toast('この端末のデータを消して、デモに戻しました');
    };
  };

  /* ---------- 設定（機能ごとに選んで中に入る） ---------- */
  var SETTINGS = [
    { key: 'vis', icon: 'lock', label: '見られる範囲', desc: '電話番号や家族構成などを、どの役に見せるか' },
    { key: 'notify', icon: 'bell', label: '変更の知らせ先', desc: '前日夜・当日朝に変わったところを誰に知らせるか' },
    { key: 'tpl', icon: 'mic', label: '読み上げのひな型', desc: 'オープンネットワーカーが読む決まった文章' },
    { key: 'sched', icon: 'door', label: 'グリーターのスケジュール', desc: 'グリーター資料の上に出す当日の流れ' },
    { key: 'members', icon: 'users', label: 'メンバー', desc: '在籍数とメンバーDBとのつなぎ' },
    { key: 'notion', icon: 'refresh', label: 'Notionとのつなぎ', desc: '合言葉を入れてNotionに保存する' },
    { key: 'refresh', icon: 'refresh', label: '取り直しの時刻', desc: 'サイボウズ・公式LINEから取り直す時刻' }
  ];
  function settingDef(k) { return SETTINGS.find(function (x) { return x.key === k; }); }
  function settingBody(k) {
    var ed = isEditor(), dis = ed ? '' : ' disabled';
    if (k === 'vis') {
      var rows = VIS_ITEMS.map(function (it) {
        return '<tr><td>' + it.label + '</td>' + ROLES.map(function (r) {
          return '<td><input type="checkbox" data-vis="' + it.key + '|' + r + '"' + ((data.settings.visibility[it.key] || {})[r] ? ' checked' : '') + dis + ' aria-label="' + it.label + '：' + r + '"></td>';
        }).join('') + '</tr>';
      }).join('');
      return '<p class="note">名前・ふりがな・カテゴリー・紹介者・担当はみんなが見られます。下の項目は、チェックした役だけに出します。役はメンバーDBの「役職」から自動で決まります。</p><div class="table-scroll"><table class="matrix"><thead><tr><th>項目</th>' +
        ROLES.map(function (r) { return '<th>' + r + '</th>'; }).join('') + '</tr></thead><tbody>' + rows + '</tbody></table></div>';
    }
    if (k === 'notify') {
      return '<p class="note">前日夜や当日朝に変わったところを、画面の上にお知らせします（メールやLINEはあとで検討）。管理者・リーダー・三役にはいつも出ます。</p>' +
        ROLES.map(function (r) { return '<label class="chk" style="margin:0 14px 8px 0"><input type="checkbox" data-notify="' + r + '"' + (data.settings.notify.roles.indexOf(r) >= 0 ? ' checked' : '') + dis + '>' + r + '</label>'; }).join('');
    }
    if (k === 'tpl') {
      var T = data.settings.templates;
      var tpl = [['open', 'あいさつ（{チャプター}はチャプター名に置きかえ）'], ['visitorsEnd', 'ビジター紹介のしめ'], ['guestIntro', 'ゲスト紹介の始まり'], ['guestEnd', 'ゲスト紹介のしめ'], ['countLead', '人数の前'], ['countEnd', '人数のあと'], ['presenIntro', '15秒プレゼンの説明'], ['noVoice', '声が届かないとき'], ['presenEnd', '15秒プレゼンのしめ']];
      return '<p class="note">名前・ふりがな・人数は自動で差し込みます。ここで直した文章は、すぐ読み上げ資料に反映されます。</p><div class="form">' +
        tpl.map(function (x) { return '<div class="field"><label>' + x[1] + '</label><textarea data-tpl="' + x[0] + '" rows="3"' + dis + '>' + esc(T[x[0]]) + '</textarea></div>'; }).join('') + '</div>';
    }
    if (k === 'sched') {
      return '<p class="note">時刻（6:10 など）から始まる行は青、※は赤で表示します。</p><div class="field"><textarea data-sched rows="9" class="inp"' + dis + '>' + esc(data.settings.schedule) + '</textarea></div>';
    }
    if (k === 'notion') {
      var c = conn() || {}, same = sameSiteApi();
      return '<p class="note">合言葉を入れると、ビジターや定例会をNotionのKW-DBに保存し、開いたときにNotionから読み込みます。合言葉はこの端末にだけ置きます。</p>' +
        (same ? '' : '<p class="note">ここはデモのページなので、Notionにはつなげません。Vercelのビジホスボードから開いてください。</p>') +
        '<div class="form"><div class="field"><label>受け口のURL（ふだんは空のまま）</label><input type="url" id="connUrl" class="inp" placeholder="' + esc(same || 'https://…/api/notion') + '" value="' + esc(c.custom ? c.url : '') + '"></div>' +
        '<div class="field"><label>合言葉</label><input type="password" id="connPass" class="inp" autocomplete="off" value="' + esc(c.pass || '') + '"></div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primary" type="button" id="connGo">' + ic('refresh') + (conn() ? 'つなぎ直して読み込む' : 'つなぐ') + '</button>' +
        (conn() ? '<button class="btn" type="button" id="connPush">' + ic('upload') + '今すぐ全部を保存し直す</button><button class="btn" type="button" id="connOff">' + ic('x') + 'つなぎを外す</button>' : '') +
        '<button class="btn" type="button" id="connCheck">' + ic('check') + 'Vercelの設定を確かめる</button></div>' +
        '<div id="connCheckOut" class="detail-text" style="margin-top:10px" hidden></div>' +
        (conn() ? '<p class="note" style="margin-top:10px">いまの状態：' + esc(syncLabel().trim() || '待機中') + '</p>' : '') + '</div>';
    }
    if (k === 'members' && data.mine) {
      if (!data.members.length) return '<p class="note">名簿がまだ入っていません。「取り込み」の「メンバー名簿を取り込む」から入れてください。</p>';
      var q = (data.memFilter || '').trim();
      var list = data.members.filter(function (m) { return !q || nospace(m.name + (m.kana || '') + (m.category || '') + (m.han || '')).indexOf(nospace(q)) >= 0; });
      var rr = ['ビジホス', 'グリーター'];
      return '<p class="note">在籍' + data.memberTotal + '名。担当決めの候補には「ビジホス」「グリーター」に印を付けた人が出ます（サイボウズで担当ビジホスになっている人には自動で付きます）。ふりがなは読み上げの「○○さんご紹介」に使います。</p>' +
        '<div class="field"><input type="search" id="memFilter" class="inp" placeholder="名前・ふりがな・カテゴリー・班で探す" value="' + esc(q) + '"></div>' +
        '<div class="table-scroll"><table class="matrix mem-table"><thead><tr><th>氏名</th><th>ふりがな</th><th>班</th>' + rr.map(function (r) { return '<th>' + r + '</th>'; }).join('') + '</tr></thead><tbody>' +
        list.map(function (m) {
          return '<tr><td style="text-align:left;white-space:nowrap">' + esc(m.name) + '<br><small style="color:var(--muted)">' + esc(m.category || '') + '</small></td>' +
            '<td><input class="inp" data-mk="' + esc(m.id) + '|kana" value="' + esc(m.kana || '') + '"' + dis + ' style="min-width:120px"></td>' +
            '<td><input class="inp" data-mk="' + esc(m.id) + '|han" value="' + esc(m.han || '') + '"' + dis + ' style="width:64px"></td>' +
            rr.map(function (r) { return '<td><input type="checkbox" data-mr="' + esc(m.id) + '|' + r + '"' + (hasRole(m, r) ? ' checked' : '') + dis + ' aria-label="' + esc(m.name) + '：' + r + '"></td>'; }).join('') + '</tr>';
        }).join('') + '</tbody></table></div>';
    }
    if (k === 'members') {
      return '<div class="field"><label>在籍メンバー数</label><input type="number" id="memberTotal" class="inp" style="max-width:200px" value="' + data.memberTotal + '"' + dis + '><p class="note">本番ではメンバーDBの在籍中の人数を数えます。</p></div>' +
        '<div class="field"><span class="lbl">メンバーDBとのつなぎ</span><div class="detail-text">本番では、メンバーDBの項目を読み取り、足りない項目（役職・ログイン用メールなど）を一覧で見せて、確認してから足します。既存の項目やデータは変えません。</div></div>';
    }
    if (k === 'refresh') {
      return '<div class="field"><span class="lbl">取り直しの時刻</span><div class="detail-text">前日 火曜 16:00／当日 水曜 4:30</div><p class="note">本番ではVercelの決まった時刻の処理で動かします（まだ作っていません）。入口がサイボウズから公式LINEに変わっても、時刻はそのまま使えます。</p></div>';
    }
    return '';
  }
  function renderSettings() {
    var ed = isEditor();
    var lockMsg = ed ? '' : '<div class="hidden-info" style="margin-bottom:14px">' + ic('lock') + '設定を変えられるのは、管理者・ビジホスのリーダー・三役です。今は見るだけです。</div>';
    var def = settingDef(data.settingsPage);
    if (!def) {
      return lockMsg + '<div class="set-list">' + SETTINGS.map(function (x) {
        return '<button class="set-item" type="button" data-set="' + x.key + '">' + ic(x.icon) + '<span><b>' + x.label + '</b><small>' + x.desc + '</small></span>' + ic('chev') + '</button>';
      }).join('') + '</div>';
    }
    return '<nav class="crumb"><button class="back" type="button" id="setBack">' + ic('back') + '設定</button><span class="crumb-sep">/</span><span>' + def.label + '</span></nav>' +
      lockMsg + '<section class="panel"><div class="panel-head"><h3>' + ic(def.icon) + def.label + '</h3></div><div class="panel-body">' + settingBody(def.key) + '</div></section>';
  }
  BIND.settings = function () {
    $$('[data-set]').forEach(function (b) { b.onclick = function () { data.settingsPage = b.dataset.set; save(); render(); window.scrollTo(0, 0); }; });
    var bk = $('#setBack'); if (bk) bk.onclick = function () { data.settingsPage = ''; save(); render(); };
    $$('[data-vis]').forEach(function (c) { c.onchange = function () { var p = c.dataset.vis.split('|'); data.settings.visibility[p[0]] = data.settings.visibility[p[0]] || {}; data.settings.visibility[p[0]][p[1]] = c.checked ? 1 : 0; save(); renderTop(); }; });
    $$('[data-notify]').forEach(function (c) { c.onchange = function () { var r = c.dataset.notify, a = data.settings.notify.roles, i = a.indexOf(r); if (c.checked && i < 0) a.push(r); if (!c.checked && i >= 0) a.splice(i, 1); save(); }; });
    $$('[data-tpl]').forEach(function (t) { t.oninput = function () { data.settings.templates[t.dataset.tpl] = t.value; save(); }; });
    var s = $('[data-sched]'); if (s) s.oninput = function () { data.settings.schedule = s.value; save(); };
    var mt = $('#memberTotal'); if (mt) mt.oninput = function () { data.memberTotal = parseInt(mt.value, 10) || 0; save(); };
    $$('[data-mk]').forEach(function (inp) { inp.onchange = function () { var p = inp.dataset.mk.split('|'), m = member(p[0]); if (!m) return; m[p[1]] = p[1] === 'han' ? half(inp.value).toUpperCase() : inp.value.trim(); save(); }; });
    $$('[data-mr]').forEach(function (c) { c.onchange = function () { var p = c.dataset.mr.split('|'), m = member(p[0]); if (!m) return; m.roles = m.roles || []; var i = m.roles.indexOf(p[1]); if (c.checked && i < 0) m.roles.push(p[1]); if (!c.checked && i >= 0) m.roles.splice(i, 1); save(); }; });
    var cg = $('#connGo'); if (cg) cg.onclick = function () {
      var url = $('#connUrl').value.trim(), pass = $('#connPass').value;
      if (url && !/^https:\/\//.test(url)) { toast('受け口のURLは https:// から入れてください（ふだんは空のままで大丈夫です）'); return; }
      if (!url && !sameSiteApi()) { toast('デモのページではつなげません。Vercelのビジホスボードから開いてください'); return; }
      if (!pass) { toast('合言葉を入れてください'); return; }
      pass = pass.trim(); lsSet(CONN_KEY, JSON.stringify({ url: url, pass: pass }));
      busy(cg, 'つないでいます…', 300, function () { loadFromNotion({ toast: true }).then(function () { render(); }); });
    };
    var ck = $('#connCheck'); if (ck) ck.onclick = function () {
      var url = ($('#connUrl').value.trim()) || (conn() && conn().url) || sameSiteApi(), out = $('#connCheckOut');
      if (!url) { toast('デモのページでは確かめられません。Vercelのビジホスボードから開いてください'); return; }
      out.hidden = false; out.textContent = '確かめています…';
      fetch(url, { method: 'POST', body: JSON.stringify({ op: 'check' }) }).then(function (r) { return r.json(); }).then(function (r) {
        if (!r || !r.passcode) throw new Error('old');
        var p = r.passcode, t = r.token, lines = [];
        lines.push(p.set ? '合言葉（APP_PASSCODE）：' + p.length + '文字 入っています' + (p.extraSpaces ? '（前後に空白か改行が混ざっていましたが、外して使います）' : '') : '合言葉（APP_PASSCODE）：入っていません');
        lines.push(t.set ? 'Notionの鍵（NOTION_TOKEN）：' + (t.kind === 'other' ? 'ntn_ でも secret_ でもない形の' : t.kind + ' で始まる') + t.length + '文字 入っています' + (t.extraSpaces ? '（前後の空白・改行は外して使います）' : '') : 'Notionの鍵（NOTION_TOKEN）：入っていません');
        if (t.set) lines.push(r.notion === 'ok' ? 'Notionの鍵：Notionで使えます' : r.notion === 'invalid' ? 'Notionの鍵：Notionが受け付けません。インテグレーションの「シークレット」をコピーし直してください' : 'Notionの鍵：Notionに確かめられませんでした（' + r.notion + '）');
        if (r.notion === 'ok') lines.push(r.visitorDb === 'ok' ? 'ビジターのデータベース：読めます' : r.visitorDb === 'not_shared' ? 'ビジターのデータベース：見えません。Notionの「ビジホスボード」のページで、このインテグレーションをつないでください' : 'ビジターのデータベース：確かめられませんでした（' + r.visitorDb + '）');
        lines.push('Vercelで値を直したときは、Deployments で Redeploy すると反映されます。');
        out.textContent = lines.join('\n');
      }).catch(function () { out.textContent = '確かめられませんでした。Vercelのビジホスボードが新しい版になっているか確かめてください'; });
    };
    var cp = $('#connPush'); if (cp) cp.onclick = function () { SYNC.last = null; runSync(); toast('全部を保存し直しています'); };
    var co = $('#connOff'); if (co) co.onclick = function () { try { localStorage.removeItem(CONN_KEY); } catch (e) { } setSync('off'); render(); toast('Notionとのつなぎを外しました。データはこの端末に残っています'); };
    var mf = $('#memFilter'); if (mf) mf.oninput = function () { data.memFilter = mf.value; clearTimeout(mf._t); mf._t = setTimeout(function () { render(); var m2 = $('#memFilter'); m2.focus(); m2.setSelectionRange(m2.value.length, m2.value.length); }, 250); };
  };

  /* PCのサイドバー：設定を押すと、上に機能の一覧を出す */
  function openSetMenu(btn) {
    var m = $('#setMenu');
    if (!m.hidden) { m.hidden = true; return; }
    m.innerHTML = '<div class="set-menu-label">設定</div>' + SETTINGS.map(function (x) {
      return '<button type="button" data-setm="' + x.key + '"' + (data.tab === 'settings' && data.settingsPage === x.key ? ' class="on"' : '') + '>' + ic(x.icon) + x.label + '</button>';
    }).join('');
    m.hidden = false;
    var r = btn.getBoundingClientRect();
    m.style.left = r.left + 'px';
    m.style.top = Math.max(64, r.top - m.offsetHeight - 8) + 'px';
    $$('[data-setm]', m).forEach(function (b) { b.onclick = function () { m.hidden = true; data.tab = 'settings'; data.settingsPage = b.dataset.setm; save(); render(); window.scrollTo(0, 0); }; });
    setTimeout(function () {
      document.addEventListener('pointerdown', function close(ev) {
        if (m.contains(ev.target) || btn.contains(ev.target)) { document.addEventListener('pointerdown', close, { once: true }); return; }
        m.hidden = true;
      }, { once: true });
    }, 0);
  }

  /* ---------- 合言葉の画面（Vercelで開いて、この端末がまだつながっていないとき、最初に出す） ---------- */
  function needGate() { return !!sameSiteApi() && !conn() && !sessionStorageGet('vhboard-gate-skip'); }
  function sessionStorageGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function showGate(msg) {
    var old = $('#gate'); if (old) old.remove();
    var g = document.createElement('div'); g.id = 'gate'; g.setAttribute('role', 'dialog'); g.setAttribute('aria-modal', 'true'); g.setAttribute('aria-labelledby', 'gateTitle');
    g.innerHTML = '<form class="gate-box" id="gateForm" autocomplete="on">' +
      '<div class="gate-brand">ビジホスボード</div>' +
      '<h2 id="gateTitle">合言葉を入れてください</h2>' +
      '<p class="note">この端末で一度入れると、次からは聞かずにNotionのデータを開きます。</p>' +
      '<input type="text" name="username" value="vhboard" autocomplete="username" hidden>' +
      '<input type="password" class="inp" id="gatePass" name="password" autocomplete="current-password" placeholder="合言葉" required>' +
      '<p class="gate-err" id="gateErr"' + (msg ? '' : ' hidden') + '>' + esc(msg || '') + '</p>' +
      '<button class="btn primary gate-go" type="submit" id="gateGo">開く</button>' +
      '<button class="linkish note gate-skip" type="button" id="gateSkip">今はデモで見る</button>' +
      '</form>';
    document.body.appendChild(g);
    var f = $('#gateForm'), inp = $('#gatePass'), err = $('#gateErr'), go = $('#gateGo');
    setTimeout(function () { inp.focus(); }, 50);
    $('#gateSkip').onclick = function () { try { sessionStorage.setItem('vhboard-gate-skip', '1'); } catch (e) { } g.remove(); };
    f.onsubmit = function (ev) {
      ev.preventDefault();
      var pass = inp.value.trim(); if (!pass) return;
      go.disabled = true; go.textContent = '確かめています…'; err.hidden = true;
      fetch(sameSiteApi(), { method: 'POST', body: JSON.stringify({ op: 'ping', pass: pass }) })
        .then(function (r) { return r.json(); })
        .then(function (r) {
          if (!r || !r.ok) throw new Error(r && r.error === 'passcode' ? '合言葉が違います。もう一度入れてください' : (API_ERR[r && r.error] || (r && r.error) || 'つなげませんでした'));
          lsSet(CONN_KEY, JSON.stringify({ url: '', pass: pass }));
          g.remove();
          loadFromNotion({ toast: true }).then(function () { render(); });
        })
        .catch(function (e) { go.disabled = false; go.textContent = '開く'; err.textContent = e.message === 'Failed to fetch' ? 'つなげませんでした。ネットにつながっているか確かめてください' : e.message; err.hidden = false; inp.select(); });
    };
  }

  /* ---------- 起動 ---------- */
  function init() {
    $('#brand').onclick = function () { location.reload(); };
    $('.topbar').addEventListener('click', function (ev) { if (ev.target === ev.currentTarget || ev.target.classList.contains('top-controls')) location.reload(); }); // ヘッダーの何もないところで読み直す
    $('#roleSelect').onchange = function (ev) { data.role = ev.target.value; save(); render(); toast('「' + data.role + '」として見ています'); };
    $$('#tabs button, .side-item').forEach(function (b) {
      b.onclick = function () {
        if (b.classList.contains('side-item') && b.dataset.tab === 'settings') { openSetMenu(b); return; }
        var vt = visibleTabs(), d = vt.indexOf(b.dataset.tab) - vt.indexOf(data.tab);
        goTab(b.dataset.tab, b.classList.contains('side-item') || !d ? 0 : d);
      };
    });
    addEventListener('keydown', function (ev) { if (ev.key === 'Escape') $('#setMenu').hidden = true; });
    $$('[data-ic]').forEach(function (el) { el.outerHTML = ic(el.dataset.ic); });
    addEventListener('resize', moveInk);
    bindSheet(); bindMeetingSheet(); bindSwipe(); freezeMembers();
    if (!data.scripts && !data.mine) {
      data.scripts = {};
      data.meetings.forEach(function (m) { if (m.date < todayIso() && entriesOf(m.id).length) saveScript(m.id, '当日の原稿', m.date + 'T04:30:00'); });
      save();
    }
    render();
    if (conn()) loadFromNotion();
    else if (needGate()) showGate();
  }
  init();
})();
