// ビジホスボード（vhboard）の受け口：画面 → この関数 → Notion。
// Notionの鍵は Vercel の環境変数にだけ置く（画面やリポジトリには置かない）。
//   NOTION_TOKEN  : Notionのインテグレーションのシークレット
//   APP_PASSCODE  : 合言葉（画面の「Notionとのつなぎ」に同じものを入れる）
//   （任意）VISITOR_DB / MEETING_DB / ATTEND_DB / PAGE_DB : データベースのID。入れなければ下の初期値
const NOTION_VERSION = '2022-06-28';
const DEFAULT_IDS = {
  VISITOR_DB: '973e2fd7d79b826ba920816262ae3f55', // KW-DB_Visitor
  MEETING_DB: '42ce2fd7d79b8108b20bdc9fdff0dba7', // KW-DB_Meeting
  ATTEND_DB: '77fe2fd7d79b83f8917501cd099d395e',  // KW-DB_Attendance
  PAGE_DB: 'c19e2fd7d79b83faa22d0126a2e3939c'     // KW-DB_Page（ビジホス）
};
const SETTINGS_TITLE = 'ビジホスボードの設定（アプリ用）';
// 環境変数は、貼り付けたときに入りがちな前後の空白・改行を落として使う
const env_ = k => String(process.env[k] || '').trim();
const id_ = k => env_(k) || DEFAULT_IDS[k];
const sleep = ms => new Promise(r => setTimeout(r, ms));

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(200).json({ ok: true, app: 'vhboard' });
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body || '{}'); } catch (e) { return res.status(200).json({ ok: false, error: 'bad_json' }); } }
  body = body || {};
  // Vercelの設定を確かめる（合言葉なしで呼べる。値そのものは返さない）
  if (body.op === 'check') return res.status(200).json(await check());
  const pass = env_('APP_PASSCODE');
  if (!pass) return res.status(200).json({ ok: false, error: 'no_passcode' });
  if (String(body.pass || '').trim() !== pass) { await sleep(800); return res.status(200).json({ ok: false, error: 'passcode' }); }
  if (!env_('NOTION_TOKEN')) return res.status(200).json({ ok: false, error: 'no_token' });
  try {
    if (body.op === 'ping') return res.status(200).json({ ok: true });
    if (body.op === 'load') return res.status(200).json(await load());
    if (body.op === 'sync') return res.status(200).json(await sync(body));
    return res.status(200).json({ ok: false, error: 'unknown_op' });
  } catch (err) {
    return res.status(200).json({ ok: false, error: String(err && err.message || err) });
  }
};

/* ---------- Notion APIの道具 ---------- */
async function api(method, path, body) {
  for (let i = 0; i < 5; i++) {
    const r = await fetch('https://api.notion.com/v1' + path, {
      method: method.toUpperCase(),
      headers: { Authorization: 'Bearer ' + env_('NOTION_TOKEN'), 'Notion-Version': NOTION_VERSION, 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined
    });
    if (r.status === 429 || r.status >= 500) { await sleep(800 * (i + 1)); continue; }
    const out = await r.json().catch(() => ({}));
    if (r.status >= 300) throw new Error('Notion ' + r.status + ': ' + (out.message || ''));
    return out;
  }
  throw new Error('Notionが混み合っています。少し待ってからもう一度');
}
async function queryAll(db, filter) {
  let out = [], cursor = null;
  do {
    const b = { page_size: 100 }; if (filter) b.filter = filter; if (cursor) b.start_cursor = cursor;
    const r = await api('post', '/databases/' + db + '/query', b);
    out = out.concat(r.results || []); cursor = r.has_more ? r.next_cursor : null;
  } while (cursor);
  return out;
}
/* 長い文字は2000字以内に分けて入れる（Notionのきまり） */
function rt(s) {
  s = s == null ? '' : String(s); const out = [];
  for (let i = 0; i < s.length && out.length < 100; i += 1900) out.push({ type: 'text', text: { content: s.slice(i, i + 1900) } });
  return out;
}
function txt(p) { if (!p) return ''; const a = p.rich_text || p.title || []; return a.map(x => x.plain_text || (x.text && x.text.content) || '').join(''); }
function sel(v) { return v ? { select: { name: String(v).replace(/,/g, '，') } } : { select: null }; }
function num(v) { return { number: v === '' || v == null || isNaN(+v) ? null : +v }; }
function chunk(a, n) { const out = []; for (let i = 0; i < a.length; i += n) out.push(a.slice(i, i + n)); return out; }
function kiOf(iso) { const p = String(iso).split('-'); return 29 + Math.floor((((+p[0]) - 2026) * 12 + (+p[1]) - 10) / 6); }
function fmtJa(iso) { const p = String(iso).split('-'); const d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); return (+p[1]) + '/' + (+p[2]) + '（' + '日月火水木金土'[d.getUTCDay()] + '）'; }
const nid = id => String(id).replace(/-/g, '');

