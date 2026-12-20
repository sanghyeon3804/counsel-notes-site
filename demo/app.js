"use strict";

const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pad = (n) => String(n).padStart(2, "0");
const fmt = (sec) => { sec = Math.floor(sec); const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60; return h ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`; };
const newKey = () => Math.random().toString(16).slice(2, 12);

const TYPES = ["회기간변화", "주제진술", "개입반응", "마무리"];
const SKILLS = ["개방형질문", "재진술", "감정반영", "직면", "해석", "즉시성", "정보제공", "지시"];
const ELEMS = ["관찰", "이해", "평가", "위험성판단", "계획"];
const SECTION_TITLE = { 위험발언: "위험 발언", 상담내용: "상담 내용", 상담자의견: "상담자 의견", 담당자의견: "담당자 의견", 비고: "비고" };
const STATUS_CLS = { 근거확인: "ok", 근거약함: "weak", 인용불일치: "quote", 확인필요: "check", 상담자수정: "edited" };

async function api(method, url, body) {
  const r = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try { data = await r.json(); } catch { /* 본문 없음 */ }
  if (!r.ok) {
    let msg = data && data.detail;
    if (Array.isArray(msg)) msg = "보낸 내용의 형식이 맞지 않습니다.";
    const err = new Error(msg || `오류가 났습니다 (HTTP ${r.status}).`);
    err.status = r.status;
    throw err;
  }
  return data;
}

function reloadIfChanged(e) {
  if (e.status !== 409 || !S) return false;
  alert(e.message);
  openSession(S.data.id);
  return true;
}

window.addEventListener("hashchange", route);
window.addEventListener("load", route);

function route() {
  flushPending();
  const h = location.hash;
  let m;
  if ((m = h.match(/^#\/s\/(\d+)/))) return openSession(Number(m[1])).then(gotoPlace);
  if ((m = h.match(/^#\/c\/(.+)$/))) return listView({ case: decodeURIComponent(m[1]) });
  if (h.startsWith("#/u")) return listView({ unfiled: true });
  if (h.startsWith("#/all")) return listView({ all: true });
  return listView({});
}

const folderHash = (caseNo) => (caseNo ? `#/c/${encodeURIComponent(caseNo)}` : "#/");

let L = null;

async function listView(where) {
  S = null;
  L = { where, clients: [], unfiled: 0, total: 0, sessions: null, editTitle: null, newFolder: false, editFolder: false, error: null,
        showAdd: null, pick: null, filter: "" };
  $("#app").innerHTML = `<div class="list-wrap"><span class="spinner"></span>불러오는 중…</div>`;
  await loadList();
}

async function loadList() {
  try {
    const cl = await api("GET", "/api/clients");
    Object.assign(L, { clients: cl.clients, unfiled: cl.unfiled, total: cl.total, hwp: cl.hwp, todo: cl.todo });
    const q = L.where.case ? `?case=${encodeURIComponent(L.where.case)}` : L.where.unfiled ? "?unfiled=true" : "";
    L.sessions = isHome() ? [] : await api("GET", "/api/sessions" + q);
  } catch (e) {
    L.error = e.message;
  }
  renderList();
}

const curClient = () => L.where.case && L.clients.find((c) => c.case_no.replace(/\s/g, "") === L.where.case.replace(/\s/g, ""));

function renderList() {
  const cur = curClient();
  const w = L.where;
  const home = isHome();
  if (L.showAdd == null) L.showAdd = !home && L.sessions && !L.sessions.length;
  if (L.pick) L.showAdd = true;
  const here = cur ? esc(cur.name || "(이름 없음)") : w.unfiled ? "분류 안 됨" : w.all ? "전체 회기" : "";
  $("#app").innerHTML = `
    <div class="home">
      <aside class="folders">
        <h1>상담일지 작성 보조</h1>
        <a class="fitem ${home ? "on" : ""}" href="#/">내담자</a>
        <div class="ftree">
          ${L.clients.map((c) => `
            <a class="fitem sub ${cur && cur.id === c.id ? "on" : ""}" href="${folderHash(c.case_no)}" title="${esc(c.case_no)}" data-drop-case="${esc(c.case_no)}">
              <span class="fname">${esc(c.name || "(이름 없음)")}</span>
            </a>`).join("")}
          ${L.unfiled ? `<a class="fitem sub ${w.unfiled ? "on" : ""}" href="#/u" data-drop-case=""><span class="fname">분류 안 됨</span></a>` : ""}
        </div>
        <a class="fitem ${w.all ? "on" : ""}" href="#/all">전체 회기</a>
        <div class="side-actions">
          <button class="side-btn" data-lact="open-voice">🎙 상담자 목소리 <span id="vp-state" class="side-state"></span></button>
          <button class="side-btn" data-lact="open-settings">⚙ 설정 <span id="set-state" class="side-state"></span></button>
          <button class="side-btn" data-upd="learned">📦 개선 자료 보내기 <span id="lr-state" class="side-state"></span></button>
        </div>
      </aside>
      <main class="folder-main" id="fmain">
        <nav class="crumbs"><a href="#/">내담자</a>${here ? ` <span class="sep">›</span> <b>${here}</b>` : ""}</nav>
        <div id="err">${L.error ? `<div class="error">${esc(L.error)}</div>` : ""}</div>
        ${hwpNoticeHTML()}
        ${home ? homeHTML() : folderHTML(cur)}
      </main>
    </div>`;
  if (!home) bindDrop();
  if (cur) { loadFolderBody(); loadFiles(cur); loadBrief(cur); if (L.editPrivacy) loadGlossary(cur); }
  sideStatus();
}

async function loadGlossary(cur) {
  L.glossLoaded = false;
  try {
    const r = await api("GET", `/api/clients/${cur.id}/glossary`);
    const el = $("#pv-gloss");
    if (el) { el.value = r.glossary.map((x) => (x.뜻 ? `${x.말} = ${x.뜻}` : x.말)).join("\n"); L.glossLoaded = true; }
  } catch (e) { const el = $("#pv-gloss"); if (el) { el.value = ""; el.placeholder = "불러오지 못했습니다: " + e.message; el.disabled = true; } }
}

async function loadBrief(cur) {
  if (L.briefFor !== cur.id) { L.brief = null; L.briefFor = cur.id; L.briefErr = null; }
  try {
    L.brief = await api("GET", `/api/clients/${cur.id}/brief`);
  } catch (e) { L.briefErr = e.message; }
  const el = $("#brief-box");
  if (el && L.briefFor === cur.id && !el.contains(document.activeElement)) el.innerHTML = briefHTML();
  el?.querySelectorAll("textarea").forEach(autosize);
}

function briefHTML() {
  const st = L.brief;
  if (L.briefBusy) return `<section class="brief"><div class="br-h"><b>상담 전 브리핑</b></div><p class="br-busy"><span class="spinner"></span>지난 일지를 읽고 요약하는 중입니다… (보통 10~30초)</p></section>`;
  if (!st) return L.briefErr ? `<section class="brief"><div class="error">${esc(L.briefErr)}</div></section>` : "";
  const b = st.brief;
  const err = L.briefErr ? `<div class="error">${esc(L.briefErr)}</div>` : "";
  const risks = st.risks.length ? `
    <div class="br-risk">위험 관련 기록 ${st.risks.map((r) => `<a href="#/s/${r.id}">${esc(r.회기 || "?")}회기 ${r.count}건</a>`).join(", ")}
      <span class="muted">— 요약하지 않습니다. 원문은 그 회기에서 확인하세요.</span></div>` : "";
  const blocked = !st.consent ? "AI 처리 동의가 기록되어 있지 않습니다 (‘관리 → 동의·가릴 이름’)."
    : !st.key_set ? "아직 AI가 연결되지 않았습니다 (왼쪽 아래 ‘설정’에서 확인)." : !st.sources ? "아직 일지 내용이 있는 회기가 없습니다." : "";
  const makeBtn = (label) => `<button class="${b ? "" : "primary"}" data-lact="make-brief" ${blocked ? `disabled title="${esc(blocked)}"` : ""}>${label}</button>`;
  if (!b) return `
    <section class="brief empty">
      <div class="br-h"><b>상담 전 브리핑</b><span class="muted">${st.sources ? `지난 일지 ${st.sources}회기에서 ` : "일지가 쌓이면 "}‘어떤 사람·주호소’를 짧게 정리합니다</span>
        <span class="br-right">${makeBtn("브리핑 만들기")}</span></div>
      ${blocked ? `<p class="muted br-note">${esc(blocked)}</p>` : ""}${risks}${err}
    </section>`;
  const line = (field, s, i) => `
    <div class="br-line"><span class="br-dash">-</span>
      <textarea rows="1" data-brief="${field}" data-i="${i}" spellcheck="false" placeholder="(지우면 빠집니다)">${esc(s.문장)}</textarea>
      <span class="br-src" title="이 내용이 적힌 회기">${s.회기.join("·")}회기</span></div>`;
  const col = (title, field) => `
    <div class="br-col"><div class="br-t">${title}</div>
      ${b[field].map((s, i) => line(field, s, i)).join("") || `<p class="muted br-note">일지에서 찾지 못했습니다</p>`}</div>`;
  return `
    <section class="brief">
      <div class="br-h"><b>상담 전 브리핑</b>
        <span class="muted">지난 일지 ${b.sessions.length}회기 요약 · ${esc(b.made)}${b.edited ? " · 고침" : ""}</span>
        <span class="br-right">${st.stale ? `<span class="br-stale">일지가 바뀌었습니다</span>` : ""}${makeBtn(st.stale ? "새 일지로 다시 만들기" : "다시 만들기")}</span></div>
      <textarea class="br-one" rows="1" data-brief="한줄" spellcheck="false" placeholder="한 줄 요약">${esc(b.한줄)}</textarea>
      <div class="br-grid">${col("어떤 사람", "어떤사람")}${col("주호소", "주호소")}</div>
      ${risks}
      <p class="br-foot">일지에 적힌 내용만 정리합니다 · 고치면 바로 저장됩니다 · 다음 회기 일지 초안을 만들 때 배경으로 함께 쓰입니다${b.edited && st.stale ? " · 다시 만들면 고친 내용은 사라집니다" : ""}</p>
      ${err}
    </section>`;
}

let briefTimer = null;
document.addEventListener("input", (e) => {
  const t = e.target;
  if (S || !t.dataset?.brief || !L.brief?.brief) return;
  const b = L.brief.brief;
  if (t.dataset.brief === "한줄") b.한줄 = t.value; else b[t.dataset.brief][Number(t.dataset.i)].문장 = t.value;
  autosize(t);
  clearTimeout(briefTimer);
  const cid = L.briefFor;
  briefTimer = setTimeout(async () => {
    try {
      const st = await api("PUT", `/api/clients/${cid}/brief`, { 한줄: b.한줄, 어떤사람: b.어떤사람, 주호소: b.주호소 });
      if (L.briefFor === cid) { L.brief.brief.edited = st.brief.edited; L.briefErr = null; }
    } catch (err) { L.briefErr = "브리핑 저장 실패: " + err.message; const el = $("#brief-box"); if (el) el.innerHTML = briefHTML(); }
  }, 700);
});

function hwpNoticeHTML() {
  const h = L.hwp;
  if (!h || !h.pending) return "";
  if (h.busy) { setTimeout(() => { if (L && !S) loadList(); }, 3000); return `<div class="notice"><span class="spinner"></span>HWP 파일 ${h.pending}개를 HWPX로 바꾸는 중입니다.</div>`; }
  const why = h.failed.length ? h.failed[0] : h.reason;
  return why ? `<div class="notice">HWP 파일 ${h.pending}개를 HWPX로 바꾸지 못했습니다. ${esc(why)}</div>` : "";
}

async function sideStatus() {
  try {
    const [v, a] = await Promise.all([api("GET", "/api/voiceprint"), api("GET", "/api/settings/ai")]);
    const vs = $("#vp-state"), ss = $("#set-state");
    if (vs) vs.innerHTML = v.registered ? `<span class="ok-dot" title="등록됨">●</span>` : "";
    if (ss) ss.innerHTML = a.key_set ? "" : `<span class="warn-pill" title="AI 초안을 쓰려면 AI 연결이 필요합니다">AI 연결 필요</span>`;
  } catch { /* 상태 표시는 없어도 된다 */ }
  if (typeof learnedStatus === "function") learnedStatus();
}

function openModal(title, bodyHTML, onMount, wide = false) {
  $("#modal")?.close();
  const d = document.createElement("dialog");
  d.id = "modal";
  d.className = "modal" + (wide ? " wide" : "");
  d.innerHTML = `
    <div class="modal-h"><h3>${esc(title)}</h3><button class="icon-btn" data-close title="닫기">✕</button></div>
    <div class="modal-b">${bodyHTML}</div>`;
  document.body.appendChild(d);
  d.addEventListener("close", () => { d.remove(); if (L && !S) sideStatus(); });
  d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-close]")) d.close(); });
  d.showModal();
  onMount?.(d);
}

function openVoiceModal() {
  openModal("상담자 목소리 등록", `<div id="vp"><span class="spinner"></span></div>`, renderVoiceprint);
}

function openSettingsModal() {
  openModal("설정", `
    <section class="modal-sec"><h4>상담일지 폴더</h4><div id="records"><span class="spinner"></span></div></section>
    <section class="modal-sec"><h4>AI 연결</h4><div id="aikey"><span class="spinner"></span></div></section>
    <section class="modal-sec"><h4>내 문체 예시</h4><div id="style-box"><span class="spinner"></span></div></section>
    <section class="modal-sec"><h4>프로그램 업데이트</h4><div id="update-box"><span class="spinner"></span></div></section>
    <section class="modal-sec"><h4>개발자에게 보내기</h4><div id="report-box"><span class="spinner"></span></div></section>
    <section class="modal-sec"><button class="link" data-gd="open">처음 안내 다시 보기</button> <span class="muted small">처음 켰을 때 나온 쓰는 법 안내</span></section>`,
    () => { renderRecords(); renderAiKey(); renderStyle(); renderUpdate(); window.renderReport?.(); }, true);
}

async function renderRecords(msg) {
  const el = $("#records");
  if (!el) return;
  try {
    const s = await api("GET", "/api/settings/records");
    el.innerHTML = `
      <p class="small path-text" title="${esc(s.path)}">${esc(s.path)}</p>
      <p><button id="rec-change">위치 바꾸기</button></p>
      <div id="rec-msg">${msg || ""}</div>`;
    $("#rec-change").addEventListener("click", async () => {
      let path = null;
      try { path = (await api("POST", "/api/settings/records/browse")).path; }
      catch { path = prompt("상담일지 폴더 위치(전체 경로)를 적어 주세요.", s.path); }
      if (!path || path === s.path) return;
      if (!confirm(`상담일지 폴더를 바꿀까요?\n\n${s.path}\n→ ${path}\n\n지금 폴더 안의 내담자 폴더와 일지 파일을 새 위치로 옮깁니다.`)) return;
      try {
        const r = await api("PUT", "/api/settings/records", { path });
        await loadList();
        renderRecords(`<p class="ok-msg">✔ 바꿨습니다${r.moved ? ` (옮긴 항목 ${r.moved}개)` : ""}.</p>`);
      } catch (e) { $("#rec-msg").innerHTML = `<div class="error">${esc(e.message)}</div>`; }
    });
  } catch (e) {
    el.innerHTML = `<div class="error">${esc(e.message)}</div>`;
  }
}

async function renderAiKey(msg) {
  const el = $("#aikey");
  if (!el) return;
  try {
    const s = await api("GET", "/api/settings/ai");
    el.innerHTML = s.key_set
      ? `<p>✔ AI를 쓸 수 있습니다.</p>
         <p><button id="ai-test">잘 되는지 확인</button></p>
         <details class="small"><summary>AI 열쇠 지우기</summary><p class="muted">이 컴퓨터를 다른 사람에게 넘길 때만 지우세요. 지우면 AI 초안을 만들 수 없습니다.</p><p><button id="ai-del">지우기</button></p></details>
         <div id="ai-msg">${msg || ""}</div>`
      : `<p>아직 AI가 연결되지 않았습니다.</p>
         <p class="muted small">AI 초안·요약·다듬기를 쓰려면 연결이 필요합니다. 프로그램을 받은 곳에 문의해 주세요. AI 없이 일지를 직접 쓰는 것은 지금도 됩니다.</p>
         <details class="small"><summary>AI 열쇠 넣기 (받은 열쇠가 있을 때)</summary>
           <p><button class="primary" id="ai-paste">복사한 열쇠 넣기</button></p>
           <input type="password" id="ai-key" placeholder="sk-ant-…" autocomplete="off" style="width:100%">
           <p><button id="ai-save">저장</button></p></details>
         <div id="ai-msg">${msg || ""}</div>`;
    const saveKey = async (key) => {
      try {
        await api("PUT", "/api/settings/ai/key", { key });
        await renderAiKey(`<span class="spinner"></span>저장했습니다. 연결을 확인하는 중…`);
        $("#ai-test")?.click();
      } catch (err) { $("#ai-msg").innerHTML = `<div class="error">${esc(err.message)}</div>`; }
    };
    $("#ai-save")?.addEventListener("click", () => { const k = $("#ai-key").value.trim(); if (k) saveKey(k); });
    $("#ai-paste")?.addEventListener("click", async () => {
      let k = "";
      try { k = (await navigator.clipboard.readText()).trim(); }
      catch { $("#ai-msg").innerHTML = `<div class="error">복사한 내용을 읽지 못했습니다. 아래 칸에 Ctrl+V로 붙여 넣고 ‘저장’을 눌러 주세요.</div>`; return; }
      if (k.includes("...") || k.includes("…") || !k.startsWith("sk-ant-")) {
        $("#ai-msg").innerHTML = `<div class="error">복사된 내용이 AI 열쇠가 아닙니다. 받은 열쇠 전체를 다시 복사해 주세요.</div>`;
        return;
      }
      saveKey(k);
    });
    $("#ai-del")?.addEventListener("click", async () => {
      if (!confirm("AI 열쇠를 지울까요? 지우면 AI 기능을 쓸 수 없습니다.")) return;
      await api("DELETE", "/api/settings/ai/key"); renderAiKey();
    });
    $("#ai-test")?.addEventListener("click", async () => {
      $("#ai-msg").innerHTML = `<span class="spinner"></span>확인 중… (상담 내용은 보내지 않습니다)`;
      try { await api("POST", "/api/settings/ai/test"); $("#ai-msg").innerHTML = `<p class="ok-msg">✔ AI와 잘 연결됩니다.</p>`; }
      catch (err) { $("#ai-msg").innerHTML = `<div class="error">${esc(err.message)}</div>`; }
    });
  } catch (e) {
    el.innerHTML = `<div class="error">${esc(e.message)}</div>`;
  }
}

const isHome = () => !L.where.case && !L.where.unfiled && !L.where.all;


function homeHTML() {
  return `
    <div class="toolbar">
      <button class="primary" data-lact="new-folder">＋ 새 폴더</button>
      <input type="search" id="ffilter" placeholder="이름·사례번호로 찾기" value="${esc(L.filter || "")}" autocomplete="off">
    </div>
    ${L.newFolder ? folderFormHTML("new") : ""}
    <div id="lr-nudge"></div>
    <div id="home-res">${homeResHTML()}</div>`;
}

function homeResHTML() {
  const q = (L.filter || "").trim().toLowerCase();
  const shown = L.clients.filter((c) => !q || `${c.name} ${c.case_no}`.toLowerCase().includes(q));
  const tile = (c) => `
    <a class="tile" href="${folderHash(c.case_no)}" data-drop-case="${esc(c.case_no)}">
      <div class="tname">${esc(c.name || "(이름 없음)")}</div>
      <div class="tmeta">${esc(c.case_no)}</div>
    </a>`;
  return `
    ${homeTodoHTML()}
    <div class="tiles">
      ${shown.map(tile).join("")}
      ${!q && L.unfiled ? `<a class="tile plain" href="#/u" data-drop-case=""><div class="tname">분류 안 됨</div><div class="tmeta">&nbsp;</div></a>` : ""}
    </div>
    ${q && !shown.length ? `<p class="muted">‘${esc(L.filter)}’에 맞는 폴더가 없습니다.</p>` : ""}
    ${!q && !L.clients.length && !L.unfiled && !L.newFolder ? `
      <div class="first-empty">
        <b>아직 내담자 폴더가 없습니다</b>
        <p>위의 <b>＋ 새 폴더</b>를 눌러 첫 내담자의 이름(또는 가명)을 적어 보세요. 사례번호는 비워 두면 자동으로 매깁니다. 그 폴더에 녹음이나 축어록을 넣으면 일지 초안을 만들 수 있습니다.</p>
        <button class="primary" data-lact="new-folder">＋ 첫 내담자 폴더 만들기</button>
      </div>` : ""}
`;
}

