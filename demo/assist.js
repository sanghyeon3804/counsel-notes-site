"use strict";

const autoOf = (k) => { const a = S?.data.auto_info?.[k]; return a && a.값 && a.값 === (S.info[k] || "").trim() ? a : null; };
const autoMark = (k) => { const a = autoOf(k); return `<i class="auto-mark" data-auto="${k}" ${a ? `title="${esc(a.출처)}에서 가져와 자동으로 채웠습니다. 다르면 고쳐 주세요"` : "hidden"}>자동</i>`; };
function autoLineHTML() {
  const ks = PAPER_INFO.filter(([k]) => autoOf(k)).map(([k, label]) => `${label}(${autoOf(k).출처})`);
  return ks.length ? `<p class="auto-line">자동으로 채움: ${esc(ks.join(", "))} · 맞는지 봐 주세요</p>` : "";
}
document.addEventListener("input", (e) => {
  const k = S && e.target.dataset?.info;
  if (k) document.querySelectorAll(`[data-auto="${k}"]`).forEach((el) => (el.hidden = !autoOf(k)));
});

const flat = (s) => String(s || "").split(/\s+/).filter(Boolean).join(" ");
const aiReady = () => S.data.ai.consent && S.data.ai.key_set;
const warnHTML = (w) => (w ? `<div class="chk-text">확인: ${esc(w)}</div>` : "");

function applyChanges(changes, hint = "") {
  const undo = [], missed = [];
  for (const x of changes) {
    if (!x.key) {
      const nc = newCard(x.section), from = x.from && cardByKey(x.from);
      nc.text = x.after;
      if (from) {
        for (const k of ["evidence", "개입분류", "확인발화", "목표"]) nc[k] = [...(from[k] || [])];
        for (const k of ["유형", "요소", "주제", "가설"]) nc[k] = from[k];
        S.review.cards.splice(S.review.cards.indexOf(from) + 1, 0, nc);
      } else {
        if (/과제|숙제|다음/.test(hint)) { if (nc.section === "상담내용") nc.유형 = "마무리"; if (nc.section === "상담자의견") nc.요소 = "계획"; }
        S.review.cards.push(nc);
      }
      undo.push({ added: nc.key, after: x.after });
      continue;
    }
    const c = cardByKey(x.key);
    if (!c || c.deleted || flat(c.text) !== x.before) { missed.push(x); continue; }
    undo.push({ key: c.key, text: c.text, edited: c.edited, approved: c.approved, after: x.after });
    if (x.after) { c.text = x.after; markEdited(c); } else { c.deleted = true; c.approved = false; }
  }
  return { undo, missed };
}
function undoChanges(undo) {
  for (const u of undo) {
    if (u.added) {
      const i = S.review.cards.findIndex((c) => c.key === u.added);
      if (i >= 0 && S.review.cards[i].text === u.after) S.review.cards.splice(i, 1);
      continue;
    }
    const c = cardByKey(u.key);
    if (c && (u.after ? c.text === u.after : c.deleted)) Object.assign(c, { text: u.text, edited: u.edited, approved: u.approved, deleted: false });
  }
}
async function savedForAI() {
  await save(false);
  if ($("#save-state")?.classList.contains("fail")) throw new Error("먼저 저장이 되어야 합니다. " + $("#save-state").textContent);
}

const REWRITE_MODES = [["짧게", "더 짧게"], ["객관적으로", "더 객관적으로"], ["나누기", "둘로 나누기"]];
const canRewrite = (c) => aiReady() && !c.deleted && c.text.trim() && c.section !== "위험발언" && c.요소 !== "위험성판단";
const rwButton = (c) => (canRewrite(c) ? `<button class="link quiet" data-act2="rw-open" data-key="${c.key}">${S.rw?.key === c.key ? "다듬기 닫기" : "다듬기"}</button>` : "");
const rwSlot = (c) => `<div class="rw-slot" data-rw="${c.key}">${rwHTML(c.key)}</div>`;

