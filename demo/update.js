"use strict";

let U = null;
let updLater = 0;        // '나중에'를 누른 시각. 3시간 동안은 알림을 다시 띄우지 않는다
const LATER_MS = 3 * 3600 * 1000;
const pageErrors = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

window.addEventListener("error", (e) => {
  const at = (e.filename || "").match(/([a-z]+\.js)/);
  if (e.error && at) pageErrors.push(`${e.error.name} ${at[1]}:${e.lineno}`);
});

async function loadUpdate(check = false) {
  U = await api(check ? "POST" : "GET", check ? "/api/update/check" : "/api/update");
  renderUpdateBar();
  return U;
}

const newsHTML = (news) => news.map((v) => `
  <div class="upd-v"><b>${esc(v.version)}</b> <span class="muted small">${esc(v.date)}</span>
    <ul>${v.notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul></div>`).join("");

function renderUpdateBar() {
  $("#upd-bar")?.remove();
  const r = U?.result;
  if (!r && (!U?.available || U.step || Date.now() - updLater < LATER_MS || U.developer)) return;
  const el = document.createElement("div");
  el.id = "upd-bar";
  el.className = "upd-bar" + (r && !r.ok ? " bad" : "");
  el.innerHTML = r
    ? `<p>${r.ok ? `✔ ${esc(r.version)} 버전으로 업데이트했습니다.` : `업데이트하지 못해 ${esc(r.old_version)} 버전을 그대로 씁니다. ${esc(r.why)}`}</p><button data-upd="ok">확인</button>`
    : `<p><b>새 버전 ${esc(U.available.version)}</b>이 있습니다.</p><button class="primary" data-upd="show">바뀐 점 보기</button><button data-upd="later">나중에</button>`;
  document.body.appendChild(el);
}

document.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-upd]");
  if (!b) return;
  switch (b.dataset.upd) {
    case "later": updLater = Date.now(); renderUpdateBar(); return;
    case "ok": try { U = await api("DELETE", "/api/update/result"); } catch { U.result = null; } renderUpdateBar(); return;
    case "show": openUpdateModal(); return;
    case "go": startUpdate(); return;
    case "feedback": openFeedback(); return;
    case "learned": openLearned(); return;
    case "learned-later": try { await api("POST", "/api/learned/later"); } catch { /* 다음에 다시 보일 뿐 */ } learnedStatus(); return;
  }
});

function openUpdateModal() {
  openModal("새 버전", `
    ${newsHTML(U.available.news)}
    <p class="muted small">프로그램이 잠깐 꺼졌다가 다시 켜집니다. 보통 1분 안에 끝납니다.<br>상담 자료, 일지, AI 연결, 설정은 그대로입니다.</p>
    <div id="upd-err"></div>
    <p><button class="primary" data-upd="go">지금 업데이트</button> <button data-close>나중에</button></p>`);
}

async function startUpdate() {
  const fail = (msg) => { const el = $("#upd-err"); if (el) el.innerHTML = `<div class="error">${esc(msg)}</div>`; else alert(msg); };
  try {
    document.activeElement?.blur();
    if (S) await save(false);
    else await sleep(900);
    U = await api("POST", "/api/update/start");
  } catch (e) { fail(e.message); return; }
  const target = U.available.version;
  $("#modal")?.close();
  const ov = document.createElement("dialog");
  ov.className = "modal upd-wait";
  ov.innerHTML = `<div class="modal-b"><p><span class="spinner"></span><b>업데이트하는 중입니다</b></p><p id="upd-step">${esc(U.step || "")}</p><p class="muted small">이 창과 컴퓨터를 끄지 말아 주세요.</p></div>`;
  ov.addEventListener("cancel", (e) => e.preventDefault());
  document.body.appendChild(ov);
  ov.showModal();
  let down = false;
  for (let i = 0; i < 3600; i++) {
    await sleep(1000);
    let st;
    try { st = await api("GET", "/api/update"); } catch { down = true; $("#upd-step").textContent = "프로그램을 바꾸고 다시 켜는 중입니다…"; continue; }
    if (st.result || st.current === target || (down && !st.step)) { location.reload(); return; }
    if (!st.step && st.error) { ov.close(); ov.remove(); U = st; renderUpdateBar(); openUpdateModal(); fail(st.error); return; }
    if (st.step) $("#upd-step").textContent = st.step;
  }
}