/* ---------- 読み込み ---------- */
async function load() {
  const mPages = await queryAll(id_('MEETING_DB'));
  const meetings = [], scripts = {}, baseline = {}, baseAttendance = {}, lastFetch = {}, byPage = {};
  mPages.forEach(p => {
    const pr = p.properties; let app = {};
    try { app = JSON.parse(txt(pr['アプリのデータ']) || '{}'); } catch (e) { app = {}; }
    const date = pr['開催日'] && pr['開催日'].date ? pr['開催日'].date.start.slice(0, 10) : (app.meeting && app.meeting.date);
    if (!date) return;
    const m = app.meeting || { id: 'mt-' + date.replace(/-/g, '') };
    m.date = date;
    m.no = pr['第何回'] && pr['第何回'].number != null ? pr['第何回'].number : (m.no || '');
    if (pr['在籍数'] && pr['在籍数'].number != null) m.memberTotal = pr['在籍数'].number;
    m.memberFixed = txt(pr['在籍数を固定した日']) || m.memberFixed || '';
    m.absentExtra = pr['名前なしの欠席'] && pr['名前なしの欠席'].number != null ? pr['名前なしの欠席'].number : (m.absentExtra || 0);
    m.vhFixed = !!(pr['VH番号確定'] && pr['VH番号確定'].checkbox);
    meetings.push(m); byPage[nid(p.id)] = m.id;
    if (app.script) scripts[m.id] = app.script;
    if (app.baseline) baseline[m.id] = app.baseline;
    if (app.baseAttendance) baseAttendance[m.id] = app.baseAttendance;
    if (app.lastFetch) lastFetch[m.id] = app.lastFetch;
  });
  const entries = (await queryAll(id_('VISITOR_DB'))).map(p => pageToEntry(p, byPage)).filter(Boolean);
  const sp = await findSettings(); let app = {};
  if (sp) { try { app = JSON.parse(txt(sp.properties['アプリのデータ']) || '{}'); } catch (e) { app = {}; } }
  return { ok: true, meetings, entries, scripts, baseline, baseAttendance, lastFetch,
    settings: app.settings || null, members: app.members || [], memberTotal: app.memberTotal || 0 };
}
/* Notionの1ページ → アプリの参加者。Notionで直した項目はそちらを優先する */
function pageToEntry(p, byPage) {
  const pr = p.properties; let e = {};
  try { e = JSON.parse(txt(pr['アプリのデータ']) || '{}'); } catch (err) { e = {}; }
  e.id = txt(pr['レコード番号']) || e.id; if (!e.id) return null;
  const rel = pr['定例会'] && pr['定例会'].relation || [];
  if (rel[0] && byPage[nid(rel[0].id)]) e.meetingId = byPage[nid(rel[0].id)];
  if (!e.meetingId) return null;
  e.name = txt(pr['名前']);
  const T = { kana: 'ふりがな', category: 'カテゴリー', company: '会社名', region: 'リージョン', chapter: 'チャプター', sponsor: '紹介者', visit: '回数', han: '班番号', num: '番号', detail: '①〜⑩' };
  Object.keys(T).forEach(k => { if (pr[T[k]]) e[k] = txt(pr[T[k]]); });
  if (pr['種別'] && pr['種別'].select) e.type = pr['種別'].select.name;
  e.kanaOk = !!(pr['ふりがな確認済み'] && pr['ふりがな確認済み'].checkbox);
  e.typeOk = !!(pr['区分確認済み'] && pr['区分確認済み'].checkbox);
  e.cancel = !!(pr['キャンセル'] && pr['キャンセル'].checkbox);
  e.numManual = !!(pr['番号を手で直した'] && pr['番号を手で直した'].checkbox);
  e.phone = pr['電話番号'] && pr['電話番号'].phone_number || '';
  const em = pr['メール'] && pr['メール'].email || ''; if (em || /@/.test(e.email || '')) e.email = em; // 「あとで」などメールでない控えはそのまま残す
  e.tempPre = pr['事前の温度感'] && pr['事前の温度感'].select ? pr['事前の温度感'].select.name : '';
  const zm = txt(pr['Zoom表示名（手で直した）']); if (zm) e.zoomManual = zm; else delete e.zoomManual;
  const rank = pr['事後の温度感'] && pr['事後の温度感'].select ? pr['事後の温度感'].select.name : '';
  const com = txt(pr['後追いコメント']), plan = txt(pr['次の動き']);
  if (rank || com || plan) e.after = { rank, comment: com, plan }; else delete e.after;
  // 担当はNotionで名前が変わっていたら、画面側で名簿から探し直す
  const hn = txt(pr['担当ビジホス']), gn = txt(pr['担当グリーター']);
  if (hn !== (e.hostLabel || '')) { e.host = ''; e.hostName = hn; }
  if (gn !== (e.greeterLabel || '')) { e.greeter = ''; e.greeterName = gn; }
  e.imported = !!(pr['サイボウズから'] && pr['サイボウズから'].checkbox) || !!e.imported;
  return e;
}
async function findSettings() {
  const r = await queryAll(id_('PAGE_DB'), { property: '名前', title: { equals: SETTINGS_TITLE } });
  return r[0] || null;
}