function folderHTML(cur) {
  const w = L.where;
  return `
    <div class="fmain-h">
      <h2>${cur ? esc(cur.name || "(이름 없음)") : w.unfiled ? "분류 안 됨" : "전체 회기"}</h2>
      ${cur ? `<span class="muted">${esc(cur.case_no)}</span>` : ""}
      <span class="right">
        ${cur ? `<button data-lact="open-client-dir" data-id="${cur.id}">탐색기에서 열기</button>`
              : w.unfiled ? `<button data-lact="open-root">탐색기에서 열기</button>` : ""}
        ${cur ? `<details class="menu"><summary class="menu-btn">관리 ▾</summary><div class="menu-list">
          <button data-lact="edit-privacy">동의·가릴 이름</button>
          <button data-lact="edit-folder">이름·사례번호 바꾸기</button>
          <button class="danger" data-lact="del-folder">폴더 지우기</button></div></details>` : ""}
        <button class="primary" data-lact="toggle-add">${L.showAdd ? "닫기" : "＋ 새 회기"}</button>
      </span>
    </div>
    ${cur && L.editFolder ? folderFormHTML("edit", cur) : ""}
    ${cur && L.editPrivacy ? privacyFormHTML(cur) : ""}
    ${cur ? `<div id="brief-box">${briefHTML()}</div>` : ""}
    ${L.showAdd ? addHTML(cur) : ""}
    ${cur ? folderToolsHTML(cur) : sessionsTableHTML()}
    ${cur ? `<div id="files" class="files"><span class="spinner"></span></div>` : ""}`;
}

function addHTML(cur) {
  return `
    <section class="newsess">
      <h3>새 회기 추가${cur ? ` <span class="muted">· ${esc(cur.name || cur.case_no)} 폴더</span>` : ""}</h3>
      <div class="dropzone" id="drop">
        <div class="dz-icon">🎙 📄</div>
        <div class="dz-main">녹음 파일이나 축어록 파일을 여기에 끌어 놓으세요</div>
        <div class="dz-or">또는</div>
        <label class="dz-btn">파일 고르기<input type="file" id="file" hidden multiple accept=".txt,.hwp,.hwpx,.docx,text/plain,audio/*,.m4a,.mp3,.wav,.aac,.ogg,.webm,.mp4,.flac,.wma,.amr,.3gp"></label>
        <ul class="dz-kinds">
          <li><b>녹음</b> mp3 · m4a · wav 등</li>
          <li><b>축어록</b> TXT·한글(HWP·HWPX)·워드(DOCX) <span class="muted">(한 줄에 <code>상담자: 내용</code>. 시각 <code>[00:01]</code>은 있으면 좋고, ‘상/내’·‘T/C’·클로바노트 모양도 읽습니다)</span></li>
        </ul>
      </div>
      <div id="pick">${pickHTML()}</div>
    </section>`;
}

function privacyFormHTML(c) {
  const k = c.consent || {};
  const words = (c.privacy || []).map((w) => (w.as ? `${w.word} → ${w.as}` : w.kind && w.kind !== "인물" ? `${w.kind}: ${w.word}` : w.word)).join("\n");
  return `
    <section class="privacy-form">
      <h3>동의 기록</h3>
      <label><input type="checkbox" id="pv-rec" ${k.녹음 ? "checked" : ""}> 녹음 동의</label>
      <label><input type="checkbox" id="pv-ai" ${k.AI처리 ? "checked" : ""}> AI 처리 동의 <span class="muted small">(이것이 있어야 AI 초안·축어록 다듬기를 쓸 수 있습니다)</span></label>
      <label><input type="checkbox" id="pv-sv" ${k.슈퍼비전 ? "checked" : ""}> 슈퍼비전 사용 동의</label>
      <label>동의일 <input type="date" id="pv-date" value="${esc(k.동의일 || "")}"></label>
      <h3>AI에 보낼 때 가릴 이름</h3>
      <p class="muted small">내담자 이름(<b>${esc(c.name || "없음")}</b>)은 자동으로 <code>[내담자]</code>로 가립니다. 그 밖에 상담 중에 나오는 가족·지인 이름, 직장, 학교, 동네 이름을 한 줄에 하나씩 적어 주세요.
        앞에 <code>직장:</code> <code>학교:</code> <code>지명:</code>을 붙이면 그 종류로 가리고, 안 붙이면 사람 이름으로 가립니다.
        AI에는 <code>[인물1]</code>, <code>[직장1]</code>처럼 바꿔 보내고, 돌아온 글은 화면에서 원래 이름으로 되돌립니다.</p>
      <textarea id="pv-words" rows="5" placeholder="수아&#10;직장: 한빛전자&#10;학교: 한빛고">${esc(words)}</textarea>
      <h3>이 내담자 주변의 이름</h3>
      <p class="muted small">상담에 자주 나오는 사람·반려동물·모임·장소 이름, 그들끼리 부르는 이름을 한 줄에 하나씩 <code>이름 = 뜻</code>으로 적어 주세요. 녹음을 글자로 바꿀 때 더 잘 알아듣고, AI가 일지를 쓸 때 뜻을 압니다.</p>
      <textarea id="pv-gloss" rows="4" placeholder="두부 = 키우는 고양이&#10;달팽이 사건 = 중학교 때 엄마와 크게 다툰 일">불러오는 중…</textarea>
      <div><button class="primary" data-lact="save-privacy">저장</button> <button data-lact="edit-privacy">닫기</button></div>
    </section>`;
}

function folderFormHTML(mode, c = {}) {
  return `
    <div class="folder-form">
      <label>내담자 이름(또는 가명) <input type="text" id="ff-name" value="${esc(c.name || "")}" placeholder="예: 김OO"></label>
      <label>사례번호 <input type="text" id="ff-case" value="${esc(c.case_no || "")}" placeholder="${mode === "new" ? "비우면 자동으로 매깁니다" : "예: 2026-031"}"></label>
      <button class="primary" data-lact="${mode === "new" ? "save-new-folder" : "save-folder"}">${mode === "new" ? "만들기" : "저장"}</button>
      <button data-lact="cancel-folder">취소</button>
    </div>`;
}

function sessionsTableHTML() {
  const list = L.sessions;
  if (!list) return "";
  if (!list.length) return `<div class="empty-folder">📂 이 폴더에 회기가 없습니다. 위의 ‘새 회기 추가’에 녹음이나 축어록 파일을 넣어 주세요.</div>`;
  const showFolder = !L.where.case;
  const byCase = Object.fromEntries(L.clients.map((c) => [c.case_no, c]));
  const moveSel = (s) => `
    <select data-move="${s.id}" title="다른 폴더로 옮기기">
      <option value="">${s.사례번호 ? "폴더에서 빼기" : "폴더로 옮기기…"}</option>
      ${L.clients.map((c) => `<option value="${esc(c.case_no)}" ${c.case_no === s.사례번호 ? "selected" : ""}>📁 ${esc(c.name || c.case_no)}</option>`).join("")}
    </select>`;
  return `
    <table class="sessions">
      <tr><th style="width:64px">회기</th><th>제목</th>${showFolder ? "<th>폴더</th>" : ""}<th class="c-date" style="width:96px">상담일</th><th>상태</th><th style="width:230px"></th></tr>
      ${list.map((s) => `
        <tr draggable="true" data-sid="${s.id}" data-open="#/s/${s.id}" title="누르면 열립니다 · 끌어서 왼쪽 폴더에 놓으면 그 폴더로 옮겨집니다">
          <td class="no">${s.회기 ? `${s.회기}회기` : `<span class="muted">-</span>`}</td>
          <td class="title-cell">
            ${L.editTitle === s.id
              ? `<input type="text" class="title-input" data-title="${s.id}" value="${esc(s.title_set ? s.title : "")}" placeholder="${esc(s.suggested_title)}">
                 <button data-lact="title-save" data-id="${s.id}">저장</button>
                 <button data-lact="title-cancel">취소</button>
                 <div class="muted small">비워 두고 저장하면 제안 제목(${esc(s.suggested_title)})을 씁니다.</div>`
              : `<a href="#/s/${s.id}" class="stitle" data-dbl-title="${s.id}">${esc(s.title)}</a>
                 ${s.title_set ? "" : `<span class="tag sugg" title="회기 번호·상담일·다룬 주제로 만든 제안 제목">제안</span>`}
                 <button class="link" data-lact="title-edit" data-id="${s.id}" title="제목 고치기">✎</button>`}
          </td>
          ${showFolder ? `<td class="nowrap">${s.사례번호 ? `<a href="${folderHash(s.사례번호)}">📁 ${esc(byCase[s.사례번호]?.name || s.사례번호)}</a>` : `<span class="muted">분류 안 됨</span>`}</td>` : ""}
          <td class="c-date">${esc(s.상담일 || s.created_at.slice(0, 10))}</td>
          <td class="st muted">${s.job_state && s.job_state !== "완료" ? `녹음 ${esc(s.job_state)}`
            : !s.has_review ? "초안 없음" : s.check ? `확인할 문장 ${s.check}` : "검토 끝"}</td>
          <td class="row-act">${moveSel(s)} <button class="danger" data-lact="del-session" data-id="${s.id}">삭제</button></td>
        </tr>`).join("")}
    </table>`;
}

const isText = (f) => /\.(txt|hwpx|hwp|docx)$/i.test(f.name);
const isAudioFile = (f) => /\.(mp3|m4a|wav|aac|ogg|webm|mp4|flac|wma|amr|3gp)$/i.test(f.name) || /^audio\//.test(f.type);
function fmtSize(n) {
  return n >= 1048576 ? `${(n / 1048576).toFixed(1)}MB` : `${Math.max(1, Math.round(n / 1024))}KB`;
}
function pickHTML() {
  const p = L.pick;
  if (!p) return "";
  const audio = !isText(p.file);
  const ready = !p.busy && (!audio || p.consent);
  return `
    <div class="pick">
      <div class="pick-file">
        <span class="pick-kind">${audio ? "🎙 녹음" : "📄 축어록"}</span>
        <span class="pick-name" title="${esc(p.file.name)}">${esc(p.file.name)}</span>
        <span class="muted">${fmtSize(p.files.reduce((a, f) => a + f.size, 0))}</span>
        ${p.busy ? "" : `<button class="link" data-lact="pick-clear">취소</button>`}
      </div>
      ${p.files.length > 1 ? `<div class="pick-parts"><b>한 상담의 나뉜 녹음 ${p.files.length}개를 이 순서로 이어 붙입니다</b>
        ${p.files.map((f, i) => `<div>${i + 1}. ${esc(f.name)} ${i && !p.busy ? `<button class="link" data-lact="pick-up" data-i="${i}">▲ 위로</button>` : ""}</div>`).join("")}
        <span class="muted small">서로 다른 상담이면 하나씩 따로 올려 주세요.</span></div>` : ""}
      ${audio ? `<label class="consent"><input type="checkbox" id="consent" ${p.consent ? "checked" : ""} ${p.busy ? "disabled" : ""}>
        내담자에게 녹음과 이 프로그램으로 처리하는 것에 대한 <b>동의를 받았습니다</b></label>` : ""}
      <div class="pick-go">
        <button class="primary big" data-lact="pick-start" ${ready ? "" : "disabled"}>${p.busy ? '<span class="spinner"></span>' + esc(p.busy) : "▶ 처리 시작"}</button>
        ${!p.busy && audio && !p.consent ? `<span class="muted small">동의 확인란에 체크하면 시작할 수 있습니다.</span>` : ""}
        ${!p.busy && audio && p.consent ? `<span class="muted small">컴퓨터에 맞는 방식을 자동으로 고릅니다. 50분 녹음이면 그래픽카드가 있을 때 20~30분, 없으면 1시간 남짓 걸립니다. 그동안 다른 일을 하셔도 되고, 중간에 꺼져도 다시 켜면 이어서 합니다.</span>` : ""}
      </div>
    </div>`;
}
function updatePick() { const el = $("#pick"); if (el) el.innerHTML = pickHTML(); }

function choosePick(list) {
  const files = [...(list || [])];
  if (!files.length) return;
  $("#err").innerHTML = "";
  const odd = files.find((f) => !isText(f) && !isAudioFile(f));
  if (odd) {
    const ext = (odd.name.match(/\.[^.]+$/) || [""])[0].toLowerCase();
    $("#err").innerHTML = `<div class="error">‘${esc(odd.name)}’은(는) 넣을 수 없는 파일입니다. ${ext === ".doc" ? "워드에서 DOCX로 저장해 넣어 주세요. " : ""}녹음(mp3·m4a·wav 등)이나 축어록(TXT·HWP·HWPX·DOCX)을 넣어 주세요.</div>`;
    return;
  }
  if (files.length > 1 && files.some(isText)) {
    $("#err").innerHTML = `<div class="error">여러 파일은 끊겨서 나뉜 녹음일 때만 함께 올릴 수 있습니다. 축어록은 하나씩 올려 주세요.</div>`;
    return;
  }
  files.sort((a, b) => a.name.localeCompare(b.name, "ko", { numeric: true }));
  L.pick = { file: files[0], files, consent: false, busy: null };
  updatePick();
}

async function startPick() {
  const p = L.pick;
  if (!p || p.busy) return;
  const caseNo = curClient()?.case_no;
  const cq = caseNo ? `case=${encodeURIComponent(caseNo)}` : "";
  $("#err").innerHTML = "";
  try {
    let res;
    if (isText(p.file)) {
      p.busy = "여는 중…"; updatePick();
      const { text } = await uploadBinary(`/api/transcript-text?name=${encodeURIComponent(p.file.name)}`, p.file, () => {});
      res = await api("POST", "/api/sessions" + (cq ? `?${cq}` : ""), { name: p.file.name, text });
    } else {
      if (!p.consent) return;
      p.busy = "녹음 올리는 중… 0%"; updatePick();
      const n = p.files.length, of = (i) => (n > 1 ? ` (${i + 1}/${n})` : "");
      res = await uploadBinary(`/api/sessions/audio?name=${encodeURIComponent(p.file.name)}&consent=true&parts=${n}${cq ? "&" + cq : ""}`, p.file,
        (x) => { p.busy = `녹음 올리는 중${of(0)}… ${Math.round(x * 100)}%`; updatePick(); });
      for (let i = 1; i < n; i++)
        await uploadBinary(`/api/sessions/${res.id}/audio-part?name=${encodeURIComponent(p.files[i].name)}&index=${i}&last=${i === n - 1}`, p.files[i],
          (x) => { p.busy = x < 1 || i < n - 1 ? `녹음 올리는 중${of(i)}… ${Math.round(x * 100)}%` : "이어 붙이는 중…"; updatePick(); });
    }
    L.pick = null;
    location.hash = `#/s/${res.id}`;
  } catch (e) {
    p.busy = null; updatePick();
    $("#err").innerHTML = `<div class="error">${esc(e.message)}</div>`;
  }
}

function bindDrop() {
  if (!$("#drop")) return; // '새 회기 추가'가 닫혀 있음
  $("#file").addEventListener("change", (e) => { choosePick(e.target.files); e.target.value = ""; });
  $("#pick").addEventListener("change", (e) => {
    if (e.target.id === "consent" && L.pick) { L.pick.consent = e.target.checked; updatePick(); }
  });
  const drop = $("#drop");
  drop.addEventListener("dragover", (e) => { e.preventDefault(); drop.classList.add("over"); });
  drop.addEventListener("dragleave", () => drop.classList.remove("over"));
  drop.addEventListener("drop", (e) => { e.preventDefault(); e.stopPropagation(); drop.classList.remove("over"); choosePick(e.dataTransfer.files); });
}

document.addEventListener("click", async (e) => {
  if (S || !L) return;
  const b = e.target.closest("[data-lact]");
  if (!b) return;
  const act = b.dataset.lact;
  const fail = (err) => { $("#err").innerHTML = `<div class="error">${esc(err.message)}</div>`; };
  const cur = curClient();
  switch (act) {
    case "open-voice": openVoiceModal(); return;
    case "open-settings": openSettingsModal(); return;
    case "toggle-add": L.showAdd = !L.showAdd; if (!L.showAdd) L.pick = null; renderList(); return;
    case "pick-clear": L.pick = null; updatePick(); return;
    case "pick-up": {
      const i = Number(b.dataset.i), f = L.pick.files;
      [f[i - 1], f[i]] = [f[i], f[i - 1]]; L.pick.file = f[0]; updatePick(); return;
    }
    case "pick-start": startPick(); return;
    case "new-folder": L.newFolder = !L.newFolder; renderList(); $("#ff-name")?.focus(); return;
    case "edit-folder": L.editFolder = !L.editFolder; renderList(); return;
    case "edit-privacy": L.editPrivacy = !L.editPrivacy; L.glossLoaded = false; renderList(); return;
    case "make-brief": {
      const b = L.brief?.brief;
      if (b?.edited && !confirm("고친 브리핑을 새로 만든 내용으로 바꿉니다. 계속할까요?")) return;
      const el = $("#brief-box");
      L.briefBusy = true; L.briefErr = null; if (el) el.innerHTML = briefHTML();
      try { L.brief = await api("POST", `/api/clients/${cur.id}/brief`); }
      catch (err) { L.briefErr = err.message; }
      L.briefBusy = false;
      const el2 = $("#brief-box");
      if (el2) { el2.innerHTML = briefHTML(); el2.querySelectorAll("textarea").forEach(autosize); }
      return;
    }
    case "save-privacy": {
      const body = { 녹음: $("#pv-rec").checked, AI처리: $("#pv-ai").checked, 슈퍼비전: $("#pv-sv").checked,
                     동의일: $("#pv-date").value, words: $("#pv-words").value, glossary: L.glossLoaded ? $("#pv-gloss").value : null };
      try { await api("PUT", `/api/clients/${cur.id}/privacy`, body); L.editPrivacy = false; await loadList(); }
      catch (err) { fail(err); }
      return;
    }
    case "cancel-folder": L.newFolder = L.editFolder = false; renderList(); return;
    case "save-new-folder": {
      const case_no = $("#ff-case").value.trim(), name = $("#ff-name").value.trim();
      if (!case_no && !name) { alert("내담자 이름(또는 가명)이나 사례번호 중 하나는 적어 주세요."); return; }
      try { const f = await api("POST", "/api/clients", { case_no, name }); L.newFolder = false; location.hash = folderHash(f.case_no || case_no); }
      catch (err) { alert(err.message); }
      return;
    }
    case "save-folder": {
      const case_no = $("#ff-case").value.trim(), name = $("#ff-name").value.trim();
      try {
        await api("PUT", `/api/clients/${cur.id}`, { case_no, name });
        L.editFolder = false;
        if (folderHash(case_no) === location.hash) await loadList(); else location.hash = folderHash(case_no);
      } catch (err) { alert(err.message); }
      return;
    }
    case "del-folder": {
      const n = L.sessions?.length || 0;
      if (!confirm(`‘${cur.name || cur.case_no}’ 폴더를 휴지통으로 보낼까요?\n\n폴더 안의 일지 파일${n ? `(회기 ${n}개 포함)` : ""}도 함께 휴지통으로 가고, 그 회기의 축어록·녹음은 프로그램에서 지워집니다.\n일지 파일은 Windows 휴지통에서 되살릴 수 있습니다.`)) return;
      try { await api("DELETE", `/api/clients/${cur.id}`); location.hash = "#/"; } catch (err) { fail(err); }
      return;
    }
    case "title-edit": L.editTitle = Number(b.dataset.id); renderList(); $(".title-input")?.focus(); return;
    case "title-cancel": L.editTitle = null; renderList(); return;
    case "title-save": return saveTitle(Number(b.dataset.id));
    case "del-session":
      if (!confirm("이 회기를 지울까요?\n\n일지 파일은 Windows 휴지통으로 가고(되살릴 수 있음), 축어록·녹음·근거 연결은 프로그램에서 지워집니다.")) return;
      try { await api("DELETE", `/api/sessions/${b.dataset.id}`); await loadList(); } catch (err) { fail(err); }
      return;
  }
});

async function saveTitle(id) {
  const v = $(`.title-input[data-title="${id}"]`).value;
  try { await api("PUT", `/api/sessions/${id}/title`, { title: v }); L.editTitle = null; await loadList(); }
  catch (err) { $("#err").innerHTML = `<div class="error">${esc(err.message)}</div>`; }
}

document.addEventListener("keydown", (e) => {
  if (S || !L || !e.target.classList?.contains("title-input")) return;
  if (e.key === "Enter") saveTitle(Number(e.target.dataset.title));
  if (e.key === "Escape") { L.editTitle = null; renderList(); }
});

document.addEventListener("change", async (e) => {
  if (S || !L || !e.target.dataset?.move) return;
  const id = e.target.dataset.move, case_no = e.target.value || null;
  try { await api("POST", `/api/sessions/${id}/move`, { case_no }); await loadList(); }
  catch (err) { $("#err").innerHTML = `<div class="error">${esc(err.message)}</div>`; }
});


function uploadBinary(url, file, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);
    xhr.setRequestHeader("Content-Type", "application/octet-stream");
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress && onProgress(e.loaded / e.total);
    xhr.onload = () => {
      let data = null;
      try { data = JSON.parse(xhr.responseText); } catch { /* 본문 없음 */ }
      if (xhr.status >= 200 && xhr.status < 300) resolve(data);
      else reject(new Error((data && typeof data.detail === "string" && data.detail) || `오류가 났습니다 (HTTP ${xhr.status}).`));
    };
    xhr.onerror = () => reject(new Error("프로그램에 연결하지 못했습니다. 검은 창이 켜져 있는지 확인해 주세요."));
    xhr.send(file);
  });
}