function rwHTML(key) {
  const w = S.rw;
  if (!w || w.key !== key) return "";
  if (w.undo) return `<div class="rw done">문장을 바꿨습니다. <button class="link" data-act2="rw-undo">되돌리기</button> <button class="link quiet" data-act2="rw-close">닫기</button></div>`;
  const xs = w.changes || [];
  return `
    <div class="rw">
      <div class="rw-btns">${REWRITE_MODES.map(([m, label]) => `<button class="${w.mode === m ? "on" : ""}" data-act2="rw-ask" data-mode="${m}" ${w.busy ? "disabled" : ""}>${label}</button>`).join("")}
        ${w.busy ? `<span class="muted"><span class="spinner"></span>고치는 중…</span>` : ""}
        <button class="link quiet rw-x" data-act2="rw-close">닫기 ×</button></div>
      ${w.err ? `<div class="error">${esc(w.err)}</div>` : ""}
      ${w.note ? `<p class="muted">${esc(w.note)}</p>` : ""}
      ${xs.length ? `
        <div class="rw-cmp">
          <div><span class="rw-l">지금 문장</span>${esc(xs[0].before)}</div>
          <div><span class="rw-l">바꾼 문장</span>${xs.map((x) => `<div class="rw-new">${xs.length > 1 ? "- " : ""}${esc(x.after)}${warnHTML(x.warn)}</div>`).join("")}</div>
        </div>
        <div class="rw-btns"><button class="primary" data-act2="rw-apply">이걸로 바꾸기</button><button data-act2="rw-close">그대로 두기</button></div>` : ""}
    </div>`;
}
function paintRw() {
  document.querySelectorAll(".rw-slot").forEach((el) => { const h = rwHTML(el.dataset.rw); if (h || el.innerHTML) el.innerHTML = h; });
  document.querySelectorAll("[data-act2=rw-open]").forEach((b) => (b.textContent = S.rw?.key === b.dataset.key ? "다듬기 닫기" : "다듬기"));
}
async function askRewrite(mode) {
  const me = S, w = (S.rw = { key: S.rw.key, mode, busy: true });
  paintRw();
  try {
    await savedForAI();
    if (S !== me || S.rw !== w) return;
    const r = await api("POST", `/api/sessions/${me.data.id}/rewrite`, { key: w.key, mode });
    Object.assign(w, { changes: r.changes, note: r.note });
  } catch (e) {
    if (S !== me || S.rw !== w || reloadIfChanged(e)) return;
    w.err = e.message;
  }
  w.busy = false;
  if (S === me && S.rw === w) paintRw();
}