/* ---------- 書き込み ---------- */
async function sync(req) {
  const done = { meetings: 0, entries: 0, attendance: 0, app: false };
  const mIndex = await meetingIndex();
  for (const x of req.meetings || []) {
    const m = x.meeting, props = {
      '名前': { title: rt(fmtJa(m.date) + ' 定例会') },
      '開催日': { date: { start: m.date } },
      '第何回': num(m.no), '期': num(kiOf(m.date)), '在籍数': num(m.memberTotal),
      '在籍数を固定した日': { rich_text: rt(m.memberFixed || '') }, '名前なしの欠席': num(m.absentExtra || 0),
      '欠席人数': num(x.absentTotal), 'VH番号確定': { checkbox: !!m.vhFixed },
      '読み上げ原稿': { rich_text: rt(x.scriptText || '') },
      'アプリのデータ': { rich_text: rt(JSON.stringify({ meeting: m, script: x.script || null, baseline: x.baseline || null, baseAttendance: x.baseAttendance || null, lastFetch: x.lastFetch || '' })) }
    };
    const pid = mIndex[m.date];
    if (pid) await api('patch', '/pages/' + pid, { properties: props });
    else { const r = await api('post', '/pages', { parent: { database_id: id_('MEETING_DB') }, properties: props }); mIndex[m.date] = r.id; }
    done.meetings++;
  }
  const midToPage = {}; Object.keys(mIndex).forEach(d => { midToPage['mt-' + d.replace(/-/g, '')] = mIndex[d]; });
  (req.meetingIds || []).forEach(x => { if (!midToPage[x.id] && mIndex[x.date]) midToPage[x.id] = mIndex[x.date]; });
  const ents = req.entries || [];
  const eIndex = await entryIndex(ents.map(e => e.id).concat(req.deleteEntries || []));
  for (const e of ents) {
    const mp = midToPage[e.meetingId]; if (!mp) continue;
    const props = entryProps(e, mp), pid = eIndex[e.id];
    if (pid) await api('patch', '/pages/' + pid, { properties: props });
    else { const r = await api('post', '/pages', { parent: { database_id: id_('VISITOR_DB') }, properties: props }); eIndex[e.id] = r.id; }
    done.entries++;
  }
  for (const id of req.deleteEntries || []) if (eIndex[id]) await api('patch', '/pages/' + eIndex[id], { archived: true });
  // 欠席（定例会ごとに入れ直す）
  for (const mid of Object.keys(req.attendance || {})) {
    const mp = midToPage[mid]; if (!mp) continue;
    const want = req.attendance[mid] || [];
    const have = await queryAll(id_('ATTEND_DB'), { property: '定例会', relation: { contains: mp } });
    const haveIds = {};
    for (const p of have) {
      const id = txt(p.properties['メンバーID']);
      if (want.some(w => w.id === id) && !haveIds[id]) haveIds[id] = 1; else await api('patch', '/pages/' + p.id, { archived: true });
    }
    for (const w of want) {
      if (haveIds[w.id]) continue;
      await api('post', '/pages', { parent: { database_id: id_('ATTEND_DB') }, properties: {
        '名前': { title: rt(w.name || w.id) }, '定例会': { relation: [{ id: mp }] }, '種別': sel('欠席'), 'メンバーID': { rich_text: rt(w.id) } } });
    }
    done.attendance++;
  }
  if (req.app) {
    const sp = await findSettings(), props2 = { '名前': { title: rt(SETTINGS_TITLE) }, '説明': { rich_text: rt('ビジホスボードが使う設定と名簿の控えです。直接は直さないでください。') }, 'アプリのデータ': { rich_text: rt(JSON.stringify(req.app)) } };
    if (sp) await api('patch', '/pages/' + sp.id, { properties: props2 });
    else await api('post', '/pages', { parent: { database_id: id_('PAGE_DB') }, properties: props2 });
    done.app = true;
  }
  return { ok: true, done };
}
async function meetingIndex() {
  const idx = {};
  (await queryAll(id_('MEETING_DB'))).forEach(p => { const d = p.properties['開催日'] && p.properties['開催日'].date; if (d) idx[d.start.slice(0, 10)] = p.id; });
  return idx;
}
async function entryIndex(ids) {
  const idx = {};
  for (const part of chunk(ids.filter(Boolean), 90)) {
    const f = part.length === 1 ? { property: 'レコード番号', rich_text: { equals: part[0] } } : { or: part.map(id => ({ property: 'レコード番号', rich_text: { equals: id } })) };
    (await queryAll(id_('VISITOR_DB'), f)).forEach(p => { const id = txt(p.properties['レコード番号']); if (id && !idx[id]) idx[id] = p.id; });
  }
  return idx;
}
function entryProps(e, meetingPage) {
  const after = e.after || {};
  const keep = JSON.parse(JSON.stringify(e)); delete keep.detail; // 控え。長い①〜⑩は列にあるので控えからは外す
  return {
    '名前': { title: rt(e.name || '（名前なし）') }, 'レコード番号': { rich_text: rt(e.id) }, '定例会': { relation: [{ id: meetingPage }] },
    '種別': sel(e.type), '番号': { rich_text: rt(e.num || '') }, '番号を手で直した': { checkbox: !!e.numManual },
    'ふりがな': { rich_text: rt(e.kana || '') }, 'ふりがな確認済み': { checkbox: !!e.kanaOk }, '区分確認済み': { checkbox: !!e.typeOk },
    'キャンセル': { checkbox: !!e.cancel }, 'カテゴリー': { rich_text: rt(e.category || '') }, '会社名': { rich_text: rt(e.company || '') },
    'リージョン': { rich_text: rt(e.region || '') }, 'チャプター': { rich_text: rt(e.chapter || '') }, '紹介者': { rich_text: rt(e.sponsor || '') },
    '代理元': { rich_text: rt(e.dairiForLabel || '') }, '回数': { rich_text: rt(e.visit || '') }, '班番号': { rich_text: rt(e.han || '') },
    '担当ビジホス': { rich_text: rt(e.hostLabel || '') }, '担当グリーター': { rich_text: rt(e.greeterLabel || '') },
    'Zoom表示名（手で直した）': { rich_text: rt(e.zoomManual || '') },
    '電話番号': { phone_number: e.phone || null }, 'メール': { email: /@/.test(e.email || '') ? e.email : null },
    '事前の温度感': sel(e.tempPre), '事後の温度感': sel(after.rank), '後追いコメント': { rich_text: rt(after.comment || '') }, '次の動き': { rich_text: rt(after.plan || '') },
    '①〜⑩': { rich_text: rt(e.detail || '') }, 'サイボウズから': { checkbox: !!e.imported },
    'アプリのデータ': { rich_text: rt(JSON.stringify(keep)) }
  };
}