async function renderVoiceprint() {
  const el = $("#vp");
  if (!el) return;
  try {
    const v = await api("GET", "/api/voiceprint");
    el.innerHTML = `
      <p class="lead">상담자 혼자 말한 녹음을 등록하면, 상담 녹음에서 상담자와 내담자를 더 정확히 구분합니다.</p>
      <ol class="howto">
        <li>조용한 곳에서 평소 말투로 <b>10~30초</b> 정도 혼자 말해 녹음합니다.</li>
        <li>아래 버튼으로 그 녹음 파일(mp3, m4a, wav)을 고릅니다.</li>
        <li>녹음 파일은 저장하지 않고, 목소리 특징만 이 PC에 남깁니다.</li>
      </ol>
      <div class="vp-status ${v.registered ? "ok" : ""}">${v.registered ? `✔ 등록되어 있습니다 <span class="muted">(${esc(v.date)})</span>`
        : v.stale ? "음성 인식 설정이 바뀌어 예전에 등록한 목소리를 쓸 수 없습니다. 다시 등록해 주세요." : "아직 등록하지 않았습니다."}</div>
      <div class="modal-actions">
        ${v.registered ? `<button id="vp-del" class="danger">등록 지우기</button>` : ""}
        <label class="btn primary">${v.registered ? "다시 등록하기" : "녹음 파일 고르기"}<input type="file" id="vp-file" accept="audio/*,.m4a,.mp3,.wav" hidden></label>
      </div>`;
    $("#vp-del")?.addEventListener("click", async () => {
      if (!confirm("등록한 목소리를 지울까요?")) return;
      await api("DELETE", "/api/voiceprint"); renderVoiceprint();
    });
    $("#vp-file")?.addEventListener("change", async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      el.innerHTML = `<div class="vp-busy"><span class="spinner"></span>목소리 특징을 뽑는 중입니다…<br><span class="muted">처음 한 번은 모델을 내려받느라 몇 분 걸릴 수 있습니다.</span></div>`;
      try { await uploadBinary(`/api/voiceprint?name=${encodeURIComponent(f.name)}`, f); }
      catch (err) { alert(err.message); }
      renderVoiceprint();
    });
  } catch (e) {
    el.innerHTML = `<div class="error">${esc(e.message)}</div>`;
  }
}

let S = null;

async function openSession(id) {
  $("#app").innerHTML = `<div class="list-wrap"><span class="spinner"></span>불러오는 중…</div>`;
  try {
    const data = await api("GET", `/api/sessions/${id}`);
    let templates = [], tplError = null;
    try { templates = await api("GET", "/api/templates"); } catch (e) { tplError = e.message; }
    S = { data, review: data.review, memo: data.memo, info: data.info, templates, tplError,
          select: null, focusKey: null, busy: null, error: null, exported: null,
          view: null, open: new Set(), evOpen: new Set(), foldOpen: undefined };
    render();
    if (jobPending()) pollJob(); else autoDigest();
  } catch (e) {
    $("#app").innerHTML = `<div class="list-wrap"><div class="error">${esc(e.message)}</div><a href="#/">← 목록으로</a></div>`;
  }
}

const jobPending = () => S?.data.has_audio && S.data.job && S.data.job.state !== "완료";
let pollTimer = null;

function pollJob() {
  clearTimeout(pollTimer);
  const id = S.data.id;
  pollTimer = setTimeout(async () => {
    if (!S || S.data.id !== id) return;
    try {
      const job = await api("GET", `/api/sessions/${id}/job`);
      if (!S || S.data.id !== id) return;
      S.data.job = job;
      if (job && job.state === "완료") { openSession(id); return; }
      const box = $("#job");
      if (box) box.outerHTML = jobHTML(); else render();
      if (job && (job.state === "대기" || job.state === "처리중")) pollJob();
    } catch (e) {
      const box = $("#job");
      if (box) box.querySelector(".job-err").textContent = "상태를 불러오지 못했습니다: " + e.message;
      pollJob();
    }
  }, 1500);
}

function jobHTML() {
  const j = S.data.job || { state: "대기", stage: "", progress: 0 };
  const running = j.state === "대기" || j.state === "처리중";
  const pct = Math.round((j.progress || 0) * 100);
  return `
    <div id="job" class="job ${running ? "" : "stopped"}">
      <h2>🎙 녹음을 축어록으로 바꾸는 중</h2>
      ${running ? `
        <p><span class="spinner"></span><b>${esc(j.state)}</b> — ${esc(j.stage || "")}</p>
        <div class="bar"><div style="width:${pct}%"></div></div>
        <p class="muted">${pct}% · 녹음 길이에 따라 수십 분 걸릴 수 있습니다. 이 창을 닫아도 처리는 계속됩니다.<br>
        처음 한 번은 음성 인식 모델(약 1.6GB)을 내려받느라 더 오래 걸립니다.</p>` : `
        <div class="error"><b>${esc(j.state)}</b> — ${esc(j.stage || "")}</div>
        <button class="primary" data-act="retranscribe">다시 처리</button>`}
      <div class="job-err error-text"></div>
    </div>`;
}

const cardByKey = (k) => S.review.cards.find((c) => c.key === k);
const statusOf = (c) => (c.edited ? "상담자수정" : c.check_status);
const textOf = (id) => (S.data.transcript.utterances.find((u) => u.id === id) || {}).text;

let saveTimer = null;
let saveSeq = 0;

function setSaveState(text, fail = false) {
  const el = $("#save-state");
  if (el) { el.textContent = text; el.classList.toggle("fail", fail); }
}

function queueSave() {
  setSaveState("저장 대기…");
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => save(false), 700);
}

async function save(rerender = true) {
  clearTimeout(saveTimer); saveTimer = null;
  const me = S;
  if (!me?.review) return;
  const seq = ++saveSeq;
  setSaveState("저장 중…");
  try {
    const data = await api("PUT", `/api/sessions/${me.data.id}/review`, { review: me.review, memo: me.memo });
    if (S !== me || seq !== saveSeq) return;
    S.data = data;
    if (rerender) {
      keepOpenLine(data.review.요약);
      S.review = data.review;
      render();
    } else {
      mergeChecks(data.review);
      updateChrome();
    }
    setSaveState("저장됨 ✓");
  } catch (e) {
    if (reloadIfChanged(e)) return;
    setSaveState("저장 실패: " + e.message, true);
  }
}

function mergeChecks(serverReview) {
  const byKey = Object.fromEntries(serverReview.cards.map((c) => [c.key, c]));
  for (const c of S.review.cards) {
    const s = byKey[c.key];
    if (!s) continue;
    Object.assign(c, { check_status: s.check_status, check_messages: s.check_messages, missing_ids: s.missing_ids, mismatched_quotes: s.mismatched_quotes });
    const el = document.querySelector(`.card[data-key="${c.key}"]`);
    if (el) { el.className = cardClass(c); $(".status-area", el).innerHTML = statusHTML(c); }
    const dl = document.querySelector(`.doc-line[data-key="${c.key}"]`);
    if (dl) {
      dl.className = docLineClass(c);
      const note = $(".doc-note", dl);
      if (note) note.outerHTML = docNoteHTML(c);
    }
    refreshLine(c);
  }
  S.review.warnings = serverReview.warnings;
  S.review.risk_candidates = serverReview.risk_candidates;
}

function refreshLine(c) {
  document.querySelectorAll(`.obj[data-key="${c.key}"] > .line`).forEach((ln) => {
    ln.className = lineClass(c);
    ln.innerHTML = lineHTML(c);
  });
  const ta = document.querySelector(`.doc-text[data-doc="${c.key}"]`); // '자세히'에서 고치면 위 문장에도 반영
  if (ta && document.activeElement !== ta && ta.value !== c.text) { ta.value = c.text; autosize(ta); }
}

function updateChrome() {
  const st = $("#stats");
  if (st && S.review) st.innerHTML = statsHTML();
  const ps = $(".paper-sum");
  if (ps && S.review) ps.outerHTML = paperSummaryHTML();
  refreshDigestFlags();
  const w = $("#warnings");
  if (w) w.innerHTML = warningsHTML();
}

function markEdited(c) {
  c.edited = true;
  c.approved = false;
}

function countsHTML(sum) {
  return `<span class="pill ${sum.attention ? "attn" : ""}">확인 필요 ${sum.attention}</span>`;
}