function sayHTML() {
  if (!aiReady() || !maskReady() || !liveCards().length || S.data.file_missing) return "";
  const a = (S.say ||= { text: "" });
  return `
    <div class="say">
      <div class="say-row"><span class="dg-k">말로 고치기</span>
        <input type="text" id="say-in" maxlength="300" autocomplete="off" value="${esc(a.text)}" placeholder="예: 과제에 하루 한 번 호흡 연습도 넣어 줘">
        <button data-act2="say-ask" ${a.busy ? "disabled" : ""}>고칠 곳 찾기</button></div>
      <div id="say-box">${sayBoxHTML()}</div>
    </div>`;
}
function sayBoxHTML() {
  const a = S.say;
  if (!a) return "";
  if (a.busy) return `<p class="muted"><span class="spinner"></span>고칠 문장을 찾는 중입니다…</p>`;
  if (a.undo) return `<p class="say-done">${a.undo.length}곳을 바꿨습니다.${a.missed ? ` 그사이 직접 고치신 ${a.missed}곳은 그대로 두었습니다.` : ""}
    <button class="link" data-act2="say-undo">되돌리기</button> <button class="link quiet" data-act2="say-close">닫기</button></p>`;
  if (a.names) return `
    <div class="mask-ask names-ask"><b>AI에 보내기 전에, 이 말을 가릴까요?</b>
      <p>이름처럼 보이지만 가릴 목록에 없는 말입니다. 이름이 아니면 체크를 빼 주세요.</p>
      ${a.names.map((x, i) => `<div class="nm-row"><label><input type="checkbox" data-sn="${i}" checked> <b>${esc(x.word)}</b></label><span class="nm-ctx">${esc(x.context || "")}</span></div>`).join("")}
      <div class="mask-btns"><button class="primary" data-act2="say-names">정하고 계속</button><button class="link quiet" data-act2="say-close">그만두기</button></div>
      ${a.err ? `<div class="error">${esc(a.err)}</div>` : ""}</div>`;
  const xs = a.changes || [], on = xs.filter((_, i) => a.pick[i]).length;
  return `
    ${a.err ? `<div class="error">${esc(a.err)}</div>` : ""}
    ${a.note ? `<p class="muted">${esc(a.note)}</p>` : ""}
    ${xs.length ? `
      ${xs.map((x, i) => `
        <div class="say-ch"><input type="checkbox" data-pick="${i}" ${a.pick[i] ? "checked" : ""} aria-label="이 문장 바꾸기">
          <div><span class="rw-l">${esc(SECTION_TITLE[x.section])} · ${!x.key ? "새 문장" : x.after ? "고침" : "빼기"}</span>
            ${x.before ? `<div class="say-old ${x.after ? "" : "cut"}">${esc(x.before)}</div>` : ""}
            ${x.after ? `<div class="rw-new">${esc(x.after)}</div>` : ""}${warnHTML(x.warn)}</div></div>`).join("")}
      <div class="rw-btns"><button class="primary" data-act2="say-apply" ${on ? "" : "disabled"}>고른 ${on}곳 바꾸기</button><button data-act2="say-close">그대로 두기</button></div>` : ""}`;
}
function paintSay() { const el = $("#say-box"); if (el) el.innerHTML = sayBoxHTML(); const b = $("[data-act2=say-ask]"); if (b) b.disabled = !!S.say.busy; }
async function askSay() {
  const text = ($("#say-in")?.value || "").trim();
  if (!text || S.say?.busy) { $("#say-in")?.focus(); return; }
  const me = S, a = (S.say = { text, busy: true });
  paintSay();
  try {
    await savedForAI();
    if (S !== me || S.say !== a) return;
    const r = await api("POST", `/api/sessions/${me.data.id}/rewrite`, { ask: text });
    Object.assign(a, { changes: r.changes, note: r.note, names: r.names, pick: r.changes.map(() => true) });
  } catch (e) {
    if (S !== me || S.say !== a || reloadIfChanged(e)) return;
    a.err = e.message;
  }
  a.busy = false;
  if (S === me && S.say === a) paintSay();
}

document.addEventListener("input", (e) => { if (S && e.target.id === "say-in") (S.say ||= {}).text = e.target.value; });
document.addEventListener("keydown", (e) => {
  if (S && e.target.id === "say-in" && e.key === "Enter" && !e.isComposing) { e.preventDefault(); askSay(); }
});
document.addEventListener("change", (e) => {
  if (S && e.target.dataset?.pick != null && S.say?.pick) { S.say.pick[Number(e.target.dataset.pick)] = e.target.checked; paintSay(); }
});
document.addEventListener("click", async (e) => {
  const b = S && e.target.closest("[data-act2]");
  if (!b) return;
  switch (b.dataset.act2) {
    case "rw-open": S.rw = S.rw?.key === b.dataset.key ? null : { key: b.dataset.key }; paintRw(); return;
    case "rw-close": S.rw = null; paintRw(); return;
    case "rw-ask": return askRewrite(b.dataset.mode);
    case "rw-apply": {
      const { undo, missed } = applyChanges(S.rw.changes);
      if (missed.length) {
        undoChanges(undo);
        S.rw = { key: S.rw.key, err: "기다리는 동안 문장이 바뀌어 적지 않았습니다. 다시 눌러 주세요." }; paintRw(); return;
      }
      S.rw = { key: S.rw.key, undo };
      return save();
    }
    case "rw-undo": undoChanges(S.rw.undo); S.rw = null; return save();
    case "say-ask": return askSay();
    case "say-close": S.say = { text: "" }; $("#say-in").value = ""; paintSay(); return;
    case "say-names": {
      const a = S.say, me = S;
      const items = a.names.map((x, i) => ({ word: x.word, as_: x.as || "", kind: x.kind || "인물", mask: $(`[data-sn="${i}"]`).checked }));
      try {
        const d = await api("PUT", `/api/sessions/${S.data.id}/names`, { items });
        if (S !== me) return;
        S.data.ai = d.ai;
        return askSay();
      } catch (err) { if (!reloadIfChanged(err)) { a.err = err.message; paintSay(); } }
      return;
    }
    case "say-apply": {
      const a = S.say, { undo, missed } = applyChanges(a.changes.filter((_, i) => a.pick[i]), a.text);
      S.say = { text: "", undo, missed: missed.length };
      await save();
      if (S?.review && !fullOpen()) autoDigest();
      return;
    }
    case "say-undo": {
      undoChanges(S.say.undo); S.say = { text: "" };
      await save();
      if (S?.review && !fullOpen()) autoDigest();
    }
  }
});

