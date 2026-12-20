"use strict";
// 체험용 가짜 서버. 화면은 프로그램의 것 그대로이고, 서버에 묻는 말에만 여기서 대신 답한다.
// 바깥으로는 아무것도 보내지 않는다: fetch·XMLHttpRequest·sendBeacon을 모두 여기서 받는다.
// 자료(DATA)는 지어낸 상담을 진짜 프로그램에 넣고 받은 답이다 (data.js).
{
  // memory-store: 저장 공간이 막힌 틀 안에서도 화면이 멈추지 않게
  try { window.localStorage.getItem("x"); } catch {
    const kept = new Map();
    Object.defineProperty(window, "localStorage", { value: { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, String(v)), removeItem: (k) => kept.delete(k) } });
  }
  const NO = "체험에서는 쓸 수 없는 기능입니다.";
  const copy = (x) => JSON.parse(JSON.stringify(x));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const flatten = (s) => String(s || "").split(/\s+/).filter(Boolean).join(" ");
  const fail = (msg, status = 400) => { throw { status, msg }; };
  const ses = (id) => DATA[`/api/sessions/${id}`] || fail("회기를 찾지 못했습니다.", 404);
  const CASE = "2026-014";

  // ---------- AI 대신 미리 적어 둔 답 ----------
  // 문장 key: [짧게, 쉬운 말로, 객관적으로]
  const WHOLE = {
    a1: ["회의 전날부터 실수할까 봐 긴장한다고 함.", "회의가 있으면 실수할까 봐 전날부터 떨린다고 함.", "회의 전날부터 실수에 대한 걱정과 긴장을 느낀다고 보고함."],
    a2: ["가슴이 뛰고, 잠드는 데 두 시간쯤 걸린다고 함.", "가슴이 두근거리고, 누워서 두 시간은 지나야 잠이 온다고 함.", "심장이 빨리 뛰며, 잠들기까지 두 시간가량 걸린다고 보고함."],
    a3: ["회의 긴장 줄이기를 상담목표로 정함.", "회의에서 덜 떨리는 것을 목표로 함께 정함.", "회의 상황의 긴장 감소를 상담목표로 합의함."],
    a4: ["실수 걱정이 잠에도 영향을 주는 것으로 보임.", "실수할까 걱정되어 잠도 잘 못 드는 것으로 보임.", "실수에 대한 걱정과 잠들기 어려움이 함께 나타나는 것으로 보임."],
    b1: ["월요일 회의에서 말이 막혀 창피했다고 함.", "월요일 회의에서 말이 안 나와 많이 부끄러웠다고 함.", "월요일 회의 중 말이 막힌 일에서 창피함을 느꼈다고 보고함."],
    b2: ["남들이 자신을 한심하게 볼 것 같았다고 함.", "모두가 자기를 못났다고 볼 것 같았다고 함.", "타인이 자신을 부정적으로 평가할 것이라 생각했다고 보고함."],
    b3: ["긴장될 때 감정 기록지를 쓰기로 함.", "떨릴 때마다 그때 마음을 짧게 적어 오기로 함.", "긴장을 느낄 때마다 감정 기록지를 작성하기로 합의함."],
    b4: ["긴장되는 순간의 생각을 말로 옮기기 시작함.", "떨릴 때 든 생각을 스스로 말하기 시작함.", "긴장 상황에서 떠오른 생각을 스스로 언어로 표현함."],
    c1: ["과제인 감정 기록지를 세 번 썼고, 마음이 좀 가라앉았다고 함.", "지난주 숙제인 감정 기록지를 세 번 썼고, 적으니 마음이 좀 편해졌다고 함.", "지난주 과제인 감정 기록지를 세 번 작성했으며, 작성 뒤 마음이 가라앉았다고 보고함."],
    c2: ["회사 사람들, 특히 팀장님 때문에 스트레스가 크다고 함.", "회사 사람들과 지내기가 많이 힘들다고 했고, 팀장님이 가장 힘들다고 함.", "직장 내 인간관계, 특히 팀장과의 관계에서 큰 스트레스를 받는다고 보고함."],
    c3: ["회의 때 팀장님이 말을 끊으면 머리가 하얘지고, 집에서도 그 생각이 난다고 함.", "팀장님이 회의에서 말을 자꾸 끊어 아무 생각이 안 나고, 집에서도 계속 떠오른다고 함.", "회의 중 팀장이 말을 반복해서 끊을 때 생각이 멈추며, 귀가 후에도 그 생각이 이어진다고 보고함."],
    c4: ["네 시간쯤 자고 새벽에 깬다고 함.", "네 시간쯤밖에 못 자고 새벽에 자주 깬다고 함.", "수면 시간이 네 시간가량이며 새벽에 반복해서 깬다고 보고함."],
    c5: ["기록지를 이어 쓰고, 잠들기 전 생각도 적기로 함.", "다음 주에도 기록지를 쓰고, 자기 전에 드는 생각도 같이 적어 오기로 함.", "다음 주에도 기록지를 작성하고, 잠들기 전 떠오르는 생각을 추가로 기록하기로 합의함."],
    c6: ["회의에서 말이 끊기는 일이 긴장과 잠에 영향을 주는 것으로 보임.", "회의에서 말이 끊기면 더 긴장하고, 그래서 잠도 잘 못 자는 것으로 보임.", "회의에서 말이 끊기는 경험, 긴장, 수면의 어려움이 서로 이어져 있는 것으로 보임."],
    c7: ["다음 회기에 잠들기 전 생각을 살펴볼 계획임.", "다음에 만나면 자기 전에 드는 생각을 같이 살펴보려고 함.", "다음 회기에 잠들기 전 떠오르는 생각을 탐색할 계획임."],
  };
  // 문장의 한 부분만 둘렀을 때: 그 부분 안에서만 바꾼다
  const PART = [
    [["스트레스를 엄청 받았다고 얘기함", "스트레스가 컸다고 함"], ["영향을 엄청 주는", "영향을 주는"], ["말을 자꾸 끊어서", "말을 끊어"], ["적고 나니 마음이 좀 가라앉았다고", "마음이 좀 가라앉았다고"], ["특히 팀장님 때문에", "특히 팀장님 일로"], ["새벽에 자꾸 깬다고", "새벽에 깬다고"], ["지난주 과제였던 감정 기록지", "과제인 감정 기록지"], ["엄청 ", ""], ["너무 ", ""], ["자꾸 ", ""], ["이야기함", "말함"]],
    [["스트레스를 엄청 받았다고", "많이 힘들었다고"], ["머리가 하얘진다고", "아무 생각이 안 난다고"], ["마음이 좀 가라앉았다고", "마음이 좀 편해졌다고"], ["과제였던", "숙제였던"], ["경험이 긴장을 키우고", "일이 있으면 더 긴장하고"], ["엄청", "많이"], ["긴장된다고", "떨린다고"], ["창피했다고", "부끄러웠다고"]],
    [["스트레스를 엄청 받았다고 얘기함", "큰 스트레스를 받았다고 보고함"], ["말을 자꾸 끊어서 머리가 하얘진다고", "말을 반복해서 끊을 때 생각이 멈춘다고"], ["마음이 좀 가라앉았다고", "마음이 가라앉았다고"], ["새벽에 자꾸 깬다고", "새벽에 반복해서 깬다고"], ["영향을 엄청 주는", "영향을 주는"], ["엄청", "크게"], ["너무", "매우"], ["자꾸", "반복해서"], ["얘기함", "보고함"], ["이야기함", "보고함"]],
  ];
  const WAYS = [/짧|줄여|간단/, /쉬운|쉽/, /객관/];
  const ANSWERS = [
    [/달라|비교|변화/, "1회기에는 누워도 두 시간은 지나야 잠든다고 했고, 3회기에는 네 시간쯤 자고 새벽에 자꾸 깬다고 했습니다.\n2회기에 정한 감정 기록지는 3회기까지 세 번 써 왔고, 적고 나니 마음이 좀 가라앉았다고 했습니다.", [1, 2, 3]],
    [/목표|과제|숙제/, "상담목표: 회의에서 느끼는 긴장 줄이기 (1회기에 정함)\n과제: 감정 기록지 쓰기 (2회기에 정함, 3회기에 세 번 써 옴)\n이어 갈 과제: 기록지를 계속 쓰고, 잠들기 전에 드는 생각도 적기 (3회기)", [1, 2, 3]],
    [/잠|수면|자는|새벽/, "1회기와 3회기에 나왔습니다.\n1회기: 누워도 두 시간은 지나야 잠든다고 함.\n3회기: 네 시간쯤 자고 새벽에 자꾸 깬다고 함.", [1, 3]],
    [/팀장|회사|회의/, "1회기: 회의 전날부터 실수할까 봐 긴장된다고 함.\n2회기: 월요일 회의에서 말이 막혀 창피했다고 함.\n3회기: 팀장님이 회의에서 말을 자꾸 끊는다고 함.", [1, 2, 3]],
    [/지난|무슨|뭐|요약|정리/, "지난 3회기에는 팀장님이 회의에서 말을 끊는 일과 잠 이야기를 했습니다. 감정 기록지를 세 번 써 왔고, 잠들기 전에 드는 생각도 적어 보기로 했습니다.", [3]],
  ];
  const SAMPLE = "체험에는 예시 답만 넣어 두었습니다. 짧게·쉬운 말로·객관적으로 고치기와, 잠·과제·회의·달라진 점을 묻는 말에 답합니다.";

  function rewrite(id, keys, quote, way) {
    const changes = [];
    for (const k of keys) {
      const c = ses(id).review.cards.find((x) => x.key === k && !x.deleted);
      if (!c) continue;
      const before = flatten(c.text), q = flatten(quote);
      let after = before;
      if (q && before.includes(q)) {
        const part = PART[way].reduce((t, [a, b]) => t.split(a).join(b), q);
        after = before.replace(q, () => part);
      } else if (WHOLE[k]) after = WHOLE[k][way];
      if (after !== before) changes.push({ key: k, section: c.section, before, after, warn: "" });
    }
    return { changes, note: changes.length ? "" : "이 부분은 이대로 두어도 좋겠습니다. (체험에는 예시만 들어 있습니다. 문장 전체를 둘러 보세요)", names: [] };
  }

  async function help(b) {
    const s = b.sid ? ses(b.sid) : null, cs = s ? s.info.사례번호 : b.case, way = WAYS.findIndex((r) => r.test(b.ask));
    await wait(900);
    if (b.keys.length && way >= 0) return { mode: "고치기", ...rewrite(b.sid, b.keys, b.quote, way) };
    if (cs !== CASE) fail("체험에서는 김하늘 님 기록에만 예시 답을 넣어 두었습니다.");
    const a = ANSWERS.find(([r]) => r.test(b.ask));
    return a ? { mode: "답", 답: a[1], 회기: a[2].map((n) => ({ no: n, id: n })) } : fail(SAMPLE);
  }

  // ---------- 저장 (이 화면 안에서만. 새로 고치면 처음으로 돌아간다) ----------
  function store(id, review, memo) {
    const s = ses(id), old = s.review;
    s.review = { ...copy(review), 요약: old.요약 };
    for (const c of s.review.cards) if (!(c.evidence || []).length) { c.check_status = "확인필요"; c.check_messages = ["근거 발화가 없음"]; }
    if (memo !== undefined) s.memo = memo;
    return copy(s);
  }
  async function digest(id) {
    const s = ses(id), d = s.review.요약;
    await wait(1100);
    if (!d) fail(NO);
    const live = s.review.cards.filter((c) => !c.deleted && c.text.trim());
    d.바탕 = Object.fromEntries(live.map((c) => [c.key, c.text]));
    d.목표 = (s.review.상담목표.불러온목표 || []).filter((g) => g.trim());
    d.줄 = d.줄.filter((x) => (x.원문 = x.원문.filter((k) => k in d.바탕)).length);
    return copy(s);
  }

  // ---------- 찾기 ----------
  function search(cid, q) {
    const cs = DATA["/api/clients"].clients.find((c) => c.id === cid)?.case_no, word = q.trim();
    const cut = (t) => { const i = t.indexOf(word); return i < 0 ? null : { 앞: (i > 30 ? "…" : "") + t.slice(Math.max(0, i - 30), i), 말: word, 뒤: t.slice(i + word.length, i + word.length + 60) }; };
    const sessions = DATA["/api/sessions"].filter((r) => r.사례번호 === cs).map((r) => {
      const s = ses(r.id), 일지 = [], 대화 = [];
      for (const g of s.review.상담목표.불러온목표 || []) { const h = cut(g); if (h) 일지.push({ 칸: "상담목표", key: null, ...h }); }
      for (const c of s.review.cards) { const h = !c.deleted && cut(c.text); if (h) 일지.push({ 칸: c.section === "상담내용" ? "상담 내용" : "상담자 의견", key: c.key, ...h }); }
      for (const u of s.transcript.utterances) { const h = cut(u.text); if (h) 대화.push({ 화자: u.speaker, 발화: u.id, 시각: u.start, ...h }); }
      return { id: r.id, 회기: r.회기, 상담일: r.상담일, title: r.title, 일지, 대화: 대화.slice(0, 3), 대화수: 대화.length };
    }).filter((x) => x.일지.length || x.대화.length).sort((a, b) => b.회기 - a.회기);
    return { sessions, files: [], failed: 0 };
  }

  // ---------- 업데이트: 새 버전 알림 → 바뀐 점 → 다시 켜짐 ----------
  const up = window.name.startsWith("demo-up"); // 다시 켜진 뒤인지 (새로 고쳐도 남는 자리)
  const U0 = { current: up ? "0.3.0" : "0.2.0", developer: false, key_set: true, checked: true, available: null, error: null, step: null, own_key: false,
    result: window.name === "demo-up-new" ? { ok: true, version: "0.3.0" } : null };
  let polls = 0;
  window.demoUpdate = (on) => {
    if (on) { window.name = ""; U0.current = "0.2.0"; U0.result = null; }
    U0.available = on ? copy(NEWS) : null;
  };
  function updateState() {
    if (U0.step && ++polls === 2) fail("꺼짐", 503);
    if (U0.step && polls > 2) { window.name = "demo-up-new"; return { ...U0, step: null, current: "0.3.0", result: { ok: true, version: "0.3.0" } }; }
    return copy(U0);
  }

  async function answer(method, url, body) {
    const [path, qs = ""] = url.split("?"), q = new URLSearchParams(qs);
    let m;
    if (method === "GET") {
      if (path === "/api/update") return updateState();
      if (path === "/api/sessions" && q.get("case")) return copy(DATA["/api/sessions"].filter((r) => r.사례번호 === q.get("case")).sort((a, b) => b.회기 - a.회기));
      if (path === "/api/sessions" && q.get("unfiled")) return [];
      if ((m = path.match(/^\/api\/clients\/(\d+)\/search$/))) return search(+m[1], q.get("q") || "");
      if (path in DATA) return copy(DATA[path]);
      fail(NO, 404);
    }
    if (path === "/api/ping" || path === "/api/guide/seen" || path === "/api/report/ai" || path === "/api/learned/later") return {};
    if (path === "/api/help") return help(body);
    if ((m = path.match(/^\/api\/sessions\/(\d+)\/review$/))) return store(m[1], body.review, body.memo);
    if ((m = path.match(/^\/api\/sessions\/(\d+)\/digest$/))) return digest(m[1]);
    if ((m = path.match(/^\/api\/sessions\/(\d+)\/info$/))) { ses(m[1]).info = copy(body); return copy(ses(m[1])); }
    if ((m = path.match(/^\/api\/sessions\/(\d+)\/rewrite$/))) {
      await wait(900);
      const way = WAYS.findIndex((r) => r.test(body.mode || body.ask || ""));
      if (body.key && way >= 0) return rewrite(m[1], [body.key], "", way);
      return { changes: [], note: "체험에는 이 부탁의 예시가 없습니다. 네모로 둘러 고치거나, ‘더 짧게’·‘더 객관적으로’를 눌러 보세요.", names: [] };
    }
    if ((m = path.match(/^\/api\/clients\/(\d+)\/brief$/)) && method === "PUT") {
      const b = DATA[path]; Object.assign(b.brief, copy(body), { edited: true }); return copy(b);
    }
    if (m) { await wait(1200); return copy(DATA[path]); }
    if (path === "/api/update/check") return copy(U0);
    if (path === "/api/update/start") { polls = 0; U0.step = "새 버전을 받는 중입니다…"; return copy(U0); }
    if (path === "/api/update/result") { U0.result = null; window.name = "demo-up"; return copy(U0); }
    if (path === "/api/report/feedback") fail("체험이라 보내지 않았습니다. 프로그램에서는 개발자에게 바로 갑니다.");
    if (path === "/api/open") fail("체험에서는 파일을 열지 않습니다. 프로그램에서는 이 회기의 일지가 한글에서 열립니다.");
    fail(NO);
  }

  window.fetch = async (url, o = {}) => {
    let status = 200, data;
    try { data = await answer(o.method || "GET", String(url), o.body ? JSON.parse(o.body) : null); }
    catch (e) { if (!e.msg) console.error(e); if (e.status === 503) throw new TypeError("꺼짐"); status = e.status || 500; data = { detail: e.msg || NO }; }
    return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });
  };
  // 파일 넣기: 고른 파일을 읽지도 보내지도 않는다
  window.XMLHttpRequest = class {
    upload = {}; status = 400; responseText = JSON.stringify({ detail: "체험에서는 파일을 넣을 수 없습니다. 고르신 파일은 읽지 않았습니다." });
    open() {} setRequestHeader() {} send() { setTimeout(() => this.onload?.(), 300); }
  };
  Navigator.prototype.sendBeacon = () => true;

  // 홍보 페이지 안에서는 브라우저의 알림창이 막히므로 화면 아래 글로 보인다
  let toast;
  window.alert = (t) => {
    toast?.remove(); toast = document.createElement("div"); toast.textContent = t; toast.setAttribute("role", "status");
    toast.style.cssText = "position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:9500;max-width:calc(100vw - 32px);padding:12px 18px;border-radius:10px;background:#1c1c1c;color:#fff;font-size:15px";
    (document.querySelector("dialog[open]") || document.body).append(toast); setTimeout(() => toast.remove(), 3600);
  };
  window.confirm = () => true;
  window.prompt = () => null;
  window.open = () => null;

  // 안쪽 화면이 움직일 때 바깥 홍보 페이지까지 같이 움직이지 않게
  const focus = HTMLElement.prototype.focus;
  HTMLElement.prototype.focus = function (o) { focus.call(this, { ...o, preventScroll: true }); };
  Element.prototype.scrollIntoView = function () {
    const b = this.getBoundingClientRect();
    if (!this.closest("dialog, aside")) return window.scrollBy(0, b.top - (innerHeight - b.height) / 2);
    for (let p = this.parentElement; p; p = p.parentElement) if (p.scrollHeight > p.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(p).overflowY)) { const q = p.getBoundingClientRect(); p.scrollTop += b.top - q.top - (q.height - b.height) / 2; return; }
  };
}