function warningsHTML() {
  const w = S.review?.warnings || [];
  return w.length ? `<ul class="warnings">${w.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : "";
}

function render() {
  const d = S.data;
  const r = S.review;
  const scrollY = window.scrollY;
  const txScroll = $(".tx-body")?.scrollTop;

  hidePeek();
  const showTx = S.showTx && !jobPending();
  $("#app").innerHTML = `
    <header class="top">
      <a class="back" href="${folderHash(S.info?.사례번호)}">← ${S.info?.사례번호 ? "폴더" : "목록"}</a>
      <h1 title="${esc(d.session_id)}">${esc(d.title || d.session_id)}</h1>
      ${d.draft_source ? `<span class="tag-soft">초안: ${esc(d.draft_source)}</span>` : ""}
      <div class="right">
        <span id="save-state" class="save-state"></span>
        ${jobPending() ? "" : `<button data-act="tx-toggle" class="${showTx ? "on" : ""}">${showTx ? "축어록 닫기" : "축어록"}</button>`}
        ${d.file_missing ? "" : `<button class="primary" data-act="open-file" title="이 회기의 일지 파일(원본)을 한글에서 엽니다">한글로 열기</button>`}
      </div>
    </header>
    ${fileNameHTML()}
    <div class="layout ${showTx ? "" : "solo"}">
      <main>${jobPending() ? jobHTML() : r ? reviewHTML() : startHTML()}</main>
      ${showTx ? transcriptHTML() : ""}
    </div>`;

  document.querySelectorAll(".card textarea, .doc-text, .dd textarea, #memo").forEach(autosize);
  window.scrollTo(0, scrollY);
  if (txScroll != null && $(".tx-body")) $(".tx-body").scrollTop = txScroll;
  applyFocusHighlight();
}

function fileNameHTML() {
  const d = S.data;
  if (d.file_missing && !d.file_name) return `
    <div id="file-name" class="file-bar missing">⚠ 이 회기는 아직 일지 파일이 없습니다.
      <button data-act="recreate-file">일지 파일 만들기</button></div>`;
  if (d.file_missing) return `
    <div id="file-name" class="file-bar missing">⚠ 일지 파일을 찾지 못했습니다${d.file_name ? ` (<b>${esc(d.file_name)}</b>)` : ""}. 탐색기에서 지웠거나 상담일지 폴더 밖으로 옮긴 것 같습니다.
      <button data-act="recreate-file">프로그램에 남은 내용으로 파일 다시 만들기</button></div>`;
  const other = S.review && S.templates.length > 1 ? `
      <span class="fb-right"><select id="tpl" title="같은 회기를 다른 기관 양식으로도 저장">${S.templates.map((t) => `<option value="${esc(t.id)}">${esc(t.name)}</option>`).join("")}</select>
      <button class="link" data-act="convert">다른 양식으로도 저장</button></span>` : "";
  return `
    <div id="file-name" class="file-bar"><span title="${esc(d.file_folder)}">📄 ${esc(d.file_name)}</span>
      <button class="link" data-act="open-folder">탐색기에서 열기</button>${other}</div>`;
}

function startHTML() {
  const d = S.data;
  if (S.busy) return `<div class="start"><span class="spinner"></span>${esc(S.busy)}</div>`;
  if (!S.sec) S.sec = new Set();
  const i = S.info;
  return `
    <div class="start">
      <h2>초안을 어떻게 만들까요?</h2>
      <p class="muted">축어록 발화 ${d.transcript.utterances.length}개를 읽었습니다.</p>
      ${S.error ? `<div class="error">${esc(S.error)}</div>` : ""}
      ${recordingHTML()}
      ${speakerCheckHTML()}
      ${soundsHTML()}
      ${aiConsentHTML()}
      <div class="row">
        <button class="primary" data-act="make-draft" ${d.ai.consent ? "" : "disabled"}>AI 초안 만들기</button>
        ${d.demo_available ? `<button data-act="demo-draft">시험용 예시 초안 불러오기</button>` : ""}
        <button data-act="manual">AI 없이 직접 작성하기</button>
      </div>
      ${costHTML()}
      ${d.ai.key_set ? "" : `<p class="muted">아직 AI가 연결되지 않아 AI 초안은 만들 수 없습니다. 프로그램을 받은 곳에 문의해 주세요. ‘AI 없이 직접 작성하기’는 지금도 됩니다.</p>`}
    </div>
    ${secHTML("info", "회기 정보 · 지난 회기", [i.사례번호 && `사례 ${i.사례번호}`, i.회기 && `${i.회기}회기`].filter(Boolean).join(" · ") || "사례번호·회기를 넣으면 지난 회기 목표·과제가 초안에 이어집니다", "",
              () => `${infoHTML()}<h2>지난 회기 기록</h2><div id="prev" class="prev">${prevHTML()}</div>`)}`;
}

const willRefine = () => S.data.ai.refine_first;

function aiConsentHTML() {
  const a = S.data.ai;
  return `
    <div class="ai-consent ${a.consent ? "ok" : ""}">
      <label><input type="checkbox" id="ai-consent" ${a.consent ? "checked" : ""}>
        내담자가 <b>AI 처리</b>에 동의했습니다</label>
      <span class="muted small">${a.consent_where === "폴더" ? "이 내담자 폴더 전체에 기록됩니다." : "이 회기에 기록됩니다 (폴더에 넣으면 폴더 단위로 기록할 수 있습니다)."}
        AI에는 이름 등 ${a.masked_words}가지 낱말을 가려서 보냅니다${a.consent_where === "폴더" ? " · 가릴 이름은 폴더 화면의 ‘동의·가릴 이름’에서 더할 수 있습니다" : ""}. 녹음 파일은 보내지 않습니다.</span>
    </div>
    ${a.consent ? maskAskHTML() : ""}`;
}

function oneVoice() {
  if (!S.data.has_audio) return false;
  const n = { 상담자: 0, 내담자: 0 };
  S.data.transcript.utterances.forEach((u) => { n[u.speaker] = (n[u.speaker] || 0) + u.text.length; });
  const all = n.상담자 + n.내담자;
  return all >= 150 && Math.min(n.상담자, n.내담자) / all < 0.08;
}
const ONE_VOICE_MSG = "거의 모든 말이 한 사람 것으로 나뉘었습니다. 두 사람의 목소리가 비슷해 합쳐졌을 수 있습니다. 이대로 일지를 만들면 누가 한 말인지 틀릴 수 있으니 축어록을 먼저 확인해 주세요.";

function speakerCheckHTML() {
  if (!S.data.has_audio) return "";
  const us = S.data.transcript.utterances.slice(0, 4);
  const cut = (t) => (t.length > 60 ? t.slice(0, 60) + "…" : t);
  return `
    <div class="spk-check">
      <b>누가 말했는지 맞나요?</b>
      ${oneVoice() ? `<div class="error">${ONE_VOICE_MSG}</div>` : ""}
      ${us.map((u) => `<div class="evd ${u.speaker === "상담자" ? "c" : "k"}"><span class="evd-t">${fmt(u.start)}</span><span class="evd-s">${esc(u.speaker)}</span><span class="evd-x">${esc(cut(u.text))}</span></div>`).join("")}
      <p><button data-act="spk-swap">상담자와 내담자가 뒤바뀌었어요</button></p>
      <p class="muted small">일부만 틀렸으면 ${S.showTx ? "오른쪽 축어록" : `<button class="link" data-act="tx-toggle">축어록</button>`}에서 이름을 눌러 바꾸세요. 첫 화면 왼쪽 아래 ‘상담자 목소리’를 등록해 두면 더 잘 맞습니다.</p>
    </div>`;
}

function costHTML() { return ""; }

function maskAskHTML() {
  const a = S.data.ai;
  if (a.name_ok) return namesAskHTML();
  return `
    <div class="mask-ask">
      <b>가릴 이름 <span class="muted small">(적지 않아도 됩니다)</span></b>
      <p>비워 두어도 이름처럼 보이는 말은 AI에 보낼 때 자동으로 가립니다. 내담자 이름을 적어 두면 더 확실하게 가려지고, AI에는 ‘[내담자]’로 바꿔 보냅니다.</p>
      <label>내담자 이름 <input type="text" id="mask-name" autocomplete="off" placeholder="예: 김민지"></label>
      <label>가릴 다른 이름 <textarea id="mask-words" rows="2" placeholder="가족·회사·학교 이름을 한 줄에 하나씩 (없으면 비워 두세요)">${esc(a.words)}</textarea></label>
      <div class="mask-btns"><button data-act="mask-save">저장</button>
        <button class="link" data-act="mask-none">이름이 나오지 않는 기록입니다</button></div>
      <div class="error" id="mask-err" hidden></div>
    </div>`;
}

const maskReady = () => true;

function namesAskHTML() {
  const xs = S.data.ai.names || [];
  if (!xs.length) return "";
  const kinds = ["인물", "직장", "학교", "기관", "지명", "연락처"];
  return `
    <div class="mask-ask names-ask">
      <b>이름처럼 보이는 말 · 자동으로 가립니다 <span class="muted small">(손대지 않아도 됩니다)</span></b>
      <p>AI에 보낼 때 아래 말은 가려서 보냅니다. 이름이 아닌 말만 체크를 빼고 저장하면 다음부터 가리지 않습니다.</p>
      ${xs.map((x, i) => `
        <div class="nm-row"><label><input type="checkbox" data-nm="${i}" checked> <b>${esc(x.word)}</b></label>
          ${x.as ? `<span class="chk-text">‘${esc(x.as)}’를 잘못 들은 것 같습니다 → ${esc(x.as)}로 고치고 가림</span>`
            : `<select data-nk="${i}">${kinds.map((k) => `<option ${k === x.kind ? "selected" : ""}>${k}</option>`).join("")}</select>`}
          <span class="nm-ctx">${esc(x.context)}${x.count > 1 ? ` <i>외 ${x.count - 1}곳</i>` : ""}</span></div>`).join("")}
      <label class="nm-more">빠진 이름 더하기 <input type="text" id="nm-extra" placeholder="쉼표로 나눠 적기 (예: 하람, 한빛전자)"></label>
      <div class="mask-btns"><button data-act="names-save">저장</button><span class="muted small">규칙으로 찾아서 놓치는 이름이 있을 수 있습니다</span></div>
      <div class="error" id="mask-err" hidden></div>
    </div>`;
}

async function saveNames() {
  const items = S.data.ai.names.map((x, i) => ({
    word: x.word, as_: x.as, kind: document.querySelector(`[data-nk="${i}"]`)?.value || x.kind, mask: document.querySelector(`[data-nm="${i}"]`).checked }));
  $("#nm-extra").value.split(/[,\n]/).map((w) => w.trim()).filter((w) => w.length >= 2).forEach((w) => items.push({ word: w, kind: /(전자|물산|은행|회사|그룹|건설)$/.test(w) ? "직장" : /(학교|대학|학원)$/.test(w) ? "학교" : /(병원|의원|센터|교회)$/.test(w) ? "기관" : "인물", as_: "", mask: true }));
  try {
    const data = await api("PUT", `/api/sessions/${S.data.id}/names`, { items });
    S.data = data; S.review = data.review; S.info = data.info; S.dgErr = null;
    render();
    if (S.review) autoDigest();
  } catch (e) { if (!reloadIfChanged(e)) { const el = $("#mask-err"); if (el) { el.textContent = e.message; el.hidden = false; } } }
}

const SOUND_NAME = { 울먹임후보: "울먹임", 한숨후보: "한숨", 웃음후보: "웃음" };
function soundHTML(e) {
  const k = `data-type="${esc(e.type)}" data-s="${e.start}"`;
  return `<button class="link" data-act="rec-play" data-s="${e.start}" data-e="${e.end}" title="이 부분 듣기">▶ ${fmt(e.start)}</button>
    <b>${esc(SOUND_NAME[e.type] || e.type)}</b> ${Math.max(1, Math.round(e.end - e.start))}초
    ${e.confirmed ? `<span class="muted">✓ 확인함</span>` : `<button class="link" data-act="snd-ok" ${k}>맞음</button>`}
    <button class="link quiet" data-act="snd-no" ${k}>아님</button>`;
}
function soundsHTML() {
  if (!S.data.has_audio) return "";
  const ev = S.data.transcript.events.filter((e) => !e.estimated), snd = ev.filter((e) => SOUND_NAME[e.type]), quiet = ev.filter((e) => e.type === "침묵" && e.end - e.start >= 4);
  if (!snd.length && !quiet.length) return "";
  const long = quiet.length ? Math.round(Math.max(...quiet.map((e) => e.end - e.start))) : 0;
  return `
    <div class="snd-box"><b>말 밖에 들린 것</b>
      ${quiet.length ? `<div>침묵 ${quiet.length}번 (가장 긴 것 ${long}초)</div>` : ""}
      ${[...snd].sort((a, b) => (b.type === "울먹임후보") - (a.type === "울먹임후보") || a.start - b.start).slice(0, 15).map((e) => `<div>${soundHTML(e)}</div>`).join("")}${snd.length > 15 ? `<div class="muted">외 ${snd.length - 15}개는 축어록에서 볼 수 있습니다</div>` : ""}
      ${snd.length ? `<div class="muted small">컴퓨터가 짐작한 것입니다. 아닌 것은 빼 주세요. 정하지 않아도 되고, 그러면 일지에 ‘녹음을 들어 확인’ 표시가 붙습니다.</div>` : ""}
    </div>`;
}
async function decideSound(b, ok) {
  try {
    S.data = await api("PUT", `/api/sessions/${S.data.id}/event`, { type: b.dataset.type, start: Number(b.dataset.s), ok });
    render();
  } catch (e) { alert(e.message); }
}

function recordingHTML() {
  if (!S.data.has_audio) return "";
  const probs = S.data.rec_problems || [], lost = S.data.stt_meta?.quality?.lost || [];
  const weak = S.data.stt_meta?.quality?.engine?.weak || [];
  const hard = S.data.transcript.utterances.filter((u) => u.hard);
  if (!probs.length && !lost.length && !hard.length && !weak.length) return "";
  return `
    <div class="rec-q"><b>녹음 상태</b>
      ${probs.map((p) => `<div>${esc(p)}</div>`).join("")}
      ${hard.length ? `<div>잘 안 들린 발화 ${hard.length}개: ${hard.slice(0, 12).map((u) => `<button class="link" data-act="rec-hard" data-id="${u.id}">▶ ${fmt(u.start)}</button>`).join(" ")}${hard.length > 12 ? " …" : ""}</div>` : ""}
      ${weak.length ? `<div>빠르게만 들은 부분 ${weak.length}곳: ${weak.slice(0, 12).map(([s, e]) => `<button class="link" data-act="rec-play" data-s="${s}" data-e="${e}">▶ ${fmt(s)}~${fmt(e)}</button>`).join(" ")}${weak.length > 12 ? " …" : ""}</div>` : ""}
      ${lost.length ? `<div>말소리는 있는데 글자로 못 바꾼 구간 ${lost.length}곳: ${lost.slice(0, 12).map(([s, e]) => `<button class="link" data-act="rec-play" data-s="${s}" data-e="${e}">▶ ${fmt(s)}~${fmt(e)}</button>`).join(" ")}${lost.length > 12 ? " …" : ""}</div>` : ""}
      ${hard.length || lost.length || weak.length ? `<div class="muted small">들어 보고 틀렸으면 축어록에서 ✎로 고쳐 주세요. 안 들린 발화만 근거인 일지 문장에는 확인 표시가 붙습니다.</div>` : ""}
    </div>`;
}
let recStop = null;
function playSpan(s, e) {
  if (!S.showTx) { S.showTx = true; render(); }
  const p = $("#player");
  if (!p) return;
  if (recStop) p.removeEventListener("timeupdate", recStop);
  recStop = () => { if (p.currentTime >= e + 0.5) { p.pause(); p.removeEventListener("timeupdate", recStop); recStop = null; } };
  p.addEventListener("timeupdate", recStop);
  p.currentTime = Math.max(0, s - 0.5);
  p.play().catch(() => {});
}

async function saveMask(none) {
  const body = { name: none ? "" : $("#mask-name").value.trim(), words: $("#mask-words").value, none };
  const fail = (m) => { const el = $("#mask-err"); if (el) { el.textContent = m; el.hidden = false; } };
  if (!none && !body.name) { fail("내담자 이름을 적어 주세요."); return; }
  if (none && !confirm("녹음이나 축어록에 사람·회사 이름이 나오지 않는 것이 맞나요?\n이름이 나오면 가려지지 않고 그대로 AI에 보내집니다.")) return;
  try {
    const data = await api("PUT", `/api/sessions/${S.data.id}/mask`, body);
    S.info = data.info;
    Object.assign(S.data, { ai: data.ai, file: data.file, file_name: data.file_name, file_folder: data.file_folder, title: data.title });
    S.dgErr = null;
    render();
    if (S.review) autoDigest();
  } catch (e) { if (!reloadIfChanged(e)) fail(e.message); }
}

const VIEWS = [
  ["time", "시간순", "회기를 처음부터 떠올리며 빠진 것을 찾을 때 · 문장을 누르면 고칠 수 있고, ‘근거’를 누르면 원문이 보입니다"],
  ["topic", "주제별", "한 주제의 사실과 판단이 서로 맞는지 볼 때"],
];
const ROW_STATUS = {
  risk: ["위험", "위험 발언"],
  hyp: ["판단", "판단이 들어간 문장(가설)·담당자 의견"],
  check: ["확인 필요", "근거가 약하거나 없음, 인용 불일치, 상담자 보완 필요"],
  gap: ["빠진 구간", "어느 항목의 근거로도 쓰이지 않은 축어록 구간"],
  ok: ["근거 확인", "근거가 확인됨"],
};
const STATUS_ORDER = ["risk", "hyp", "check", "gap", "ok"];
const SECTION_ORDER = ["위험발언", "상담내용", "상담자의견", "담당자의견", "비고"];
const RISK_TOPIC = "위험 확인";
const GAP_MIN_UTTS = 3;
const gapMinSec = (total) => Math.min(240, Math.max(20, total * 0.08));

const viewKey = () => "counsel.view." + (S.info?.상담자 || "").trim();
function currentView() {
  if (S.view) return S.view;
  const v = localStorage.getItem(viewKey()) || localStorage.getItem("counsel.view.");
  return VIEWS.some(([k]) => k === v) ? v : "time";
}

const flagged = (c) => !c.deleted && (!!c.확인필요 || (!c.edited && c.check_status !== "근거확인"));
const needsCheck = (c) => flagged(c) && !c.approved;
const okBtn = (c, cls) => (flagged(c) ? `<button class="${cls} ${c.approved ? "on" : ""}" data-act="approve" data-key="${c.key}">${c.approved ? "✓ 확인함" : "확인"}</button>` : "");
function rowStatus(c) {
  if (c.section === "위험발언") return "risk";
  if (c.가설 || c.section === "담당자의견") return "hyp";
  if (needsCheck(c)) return "check";
  return "ok";
}

function utterStart() {
  return Object.fromEntries(S.data.transcript.utterances.map((u) => [u.id, u.start]));
}
function cardTime(c, starts) {
  const ts = [c.발화, ...c.evidence, ...(c.확인발화 || [])].filter((id) => id && id in starts).map((id) => starts[id]);
  return ts.length ? Math.min(...ts) : null;
}

function findGaps() {
  const us = S.data.transcript.utterances;
  const minSec = gapMinSec(Math.max(1, ...us.map((u) => u.end)));
  const cited = new Set();
  for (const c of S.review.cards) {
    if (c.deleted) continue;
    [c.발화, ...c.evidence, ...(c.확인발화 || [])].forEach((id) => id && cited.add(id));
  }
  const done = new Set(S.review.빠진구간_확인 || []);
  const out = [];
  let run = [];
  const flush = () => {
    if (run.length >= GAP_MIN_UTTS && run[run.length - 1].end - run[0].start >= minSec) {
      const id = `${run[0].id}-${run[run.length - 1].id}`;
      out.push({ id, utts: run, start: run[0].start, end: run[run.length - 1].end, done: done.has(id) });
    }
    run = [];
  };
  for (const u of us) { if (cited.has(u.id)) flush(); else run.push(u); }
  flush();
  return out;
}

function buildGroups(view) {
  const r = S.review;
  const starts = utterStart();
  const total = Math.max(1, ...S.data.transcript.utterances.map((u) => u.end));
  const t = (c) => cardTime(c, starts) ?? Infinity;
  const byTime = (a, b) => t(a) - t(b);
  const bySection = (a, b) => SECTION_ORDER.indexOf(a.section) - SECTION_ORDER.indexOf(b.section) || byTime(a, b);
  const cards = r.cards;
  const gaps = S.showGaps ? findGaps().filter((g) => !g.done) : [];

  if (view === "time") {
    const FACT = new Set(["상담내용", "위험발언", "비고"]);
    const facts = cards.filter((c) => FACT.has(c.section));
    const a = total * 0.15, b = total * 0.85;
    const phase = (x) => (x == null || x === Infinity ? 3 : x < a ? 0 : x < b ? 1 : 2);
    const names = [["도입", `00:00 ~ ${fmt(a)}`], ["전개", `${fmt(a)} ~ ${fmt(b)}`], ["마무리", `${fmt(b)} ~ ${fmt(total)}`], ["시간 정보 없음", "근거 발화가 없는 항목"]];
    const ELEM_ORDER = (c) => (c.section === "담당자의견" ? 9 : ELEMS.indexOf(c.요소));
    return names.map(([title, sub], i) => ({
      title, sub, showLabel: false, add: i === 1 ? { section: "상담내용" } : null,
      cards: facts.filter((c) => phase(t(c)) === i).sort(byTime),
      gaps: gaps.filter((g) => phase(g.start) === i),
    })).filter((g, i) => i < 3 || g.cards.length).concat([{
      title: "판단", sub: "상담자 의견 · 담당자 의견 (시간 흐름과 따로 봅니다)", opinion: true,
      cards: cards.filter((c) => !FACT.has(c.section)).sort((x, y) => ELEM_ORDER(x) - ELEM_ORDER(y) || byTime(x, y)),
      add: { section: "상담자의견" },
    }]);
  }
  {
    const order = [...new Set([...cards].sort(byTime).map((c) => c.주제 || ""))];
    const named = order.filter((x) => x);
    const groups = named.map((topic) => ({
      title: topic, cards: cards.filter((c) => c.주제 === topic).sort(bySection),
      add: { section: "상담내용", topic }, risk: topic === RISK_TOPIC,
    }));
    const none = cards.filter((c) => !c.주제);
    if (none.length) groups.push({ title: "주제 미지정", sub: "항목을 열어 주제를 정할 수 있습니다", cards: none.sort(bySection) });
    return groups;
  }
}

const cardLabel = (c) => c.section === "상담자의견" ? `상담자 의견 · ${c.요소 || ""}` : c.section === "상담내용" ? `상담 내용 · ${c.유형 || ""}` : SECTION_TITLE[c.section];
const evidenceIds = (c) => [...new Set([...(c.section === "위험발언" && c.발화 ? [c.발화] : c.evidence), ...(c.확인발화 || [])])];

function lineHTML(c, showLabel) {
  const st = rowStatus(c);
  const text = c.section === "위험발언" ? `“${c.text}”` : c.text || "(내용 없음)";
  const flags = [
    c.가설 ? `<span class="flag hyp">가설</span>` : "",
    needsCheck(c) && st !== "check" ? `<span class="flag check">확인 필요</span>` : "",
    c.edited ? `<span class="flag">수정함</span>` : "",
  ].join("");
  const tm = cardTime(c, utterStart());
  const ids = evidenceIds(c);
  const evOpen = S.evOpen.has(c.key);
  return `
    <span class="bar"></span>
    <span class="tm">${tm == null ? "" : fmt(tm)}</span>
    <div class="claim">
      ${showLabel ? `<div class="sec">${esc(cardLabel(c))}</div>` : ""}
      <div class="txt" data-act="toggle" data-key="${c.key}" title="눌러서 고치기">${esc(text)}</div>
      <div class="meta">
        ${ids.length ? `<button class="ev-chip ${evOpen ? "on" : ""}" data-act="ev-toggle" data-key="${c.key}">근거 ${ids.length} ${evOpen ? "▴" : "▾"}</button>` : `<span class="flag check">근거 없음</span>`}
        ${flags}
      </div>
      ${evOpen ? evBoxHTML(c, ids) : ""}
    </div>
    ${okBtn(c, "ok-btn")}`;
}

function evBoxHTML(c, ids) {
  const byId = Object.fromEntries(S.data.transcript.utterances.map((u) => [u.id, u]));
  return `<div class="ev-box">${ids.map((id) => {
    const u = byId[id];
    if (!u) return `<div class="ev bad"><span class="uid">${esc(id)}</span> 축어록에 없는 번호</div>`;
    return `<div class="ev ${u.speaker === "상담자" ? "c" : "k"}">
      <button class="link uid" data-act="jump" data-id="${u.id}" title="축어록에서 보기">${fmt(u.start)}</button>
      <b>${esc(u.speaker)}</b> <span>${esc(u.text)}</span></div>`;
  }).join("")}</div>`;
}

function lineClass(c) {
  return ["line", "st-" + rowStatus(c), c.deleted ? "deleted" : ""].join(" ");
}

function objHTML(c, showLabel = true) {
  const open = S.open.has(c.key);
  return `
    <div class="obj ${open ? "open" : ""}" data-key="${c.key}">
      <div class="${lineClass(c)}">${lineHTML(c, showLabel)}</div>
      ${open ? `<div class="detail">${clsHTML(c)}${cardHTML(c)}</div>` : ""}
    </div>`;
}

function clsHTML(c) {
  return `
    <div class="cls">
      <span class="muted">${esc(cardLabel(c))}</span>
      <label>주제 <input type="text" data-cls="주제" data-key="${c.key}" value="${esc(c.주제 || "")}" list="topic-list" placeholder="예: 직장 갈등"></label>
    </div>`;
}

function gapHTML(g) {
  const open = S.open.has("gap:" + g.id);
  const clientN = g.utts.filter((u) => u.speaker !== "상담자").length;
  return `
    <div class="obj gap ${open ? "open" : ""}">
      <div class="line st-gap" data-act="toggle" data-key="gap:${g.id}">
        <span class="bar"></span><span class="tm">${fmt(g.start)}</span>
        <div class="claim"><div class="txt">빠진 구간 · 발화 ${g.utts.length}개 (내담자 ${clientN}개) — 어느 항목의 근거로도 쓰이지 않음 ▾</div></div>
      </div>
      ${open ? `<div class="detail">
        <div class="gap-utts">${g.utts.map((u) => `<div><button class="link" data-act="jump" data-id="${u.id}">${u.id}</button> <b>${esc(u.speaker)}</b> ${esc(u.text)}</div>`).join("")}</div>
        <div class="card-foot">
          <button data-act="gap-ok" data-id="${g.id}">일지에 쓸 내용 없음</button>
          <button class="primary" data-act="gap-add" data-id="${g.id}">이 구간으로 상담내용 항목 만들기</button>
        </div></div>` : ""}
    </div>`;
}

function groupHTML(g) {
  const live = g.cards.filter((c) => !c.deleted);
  const left = live.filter(needsCheck).length;
  const add = g.add ? `<button class="add-card" data-act="add-card" data-section="${g.add.section}"
      ${g.add.topic ? `data-topic="${esc(g.add.topic)}"` : ""} ${g.add.goal != null ? `data-goal="${g.add.goal}"` : ""}>+ 항목</button>` : "";
  const starts = utterStart();
  const label = (c) => (g.showLabel === false ? c.section !== "상담내용" : true);
  const items = [...g.cards.map((c) => ({ t: cardTime(c, starts) ?? Infinity, h: () => objHTML(c, label(c)) })),
                 ...(g.gaps || []).map((x) => ({ t: x.start, h: () => gapHTML(x) }))];
  if (g.gaps?.length && !g.opinion) items.sort((a, b) => a.t - b.t);
  return `
    <section class="group ${g.risk ? "risk" : ""}" data-gtitle="${esc(g.title)}">
      <div class="group-h">
        ${g.status ? `<i class="dot st-${g.status}"></i>` : ""}
        <b>${esc(g.title)}</b>
        ${g.sub ? `<span class="muted">${esc(g.sub)}</span>` : ""}
        <span class="prog">${left ? `확인 필요 ${left}` : live.length ? `${live.length}개` : g.gaps?.length ? `빠진 구간 ${g.gaps.length}` : "항목 없음"}</span>
        ${add}
      </div>
      ${items.map((x) => x.h()).join("") || '<div class="empty muted">항목 없음</div>'}
    </section>`;
}

function riskStripHTML() {
  const r = S.review;
  const risks = r.cards.filter((c) => c.section === "위험발언" && !c.deleted);
  const cands = r.risk_candidates.filter((x) => x.state !== "추가됨");
  return `
    <div class="risk-strip">
      <div class="risk-h">
        <label class="muted"><input type="checkbox" data-act-chk="risk-flag" ${r.위험논의여부 ? "checked" : ""}> 이번 회기에 위험 관련 대화가 있었음</label>
        <button class="add-card" data-act="add-card" data-section="위험발언">+ 직접 추가</button>
      </div>
      ${risks.map((c) => `
        <div class="risk-line">
          <button class="link" data-act="jump" data-id="${esc(c.발화 || "")}">${esc(c.발화 || "번호 없음")}</button>
          <span class="q">“${esc(c.text)}”</span>
          ${c.발화 && S.data.has_audio ? `<button class="listen" data-act="listen" data-id="${esc(c.발화)}">▶ 원문 듣기</button>` : ""}
          <button class="link" data-act="focus-card" data-key="${c.key}">항목 열기</button>
        </div>`).join("")}
      ${cands.length ? `<div class="grid">${cands.map(candHTML).join("")}</div>` : ""}
      ${!risks.length && !cands.length ? '<p class="muted">위험 발언이나 위험 단어가 발견되지 않았습니다.</p>' : ""}
    </div>`;
}

function foldHTML() {
  const i = S.info, goals = S.review.상담목표?.불러온목표 || [];
  const open = S.foldOpen ?? !(i.사례번호 && i.회기);
  const sum = [i.사례번호 ? `사례 ${i.사례번호}` : "사례번호 없음", i.회기 ? `${i.회기}회기` : "회기 없음",
               i.상담일시 || "", `상담목표 ${goals.length}개`, `지난 회기 ${(S.data.previous || []).length}개`].filter(Boolean).join(" · ");
  return `
    <details class="fold" ${open ? "open" : ""} id="fold">
      <summary><b>회기 정보 · 지난 회기 · 상담목표</b> <span class="muted">${esc(sum)}</span></summary>
      ${infoHTML()}
      <h2>지난 회기 기록</h2><div id="prev" class="prev">${prevHTML()}</div>
      ${goalHTML()}
    </details>`;
}

function statsHTML() {
  const sum = S.data.summary || { cards: 0, approved: 0, attention: 0 };
  const k = riskLevel();
  return `${k.lv || k.pend ? `<button class="link quiet" data-act="sec-open" data-sec="risk">위험도 ${k.name}</button>` : `<span>위험도 ${k.name}</span>`}`;
}

const DOC_ROWS = [["상담 내용", ["상담내용", "위험발언"]], ["상담자 의견", ["상담자의견"]], ["담당자 의견", ["담당자의견"]], ["비고", ["비고"]]];
const DOC_SECTIONS = DOC_ROWS.flatMap(([title, secs]) => secs.map((s) => [s, title]));
const PAPER_INFO = [["사례번호", "사례번호"], ["회기", "회기"], ["상담일시", "상담일시"], ["내담자", "내담자"], ["상담자", "상담자"], ["상담장소", "장소"], ["상담방법", "방법"], ["기록일", "기록일"]];

function docCards(sec) {
  const cards = S.review.cards.filter((c) => c.section === sec);
  const order = sec === "상담내용" ? TYPES : sec === "상담자의견" ? ELEMS : null;
  if (!order) return cards;
  const rank = (c) => (order.includes(sec === "상담내용" ? c.유형 : c.요소) ? order.indexOf(sec === "상담내용" ? c.유형 : c.요소) : order.length);
  return [...cards].sort((a, b) => rank(a) - rank(b));
}

const checkReason = (c) => c.확인필요 || (c.check_messages || [])[0] || c.check_status;
const docLineClass = (c) => ["doc-line", needsCheck(c) ? "chk" : "", flagged(c) && c.approved ? "ok" : "", c.deleted ? "del" : "", S.open.has(c.key) ? "open" : ""].join(" ");

function docNoteHTML(c) {
  const ids = evidenceIds(c);
  const pinned = S.evOpen.has(c.key);
  return `
    <div class="doc-note">
      ${needsCheck(c) ? `<span class="chk-text">${esc(checkReason(c))}</span>` : flagged(c) && c.approved ? `<span class="ok-text">✓ 확인함</span>` : ""}
      ${ids.length
        ? `<button class="link quiet ev-link ${pinned ? "on" : ""}" data-act="ev-toggle" data-key="${c.key}" data-peek="${c.key}" title="마우스를 올리면 근거 원문, 누르면 고정">근거 ${ids.length}${pinned ? " ▴" : ""}</button>`
        : `<span class="faint">근거 없음</span>`}
      <span class="doc-acts">
        <button class="link quiet" data-act="toggle" data-key="${c.key}">${S.open.has(c.key) ? "자세히 닫기" : "자세히"}</button>
        ${rwButton(c)}
        <button class="link quiet" data-act="delete" data-key="${c.key}">${c.deleted ? "되살리기" : "빼기"}</button>
        ${okBtn(c, "doc-ok")}
      </span>
    </div>`;
}

function docLineHTML(c) {
  const editor = c.section === "위험발언"
    ? `<div class="doc-quote">[위험 관련] 내담자가 ‘${esc(c.text)}’라고 말함.${c.확인요약 ? ` 상담자 확인: ${esc(c.확인요약)}` : ""}</div>`
    : `<textarea class="doc-text" data-doc="${c.key}" rows="1" ${c.deleted ? "disabled" : ""} placeholder="문장을 입력하세요" spellcheck="false">${esc(c.text)}</textarea>`;
  return `
    <div class="${docLineClass(c)}" data-key="${c.key}">
      <span class="doc-mark">-</span>
      <div class="doc-body">
        ${editor}
        ${rwSlot(c)}
        ${S.evOpen.has(c.key) ? `<div class="ev-pin">${evDetailHTML(c, true)}</div>` : ""}
        ${S.open.has(c.key) ? docDetailHTML(c) : ""}
      </div>
      ${docNoteHTML(c)}
    </div>`;
}

const PEEK_STOP = new Set(["내담자", "상담자", "말함", "보임", "것으로", "생각", "정도", "이야기", "있음", "없음", "했고", "하며", "함께"]);
const PARTICLE_TAIL = /(에서|으로|이라고|라고|하며|했고|했다|한다|하는|에게|까지|부터|처럼|은|는|이|가|을|를|에|로|과|와|도|만|의|함|음|임)$/;
function claimWords(c) {
  const src = [c.text, c.확인요약 || ""].join(" ");
  const ws = (src.match(/[가-힣0-9]{2,}/g) || []).map((w) => (w.length > 2 ? w.replace(PARTICLE_TAIL, "") : w))
    .filter((w) => w.length >= 2 && !PEEK_STOP.has(w));
  return [...new Set(ws)].sort((a, b) => b.length - a.length);
}
function markShared(text, words) {
  const h = esc(text);
  if (!words.length) return h;
  const re = new RegExp(words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"), "g");
  return h.replace(re, (m) => `<mark>${m}</mark>`);
}

function evDetailHTML(c, withContext) {
  const us = S.data.transcript.utterances;
  const idx = Object.fromEntries(us.map((u, i) => [u.id, i]));
  const ids = evidenceIds(c);
  const bad = ids.filter((id) => !(id in idx));
  const cited = new Set(ids.filter((id) => id in idx));
  const show = new Set();
  for (const id of cited) {
    const i = idx[id];
    show.add(i);
    if (withContext) { if (i > 0) show.add(i - 1); if (i + 1 < us.length) show.add(i + 1); }
  }
  const order = [...show].sort((a, b) => a - b);
  const words = claimWords(c);
  let prev = -2;
  const rows = order.map((i) => {
    const u = us[i];
    const gap = prev >= 0 && i > prev + 1 ? `<div class="evd-gap">⋯</div>` : "";
    prev = i;
    const isCited = cited.has(u.id);
    return `${gap}
      <div class="evd ${isCited ? "" : "ctx"} ${u.speaker === "상담자" ? "c" : "k"}">
        <button class="link evd-t" data-act="jump" data-id="${u.id}" title="축어록에서 보기">${fmt(u.start)}</button>
        <span class="evd-s">${esc(u.speaker)}</span>
        <span class="evd-x">${isCited ? markShared(u.text, words) : esc(u.text)}</span>
        ${isCited && S.data.has_audio ? `<button class="link quiet evd-play" data-act="listen" data-id="${u.id}" title="이 발화 듣기">▶</button>` : ""}
      </div>`;
  }).join("");
  const quotes = (c.mismatched_quotes || []).map((q) => `<div class="evd-warn">원문에 없는 인용: “${esc(q)}”</div>`).join("");
  return `
    <div class="evd-box">
      <div class="evd-h">근거 원문 ${cited.size}개${withContext ? " · 흐린 줄은 앞뒤 대화" : ""}
        ${withContext ? `<button class="link quiet evd-close" data-act="ev-toggle" data-key="${c.key}" title="닫기 (Esc)">닫기 ×</button>` : `<span class="evd-hint">누르면 고정</span>`}</div>
      ${rows || `<div class="muted">근거 발화가 없습니다</div>`}
      ${bad.length ? `<div class="evd-warn">축어록에 없는 번호: ${bad.map(esc).join(", ")}</div>` : ""}
      ${quotes}
    </div>`;
}

let peekShowT = null, peekHideT = null;
function hidePeek() { clearTimeout(peekShowT); clearTimeout(peekHideT); document.querySelector(".peek")?.remove(); }
function showPeek(trigger) {
  const key = trigger.dataset.peek;
  const c = cardByKey(key);
  const line = trigger.closest(".doc-line");
  if (!c || !line || S.evOpen.has(key)) return;
  document.querySelector(".peek")?.remove();
  const el = document.createElement("div");
  el.className = "peek";
  el.dataset.for = key;
  el.innerHTML = evDetailHTML(c, false);
  document.body.appendChild(el);
  const z = parseFloat(getComputedStyle(document.body).zoom) || 1;
  const body = $(".doc-body", line).getBoundingClientRect();
  const r = $(":scope > .doc-body > .doc-text, :scope > .doc-body > .doc-quote", line).getBoundingClientRect();
  el.style.width = Math.min(Math.max(body.width, 380), 640) / z + "px";
  el.style.left = body.left / z + "px";
  const h = el.getBoundingClientRect().height;
  const top = r.bottom + 6 + h < window.innerHeight || r.top - h - 6 < 0 ? r.bottom + 6 : r.top - h - 6;
  el.style.top = top / z + "px";
}
document.addEventListener("mouseover", (e) => {
  if (!S) return;
  const t = e.target.closest?.("[data-peek]");
  if (t) {
    clearTimeout(peekHideT);
    if (document.querySelector(`.peek[data-for="${t.dataset.peek}"]`)) return;
    clearTimeout(peekShowT);
    peekShowT = setTimeout(() => showPeek(t), 180);
    return;
  }
  if (e.target.closest?.(".peek")) clearTimeout(peekHideT);
});
document.addEventListener("mouseout", (e) => {
  const from = e.target.closest?.("[data-peek], .peek");
  if (!from) return;
  if (e.relatedTarget?.closest?.("[data-peek], .peek")) return;
  clearTimeout(peekShowT);
  peekHideT = setTimeout(hidePeek, 160);
});
window.addEventListener("scroll", hidePeek, { passive: true });

function evChipHTML(c, id, field, byId) {
  const u = byId[id];
  const snippet = u ? (u.text.length > 26 ? u.text.slice(0, 26) + "…" : u.text) : "축어록에 없는 번호";
  return `
    <span class="evc ${u ? "" : "bad"}">
      <button class="evc-b" data-act="jump" data-id="${esc(id)}" title="${u ? esc(u.text) : ""}">${u ? `<i>${fmt(u.start)}</i> ${esc(u.speaker)} · ` : `${esc(id)} · `}${esc(snippet)}</button>
      <button class="evc-x" data-act="rm-ev" data-key="${c.key}" data-field="${field}" data-id="${esc(id)}" title="근거에서 빼기">×</button>
    </span>`;
}

function docDetailHTML(c) {
  const k = c.key;
  const byId = Object.fromEntries(S.data.transcript.utterances.map((u) => [u.id, u]));
  const chips = (field) => {
    const ids = field === "확인발화" ? c.확인발화 || [] : c.evidence;
    const picking = S.select?.key === k && S.select.field === field;
    return `<div class="evcs">${ids.map((id) => evChipHTML(c, id, field, byId)).join("")}
      <button class="evc-add ${picking ? "on" : ""}" data-act="add-ev" data-key="${k}" data-field="${field}">${picking ? "축어록에서 고르는 중… (다 고르면 다시 누르기)" : "+ 근거 고르기"}</button></div>`;
  };
  const row = (label, body) => `<div class="dd-row"><div class="dd-l">${label}</div><div class="dd-v">${body}</div></div>`;
  const rows = [];
  if (c.section === "위험발언") {
    const u = byId[c.발화];
    rows.push(row("원문 인용", `<textarea data-f="text" data-key="${k}" rows="1" spellcheck="false">${esc(c.text)}</textarea>
      <div class="dd-sub">${u ? `<button class="link" data-act="jump" data-id="${u.id}">${fmt(u.start)} 축어록에서 보기</button>` : "발화 번호 없음"}
      ${u && S.data.has_audio ? `<button class="link" data-act="listen" data-id="${u.id}">▶ 원문 듣기</button>` : ""}</div>`));
    rows.push(row("상담자 확인 내용", `<textarea data-f="확인요약" data-key="${k}" rows="1" placeholder="의미, 사고·방법·의도·계획·과거 시도·보호 요인 확인 결과">${esc(c.확인요약 || "")}</textarea>`));
    rows.push(row("확인한 대화", chips("확인발화")));
  } else {
    let cls = "";
    if (c.section === "상담내용") cls = selectHTML("유형", TYPES, c.유형, k);
    if (c.section === "상담자의견") cls = `${selectHTML("요소", ELEMS, c.요소, k)}
      <label class="dd-chk" title="상담자의 추측·해석이면 체크"><input type="checkbox" data-f="가설" data-key="${k}" ${c.가설 ? "checked" : ""}> 가설(판단이 들어간 문장)</label>`;
    if (cls) rows.push(row("분류", `<div class="dd-inline">${cls}</div>`));
    rows.push(row("근거", chips("evidence")));
    if (c.section === "상담내용" && c.유형 === "개입반응")
      rows.push(row("개입 기법", `<div class="skills">${SKILLS.map((s) => `<button class="${c.개입분류.includes(s) ? "on" : ""}" data-act="skill" data-key="${k}" data-skill="${s}">${s}</button>`).join("")}</div>`));
  }
  rows.push(row("주제", `<input type="text" data-cls="주제" data-key="${k}" value="${esc(c.주제 || "")}" list="topic-list" placeholder="예: 직장 갈등">`));
  const checks = [...(c.check_messages || [])];
  if (c.확인필요 != null && c.확인필요 !== "" || checks.length) {
    rows.push(row("확인할 것", `
      ${c.확인필요 != null && c.확인필요 !== "" ? `<div class="dd-need"><input type="text" data-f="확인필요" data-key="${k}" value="${esc(c.확인필요)}"><button data-act="resolve" data-key="${k}">해결함</button></div>` : ""}
      ${checks.map((m) => `<div class="dd-msg">· ${esc(m)}</div>`).join("")}`));
  }
  const who = c.origin === "AI" ? "AI 초안" : c.origin === "키워드" ? "위험 단어로 추가" : "상담자 작성";
  return `
    <div class="dd" data-key="${k}">
      <div class="dd-h"><b>${esc(cardLabel(c))}</b><span>${who}${c.edited ? " · 고침" : ""}</span>
        <button class="link quiet dd-x" data-act="toggle" data-key="${k}" title="닫기 (Esc)">닫기 ×</button></div>
      ${rows.join("")}
    </div>`;
}

function paperSummaryHTML() {
  const live = liveCards();
  const chk = live.filter(needsCheck);
  const full = fullOpen();
  return `
    <div class="paper-sum">
      ${S.review.요약 ? `<button class="full-btn" data-act="full-toggle">${full ? "일지 접고 요약만 보기 ▴" : `일지 전체 보기 (${live.length}문장) ▾`}</button>` : `<span>일지 ${live.length}문장</span>`}
      ${chk.length ? `<button class="link chk-link" data-act="next-chk">확인할 문장 ${chk.length}개 ${full ? "→" : S.dg === "chk" ? "▴" : "▾"}</button>` : `<span class="ok-text">확인할 문장 없음</span>`}
          </div>`;
}

const DG_KINDS = [["목표", "목표 쪽 변화"], ["한일", "나눈 이야기"], ["이해", "상담자의 이해"], ["다음", "다음"]];
const liveCards = () => S.review.cards.filter((c) => !c.deleted && c.text.trim());
const fullOpen = () => S.full ?? !S.review.요약;

function digestStale(x) {
  const base = S.review.요약.바탕;
  return x.원문.some((k) => { const c = cardByKey(k); return !c || c.deleted || c.text !== base[k]; });
}
function digestRest() {
  const d = S.review.요약;
  const used = new Set(d.줄.flatMap((x) => x.원문)), held = new Set(d.제외);
  const isRisk = (c) => c.section === "위험발언" || held.has(c.key);
  const left = liveCards().filter((c) => !used.has(c.key));
  return { risk: left.filter(isRisk), rest: left.filter((c) => !isRisk(c)) };
}
const docOrder = (cards) => DOC_ROWS.flatMap(([, secs]) => secs.flatMap(docCards)).filter((c) => cards.includes(c));

function dgRowHTML(id, text, cards, cls = "") {
  const open = !fullOpen() && S.dg === id;
  return `
    <div class="dg-row ${cls} ${open ? "open" : ""}">
      <button class="dg-line" data-act="dg-open" data-dg="${id}" aria-expanded="${open}">
        <span class="dg-x">${text}</span><span class="dg-flag" data-flag="${id}">${dgFlag(id)}</span><span class="dg-n">일지 ${cards.length}문장 ${open ? "▴" : "▾"}</span></button>
      ${open ? `<div class="dg-src">${docOrder(cards).map(docLineHTML).join("")}</div>` : ""}
    </div>`;
}
const goalList = () => (S.review.상담목표?.불러온목표 || []).map((x) => x.trim()).filter(Boolean);
const aiGoal = (text) => (S.review.상담목표?.AI목표 || []).find((g) => g.목표 === text.trim());
function goalLinesHTML() {
  return (S.review.상담목표?.불러온목표 || []).map((g, i) => `
    <div class="doc-line goal"><span class="doc-mark">-</span><div class="doc-body">
      <textarea class="doc-text" data-goal="${i}" rows="1" spellcheck="false" placeholder="목표를 입력하세요">${esc(g)}</textarea></div>
      <div class="doc-note">${goalNoteHTML(g, i)}</div>
    </div>`).join("");
}
function goalNoteHTML(g, i) {
  const a = aiGoal(g);
  const src = a ? a.바탕.map(cardByKey).filter((c) => c && !c.deleted) : [];
  return `${src.length ? `<span class="faint" title="${esc(src.map((c) => "- " + c.text).join("\n"))}">바탕 문장 ${src.length}</span>` : ""}
    <span class="doc-acts"><button class="link quiet" data-act="goal-del" data-i="${i}">빼기</button></span>`;
}
function goalRowHTML() {
  const gs = goalList(), open = !fullOpen() && S.dg === "goal";
  return `<div class="dg-g"><div class="dg-k">상담목표</div><div class="dg-v">
    <div class="dg-row ${open ? "open" : ""}">
      <button class="dg-line" data-act="dg-open" data-dg="goal" aria-expanded="${open}"><span class="dg-x">${gs.map((g) => `<span class="dg-goal">${esc(g)}</span>`).join("") || `<span class="faint">아직 없습니다</span>`}</span>
        <span class="dg-flag"></span><span class="dg-n">${gs.length ? `${gs.length}개 ` : ""}${open ? "▴" : "▾"}</span></button>
      ${open ? `<div class="dg-src">${goalLinesHTML()}<button class="doc-add" data-act="goal-add-inline">+ 목표 추가</button></div>` : ""}
    </div></div></div>`;
}
function dgFlag(id) {
  const x = S.review.요약?.줄[Number(id)];
  if (!x) return "";
  if (digestStale(x)) return "원문이 바뀜";
  return x.원문.some((k) => needsCheck(cardByKey(k))) ? "확인할 문장 있음" : "";
}

function digestHTML() {
  const d = S.review.요약;
  if (S.dgBusy && !d) return `<div class="dg"><p class="dg-empty"><span class="spinner"></span>일지를 읽고 요약하는 중입니다…</p></div>`;
  const err = S.dgErr ? `<div class="error">요약을 만들지 못했습니다: ${esc(S.dgErr)}</div>` : "";
  const a = S.data.ai;
  if (a.consent && !maskReady() && liveCards().length && (!d || digestOld())) return `<div class="dg">${maskAskHTML()}</div>`;
  const blocked = !a.consent ? "AI 처리 동의가 기록되어 있지 않아 요약을 만들 수 없습니다." : !a.key_set ? "아직 AI가 연결되지 않아 요약을 만들 수 없습니다." : "";
  if (!d) {
    if (!liveCards().length) return "";
    return `<div class="dg">${err}<p class="dg-empty">${blocked || "아직 요약이 없습니다."}
      ${blocked ? "" : `<button class="primary" data-act="make-digest">${S.dgErr ? "다시 시도" : "요약 만들기"}</button>`}</p></div>`;
  }
  const { risk, rest } = digestRest();
  const lines = d.줄.map((x, i) => ({ ...x, i }));
  const stale = digestOld();
  return `
    <div class="dg">
      ${err}
      ${d.핵심 ? `<p class="dg-core">${esc(d.핵심)}</p>` : ""}
      ${goalRowHTML()}
      ${DG_KINDS.map(([k, title]) => {
        const xs = lines.filter((x) => x.갈래 === k);
        return xs.length ? `<div class="dg-g"><div class="dg-k">${title}</div><div class="dg-v">${xs.map((x) => dgRowHTML(String(x.i), esc(x.문장), x.원문.map(cardByKey).filter(Boolean))).join("")}</div></div>` : "";
      }).join("")}
      ${risk.length ? `<div class="dg-g"><div class="dg-k">위험</div><div class="dg-v">${dgRowHTML("risk", `위험도 ${esc(riskLevel().name)} · 요약하지 않으니 원문으로 확인하세요`, risk)}</div></div>` : ""}
      ${rest.length ? `<div class="dg-g"><div class="dg-k">그 밖에</div><div class="dg-v">${dgRowHTML("rest", "위 요약에 안 들어간 문장", rest, "quiet")}</div></div>` : ""}
      ${S.dgBusy ? `<div class="dg-stale"><span class="spinner"></span> 바뀐 일지로 다시 요약하는 중입니다…</div>` : ""}
      <div class="dg-stale" ${stale && !S.dgBusy ? "" : "hidden"}>요약한 뒤 일지가 바뀌었습니다. <button class="link" data-act="make-digest" ${blocked ? `disabled title="${esc(blocked)}"` : ""}>다시 요약</button></div>
    </div>`;
}

function refreshDigestFlags() {
  if (!S.review?.요약) return;
  document.querySelectorAll(".dg-flag[data-flag]").forEach((el) => { el.textContent = dgFlag(el.dataset.flag); });
  const el = $(".dg-stale");
  if (el && digestOld()) el.hidden = false;
}

function digestOld() {
  const d = S.review.요약;
  if (d.목표 && JSON.stringify(d.목표) !== JSON.stringify(goalList())) return true;
  return d.줄.some(digestStale) || digestRest().rest.some((c) => !(c.key in d.바탕));
}

function autoDigest() {
  if (!S?.review || S.dgBusy || S.dgErr || S.data.file_missing || !S.data.ai.consent || !S.data.ai.key_set || !maskReady()) return;
  if (!liveCards().some((c) => c.section !== "위험발언")) return;
  if (!S.review.요약 || digestOld()) makeDigest();
}

function keepOpenLine(next) {
  const x = S.review.요약?.줄[Number(S.dg)];
  if (S.dg == null || !x || !next) return;
  const i = next.줄.findIndex((y) => y.원문.includes(x.원문[0]));
  S.dg = i >= 0 ? String(i) : "rest";
}

const isTyping = () => !!document.activeElement?.matches?.("#app textarea, #app input[type=text]");

async function makeDigest() {
  const me = S;
  S.dgBusy = true; S.dgErr = null; render();
  try {
    if (S.review.요약) await save(false);
    if (S !== me) return;
    const data = await api("POST", `/api/sessions/${me.data.id}/digest`);
    while (S === me && isTyping()) await new Promise((r) => setTimeout(r, 400));
    if (S !== me) return;
    keepOpenLine(data.review.요약);
    if (!goalList().length && !S.review.상담목표.AI목표) S.review.상담목표 = data.review.상담목표;
    S.review.요약 = data.review.요약;
  } catch (e) {
    if (S !== me || reloadIfChanged(e)) return;
    S.dgErr = e.message;
  }
  S.dgBusy = false;
  render();
}

function glanceMissed() {
  const r = S.review, live = r.cards.filter((c) => !c.deleted);
  const out = [];
  const gaps = findGaps().filter((g) => !g.done);
  if (gaps.length) out.push({ key: "gaps", html: `<button class="link gl-btn ${S.showGaps ? "on" : ""}" data-act="paper-gaps">일지에 안 쓰인 대화 ${gaps.length}곳 ${S.showGaps ? "▴" : "▾"}</button>` });
  const last = (S.data.previous || []).slice(-1)[0];
  const lastTasks = last ? [...last.tasks, ...last.plans] : [];
  if (lastTasks.length && !live.some((c) => c.section === "상담내용" && c.유형 === "회기간변화"))
    out.push({ key: "prev", html: `<span title="${esc(lastTasks.join(" / "))}">지난 회기 과제·계획(${lastTasks.length}개)을 다룬 문장이 없음</span>` });
  const cands = r.risk_candidates.filter((x) => x.state === "대기").length;
  if (cands) out.push({ key: "risk", html: `<button class="link gl-btn" data-act="sec-open" data-sec="risk">확인 안 한 위험 단어 ${cands}개</button>` });
  return { out, gaps };
}

function paperGapHTML(g) {
  const open = S.open.has("gap:" + g.id);
  const client = g.utts.filter((u) => u.speaker !== "상담자");
  const first = (client[0] || g.utts[0]).text;
  return `
    <div class="pg ${open ? "open" : ""}">
      <button class="pg-h" data-act="toggle" data-key="gap:${g.id}">
        <i>${fmt(g.start)}~${fmt(g.end)}</i><span>“${esc(first.length > 40 ? first.slice(0, 40) + "…" : first)}”</span><em>발화 ${g.utts.length}개 ${open ? "▴" : "▾"}</em></button>
      ${open ? `<div class="pg-b">
        ${g.utts.map((u) => `<div class="evd ${u.speaker === "상담자" ? "c" : "k"}"><button class="link evd-t" data-act="jump" data-id="${u.id}">${fmt(u.start)}</button><span class="evd-s">${esc(u.speaker)}</span><span class="evd-x">${esc(u.text)}</span></div>`).join("")}
        <div class="pg-acts"><button data-act="gap-ok" data-id="${g.id}">일지에 쓸 내용 없음</button>
          <button class="primary" data-act="gap-add" data-id="${g.id}">이 대화로 상담 내용 문장 만들기</button></div>
      </div>` : ""}
    </div>`;
}

function glanceHTML() {
  const { out, gaps } = glanceMissed();
  if (!out.length) return "";
  return `
    <div class="missed"><span class="dg-k">놓쳤을 수 있는 것</span>${out.map((x) => `<span class="ms-i">${x.html}</span>`).join("")}</div>
    ${S.showGaps && gaps.length ? `<div class="pgs"><div class="pgs-h">어느 문장의 근거로도 쓰이지 않은 대화입니다. 일지에 쓸 내용이 있는지 확인하세요.</div>${gaps.map(paperGapHTML).join("")}</div>` : ""}`;
}

function infoLineHTML() {
  const i = S.info;
  const have = [i.내담자, i.회기 && (/회기/.test(i.회기) ? i.회기 : `${i.회기}회기`), i.상담일시, i.상담방법].filter(Boolean).join(" · ");
  const miss = PAPER_INFO.filter(([k]) => !String(i[k] || "").trim()).map(([, label]) => label);
  return `<button class="link quiet paper-il" data-act="full-info">${esc(have)}${miss.length ? `<span class="chk-text">${have ? " · " : ""}빈 칸: ${miss.join(", ")}</span>` : ""}</button>`;
}

function docHTML() {
  const goals = S.review.상담목표?.불러온목표 || [];
  const prevGoals = [...(S.data.previous || [])].reverse().find((p) => p.goals.length)?.goals || [];
  const canLoad = prevGoals.length && JSON.stringify(prevGoals) !== JSON.stringify(goals);
  const goalLines = goalLinesHTML();
  const row = (title, body) => `
    <div class="paper-row"><div class="pr-label">${title}</div><div class="pr-body">${body}</div></div>`;
  const rows = DOC_ROWS.map(([title, secs]) => {
    const cards = secs.flatMap(docCards);
    const main = secs[0];
    return row(title, `
      <section class="doc-sec" data-sec="${main}">
        ${cards.map(docLineHTML).join("") || `<p class="doc-empty">비어 있음</p>`}
        <button class="doc-add" data-act="doc-add" data-section="${main}">+ 문장 추가</button>
      </section>`);
  }).join("");
  const info = PAPER_INFO.map(([k, label]) => `
    <label class="pi"><span>${label}${autoMark(k)}</span><input type="text" data-info="${k}" value="${esc(S.info[k])}" placeholder="—" spellcheck="false"></label>`).join("");
  return `
    <div class="doc paper">
      <div class="paper-head">
        <div class="paper-title">상담일지</div>
        ${infoLineHTML()}
        ${autoLineHTML()}
        ${digestHTML()}
        ${noteBoxHTML()}
        ${glanceHTML()}
        ${sayHTML()}
        ${paperSummaryHTML()}
        ${!fullOpen() && S.dg === "chk" ? `<div class="dg-src chk-src">${docOrder(liveCards().filter(needsCheck)).map(docLineHTML).join("") || `<p class="doc-empty">모두 확인했습니다</p>`}</div>` : ""}
      </div>
      <datalist id="topic-list">${[...new Set(S.review.cards.map((c) => c.주제).filter(Boolean))].map((x) => `<option value="${esc(x)}">`).join("")}</datalist>
      ${!fullOpen() ? "" : `<div class="paper-info">${info}</div>
      ${row("상담목표", `<section class="doc-sec">${goalLines || `<p class="doc-empty">비어 있음</p>`}
        <button class="doc-add" data-act="goal-add-inline">+ 목표 추가</button>
        ${canLoad ? `<button class="doc-add" data-act="goal-load">지난 회기 목표 불러오기</button>` : ""}</section>`)}
      ${rows}`}
    </div>`;
}

function riskLevel() {
  const r = S.review;
  const live = r.cards.filter((c) => !c.deleted);
  const risks = live.filter((c) => c.section === "위험발언").length;
  const pend = r.risk_candidates.filter((x) => x.state === "대기").length;
  const judge = (live.find((c) => c.section === "상담자의견" && c.요소 === "위험성판단")?.text || "");
  if (!risks && !pend) return { lv: 0, name: "없음", risks, pend };
  if (/높|심각|긴급|즉각/.test(judge)) return { lv: 3, name: "높음", risks, pend };
  if (/중간|주의|중등/.test(judge)) return { lv: 2, name: "주의", risks, pend };
  if (/낮/.test(judge) && !pend) return { lv: 1, name: "낮음", risks, pend };
  return { lv: 2, name: "확인 필요", risks, pend };
}

function riskMeterHTML() {
  const k = riskLevel();
  return `
    <button class="risk-meter lv-${k.lv}" data-act="sec-open" data-sec="${k.risks || k.pend ? "risk" : "content"}">
      <span class="rm-l">위험도</span>
      <span class="rm-v">${k.name}</span>
      <span class="rm-bars">${[1, 2, 3].map((i) => `<i class="${k.lv >= i ? "on" : ""}"></i>`).join("")}</span>
    </button>`;
}

const TF_COLORS = 5;
function topicFlowHTML() {
  const us = S.data.transcript.utterances;
  if (!us.length) return "";
  const total = Math.max(...us.map((u) => u.end), 1);
  const starts = utterStart();
  const pts = S.review.cards
    .filter((c) => !c.deleted && c.주제 && c.section !== "상담자의견" && c.section !== "담당자의견")
    .map((c) => ({ t: cardTime(c, starts), topic: c.주제 }))
    .filter((p) => p.t != null).sort((a, b) => a.t - b.t);
  if (!pts.length) return "";
  const runs = [];
  for (const p of pts) if (runs[runs.length - 1]?.topic !== p.topic) runs.push({ ...p });
  runs[0].t = 0;
  const segs = runs.map((x, i) => ({ ...x, end: i + 1 < runs.length ? runs[i + 1].t : total }));
  return `
    <div class="tf">
      <div class="tf-line">${segs.map((s, i) => `<i class="${i % 2 ? "b" : "a"}" style="flex:${Math.max(s.end - s.t, total * 0.01)} 1 0" title="${esc(s.topic)} · ${fmt(s.t)}~${fmt(s.end)}"></i>`).join("")}</div>
      <div class="tf-labels">${segs.map((s) => `<button class="tf-l" data-act="topic-open" data-topic="${esc(s.topic)}"><span>${fmt(s.t)}</span>${esc(s.topic)}</button>`).join("")}</div>
    </div>`;
}

function secHTML(key, title, summary, tone, body) {
  const open = S.sec.has(key);
  return `
    <section class="sec ${tone} ${open ? "open" : ""}" id="sec-${key}">
      <button class="sec-h" data-act="sec" data-sec="${key}">
        <span class="sec-t">${title}</span><span class="sec-s">${esc(summary)}</span><span class="chev">${open ? "접기" : "열기"}</span>
      </button>
      ${open ? `<div class="sec-b">${body()}</div>` : ""}
    </section>`;
}

function noticesHTML() {
  const n = [];
  if (S.data.draft_source === "예시") n.push(`<div class="notice">화면 확인용 <b>가상 예시 초안</b>입니다. AI가 쓴 것이 아닙니다.</div>`);
  if (S.data.imported) n.push(`<div class="notice ok">한글에서 고친 일지 내용을 불러왔습니다 (바뀐 곳 ${S.data.imported}개).</div>`);
  if (S.exported) n.push(`<div class="notice ok">다른 양식으로도 저장했습니다: <b>${esc(S.exported.filename.split("/").pop())}</b>
      <button class="link" data-act="open-exported">한글로 열기</button><button class="link" data-act="close-exported">닫기</button></div>`);
  if (recordingHTML()) n.push(recordingHTML());
  if (oneVoice()) n.push(`<div class="error">${ONE_VOICE_MSG}</div>`);
  if (S.tplError) n.push(`<div class="error">양식 오류: ${esc(S.tplError)}</div>`);
  return n.join("");
}

function reviewHTML() {
  const r = S.review, i = S.info;
  const live = r.cards.filter((c) => !c.deleted);
  const risks = live.filter((c) => c.section === "위험발언");
  const cands = r.risk_candidates.filter((x) => x.state === "대기");
  const sum = S.data.summary || { approved: 0, attention: 0 };
  const goals = r.상담목표?.불러온목표 || [];
  if (!S.sec) S.sec = new Set(); // 처음에는 모두 접는다 (위험은 요약의 '위험도'로만 보이고, 발언은 열어야 보인다)
  const lv = riskLevel();
  const riskSum = `위험도 ${lv.name} · 위험 발언 ${risks.length}건${cands.length ? ` · 확인 안 한 단어 ${cands.length}개` : ""}`;
  return `
    ${noticesHTML()}
    <section class="ov">
      <div class="ov-row"><span class="ov-info">회기 흐름</span><span class="ov-stat" id="stats">${statsHTML()}</span></div>
      ${topicFlowHTML()}
    </section>
    ${docHTML()}
    <div class="more">
    ${risks.length || cands.length ? secHTML("risk", "위험 확인", riskSum, "", riskStripHTML) : ""}
    ${secHTML("content", "근거로 다시 보기", "시간순 · 주제별 · 빠진 구간", "", contentHTML)}
    </div>
    <div style="height:40px"></div>`;
}

function infoBodyHTML() {
  return `${infoHTML()}<h2>지난 회기 기록</h2><div id="prev" class="prev">${prevHTML()}</div>`;
}

function wordTodo(t) {
  if (t.resolved) return null;
  const m = t.text.match(/^낱말 (뜻|저장):\s*[‘'"“](.+?)[’'"”]\s*[—–-]?\s*(.*)$/);
  if (!m) return null;
  const saved = m[1] === "저장"; m.splice(1, 1);
  const ids = (m[2].match(/\(([^)]*U\d{3,}[^)]*)\)\s*$/) || ["", ""])[1].match(/U\d{3,}/g) || [];
  const g = m[2].replace(/\s*\([^)]*U\d{3,}[^)]*\)\s*$/, "");
  return { word: m[1], ids, saved, guess: /^모름|짐작되지|알 수 없/.test(g) ? "" : g.replace(/(으)?로\s*(짐작|추정|보)[가-힣]*\.?$/, "").trim() };
}
function wordContextHTML(w) {
  const lines = w.ids.slice(0, 2).map((id) => [id, textOf(id)]).filter(([, x]) => x);
  if (!lines.length) return "";
  return `<div class="muted small word-ctx">${lines.map(([id, x]) => {
    const i = x.indexOf(w.word), s = i < 0 ? 0 : Math.max(0, i - 25);
    return `<div>${id} “${s ? "…" : ""}${esc(x.slice(s, s + 70))}${x.length > s + 70 ? "…" : ""}”</div>`;
  }).join("")}</div>`;
}
function askHTML(t, i) {
  const w = wordTodo(t);
  if (w && w.saved) return `
    <div class="ask-row">
      <div class="ask-q">‘${esc(w.word)}’ = ${esc(w.guess)} 으로 저장했습니다. 틀렸을 때만 고쳐 주세요.</div>
      <span class="word-ask"><input type="text" data-word-i="${i}" value="${esc(w.guess)}"><button data-act="word-save" data-i="${i}">고치기</button>
        <button data-act="todo-done" data-i="${i}">맞음</button></span>
      ${wordContextHTML(w)}
    </div>`;
  if (w) return `
    <div class="ask-row">
      <div class="ask-q">‘${esc(w.word)}’가 누구·무엇인지 알려 주세요. 다음 녹음과 일지부터 이 뜻으로 씁니다.</div>
      <span class="word-ask"><input type="text" data-word-i="${i}" placeholder="예: 키우는 고양이" value="${esc(w.guess)}"><button data-act="word-save" data-i="${i}">저장</button>
        <button class="link quiet" data-act="todo-del" data-i="${i}">모름 · 빼기</button></span>
      ${wordContextHTML(w)}
    </div>`;
  const m = t.text.match(/^(U\d{3,})\s*[:：]\s*(.*)$/);
  return `
    <div class="ask-row">
      <div class="ask-q">${esc(m ? m[2] : t.text)}</div>
      <div class="ask-answer">
        <input type="text" data-ask-i="${i}" placeholder="답을 적으면 일지에 문장으로 들어갑니다 (예: 상담 중 두 번 눈물을 보임)">
        <select data-ask-sec="${i}" title="일지의 어느 칸에 넣을까요">
          <option value="상담자의견">상담자 의견에</option><option value="상담내용">상담 내용에</option></select>
        <button data-act="ask-answer" data-i="${i}">일지에 넣기</button>
      </div>
      <span class="ask-acts">${m ? `<button class="link" data-act="jump" data-id="${m[1]}">그 대화 보기</button>` : ""}
        <button class="link quiet" data-act="todo-done" data-i="${i}">답할 것 없음</button>
        <button class="link quiet" data-act="todo-del" data-i="${i}">빼기</button></span>
    </div>`;
}

document.addEventListener("keydown", (e) => {
  if (S && e.target.dataset?.askI != null && e.key === "Enter" && !e.isComposing) { e.preventDefault(); answerAsk(Number(e.target.dataset.askI)); }
});
async function answerAsk(i) {
  const inp = document.querySelector(`[data-ask-i="${i}"]`);
  const text = (inp?.value || "").trim();
  if (!text) { inp?.focus(); return; }
  const sec = document.querySelector(`[data-ask-sec="${i}"]`)?.value || "상담자의견";
  const t = S.review.확인필요_목록[i];
  const ids = (t.text.match(/U\d{3,}/g) || []);
  S.review.cards.push({ ...newCard(sec), text, evidence: ids });
  t.resolved = true;
  render();
  await save();
  setSaveState(`일지의 ${sec === "상담내용" ? "상담 내용" : "상담자 의견"}에 넣었습니다 ✓`);
}

function noteBoxHTML() {
  const asks = S.review.확인필요_목록.map((t, i) => [t, i]).filter(([t]) => !t.resolved);
  return `
    <div class="nb">
      <div class="dg-g"><div class="dg-k">다음 상담</div><div class="dg-v nb-next">
        <input type="text" id="next-meet" value="${esc(S.review.다음상담 || "")}" placeholder="예: 12월 26일 (금) 오후 4시" spellcheck="false">
        <button class="link quiet" data-act="next-week">일주일 뒤로</button></div></div>
      <div class="dg-g"><div class="dg-k">메모</div><div class="dg-v">
        <textarea id="memo" rows="1" placeholder="나만 보는 메모 (일지 파일에는 들어가지 않습니다)">${esc(S.memo)}</textarea></div></div>
      ${asks.length ? `<div class="dg-g"><div class="dg-k">AI가 묻는 것</div><div class="dg-v">
        <div class="muted small">녹음만으로는 알 수 없어서 AI가 상담자에게 묻는 것입니다. 답을 적고 '일지에 넣기'(또는 Enter)를 누르면 일지 문장이 됩니다. 필요 없으면 '빼기'를 누르세요.</div>
        ${asks.map(([t, i]) => askHTML(t, i)).join("")}</div></div>` : ""}
    </div>`;
}

function nextWeekText() {
  const src = String(S.info.상담일시 || "");
  const d = src.match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/);
  const base = d ? new Date(Number(d[1]), Number(d[2]) - 1, Number(d[3])) : new Date();
  base.setDate(base.getDate() + 7);
  const t = src.replace(d ? d[0] : "", "").match(/(\d{1,2}):(\d{2})/);
  const day = "일월화수목금토"[base.getDay()];
  return `${base.getFullYear()}년 ${base.getMonth() + 1}월 ${base.getDate()}일 (${day})${t ? ` ${t[1]}:${t[2]}` : ""}`;
}
function contentHTML() {
  const r = S.review;
  const view = currentView();
  const groups = buildGroups(view);
  const topics = [...new Set(r.cards.map((c) => c.주제).filter(Boolean))];
  const doneGaps = (r.빠진구간_확인 || []).length;
  return `
    <div id="warnings">${warningsHTML()}</div>
    <div class="views">
      <div class="tabs">${VIEWS.map(([k, name, tip]) => `<button class="${k === view ? "on" : ""}" data-act="view" data-view="${k}" title="${esc(tip)}">${name}</button>`).join("")}</div>
      <button class="link" data-act="open-all">${S.open.size ? "모두 접기" : "모두 펼치기"}</button>
      ${view === "time" ? `<button class="link" data-act="gaps">${S.showGaps ? "빠진 구간 숨기기" : `빠진 구간 보기 (${findGaps().filter((g) => !g.done).length})`}</button>` : ""}
          </div>
    <div class="legend">${STATUS_ORDER.map((s) => `<span title="${esc(ROW_STATUS[s][1])}"><i class="st-${s}"></i>${ROW_STATUS[s][0]}</span>`).join("")}
      ${doneGaps ? `<span class="muted">· ‘내용 없음’으로 확인한 빠진 구간 ${doneGaps}개 <button class="link" data-act="gap-reset">다시 보기</button></span>` : ""}</div>
    <datalist id="topic-list">${topics.map((x) => `<option value="${esc(x)}">`).join("")}</datalist>
    ${groups.map(groupHTML).join("")}`;
}

const INFO_FIELDS = [
  ["사례번호", "예: 2026-031"], ["회기", "예: 3"], ["상담일시", "예: 2026-12-03 19:00~19:50"], ["기록일", ""],
  ["내담자", "이름 또는 가명"], ["상담자", ""], ["상담장소", "예: 상담실 2"], ["상담방법", "예: 대면 / 전화 / 화상"],
];

function infoHTML() {
  return `
    <h2>회기 정보</h2>
    <div class="info-grid">
      ${INFO_FIELDS.map(([k, ph]) => `<label><span>${k}${autoMark(k)}</span><input type="text" data-info="${k}" value="${esc(S.info[k])}" placeholder="${esc(ph)}"></label>`).join("")}
    </div>`;
}

let infoTimer = null;
let infoFlush = null;
function queueInfoSave() {
  setSaveState("저장 대기…");
  clearTimeout(infoTimer);
  const me = S;
  infoFlush = async () => {
    clearTimeout(infoTimer); infoTimer = null; infoFlush = null;
    try {
      const data = await api("PUT", `/api/sessions/${me.data.id}/info`, me.info);
      if (S !== me) return;
      S.data.previous = data.previous;
      const moved = data.file !== S.data.file;
      Object.assign(S.data, { ai: data.ai, file: data.file, file_name: data.file_name, file_folder: data.file_folder, file_missing: data.file_missing });
      if (moved) { const f = $("#file-name"); if (f) f.outerHTML = fileNameHTML(); }
      if (data.info && data.info.회기 !== S.info.회기) {
        S.info.회기 = data.info.회기;
        document.querySelectorAll('[data-info="회기"]').forEach((el) => { if (el !== document.activeElement) el.value = data.info.회기; });
      }
      const p = $("#prev");
      if (p) p.innerHTML = prevHTML();
      setSaveState("저장됨 ✓");
    } catch (e) { if (S === me && !reloadIfChanged(e)) setSaveState("저장 실패: " + e.message, true); }
  };
  infoTimer = setTimeout(infoFlush, 600);
}

function flushPending() {
  if (!S) return;
  if (document.activeElement?.dataset?.info === "사례번호") document.activeElement.blur();
  if (saveTimer) save(false);
  if (infoFlush) infoFlush();
}
window.addEventListener("pagehide", flushPending);

function prevHTML() {
  const prev = S.data.previous || [];
  if (!S.info.사례번호 || !S.info.회기)
    return `<p class="muted">사례번호와 회기를 입력하면 같은 사례의 지난 회기 기록이 여기에 나타납니다.</p>`;
  if (!prev.length)
    return `<p class="muted">사례번호 ‘${esc(S.info.사례번호)}’의 지난 회기 기록이 없습니다. (첫 회기이거나, 지난 회기에 사례번호·회기가 입력되지 않았습니다)</p>`;
  const last = prev[prev.length - 1];
  const goals = [...prev].reverse().find((p) => p.goals.length)?.goals || [];
  const list = (arr) => (arr.length ? `<ul>${arr.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : '<p class="muted">없음</p>');
  const risks = prev.flatMap((p) => p.risks.map((r) => `${p.회기}회기: ${r}`));
  return `
    <div class="prev-grid">
      <div><div class="label">불러온 회기</div>${prev.map((p) => `<a href="#/s/${p.id}" class="pill">${p.회기}회기${p.상담일시 ? " · " + esc(p.상담일시) : ""}</a>`).join(" ")}</div>
      <div><div class="label">상담목표 (가장 최근)</div>${list(goals)}</div>
      <div><div class="label">직전 회기(${last.회기}회기) 과제·계획</div>${list([...last.tasks, ...last.plans])}</div>
      <div><div class="label" style="color:#b42318">이전 위험 관련 기록</div>${list(risks)}</div>
    </div>`;
}