async function renderUpdate(msg = "") {
  const el = $("#update-box");
  if (!el) return;
  try { if (!U) await loadUpdate(); } catch (e) { el.innerHTML = `<div class="error">${esc(e.message)}</div>`; return; }
  const head = `<p>지금 버전 <b>${esc(U.current)}</b></p>`;
  if (U.developer) { el.innerHTML = head + `<p class="muted small">이 컴퓨터는 프로그램을 만드는 곳이라 업데이트를 받지 않습니다.</p>`; return; }
  el.innerHTML = head + (U.key_set ? `
      ${U.available ? `<p>새 버전 <b>${esc(U.available.version)}</b>이 있습니다. <button class="primary" data-upd="show">바뀐 점 보기</button></p>` : U.checked && !U.error ? `<p class="ok-msg">✔ 가장 새로운 버전입니다.</p>` : ""}
      <p class="muted small">프로그램을 켜 두면 몇 시간마다 스스로 새 버전을 확인하고, 있으면 아래쪽에 알려 드립니다.</p>
      <p><button id="upd-check">지금 확인</button>${U.own_key ? ` <button id="upd-del">열쇠 지우기</button>` : ""}</p>` : `
      <p class="muted small">이 설치본은 새 버전을 받을 수 없습니다. 프로그램을 받은 곳에 새 설치 파일을 받거나 업데이트 열쇠를 받아 주세요.</p>
      <details class="small"><summary>업데이트 열쇠 넣기 (받은 열쇠가 있을 때)</summary>
      <p class="upd-key"><input type="password" id="upd-key" placeholder="github_pat_…" autocomplete="off"><button class="primary" id="upd-save">저장</button></p></details>`)
    + `<div id="upd-msg">${U.error ? `<div class="error">${esc(U.error)}</div>` : msg}</div>`;
  const act = (id, fn) => $(id)?.addEventListener("click", async () => {
    $("#upd-msg").innerHTML = `<span class="spinner"></span>확인 중…`;
    try { await fn(); renderUpdate(); } catch (e) { $("#upd-msg").innerHTML = `<div class="error">${esc(e.message)}</div>`; }
  });
  act("#upd-check", () => loadUpdate(true));
  act("#upd-save", async () => { await api("PUT", "/api/update/key", { key: $("#upd-key").value.trim() }); await loadUpdate(true); });
  act("#upd-del", async () => { if (confirm("업데이트 열쇠를 지울까요? 지우면 새 버전을 받을 수 없습니다.")) { await api("DELETE", "/api/update/key"); await loadUpdate(); } });
}

function openFeedback() {
  openModal("의견 보내기", `
    <p class="muted small">불편한 점이나 바라는 점을 적어 주세요. 프로그램이 직접 보내지 않습니다. 글을 복사해서 카톡이나 메일로 보내 주세요.</p>
    <p><select id="fb-kind"><option>불편한 점</option><option>오류</option><option>있었으면 하는 기능</option><option>기타</option></select></p>
    <textarea id="fb-text" rows="6" placeholder="예: 회기 목록에서 날짜 순서를 바꾸고 싶어요"></textarea>
    <p class="fb-warn">내담자 이름이나 상담 내용은 적지 말아 주세요.</p>
    <label class="st-on"><input type="checkbox" id="fb-err" checked> 최근 오류의 종류와 위치도 넣기 (상담 내용은 들어가지 않습니다)</label>
    <p><button class="primary" id="fb-make">보낼 글 만들기</button></p>
    <div id="fb-out"></div>`, () => {
    $("#fb-make").addEventListener("click", async () => {
      const out = $("#fb-out");
      try {
        const r = await api("POST", "/api/feedback", { kind: $("#fb-kind").value, text: $("#fb-text").value, errors: $("#fb-err").checked, page_errors: pageErrors.slice(-5) });
        out.innerHTML = `
          <p><b>이대로 보냅니다</b> <span class="muted small">고쳐도 됩니다</span></p>
          ${r.names.length ? `<div class="error">이름처럼 보이는 말이 있습니다: ${r.names.map(esc).join(", ")}. 내담자 이름이면 지워 주세요.</div>` : ""}
          <textarea id="fb-final" rows="10">${esc(r.text)}</textarea>
          <p><button class="primary" id="fb-copy">복사하기</button> <span id="fb-done"></span></p>`;
        $("#fb-copy").addEventListener("click", async () => {
          const t = $("#fb-final");
          try { await navigator.clipboard.writeText(t.value); }
          catch { t.select(); document.execCommand("copy"); }
          $("#fb-done").textContent = "✔ 복사했습니다. 카톡이나 메일에 붙여 넣어 주세요.";
        });
        out.scrollIntoView({ block: "end" });
      } catch (e) { out.innerHTML = `<div class="error">${esc(e.message)}</div>`; }
    });
  }, true);
}