/* ---------- 設定の確かめ（合言葉・鍵の中身は返さず、入っているか・形・つながるかだけ） ---------- */
async function check() {
  const rawPass = String(process.env.APP_PASSCODE || ''), rawTok = String(process.env.NOTION_TOKEN || '');
  const pass = rawPass.trim(), tok = rawTok.trim();
  const out = {
    ok: true,
    passcode: { set: !!pass, length: pass.length, extraSpaces: rawPass !== pass },
    token: { set: !!tok, kind: /^ntn_/.test(tok) ? 'ntn_' : /^secret_/.test(tok) ? 'secret_' : (tok ? 'other' : ''), length: tok.length, extraSpaces: rawTok !== tok },
    notion: '', visitorDb: ''
  };
  if (!tok) return out;
  try {
    const r = await fetch('https://api.notion.com/v1/users/me', { headers: { Authorization: 'Bearer ' + tok, 'Notion-Version': NOTION_VERSION } });
    out.notion = r.status === 200 ? 'ok' : r.status === 401 ? 'invalid' : 'status_' + r.status;
    if (r.status === 200) {
      const q = await fetch('https://api.notion.com/v1/databases/' + id_('VISITOR_DB') + '/query', { method: 'POST', headers: { Authorization: 'Bearer ' + tok, 'Notion-Version': NOTION_VERSION, 'Content-Type': 'application/json' }, body: JSON.stringify({ page_size: 1 }) });
      out.visitorDb = q.status === 200 ? 'ok' : q.status === 404 ? 'not_shared' : 'status_' + q.status;
    }
  } catch (e) { out.notion = 'unreachable'; }
  return out;
}