function goalHTML() {
  const g = S.review.상담목표 || {};
  const goals = g.불러온목표 || [];
  const done = new Set(g.이번회기_다룬목표 || []);
  const prevGoals = [...(S.data.previous || [])].reverse().find((p) => p.goals.length)?.goals || [];
  const canLoad = prevGoals.length && JSON.stringify(prevGoals) !== JSON.stringify(goals);
  return `
    <h2>상담 목표 ${canLoad ? `<button class="add-card" data-act="goal-load">지난 회기 목표 불러오기</button>` : ""}</h2>
    <div class="todo">
      ${goals.map((x, i) => `
        <div class="todo-row">
          <label class="muted" title="이번 회기에 다룬 목표면 체크"><input type="checkbox" data-act-chk="goal-done" data-i="${i}" ${done.has(i) ? "checked" : ""}> 이번 회기에 다룸</label>
          <input type="text" data-goal="${i}" value="${esc(x)}" style="flex:1">
          <button data-act="goal-del" data-i="${i}">삭제</button>
        </div>`).join("") || '<p class="muted">상담목표가 없습니다. 아래에 입력하면 다음 회기에 자동으로 이어집니다.</p>'}
      <div class="todo-row"><input type="text" id="goal-new" placeholder="상담목표 추가 (예: 직장 내 갈등 상황의 불안을 8점에서 4점 이하로 줄인다)" style="flex:1"><button data-act="goal-add">추가</button></div>
      ${g.목표수정_제안 ? `<p><b>AI의 목표 수정 제안:</b> ${esc(g.목표수정_제안)}</p>` : ""}
    </div>`;
}