async function learnedStatus() {
  const st = $("#lr-state"), box = $("#lr-nudge");
  let r;
  try { r = await api("GET", "/api/learned/nudge"); } catch { return; }
  if (st) st.innerHTML = r.count ? `<span class="count-pill" title="새로 모인 개선 자료">${r.count}</span>` : "";
  if (box) box.innerHTML = r.show ? `
    <section class="lr-nudge">
      <span>📦 고친 낱말이 <b>${r.count}개</b> 모였습니다. 보내 주시면 다음 업데이트에서 같은 받아쓰기 실수가 줄어듭니다. <span class="muted">(문장·이름은 들어 있지 않습니다)</span></span>
      <span class="lr-nudge-b"><button class="primary" data-upd="learned">보내기</button><button class="link quiet" data-upd="learned-later">다음에</button></span>
    </section>` : "";
}

async function openLearned(all = false) {
  let r;
  try { r = await api("GET", `/api/learned${all ? "?all=1" : ""}`); } catch (e) { alert(e.message); return; }
  const to = r.send_to || "";
  const mail = /^[^@\s]+@[^@\s]+$/.test(to), url = /^https?:\/\//.test(to);
  const n = all ? r.total : r.count;
  const how = mail ? "메일 쓰기 창이 열리면 [보내기]만 누르세요." : url ? "열린 곳에 붙여 넣으면 됩니다(이미 복사해 둡니다)." : "복사해 드리면 카톡이나 메일에 붙여 넣어 프로그램을 준 사람에게 보내 주세요.";
  const label = mail ? "메일로 보내기" : url ? "보내는 곳 열기" : "복사해서 보내기";
  openModal("개선 자료 보내기", n ? `
    <p class="lr-big">${all ? "모인" : "새로 모인"} 고친 낱말 <b>${n}개</b></p>
    <p>보내 주시면 다음 업데이트에서 모든 분의 프로그램이 같은 받아쓰기 실수를 덜 하게 됩니다.
      <b>문장과 이름은 들어 있지 않습니다.</b></p>
    <p class="lr-go"><button class="primary big" id="lr-send">${label}</button> <span id="lr-done" class="muted"></span></p>
    <p class="muted small">${esc(how)}</p>
    <details class="small"><summary>보낼 내용 보기 · 빼고 싶은 줄 지우기</summary>
      <textarea id="lr-text" rows="10">${esc(r.text)}</textarea>
      <p><button id="lr-save">파일로 저장</button>${!all && r.total > r.count ? ` <button class="link" id="lr-all">이미 보낸 것까지 모두 보기</button>` : ""}</p></details>` : `
    <p>아직 새로 모인 것이 없습니다.</p>
    <p class="muted small">받아쓰기를 고치거나 ‘이름 아님’이라고 답하면 그 낱말이 모입니다. 모이면 첫 화면에서 알려 드립니다.</p>
    ${r.total ? `<p><button class="link" id="lr-all">이미 보낸 것까지 모두 보기</button></p>` : ""}`, () => {
    const val = () => $("#lr-text").value;
    $("#lr-all")?.addEventListener("click", () => openLearned(true));
    $("#lr-save")?.addEventListener("click", async () => {
      try { const s = await api("POST", "/api/learned/save", { text: val() }); $("#lr-done").textContent = `✔ 저장했습니다: ${s.path}`; }
      catch (e) { $("#lr-done").textContent = e.message; }
    });
    $("#lr-send")?.addEventListener("click", async () => {
      const text = val();
      let copied = true;
      try { await navigator.clipboard.writeText(text); } catch { try { $("#lr-text").select(); copied = document.execCommand("copy"); } catch { copied = false; } }
      if (mail) location.href = `mailto:${to}?subject=${encodeURIComponent("상담일지 개선 자료")}&body=${encodeURIComponent(text)}`;
      else if (url) window.open(to, "_blank");
      if (!mail && !copied) {
        $("#modal details").open = true; $("#lr-text").focus(); $("#lr-text").select();
        $("#lr-done").textContent = "복사하지 못했습니다. 아래 글이 골라져 있으니 Ctrl+C로 복사해 주세요.";
        return;
      }
      try { await api("POST", "/api/learned/sent", { text }); } catch { /* 다음에 같은 것이 다시 보일 뿐 */ }
      $("#lr-done").textContent = mail ? "✔ 메일 창을 열었습니다. 고맙습니다!" : "✔ 복사했습니다. 붙여 넣어 보내 주세요. 고맙습니다!";
      learnedStatus();
    });
  }, true);
}

(async () => {
  for (;;) {
    try { if (!U?.step) await loadUpdate(); } catch { /* 업데이트 확인이 안 되어도 프로그램은 그대로 쓴다 */ }
    await sleep(U && U.key_set && !U.developer && !U.checked ? 30000 : 600000);
  }
})();