const TODO_SHOW = 5;
function homeTodoHTML() {
  const xs = L.todo || [];
  if (!xs.length || (L.filter || "").trim()) return "";
  const n = (k) => xs.filter((x) => x.kind === k).length;
  const head = [["녹음", "멈춘 녹음"], ["검토", "확인할 문장이 남은 일지"], ["초안", "초안 없는 회기"]].filter(([k]) => n(k)).map(([k, t]) => `${t} ${n(k)}개`).join(" · ");
  return `
    <section class="todo-strip">
      <div class="ts-h"><b>할 일</b> <span class="muted">${head}</span></div>
      ${(L.todoAll ? xs : xs.slice(0, TODO_SHOW)).map((x) => `
        <div class="ts-row"><a href="#/s/${x.id}"><b>${esc(x.name)}</b> ${x.회기 ? `${x.회기}회기` : ""} <span class="muted">${esc(x.상담일)}</span><span class="ts-k">${esc(x.text)}</span></a>
          <button class="link quiet" data-todo-hide="${x.id}" title="할 일에서 빼기 (회기는 지워지지 않습니다)" aria-label="할 일에서 빼기">×</button></div>`).join("")}
      ${xs.length > TODO_SHOW ? `<button class="link quiet" data-todo-all>${L.todoAll ? "줄이기 ▴" : `${xs.length - TODO_SHOW}개 더 보기 ▾`}</button>` : ""}
    </section>`;
}
document.addEventListener("click", async (e) => {
  if (S || !L) return;
  if (e.target.closest("[data-todo-all]")) { L.todoAll = !L.todoAll; renderList(); return; }
  const h = e.target.closest("[data-todo-hide]");
  if (!h) return;
  try { await api("POST", `/api/sessions/${h.dataset.todoHide}/todo-hide`); L.todo = L.todo.filter((x) => x.id !== Number(h.dataset.todoHide)); renderList(); }
  catch (err) { $("#err").innerHTML = `<div class="error">${esc(err.message)}</div>`; }
});

let F = { cid: null, q: "", tab: "list", res: null, flow: null, err: null };

function folderToolsHTML(cur) {
  if (F.cid !== cur.id) F = { cid: cur.id, q: "", tab: "list", res: null, flow: null, err: null };
  return `
    <div class="ftools">
      <div class="tabs"><button class="${F.tab === "list" ? "on" : ""}" data-ftab="list">회기 목록</button><button class="${F.tab === "flow" ? "on" : ""}" data-ftab="flow">변화 보기</button></div>
      <input type="search" id="csearch" autocomplete="off" placeholder="이 내담자 기록에서 찾기" value="${esc(F.q)}">
    </div>
    <div id="fbody">${folderBodyHTML()}</div>`;
}
const searching = () => F.q.replace(/\s/g, "").length >= 2;
function folderBodyHTML() {
  if (F.err) return `<div class="error">${esc(F.err)}</div>`;
  if (searching()) return F.res ? searchHTML(F.res) : `<p class="muted"><span class="spinner"></span>찾는 중…</p>`;
  if (F.q.trim()) return `<p class="muted small">두 글자 이상 적으면 이 내담자의 일지·축어록에서 찾습니다.</p>${F.tab === "flow" ? "" : sessionsTableHTML()}`;
  if (F.tab === "flow") return F.flow ? flowTableHTML(F.flow) : `<p class="muted"><span class="spinner"></span>불러오는 중…</p>`;
  return sessionsTableHTML();
}
function paintFolder() { const el = $("#fbody"); if (el) el.innerHTML = folderBodyHTML(); }
async function loadFolderBody() {
  const f = F, q = F.q;
  if (!searching() && F.tab !== "flow") return;
  try {
    if (searching()) { const r = await api("GET", `/api/clients/${f.cid}/search?q=${encodeURIComponent(q)}`); if (F !== f || F.q !== q) return; f.res = r; }
    else { const r = await api("GET", `/api/clients/${f.cid}/flow`); if (F !== f) return; f.flow = r.flow; }
    f.err = null;
  } catch (e) { if (F !== f) return; f.err = e.message; }
  if (!S && L) paintFolder();
}
let findTimer = null;
document.addEventListener("input", (e) => {
  if (S || !L || e.target.id !== "csearch") return;
  F.q = e.target.value; F.res = null; F.err = null;
  paintFolder();
  clearTimeout(findTimer);
  findTimer = setTimeout(loadFolderBody, 300);
});
document.addEventListener("click", (e) => {
  const t = !S && L && e.target.closest("[data-ftab]");
  if (!t) return;
  Object.assign(F, { tab: t.dataset.ftab, q: "", res: null, err: null });
  $("#csearch").value = "";
  document.querySelectorAll("[data-ftab]").forEach((b) => b.classList.toggle("on", b === t));
  paintFolder(); loadFolderBody();
});