function flowHTML() {
  const us = S.data.transcript.utterances;
  if (!us.length) return "";
  const total = Math.max(...us.map((u) => u.end), 1);
  const start = Object.fromEntries(us.map((u) => [u.id, u.start]));
  const segs = S.review.cards
    .filter((c) => c.section === "상담내용" && !c.deleted && c.evidence.some((e) => e in start))
    .map((c) => {
      const ts = c.evidence.filter((e) => e in start).map((e) => start[e]);
      const a = Math.min(...ts), b = Math.max(...ts);
      const left = (a / total) * 100, width = Math.max(((b - a) / total) * 100, 1.2);
      return `<div class="seg st-${rowStatus(c)}" style="left:${left}%;width:${width}%" data-act="focus-card" data-key="${c.key}" title="${esc(c.주제 || c.유형 || "")} ${fmt(a)}"></div>`;
    });
  const ticks = S.review.cards
    .filter((c) => c.section === "위험발언" && !c.deleted && c.발화 in start)
    .map((c) => `<div class="tick" style="left:${(start[c.발화] / total) * 100}%" data-act="jump" data-id="${c.발화}" title="위험 발언 ${fmt(start[c.발화])}"></div>`);
  const gaps = findGaps().filter((g) => !g.done)
    .map((g) => `<div class="seg st-gap" style="left:${(g.start / total) * 100}%;width:${Math.max(((g.end - g.start) / total) * 100, 1)}%" title="빠진 구간 ${fmt(g.start)}~${fmt(g.end)}"></div>`);
  return `
    <div class="flow-h"><b>회기 흐름</b> <span class="muted">0:00 ~ ${fmt(total)}</span></div>
    <div class="flow">${gaps.join("")}${segs.join("")}${ticks.join("")}</div>`;
}

function cardClass(c) {
  return ["card", "st-" + STATUS_CLS[statusOf(c)], c.section === "위험발언" ? "risk" : "", flagged(c) && c.approved ? "approved" : "",
          c.deleted ? "deleted" : "", S.select?.key === c.key ? "selecting" : "", S.focusKey === c.key ? "focus" : ""].join(" ");
}

function statusHTML(c) {
  const st = statusOf(c);
  let h = `<span class="badge b-${STATUS_CLS[st]}">${esc(st)}</span>`;
  if (flagged(c) && c.approved) h += ` <span class="badge b-approved">✓ 확인함</span>`;
  for (const m of c.check_messages || []) h += `<div class="msg">· ${esc(m)}</div>`;
  for (const q of c.mismatched_quotes || []) h += `<div class="msg q">· 원문에 없는 인용: “${esc(q)}”</div>`;
  return h;
}

function chipsHTML(c, field) {
  const ids = field === "확인발화" ? c.확인발화 : c.evidence;
  const valid = new Set(S.data.transcript.utterances.map((u) => u.id));
  return ids.map((id) => `
    <span class="chip ${valid.has(id) ? "" : "bad"}" title="${valid.has(id) ? "누르면 축어록의 해당 발화로 이동" : "축어록에 없는 번호"}">
      <button data-act="jump" data-id="${esc(id)}">${esc(id)}</button><button class="x" data-act="rm-ev" data-key="${c.key}" data-field="${field}" data-id="${esc(id)}" title="근거에서 빼기">×</button>
    </span>`).join("") +
    `<button class="add-ev" data-act="add-ev" data-key="${c.key}" data-field="${field}">${S.select?.key === c.key && S.select.field === field ? "고르는 중…" : "+ 근거"}</button>`;
}

function selectHTML(field, options, value, key) {
  return `<select data-f="${field}" data-key="${key}">${options.map((o) => `<option ${o === value ? "selected" : ""}>${o}</option>`).join("")}</select>`;
}

function cardHTML(c) {
  const k = c.key;
  let head = "", body = "";
  if (c.section === "위험발언") {
    head += `<span class="tag red">위험 발언</span>`;
    body = `
      <div class="label">원문 인용 (발화 원문 그대로)</div>
      <blockquote><textarea data-f="text" data-key="${k}" rows="1">${esc(c.text)}</textarea></blockquote>
      <div class="chips">
        ${c.발화 ? `<span class="chip"><button data-act="jump" data-id="${esc(c.발화)}">${esc(c.발화)}</button></span>` : '<span class="muted">발화 번호 없음</span>'}
        ${c.발화 && S.data.has_audio ? `<button class="listen" data-act="listen" data-id="${esc(c.발화)}">▶ 원문 듣기</button>` : ""}
      </div>
      <div class="label">상담자 확인 발화</div>
      <div class="chips">${chipsHTML(c, "확인발화")}</div>
      <div class="label">상담자 확인 내용</div>
      <textarea data-f="확인요약" data-key="${k}" rows="1" placeholder="의미, 사고·방법·의도·계획·과거 시도·보호 요인 확인 결과">${esc(c.확인요약 || "")}</textarea>`;
  } else {
    if (c.section === "상담내용") head += selectHTML("유형", TYPES, c.유형, k);
    if (c.section === "상담자의견") {
      head += selectHTML("요소", ELEMS, c.요소, k);
      head += `<label class="hyp-toggle"><input type="checkbox" data-f="가설" data-key="${k}" ${c.가설 ? "checked" : ""}>가설</label>`;
    }
    body = `
      <textarea data-f="text" data-key="${k}" rows="1" placeholder="내용을 입력하세요">${esc(c.text)}</textarea>
      <div class="chips">${chipsHTML(c, "evidence")}</div>
      ${c.section === "상담내용" && c.유형 === "개입반응"
        ? `<div class="skills">${SKILLS.map((s) => `<button class="${c.개입분류.includes(s) ? "on" : ""}" data-act="skill" data-key="${k}" data-skill="${s}">${s}</button>`).join("")}</div>` : ""}`;
  }
  if (c.origin !== "AI") head += `<span class="tag origin">${c.origin === "키워드" ? "위험 단어로 추가" : "상담자 작성"}</span>`;

  const need = c.확인필요 != null && c.확인필요 !== ""
    ? `<div class="need">확인 필요: <input type="text" data-f="확인필요" data-key="${k}" value="${esc(c.확인필요)}"><button data-act="resolve" data-key="${k}">확인함</button></div>` : "";

  return `
    <div class="${cardClass(c)}" data-key="${k}">
      <div class="card-h">${head}</div>
      ${body}
      ${need}
      <div class="status-area">${statusHTML(c)}</div>
      <div class="card-foot">
        <button class="danger" data-act="delete" data-key="${k}">${c.deleted ? "되살리기" : "삭제"}</button>
        ${okBtn(c, "approve")}
      </div>
    </div>`;
}

function candHTML(x) {
  return `
    <div class="cand ${x.state === "해당없음" ? "done" : ""}">
      <div class="card-h"><span class="tag red">위험 단어 발견</span><span class="muted">AI가 위험 발언으로 넣지 않은 발화</span></div>
      <blockquote>${esc(x.원문)}</blockquote>
      <div class="chips"><span class="chip"><button data-act="jump" data-id="${esc(x.발화)}">${esc(x.발화)}</button></span>
        <span class="muted">단어: ${x.키워드.map(esc).join(", ")}</span></div>
      <div class="card-foot">
        ${x.state === "해당없음"
          ? `<span class="muted">해당 없음으로 처리함</span><button data-act="cand-undo" data-id="${esc(x.발화)}">되돌리기</button>`
          : `<button data-act="cand-no" data-id="${esc(x.발화)}">위험 발언 아님</button>
             <button class="primary" data-act="cand-yes" data-id="${esc(x.발화)}">위험 발언으로 추가</button>`}
      </div>
    </div>`;
}

function transcriptHTML() {
  const t = S.data.transcript;
  const r = S.review;
  const risky = new Set();
  if (r) {
    r.cards.filter((c) => c.section === "위험발언" && !c.deleted).forEach((c) => risky.add(c.발화));
    r.risk_candidates.filter((x) => x.state !== "해당없음").forEach((x) => risky.add(x.발화));
  }
  const sel = S.select ? new Set(selectedIds()) : null;
  const marks = {};
  t.events.forEach((e) => { const k = e.after || e.near; if (k) (marks[k] ||= []).push(e); });
  const selCard = S.select && cardByKey(S.select.key);
  const unsureCount = t.utterances.filter((u) => u.unsure?.length).length;
  return `
    <aside class="tx ${S.select ? "selecting" : ""}">
      <div class="tx-h"><b>축어록</b> <span class="muted">근거 번호를 누르면 해당 발화로 이동합니다</span>
        ${S.data.has_audio ? `
          <div class="tx-audio">
            <audio id="player" controls preload="metadata" src="/api/sessions/${S.data.id}/audio"></audio>
            <div class="muted small">화자 구분: ${esc(S.data.stt_meta?.role_method || "자동")} · 이름(상담자/내담자)을 누르면 바꿀 수 있습니다
              <button class="link" data-act="retranscribe">녹음 다시 처리</button></div>
          </div>` : ""}
        ${unsureCount ? `<div class="unsure-bar">🟨 잘 안 들린 곳 <b>${unsureCount}</b>군데 — <mark class="unsure">노란 밑줄</mark> 단어를 ▶로 들어 보고 ✎로 고쳐 주세요
          <button class="link" data-act="utt-next-unsure">다음 곳으로 →</button></div>` : ""}
      </div>
      ${S.select ? `<div class="sel-banner"><span><b>${esc(SECTION_TITLE[selCard.section])}</b> 카드의 ${S.select.field === "확인발화" ? "상담자 확인 발화" : "근거"}를 고르는 중 — 발화를 누르면 추가/제외됩니다</span><button data-act="sel-done">완료</button></div>` : ""}
      <div class="tx-body">
        ${t.utterances.map((u) => `
          <div class="utt ${u.speaker === "상담자" ? "c" : "k"} ${u.hard ? "hard" : ""} ${risky.has(u.id) ? "risky" : ""} ${sel && sel.has(u.id) ? "picked" : ""}" id="u-${u.id}" data-uid="${u.id}">
            <span class="uid">${u.id}</span><span class="time">${fmt(u.start)}</span>${S.data.has_audio
              ? `<button class="play" data-act="play" data-id="${u.id}" title="이 발화 듣기">▶</button><button class="spk" data-act="spk" data-id="${u.id}" title="화자 바꾸기">${esc(u.speaker)}</button>`
              : `<b>${esc(u.speaker)}</b>`}${S.editUtt === u.id ? uttEditHTML(u) : `<span class="utext">${uttTextHTML(u)}</span>${
                u.edited ? `<span class="tag edited-tag" title="상담자가 글자를 고친 발화">고침</span>` : ""}${
                S.select ? "" : `<button class="utt-edit" data-act="utt-edit" data-id="${u.id}" title="잘못 알아들은 글자 고치기">✎</button>`}`}
          </div>
          ${(marks[u.id] || []).map((e) => e.type.startsWith("침묵")
            ? `<div class="silence">⋯ ${e.estimated ? "침묵후보(추정)" : "침묵"} 약 ${Math.round(e.end - e.start)}초</div>`
            : `<div class="silence sound">${soundHTML(e)}</div>`).join("")}`).join("")}
      </div>
    </aside>`;
}

function uttTextHTML(u) {
  const t = u.text;
  const ranges = [];
  let from = 0;
  for (const w of u.unsure || []) {
    const i = t.indexOf(w, from);
    if (i < 0) continue;
    ranges.push([i, i + w.length]);
    from = i + w.length;
  }
  let html = "", p = 0;
  for (const [a, b] of ranges) {
    html += esc(t.slice(p, a)) + `<mark class="unsure" title="잘 안 들려 자신 없는 단어">${esc(t.slice(a, b))}</mark>`;
    p = b;
  }
  return html + esc(t.slice(p));
}
function uttEditHTML(u) {
  return `<div class="utt-editor">
    <textarea id="utt-text" rows="2">${esc(u.text)}</textarea>
    <div><button class="primary" data-act="utt-save" data-id="${u.id}">저장</button>
      <button data-act="utt-cancel">취소</button>
      <span class="muted small">Enter 저장 · Esc 취소</span></div>
  </div>`;
}
async function saveUtt(id) {
  const text = $("#utt-text").value;
  try {
    S.data = await api("PUT", `/api/sessions/${S.data.id}/utterance/${id}/text`, { text });
    S.review = S.data.review; S.editUtt = null; render();
    document.getElementById("u-" + id)?.scrollIntoView({ block: "center" });
  } catch (err) { alert(err.message); }
}
document.addEventListener("keydown", (e) => {
  if (!S || e.target.id !== "utt-text") return;
  if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); saveUtt(S.editUtt); }
  if (e.key === "Escape") { S.editUtt = null; render(); }
});

document.addEventListener("keydown", (e) => {
  if (!S || e.key !== "Escape" || e.target.id === "utt-text") return;
  if (document.querySelector(".peek")) { hidePeek(); return; }
  if (S.evOpen.size) { S.evOpen.clear(); render(); return; }
  const open = [...S.open].filter((k) => !k.startsWith("gap:") && document.querySelector(`.doc-line[data-key="${k}"] .dd`));
  if (open.length) { open.forEach((k) => S.open.delete(k)); render(); }
});

function newCard(sec) {
  return { key: newKey(), section: sec, text: "", evidence: [], origin: "상담자", 개입분류: [], 확인발화: [],
           가설: false, 확인필요: null, 확인요약: null, 발화: null, 요소: sec === "상담자의견" ? "관찰" : null,
           유형: sec === "상담내용" ? "주제진술" : null, 주제: sec === "위험발언" ? RISK_TOPIC : null, 목표: [],
           check_status: "확인필요", check_messages: [], missing_ids: [], mismatched_quotes: [],
           edited: true, approved: false, deleted: false };
}

function selectedIds() {
  const c = cardByKey(S.select.key);
  return S.select.field === "확인발화" ? c.확인발화 : c.evidence;
}

function autosize(t) {
  t.style.height = "auto";
  t.style.height = t.scrollHeight + 2 + "px";
}

function jumpTo(id, play = true) {
  if (!S.showTx) { S.showTx = true; render(); }
  const el = document.getElementById("u-" + id);
  if (!el) { alert(`축어록에 ${id} 발화가 없습니다.`); return; }
  document.querySelectorAll(".utt.hl").forEach((x) => x.classList.remove("hl"));
  el.classList.add("hl");
  el.scrollIntoView({ behavior: "smooth", block: "center" });
  if (play && S.data.has_audio) playUtt(id);
}

let stopAt = null;
function playUtt(id) {
  const p = $("#player");
  const u = S.data.transcript.utterances.find((x) => x.id === id);
  if (!p || !u) return;
  stopAt = u.end + 0.3;
  p.currentTime = Math.max(0, u.start - 0.2);
  p.play().catch((e) => setSaveState("재생 실패: " + e.message, true));
}
document.addEventListener("timeupdate", (e) => {
  if (e.target.id === "player" && stopAt != null && e.target.currentTime >= stopAt) {
    e.target.pause(); stopAt = null;
  }
}, true);

function openSpeakerMenu(btn) {
  closeSpeakerMenu();
  const id = btn.dataset.id;
  const u = S.data.transcript.utterances.find((x) => x.id === id);
  const other = u.speaker === "상담자" ? "내담자" : "상담자";
  const menu = document.createElement("div");
  menu.className = "spk-menu";
  menu.innerHTML = `
    <button data-act="spk-set" data-id="${id}" data-to="${other}">이 발화만 ${other}(으)로</button>
    ${u.voice ? `<button data-act="spk-voice" data-voice="${esc(u.voice)}" data-to="${other}">같은 목소리(${esc(u.voice)}) 전체를 ${other}(으)로</button>` : ""}
    <button data-act="spk-close" class="muted">닫기</button>`;
  document.body.appendChild(menu);
  const r = btn.getBoundingClientRect();
  menu.style.left = Math.min(r.left, window.innerWidth - menu.offsetWidth - 8) + "px";
  menu.style.top = r.bottom + 4 + "px";
}
function closeSpeakerMenu() { document.querySelector(".spk-menu")?.remove(); }

async function changeSpeaker(body) {
  closeSpeakerMenu();
  try {
    const data = await api("PUT", `/api/sessions/${S.data.id}/speaker`, body);
    S.data = data; S.review = data.review; render(); setSaveState("화자 변경됨 ✓");
  } catch (e) { setSaveState("화자 변경 실패: " + e.message, true); }
}

function applyFocusHighlight() {
  document.querySelectorAll(".utt.ev").forEach((x) => x.classList.remove("ev"));
  const c = S?.focusKey && S.review && cardByKey(S.focusKey);
  if (!c) return;
  [...c.evidence, ...(c.확인발화 || [])].forEach((id) => document.getElementById("u-" + id)?.classList.add("ev"));
}

document.addEventListener("input", (e) => {
  if (!S) return;
  const t = e.target;
  if (t.dataset.info) {
    S.info[t.dataset.info] = t.value;
    if (t.dataset.info === "사례번호") { setSaveState("다 적고 칸을 벗어나면 저장합니다"); return; }
    queueInfoSave(); return;
  }
  if (!S.review) return;
  if (t.dataset.doc) {
    const c = cardByKey(t.dataset.doc);
    c.text = t.value; markEdited(c); autosize(t);
    const l = t.closest(".doc-line");
    if (l) { l.className = docLineClass(c); const note = $(".doc-note", l); if (note) note.outerHTML = docNoteHTML(c); }
    queueSave(); return;
  }
  if (t.dataset.goal != null) { const gi = Number(t.dataset.goal); S.review.상담목표.불러온목표[gi] = t.value; if (t.tagName === "TEXTAREA") autosize(t); const gn = t.closest(".doc-line.goal"); if (gn) $(".doc-note", gn).innerHTML = goalNoteHTML(t.value, gi); queueSave(); return; }
  if (t.id === "memo") { S.memo = t.value; autosize(t); queueSave(); return; }
  if (t.id === "next-meet") { S.review.다음상담 = t.value; queueSave(); return; }
  if (t.dataset.cls === "주제") {
    const c = cardByKey(t.dataset.key);
    c.주제 = t.value.trim() || null;
    refreshLine(c); queueSave(); return;
  }
  const f = t.dataset.f;
  if (!f || t.type === "checkbox" || t.tagName === "SELECT") return;
  const c = cardByKey(t.dataset.key);
  c[f] = t.value;
  markEdited(c);
  if (t.tagName === "TEXTAREA") autosize(t);
  const el = t.closest(".card");
  if (el) {
    el.className = cardClass(c);
    $(".status-area", el).innerHTML = statusHTML(c);
    const btn = $(".approve", el); if (btn) btn.outerHTML = okBtn(c, "approve");
  }
  const dl = t.closest(".doc-line"); // 일지의 '자세히'에서 고침: 문장 줄의 상태·여백 메모만 바꾼다
  if (dl) {
    dl.className = docLineClass(c);
    const note = $(":scope > .doc-note", dl); if (note) note.outerHTML = docNoteHTML(c);
    const q = $(":scope > .doc-body > .doc-quote", dl);
    if (q) q.innerHTML = `[위험 관련] 내담자가 ‘${esc(c.text)}’라고 말함.${c.확인요약 ? ` 상담자 확인: ${esc(c.확인요약)}` : ""}`;
  }
  refreshLine(c);
  queueSave();
});