const hitText = (x) => `${esc(x.앞)}<mark>${esc(x.말)}</mark>${esc(x.뒤)}`;
function searchHTML(r) {
  const failed = r.failed ? `<p class="muted">읽지 못한 일지 파일 ${r.failed}개는 찾아보지 못했습니다.</p>` : "";
  if (!r.sessions.length && !r.files.length) return `<p class="muted">이 내담자의 기록에 ‘${esc(F.q.trim())}’이(가) 없습니다.</p>${failed}`;
  const where = (x) => (x.key ? `?card=${encodeURIComponent(x.key)}` : x.칸 === "개인 메모" ? "?memo" : "?goal");
  return `
    <div class="found">
      ${r.sessions.map((s) => `
        <section><h4><a href="#/s/${s.id}">${s.회기 ? `${s.회기}회기` : esc(s.title)}</a> <span class="muted">${esc(s.상담일)}</span></h4>
          ${s.일지.map((x) => `<a class="hit" href="#/s/${s.id}${where(x)}"><span class="hit-k">${esc(x.칸)}</span><span>${hitText(x)}</span></a>`).join("")}
          ${s.대화.map((x) => `<a class="hit talk" href="#/s/${s.id}?u=${encodeURIComponent(x.발화)}"><span class="hit-k">대화 ${fmt(x.시각)}</span><span>${esc(x.화자)}: ${hitText(x)}</span></a>`).join("")}
          ${s.대화수 > s.대화.length ? `<p class="muted small">대화에 ${s.대화수 - s.대화.length}곳 더 있습니다.</p>` : ""}</section>`).join("")}
      ${r.files.length ? `<section><h4>프로그램으로 만들지 않은 일지 파일</h4>
        ${r.files.map((x) => `<button class="hit" data-lact="open-file" data-path="${esc(x.path)}" title="한글로 열기"><span class="hit-k">${esc(x.name)}</span><span>${hitText(x)}</span></button>`).join("")}</section>` : ""}
      ${failed}
    </div>`;
}

function flowTableHTML(rows) {
  if (!rows.length) return `<div class="empty-folder">아직 회기가 없습니다.</div>`;
  const list = (xs) => (xs.length ? `<ul>${xs.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : `<span class="faint">—</span>`);
  return `
    <table class="sessions flow-t">
      <tr><th style="width:92px">회기</th><th>나눈 이야기</th><th>지난 회기와 달라진 점</th><th>과제·다음 계획</th></tr>
      ${rows.map((x) => `
        ${x.목표.length ? `<tr class="goal-tr"><td colspan="4"><b>상담목표</b> ${x.목표.map(esc).join(" / ")}</td></tr>` : ""}
        <tr data-open="#/s/${x.id}" title="누르면 이 회기가 열립니다">
          <td class="no">${x.회기 ? `${x.회기}회기` : "-"}<div class="muted small">${esc(x.상담일 || "")}</div>${x.위험 ? `<div class="chk-text small">위험 기록 ${x.위험}건</div>` : ""}</td>
          ${x.비었음 ? `<td colspan="3" class="muted">아직 일지 내용이 없습니다</td>` : `<td>${x.핵심 ? esc(x.핵심) : `<span class="faint">—</span>`}</td><td>${list(x.변화)}</td><td>${list(x.과제)}</td>`}
        </tr>`).join("")}
    </table>
    <p class="muted small">이미 쓴 일지와 요약에서 가져온 것입니다 (AI를 쓰지 않습니다). 위험 기록은 줄이지 않고 건수만 보이니 그 회기에서 확인하세요.</p>`;
}

function gotoPlace() {
  const m = location.hash.match(/\?(card|u|memo|goal)(?:=(.+))?$/);
  if (!m || !S || jobPending()) return;
  const v = m[2] && decodeURIComponent(m[2]);
  if (m[1] === "u") { jumpTo(v, false); return; }
  if (!S.review) return;
  if (m[1] === "memo") { (S.sec ||= new Set()).add("memo"); render(); $("#sec-memo")?.scrollIntoView({ block: "center" }); return; }
  S.full = true; S.dg = null; render();
  const show = () => {
    const el = m[1] === "goal" ? $(".doc-line.goal") : document.querySelector(`.doc-line[data-key="${CSS.escape(v)}"]`);
    if (!el) return;
    el.scrollIntoView({ block: "center" });
    el.classList.add("flash"); setTimeout(() => el.classList.remove("flash"), 2000);
  };
  show();
  if (S.dgBusy) settle(show);
}
async function settle(show) {
  const me = S, y = window.scrollY;
  while (S === me && me.dgBusy) await new Promise((r) => setTimeout(r, 200));
  if (S === me && Math.abs(window.scrollY - y) < 5) show();
}

const voiceHTML = (s) => !s.voice.length && !s.habits.length ? "" : `
    <div class="st-seen">
      ${s.voice.length ? `<b>이렇게 읽은 말투</b><ul>${s.voice.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
      ${s.habits.length ? `<b>초안을 고치며 되풀이한 버릇</b>
        ${s.habits.map((h, i) => `<div class="st-nm"><span>${esc(h.전)} → <b>${esc(h.후)}</b> <span class="muted small">${h.번}번</span></span><button class="link quiet" data-hb="${i}">쓰지 않기</button></div>`).join("")}` : ""}
    </div>`;
let Y = null;
async function renderStyle(msg = "") {
  const el = $("#style-box");
  if (!el) return;
  let s;
  try { s = await api("GET", "/api/settings/style"); }
  catch (e) { el.innerHTML = `<div class="error">${esc(e.message)}</div>`; return; }
  const full = s.examples.length >= s.max;
  Y = { text: "", hide: [], keep: [], seen: null, limit: s.limit };
  el.innerHTML = `
    <p class="muted small">예전에 쓴 일지 문장을 넣어 두면 AI가 초안·요약을 쓰거나 문장을 다듬을 때 그 말투를 따릅니다. ${s.max}개까지, 하나에 ${s.limit}자까지 넣을 수 있습니다.
      이름과 날짜를 ○○로 바꾼 글만 이 PC에 저장합니다. 말투는 이 PC에서 재어 규칙으로 바꾸고, AI에는 그 규칙과 본보기 문장 몇 개만 보냅니다.</p>
    ${voiceHTML(s)}
    ${s.examples.length || s.habits.length ? `<label class="st-on"><input type="checkbox" id="st-on" ${s.on ? "checked" : ""}> 내 문체로 쓰기</label>` : ""}
    ${s.examples.map((x, i) => `<details class="st-ex"><summary><span>예시 ${i + 1} · ${esc(x.글.replace(/\s+/g, " ").slice(0, 46))}…</span> <button class="link quiet" data-st-del="${esc(x.id)}">지우기</button></summary><p>${esc(x.글)}</p></details>`).join("")}
    ${full ? `<p class="muted small">예시가 다 찼습니다. 바꾸려면 하나를 지우고 넣어 주세요.</p>` : `
      <textarea id="st-text" rows="5" placeholder="일지의 ‘상담 내용’이나 ‘상담자 의견’ 부분을 붙여 넣어 주세요"></textarea>
      <div class="rw-btns"><button id="st-check">확인하기</button>
        <label class="btn">파일에서 가져오기<input type="file" id="st-file" accept=".hwpx,.hwp,.txt" hidden></label><span class="muted small">HWPX · TXT</span></div>`}
    <div id="st-seen">${msg}</div>`;
  $("#st-on")?.addEventListener("change", async (e) => {
    try { await api("PUT", "/api/settings/style", { on: e.target.checked }); } catch (err) { e.target.checked = !e.target.checked; styleErr(err); }
  });
  el.querySelectorAll("[data-st-del]").forEach((b) => b.addEventListener("click", async (e) => {
    e.preventDefault();
    if (!confirm("이 문체 예시를 지울까요?")) return;
    try { await api("DELETE", `/api/settings/style/${b.dataset.stDel}`); renderStyle(); } catch (err) { styleErr(err); }
  }));
  el.querySelectorAll("[data-hb]").forEach((b) => b.addEventListener("click", async () => {
    const h = s.habits[Number(b.dataset.hb)];
    try { await api("PUT", "/api/settings/style/habit", { 전: h.전, 후: h.후 }); renderStyle(); } catch (err) { styleErr(err); }
  }));
  $("#st-text")?.addEventListener("input", (e) => { Object.assign(Y, { text: e.target.value, seen: null }); $("#st-seen").innerHTML = ""; });
  $("#st-check")?.addEventListener("click", checkStyle);
  $("#st-file")?.addEventListener("change", async (e) => {
    const f = e.target.files[0];
    e.target.value = "";
    if (!f) return;
    try {
      const r = await uploadBinary(`/api/settings/style/file?name=${encodeURIComponent(f.name)}`, f);
      $("#st-text").value = Y.text = r.text;
      await checkStyle();
    } catch (err) { styleErr(err); }
  });
}
const styleErr = (err) => { const el = $("#st-seen"); if (el) el.innerHTML = `<div class="error">${esc(err.message)}</div>`; };
async function checkStyle() {
  if (!Y.text.trim()) { $("#st-text").focus(); return; }
  const text = Y.text;
  let s;
  try { s = await api("POST", "/api/settings/style/check", { text, hide: Y.hide, keep: Y.keep }); }
  catch (err) { styleErr(err); return; }
  if (Y.text !== text || !$("#st-seen")) return;
  Y.seen = s;
  const over = s.글.length > Y.limit;
  $("#st-seen").innerHTML = `
    <div class="st-seen">
      <b>이렇게 저장됩니다</b> <span class="${over ? "chk-text" : "muted"} small">${s.글.length}자${over ? ` · ${Y.limit}자 안으로 줄여 주세요. 말투가 잘 드러나는 부분만 남기면 됩니다` : ""}</span>
      ${s.뺀문장 ? `<p class="muted small">위험 관련 문장이 든 ${s.뺀문장}줄은 뺐습니다.</p>` : ""}
      <div class="st-pre">${esc(s.글)}</div>
      ${s.이름.length ? `<p><b>이 말은 이름인가요?</b></p>
        ${s.이름.map((x, i) => `<div class="st-nm"><b>${esc(x.word)}</b><button data-st-hide="${i}">이름 · 가리기</button><button data-st-keep="${i}">이름 아님</button></div>`).join("")}` : over ? "" : `
        <label class="st-ok"><input type="checkbox" id="st-ok"> 읽어 보았고, 누구의 기록인지 알아볼 수 있는 내용이 없습니다</label>
        <p class="muted small">이름은 규칙으로 찾아서 놓칠 수 있습니다. 남아 있으면 위 칸에서 지우고 다시 ‘확인하기’를 눌러 주세요.</p>
        <button class="primary" id="st-save" disabled>예시로 저장</button>`}
    </div>`;
  const pick = (attr, to) => $("#st-seen").querySelectorAll(`[data-st-${attr}]`).forEach((b) => b.addEventListener("click", () => {
    to.push(s.이름[Number(b.getAttribute(`data-st-${attr}`))].word); checkStyle(); }));
  pick("hide", Y.hide); pick("keep", Y.keep);
  $("#st-ok")?.addEventListener("change", (e) => ($("#st-save").disabled = !e.target.checked));
  $("#st-save")?.addEventListener("click", async () => {
    try { await api("POST", "/api/settings/style", { text, hide: Y.hide, keep: Y.keep, ok: $("#st-ok").checked }); }
    catch (err) { alert(err.message); return; }
    renderStyle(`<p class="ok-msg">✔ 저장했습니다. 다음에 만드는 초안부터 이 말투를 따릅니다.</p>`);
  });
}