document.addEventListener("focusout", (e) => {
  if (S && e.target.dataset?.info === "사례번호" && e.target.value !== e.target.defaultValue) {
    e.target.defaultValue = e.target.value;
    queueInfoSave();
  }
});
document.addEventListener("keydown", (e) => {
  if (S && e.key === "Enter" && e.target.dataset?.info === "사례번호") e.target.blur();
});
document.addEventListener("change", (e) => {
  if (!S || !S.review) return;
  const t = e.target;
  if (t.dataset.actChk === "risk-flag") { S.review.위험논의여부 = t.checked; save(); return; }
  if (t.dataset.actChk === "goal-done") {
    const i = Number(t.dataset.i), g = S.review.상담목표;
    g.이번회기_다룬목표 = (g.이번회기_다룬목표 || []).filter((x) => x !== i);
    if (t.checked) g.이번회기_다룬목표.push(i);
    save(); return;
  }
  if (t.dataset.actChk === "todo") { S.review.확인필요_목록[Number(t.dataset.i)].resolved = t.checked; save(); return; }
  if (t.dataset.clsGoal != null) {
    const c = cardByKey(t.dataset.key), i = Number(t.dataset.clsGoal);
    c.목표 = (c.목표 || []).filter((x) => x !== i);
    if (t.checked) c.목표.push(i);
    c.목표.sort((a, b) => a - b);
    save(); return;
  }
  if (t.dataset.cls === "주제") { save(); return; }
  const f = t.dataset.f;
  if (!f || !(t.type === "checkbox" || t.tagName === "SELECT")) return;
  const c = cardByKey(t.dataset.key);
  c[f] = t.type === "checkbox" ? t.checked : t.value;
  if (f === "유형" && t.value !== "개입반응") c.개입분류 = [];
  markEdited(c);
  save();
});

document.addEventListener("focusin", (e) => {
  if (!S || !S.review) return;
  const card = e.target.closest?.(".card");
  if (!card || card.dataset.key === S.focusKey) return;
  document.querySelector(".card.focus")?.classList.remove("focus");
  S.focusKey = card.dataset.key;
  card.classList.add("focus");
  applyFocusHighlight();
});

document.addEventListener("click", async (e) => {
  if (!S) return;
  if (!e.target.closest(".spk-menu, [data-act=spk]")) closeSpeakerMenu();
  const utt = e.target.closest(".utt");
  if (utt && S.select) {
    const ids = selectedIds();
    const id = utt.dataset.uid;
    const i = ids.indexOf(id);
    if (i >= 0) ids.splice(i, 1); else ids.push(id);
    const order = S.data.transcript.utterances.map((u) => u.id);
    ids.sort((a, b) => order.indexOf(a) - order.indexOf(b));
    markEdited(cardByKey(S.select.key));
    render();
    queueSave();
    return;
  }

  const b = e.target.closest("[data-act]");
  if (!b) return;
  const act = b.dataset.act;
  const c = b.dataset.key ? cardByKey(b.dataset.key) : null;

  switch (act) {
    case "jump": jumpTo(b.dataset.id); return;
    case "play": jumpTo(b.dataset.id); return;
    case "listen": jumpTo(b.dataset.id); return;
    case "spk": openSpeakerMenu(b); return;
    case "spk-close": closeSpeakerMenu(); return;
    case "spk-swap": return changeSpeaker({ swap: true });
    case "utt-edit": {
      S.editUtt = b.dataset.id; render();
      const ta = $("#utt-text"); if (ta) { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); autosize(ta); }
      document.getElementById("u-" + b.dataset.id)?.scrollIntoView({ block: "center" });
      if (S.data.has_audio) playUtt(b.dataset.id);
      return;
    }
    case "utt-cancel": S.editUtt = null; render(); return;
    case "utt-save": return saveUtt(b.dataset.id);
    case "utt-next-unsure": {
      const list = S.data.transcript.utterances.filter((u) => u.unsure?.length);
      const curIdx = list.findIndex((u) => u.id === S.lastUnsure);
      const nxt = list[(curIdx + 1) % list.length];
      S.lastUnsure = nxt.id; jumpTo(nxt.id);
      return;
    }
    case "spk-set": return changeSpeaker({ utterance: b.dataset.id, speaker: b.dataset.to });
    case "spk-voice": return changeSpeaker({ voice: b.dataset.voice, speaker: b.dataset.to });
    case "retranscribe": {
      const msg = S.review
        ? "녹음을 처음부터 다시 처리합니다.\n지금까지 만든 초안과 고친 내용이 모두 지워집니다. 계속할까요?"
        : "녹음을 처음부터 다시 처리할까요?";
      if (!confirm(msg)) return;
      try {
        S.data = await api("POST", `/api/sessions/${S.data.id}/retranscribe`);
        S.review = S.data.review; render(); pollJob();
      } catch (err) { alert(err.message); }
      return;
    }
    case "sec": {
      const k = b.dataset.sec;
      if (S.sec.has(k)) S.sec.delete(k); else S.sec.add(k);
      render(); return;
    }
    case "sec-open": {
      S.sec.add(b.dataset.sec); render();
      document.getElementById("sec-" + b.dataset.sec)?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    case "tx-toggle": S.showTx = !S.showTx; render(); return;
    case "topic-open": {
      if (!fullOpen()) { S.full = true; S.dg = null; render(); }
      const first = docCards("상담내용").concat(docCards("비고"), docCards("위험발언")).find((x) => x.주제 === b.dataset.topic && !x.deleted);
      const el = first && document.querySelector(`.doc-line[data-key="${first.key}"]`);
      if (el) { el.scrollIntoView({ behavior: "smooth", block: "center" }); el.classList.add("flash"); setTimeout(() => el.classList.remove("flash"), 1400); }
      return;
    }
    case "paper-gaps": S.showGaps = !S.showGaps; render(); return;
    case "dg-open": {
      const id = b.dataset.dg;
      S.dg = !fullOpen() && S.dg === id ? null : id;
      S.full = false; render();
      if (S.dg == null) autoDigest();
      return;
    }
    case "full-toggle": S.full = !fullOpen(); S.dg = null; render(); if (!S.full) autoDigest(); return;
    case "full-info": {
      S.full = true; S.dg = null; render();
      const el = [...document.querySelectorAll(".paper-info input")].find((x) => !x.value) || $(".paper-info input");
      el?.focus();
      return;
    }
    case "make-digest": return makeDigest();
    case "next-chk": {
      if (!fullOpen()) { S.dg = S.dg === "chk" ? null : "chk"; render(); if (S.dg == null) autoDigest(); return; }
      const lines = [...document.querySelectorAll(".doc-line.chk")];
      if (!lines.length) return;
      const y = window.innerHeight / 2;
      const el = lines.find((l) => l.getBoundingClientRect().top > y + 4) || lines[0];
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.add("flash"); setTimeout(() => el.classList.remove("flash"), 1400);
      return;
    }
    case "doc-add": {
      const nc = newCard(b.dataset.section);
      S.review.cards.push(nc);
      render();
      document.querySelector(`.doc-text[data-doc="${nc.key}"]`)?.focus();
      return;
    }
    case "names-save": return saveNames();
    case "rec-hard": if (!S.showTx) { S.showTx = true; render(); } jumpTo(b.dataset.id); return;
    case "snd-ok": return decideSound(b, true);
    case "snd-no": return decideSound(b, false);
    case "rec-play": playSpan(Number(b.dataset.s), Number(b.dataset.e)); return;
    case "mask-save": return saveMask(false);
    case "mask-none": return saveMask(true);
    case "goal-add-inline": {
      (S.review.상담목표.불러온목표 ||= []).push("");
      render();
      const all = document.querySelectorAll(".doc-text[data-goal]");
      all[all.length - 1]?.focus();
      return;
    }
    case "focus-card": {
      S.sec?.add("content");
      S.open.add(b.dataset.key); S.focusKey = b.dataset.key;
      render();
      const el = document.querySelector(`.obj[data-key="${b.dataset.key}"]`);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    case "toggle": {
      const k = b.dataset.key;
      if (S.open.has(k)) S.open.delete(k); else { S.open.add(k); if (!k.startsWith("gap:")) S.focusKey = k; }
      render();
      return;
    }
    case "gaps": S.showGaps = !S.showGaps; render(); return;
    case "ev-toggle": {
      const k = b.dataset.key;
      if (S.evOpen.has(k)) S.evOpen.delete(k); else { S.evOpen.clear(); S.evOpen.add(k); }
      render();
      return;
    }
    case "view":
      S.view = b.dataset.view;
      localStorage.setItem(viewKey(), S.view);
      render(); return;
    case "open-all":
      if (S.open.size) S.open.clear(); else S.review.cards.forEach((x) => S.open.add(x.key));
      render(); return;
    case "gap-ok":
      (S.review.빠진구간_확인 ||= []).push(b.dataset.id);
      save(); return;
    case "gap-reset":
      S.review.빠진구간_확인 = [];
      save(); return;
    case "gap-add": {
      const g = findGaps().find((x) => x.id === b.dataset.id);
      if (!g) return;
      const ids = g.utts.map((u) => u.id);
      const nc = newCard("상담내용");
      nc.evidence = ids;
      S.review.cards.push(nc);
      S.open.delete("gap:" + g.id); S.open.add(nc.key); S.focusKey = nc.key;
      S.full = true; S.dg = null;
      await save();
      (document.querySelector(`.doc-text[data-doc="${nc.key}"]`) || document.querySelector(`.card[data-key="${nc.key}"] textarea`))?.focus();
      return;
    }
    case "make-draft":
      if (willRefine()) {
        if (!(await runDraft("refine", "AI가 축어록을 읽는 중입니다…"))) return;
      }
      if (await runDraft("draft", "AI가 초안을 쓰는 중입니다… (긴 회기는 3~4분 걸릴 수 있습니다)")) await makeDigest();
      return;
    case "demo-draft": if (await runDraft("demo-draft", "예시 초안을 불러오는 중…")) autoDigest(); return;
    case "manual": return runDraft("manual", "준비 중…");
    case "add-ev":
      S.select = S.select?.key === c.key && S.select.field === b.dataset.field ? null : { key: c.key, field: b.dataset.field };
      S.focusKey = c.key;
      if (S.select) S.showTx = true;
      render();
      return;
    case "sel-done": S.select = null; render(); save(); return;
    case "rm-ev": {
      const arr = b.dataset.field === "확인발화" ? c.확인발화 : c.evidence;
      arr.splice(arr.indexOf(b.dataset.id), 1);
      markEdited(c); save(); return;
    }
    case "approve": c.approved = !c.approved; if (c.approved) c.deleted = false; save(); return;
    case "delete": c.deleted = !c.deleted; if (c.deleted) c.approved = false; save(); return;
    case "resolve": c.확인필요 = null; save(); return;
    case "skill": {
      const s = b.dataset.skill;
      c.개입분류 = c.개입분류.includes(s) ? c.개입분류.filter((x) => x !== s) : [...c.개입분류, s];
      markEdited(c); save(); return;
    }
    case "add-card": {
      const sec = b.dataset.section;
      const nc = newCard(sec);
      if (b.dataset.topic) nc.주제 = b.dataset.topic;
      if (b.dataset.goal != null) nc.목표 = [Number(b.dataset.goal)];
      S.open.add(nc.key);
      if (sec === "위험발언") {
        const id = prompt("위험 발언의 발화 번호를 입력하세요 (예: U012)");
        if (!id) return;
        const txt = textOf(id.trim().toUpperCase());
        if (!txt) { alert("축어록에 그 번호가 없습니다."); return; }
        nc.발화 = id.trim().toUpperCase(); nc.text = txt; nc.evidence = [nc.발화];
        S.review.위험논의여부 = true;
      }
      S.review.cards.push(nc);
      S.focusKey = nc.key;
      await save();
      document.querySelector(`.card[data-key="${nc.key}"] textarea`)?.focus();
      return;
    }
    case "cand-yes":
      try {
        const data = await api("POST", `/api/sessions/${S.data.id}/risk/${b.dataset.id}/accept`, { review: S.review, memo: S.memo });
        S.data = data; S.review = data.review; render(); setSaveState("저장됨 ✓");
      } catch (err) { setSaveState("저장 실패: " + err.message, true); }
      return;
    case "cand-no": case "cand-undo": {
      const x = S.review.risk_candidates.find((r) => r.발화 === b.dataset.id);
      x.state = act === "cand-no" ? "해당없음" : "대기";
      save(); return;
    }
    case "todo-add": {
      const v = $("#todo-new").value.trim();
      if (!v) return;
      S.review.확인필요_목록.push({ text: v, resolved: false });
      save(); return;
    }
    case "goal-add": {
      const v = $("#goal-new").value.trim();
      if (!v) return;
      (S.review.상담목표.불러온목표 ||= []).push(v);
      save(); return;
    }
    case "goal-del": {
      const i = Number(b.dataset.i), g = S.review.상담목표;
      g.불러온목표.splice(i, 1);
      const shift = (arr) => (arr || []).filter((x) => x !== i).map((x) => (x > i ? x - 1 : x));
      g.이번회기_다룬목표 = shift(g.이번회기_다룬목표);
      S.review.cards.forEach((c) => (c.목표 = shift(c.목표)));
      save(); return;
    }
    case "goal-load": {
      const prevGoals = [...S.data.previous].reverse().find((p) => p.goals.length)?.goals || [];
      const g = S.review.상담목표;
      if (g.불러온목표?.length && !confirm("지금 목표를 지난 회기 목표로 바꿀까요?\n항목에 매긴 목표 분류는 지워집니다.")) return;
      if (JSON.stringify(g.불러온목표 || []) !== JSON.stringify(prevGoals)) S.review.cards.forEach((c) => (c.목표 = []));
      g.불러온목표 = [...prevGoals]; g.이번회기_다룬목표 = [];
      save(); return;
    }
    case "word-save": {
      const i = Number(b.dataset.i), t = S.review.확인필요_목록[i], w = wordTodo(t);
      const meaning = document.querySelector(`[data-word-i="${i}"]`).value.trim();
      if (!meaning) { alert("뜻을 적어 주세요."); return; }
      try {
        await api("PUT", `/api/sessions/${S.data.id}/word`, { word: w.word, meaning });
        t.text = `'${w.word}' = ${meaning} (저장함: 다음 녹음과 일지부터 씁니다)`; t.resolved = true;
        await save();
      } catch (e) { if (!reloadIfChanged(e)) alert(e.message); }
      return;
    }
    case "todo-del": S.review.확인필요_목록.splice(Number(b.dataset.i), 1); save(); return;
    case "todo-done": S.review.확인필요_목록[Number(b.dataset.i)].resolved = true; save(); return;
    case "ask-answer": return answerAsk(Number(b.dataset.i));
    case "next-week": { S.review.다음상담 = nextWeekText(); save(); return; }
        case "convert": {
      clearTimeout(infoTimer);
      await save();
      const tid = $("#tpl")?.value || S.templates[0].id;
      try {
        S.exported = await api("POST", `/api/sessions/${S.data.id}/export`, { template_id: tid });
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch (err) {
        alert("일지 파일을 만들지 못했습니다.\n" + err.message);
      }
      return;
    }
    case "open-file": {
      clearTimeout(saveTimer); clearTimeout(infoTimer);
      if ($("#save-state")?.textContent.includes("대기")) await save(false);
      const n = S.data.summary?.attention || 0;
      if (n > 0 && !confirm(`확인이 필요한 항목이 ${n}개 남아 있습니다. 그래도 한글로 열까요?\n(일지 파일에는 지금 카드 내용이 모두 적혀 있습니다)`)) return;
      try { await api("POST", "/api/open", { session_id: S.data.id }); }
      catch (err) { alert(err.message); }
      return;
    }
    case "open-folder":
      try {
        const fn = S.data.file || "", dir = fn.includes("/") ? fn.slice(0, fn.lastIndexOf("/")) : null;
        await api("POST", "/api/open", { filename: dir });
      }
      catch (err) { alert(err.message); }
      return;
    case "open-exported":
      try { await api("POST", "/api/open", { filename: S.exported.filename }); }
      catch (err) { alert(err.message); }
      return;
    case "recreate-file":
      try { S.data = await api("POST", `/api/sessions/${S.data.id}/file`); S.review = S.data.review; render(); }
      catch (err) { alert(err.message); }
      return;
    case "close-exported": S.exported = null; render(); return;
  }
});

async function runDraft(kind, busyText) {
  S.busy = busyText; S.error = null; render();
  let ok = true;
  try {
    const data = await api("POST", `/api/sessions/${S.data.id}/${kind}`);
    S.data = data; S.review = data.review; S.busy = null; S.sec = null;
  } catch (e) {
    if (reloadIfChanged(e)) return false;
    S.busy = null; S.error = e.message; ok = false;
    if (S.review) alert(e.message);
  }
  render();
  return ok;
}

document.addEventListener("change", async (e) => {
  if (!S || e.target.id !== "ai-consent") return;
  try {
    S.data = await api("PUT", `/api/sessions/${S.data.id}/ai-consent`, { agree: e.target.checked });
    S.review = S.data.review;
  } catch (err) { alert(err.message); }
  render();
});

document.addEventListener("toggle", (e) => {
  if (S && e.target.id === "fold") S.foldOpen = e.target.open;
}, true);

async function loadFiles(client) {
  const el = $("#files");
  if (!el) return;
  try {
    const r = await api("GET", `/api/clients/${client.id}/files`);
    el.innerHTML = `<details class="files-d"><summary>📂 실제 폴더의 일지 파일 <span class="muted">${r.files.length}개</span></summary>
      ${r.files.length ? `<table class="sessions files-t">
        ${r.files.map((f) => `<tr><td>📄 ${esc(f.name)}
            ${f.session_id ? `<a class="small" href="#/s/${f.session_id}">회기 열기</a>` : ""}</td>
          <td class="muted" style="width:140px">${esc(f.modified)}</td>
          <td style="width:120px;text-align:right;white-space:nowrap"><button data-lact="open-file" data-path="${esc(f.path)}">한글로 열기</button></td></tr>`).join("")}
      </table>` : `<p class="muted">일지 파일이 없습니다.</p>`}</details>`;
  } catch (e) {
    el.innerHTML = `<div class="error">${esc(e.message)}</div>`;
  }
}

document.addEventListener("click", async (e) => {
  if (S || !L) return;
  const b = e.target.closest("[data-lact=open-client-dir], [data-lact=open-file], [data-lact=open-root]");
  if (!b) return;
  const act = b.dataset.lact;
  try {
    await api("POST", "/api/open", act === "open-file" ? { filename: b.dataset.path }
      : act === "open-root" ? {} : { client_id: Number(b.dataset.id) });
  } catch (err) { alert(err.message); }
});

document.addEventListener("dblclick", (e) => {
  if (S || !L) return;
  const a = e.target.closest("[data-dbl-title]");
  if (!a) return;
  e.preventDefault();
  L.editTitle = Number(a.dataset.dblTitle);
  renderList();
  $(".title-input")?.focus();
});
document.addEventListener("click", (e) => {
  if (S || !L) return;
  const a = e.target.closest("[data-dbl-title]");
  if (!a) return;
  e.preventDefault();
  if (e.detail > 1) { clearTimeout(L.clickTimer); return; }
  clearTimeout(L.clickTimer);
  L.clickTimer = setTimeout(() => (location.hash = a.getAttribute("href")), 250);
}, true);
document.addEventListener("click", (e) => {
  if (S || !L) return;
  const tr = e.target.closest("tr[data-open]");
  if (!tr || e.target.closest("a, button, select, input, label")) return;
  location.hash = tr.dataset.open;
});
document.addEventListener("input", (e) => {
  if (S || !L || e.target.id !== "ffilter") return;
  L.filter = e.target.value;
  const res = $("#home-res");
  if (res) res.innerHTML = homeResHTML();
});
document.addEventListener("dragover", (e) => {
  if (S || !L || isHome() || !e.dataTransfer.types.includes("Files") || !e.target.closest?.("#fmain")) return;
  e.preventDefault();
});
document.addEventListener("drop", (e) => {
  if (S || !L || isHome() || !e.dataTransfer.files.length || !e.target.closest?.("#fmain") || e.target.closest("#drop")) return;
  e.preventDefault();
  const files = [...e.dataTransfer.files];
  if (!L.showAdd) { L.showAdd = true; renderList(); }
  choosePick(files);
});
document.addEventListener("dragstart", (e) => {
  if (S || !L) return;
  const tr = e.target.closest?.("tr[data-sid]");
  if (!tr) return;
  e.dataTransfer.setData("text/x-session", tr.dataset.sid);
  e.dataTransfer.effectAllowed = "move";
  document.body.classList.add("dragging-session");
});
document.addEventListener("dragend", () => document.body.classList.remove("dragging-session"));
document.addEventListener("dragover", (e) => {
  if (S || !L) return;
  const t = e.target.closest?.("[data-drop-case]");
  if (!t || !e.dataTransfer.types.includes("text/x-session")) return;
  e.preventDefault();
  document.querySelectorAll(".drop-on").forEach((x) => x !== t && x.classList.remove("drop-on"));
  t.classList.add("drop-on");
});
document.addEventListener("dragleave", (e) => e.target.closest?.("[data-drop-case]")?.classList.remove("drop-on"));
document.addEventListener("drop", async (e) => {
  if (S || !L) return;
  const t = e.target.closest?.("[data-drop-case]");
  const sid = e.dataTransfer.getData("text/x-session");
  if (!t || !sid) return;
  e.preventDefault();
  t.classList.remove("drop-on");
  try { await api("POST", `/api/sessions/${sid}/move`, { case_no: t.dataset.dropCase || null }); await loadList(); }
  catch (err) { $("#err").innerHTML = `<div class="error">${esc(err.message)}</div>`; }
});
function pingServer() { fetch("/api/ping", { method: "POST" }).catch(() => {}); }
pingServer();
setInterval(pingServer, 15000);
document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && pingServer());
window.addEventListener("pagehide", () => navigator.sendBeacon("/api/bye"));
