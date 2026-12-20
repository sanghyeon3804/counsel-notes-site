"use strict";

(() => {
  const MOVE = 6, ZOOM = 1.12, GROW = (ZOOM - 1) / 2;
  const SP = `<span class="cn-sp" aria-hidden="true">✦</span>`;
  const NO_START = "a, img, input, textarea, select, option, label, summary, [contenteditable=''], [contenteditable=true], [draggable=true], audio, video";
  let K = 1;
  let P = null;
  let B = null;

  const app = () => document.getElementById("app");
  const dlg = () => document.querySelector("dialog[open]");
  const scope = () => dlg() || app();
  const host = () => dlg() || document.body;
  const px = (v) => v / K + "px";
  const hit = (b, r) => b.width > 0 && b.height > 0 && b.right > r.x && b.left < r.x + r.w && b.bottom > r.y && b.top < r.y + r.h;
  const inR = (b, r) => { const cx = (b.left + b.right) / 2, cy = (b.top + b.bottom) / 2; return cx >= r.x && cx <= r.x + r.w && cy >= r.y && cy <= r.y + r.h; };
  function measureZoom() {
    const p = document.createElement("div");
    p.style.cssText = "position:fixed;left:0;top:0;width:100px;height:1px;visibility:hidden;pointer-events:none";
    document.body.append(p); K = p.getBoundingClientRect().width / 100 || 1; p.remove();
  }

  function onText(x, y) {
    const rg = document.caretRangeFromPoint?.(x, y), n = rg?.startContainer;
    if (!n || n.nodeType !== 3) return false;
    const t = n.textContent;
    for (const o of [rg.startOffset - 1, rg.startOffset]) {
      if (o < 0 || o >= t.length || !/\S/.test(t[o])) continue;
      const g = document.createRange(); g.setStart(n, o); g.setEnd(n, o + 1);
      for (const b of g.getClientRects()) if (x >= b.left - 2 && x <= b.right + 2 && y >= b.top - 2 && y <= b.bottom + 2) return true;
    }
    return false;
  }
  function canStart(e) {
    const t = e.target;
    if (!(t instanceof Element) || !scope()?.contains(t) || t.closest(NO_START)) return false;
    if (t.tagName === "DIALOG") { const b = t.getBoundingClientRect(); if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) return false; }
    const de = document.documentElement;
    if (e.clientX >= de.clientWidth || e.clientY >= de.clientHeight) return false;
    if ((t.clientWidth && e.offsetX > t.clientWidth) || (t.clientHeight && e.offsetY > t.clientHeight)) return false;
    return !onText(e.clientX, e.clientY);
  }

  function boxWords(ta) {
    const cs = getComputedStyle(ta), rc = ta.getBoundingClientRect(), m = document.createElement("div");
    for (const p of ["fontFamily", "fontSize", "fontWeight", "fontStyle", "letterSpacing", "wordSpacing", "lineHeight", "textTransform", "textIndent", "tabSize",
      "paddingTop", "paddingRight", "paddingBottom", "paddingLeft", "borderTopWidth", "borderRightWidth", "borderBottomWidth", "borderLeftWidth", "boxSizing", "wordBreak", "overflowWrap", "textAlign"]) m.style[p] = cs[p];
    Object.assign(m.style, { position: "fixed", left: px(rc.left), top: px(rc.top), width: cs.width, margin: "0", visibility: "hidden", whiteSpace: "pre-wrap", borderStyle: "solid", borderColor: "transparent", pointerEvents: "none" });
    for (const tok of ta.value.split(/(\s+)/)) {
      if (!tok) continue;
      if (/\S/.test(tok)) { const s = document.createElement("span"); s.textContent = tok; m.append(s); } else m.append(tok);
    }
    document.body.append(m);
    const dy = ta.scrollTop * K;
    const out = [...m.children].map((s) => { const b = s.getBoundingClientRect(); return { t: s.textContent, b: { left: b.left, right: b.right, top: b.top - dy, bottom: b.bottom - dy, width: b.width, height: b.height } }; });
    m.remove();
    return out;
  }
  function textWords(el) {
    const out = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) {
      for (const mt of n.textContent.matchAll(/\S+/g)) {
        const g = document.createRange(); g.setStart(n, mt.index); g.setEnd(n, mt.index + mt[0].length);
        out.push({ t: mt[0], b: g.getBoundingClientRect() });
      }
    }
    return out;
  }

  const risky = (c) => !c || c.deleted || !c.text.trim() || c.section === "위험발언" || c.요소 === "위험성판단";
  function pickText(r) {
    const none = { keys: [], quote: "", shown: "" };
    if (!onSession() || !S?.review || dlg()) return none;
    const items = [];
    for (const ta of app().querySelectorAll("textarea.doc-text[data-doc]")) {
      if (!hit(ta.getBoundingClientRect(), r)) continue;
      const c = cardByKey(ta.dataset.doc);
      if (risky(c)) continue;
      const ws = boxWords(ta), inside = ws.filter((x) => inR(x.b, r));
      if (inside.length) items.push({ keys: [c.key], words: inside.map((x) => x.t), whole: inside.length === ws.length, text: ta.value });
    }
    const lines = S.review.요약?.줄 || [];
    for (const b of app().querySelectorAll(".dg-line[data-dg]")) {
      const x = lines[Number(b.dataset.dg)];
      if (!/^\d+$/.test(b.dataset.dg) || !x || !hit(b.getBoundingClientRect(), r)) continue;
      const inside = textWords(b.querySelector(".dg-x") || b).filter((w) => inR(w.b, r));
      const keys = x.원문.filter((k) => !risky(cardByKey(k)));
      if (inside.length && keys.length) items.push({ keys, words: inside.map((w) => w.t), whole: false, summary: true });
    }
    if (!items.length) return none;
    const keys = [...new Set(items.flatMap((x) => x.keys))];
    const where = items.some((x) => x.summary) ? "네모·요약" : "네모·일지";
    if (items.length === 1 && !items[0].whole) { const q = items[0].words.join(" "); return { keys, quote: q, shown: q, where }; }
    const shown = items.length === 1 ? items[0].words.join(" ") : `문장 ${keys.length}개 통째로`;
    return { keys, quote: "", shown, where };
  }
  const onSession = () => location.hash.startsWith("#/s/") && !!S?.data;
  const folderCase = () => (location.hash.startsWith("#/c/") ? decodeURIComponent(location.hash.slice(4).split("?")[0]) : "");
  const canAI = () => !dlg() && (onSession() || !!folderCase());

  function makeLens(r) {
    const a = scope(), ar = a.getBoundingClientRect();
    const lens = document.createElement("div");
    lens.className = "cn-lens"; lens.inert = true; lens.setAttribute("aria-hidden", "true");
    Object.assign(lens.style, { left: px(r.x), top: px(r.y), width: px(r.w), height: px(r.h) });
    const inner = document.createElement("div");
    inner.className = "cn-lens-in";
    Object.assign(inner.style, { left: (ar.left - r.x) / K - 2 + "px", top: (ar.top - r.y) / K - 2 - (a.tagName === "DIALOG" ? a.scrollTop : 0) + "px", width: px(ar.width) });
    const copy = a.cloneNode(true);
    const os = [a, ...a.querySelectorAll("*")], cs = [copy, ...copy.querySelectorAll("*")], later = [];
    for (let i = 0; i < os.length; i++) {
      const o = os[i], c = cs[i];
      c.removeAttribute("id"); c.removeAttribute("name"); c.removeAttribute("autofocus");
      if (/^(TEXTAREA|INPUT|SELECT)$/.test(o.tagName)) { c.value = o.value; if ("checked" in o) c.checked = o.checked; }
      if (/^(AUDIO|VIDEO|IFRAME)$/.test(o.tagName)) { c.removeAttribute("src"); c.removeAttribute("autoplay"); }
      const pos = getComputedStyle(o).position;
      if (pos === "fixed" || pos === "sticky" || o.scrollTop || o.scrollLeft) later.push([o, c, pos]);
    }
    let shown = copy;
    if (a.tagName === "DIALOG") {
      const acs = getComputedStyle(a);
      shown = document.createElement("div"); shown.className = a.className;
      Object.assign(shown.style, { background: acs.backgroundColor, color: acs.color, borderRadius: acs.borderRadius, width: px(ar.width) });
      shown.append(...copy.childNodes);
    }
    inner.append(shown); lens.append(inner); host().append(lens);
    for (const [o, c, pos] of later) {
      const ob = o.getBoundingClientRect();
      if (pos === "fixed") {
        Object.assign(c.style, { position: "fixed", left: px(ob.left - r.x - 2 * K), top: px(ob.top - r.y - 2 * K), right: "auto", bottom: "auto", width: px(ob.width), height: px(ob.height), margin: "0" });
      } else if (pos === "sticky") {
        Object.assign(c.style, { position: "relative", top: "0px", left: "0px", bottom: "auto", right: "auto" });
        const cb = c.getBoundingClientRect();
        c.style.top = px(ob.top - cb.top); c.style.left = px(ob.left - cb.left);
      }
      if (o.scrollTop || o.scrollLeft) { c.scrollTop = o.scrollTop; c.scrollLeft = o.scrollLeft; }
    }
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) void lens.offsetWidth;
    lens.classList.add("up");
    return lens;
  }

  const shown = (c) => c && c !== "transparent" && !/rgba\([^)]*,\s*0\)$/.test(c);
  const named = (t, hide) => !hide || hide.some((h) => h && t.includes(h));
  const fontOf = (cs) => `${cs.fontStyle} ${cs.fontWeight} ${parseFloat(cs.fontSize) * K}px ${cs.fontFamily}`;
  function maskedPicture(r, hide = null) {
    const dpr = devicePixelRatio || 1, cv = document.createElement("canvas");
    cv.width = Math.round(r.w * dpr); cv.height = Math.round(r.h * dpr);
    const g = cv.getContext("2d");
    g.scale(dpr, dpr); g.translate(-r.x, -r.y);
    g.fillStyle = getComputedStyle(document.body).backgroundColor || "#f4f3f0"; g.fillRect(r.x, r.y, r.w, r.h);
    const bar = (b) => { g.fillStyle = "#d9d5cd"; const h = Math.max(4, b.height * .62); g.beginPath(); g.roundRect(b.left, b.top + (b.height - h) / 2, Math.max(4, b.width), h, 3); g.fill(); };
    const word = (t, b, cs) => {
      if (named(t, hide)) return bar(b);
      g.font = fontOf(cs); g.fillStyle = cs.color; g.textBaseline = "middle"; g.fillText(t, b.left, b.top + b.height / 2);
    };
    const a = scope();
    for (const el of [a, ...a.querySelectorAll("*")]) {
      const b = el.getBoundingClientRect();
      if (!hit(b, r)) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === "hidden" || cs.opacity === "0") continue;
      const rad = (parseFloat(cs.borderTopLeftRadius) || 0) * K;
      if (shown(cs.backgroundColor)) { g.fillStyle = cs.backgroundColor; g.beginPath(); g.roundRect(b.left, b.top, b.width, b.height, rad); g.fill(); }
      if (parseFloat(cs.borderTopWidth) > 0 && shown(cs.borderTopColor)) { g.strokeStyle = cs.borderTopColor; g.lineWidth = 1; g.beginPath(); g.roundRect(b.left + .5, b.top + .5, b.width - 1, b.height - 1, rad); g.stroke(); }
      const own = { x: b.left, y: b.top, w: b.width, h: b.height };
      if (el.tagName === "TEXTAREA") boxWords(el).filter((x) => hit(x.b, r) && inR(x.b, own)).forEach((x) => word(x.t, x.b, cs));
      else if ((el.tagName === "INPUT" && /^(text|search|number|date|)$/.test(el.type)) || el.tagName === "SELECT") {
        const v = el.tagName === "SELECT" ? el.selectedOptions[0]?.text || "" : el.value;
        if (v) {
          g.font = fontOf(cs);
          const w = Math.min(g.measureText(v).width, b.width - 8), h = parseFloat(cs.fontSize) * K * 1.2;
          word(v, { left: b.left + (parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth)) * K, top: b.top + (b.height - h) / 2, width: w, height: h }, cs);
        }
      }
    }
    const w = document.createTreeWalker(a, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) {
      if (!/\S/.test(n.textContent) || /^(TEXTAREA|SCRIPT|STYLE|OPTION)$/.test(n.parentElement?.tagName)) continue;
      if (getComputedStyle(n.parentElement).visibility === "hidden") continue;
      const cs = getComputedStyle(n.parentElement);
      for (const mt of n.textContent.matchAll(/\S+/g)) {
        const g2 = document.createRange(); g2.setStart(n, mt.index); g2.setEnd(n, mt.index + mt[0].length);
        const rs = [...g2.getClientRects()];
        if (!rs.some((b) => hit(b, r))) continue;
        if (rs.length === 1) word(mt[0], rs[0], cs);
        else rs.forEach(bar);
      }
    }
    return cv;
  }
  function placeOf(r) {
    const h = location.hash;
    const screen = h.startsWith("#/s/") ? "회기 화면" : h.startsWith("#/c/") ? "내담자 폴더" : h.startsWith("#/u") ? "폴더 없는 회기" : h.startsWith("#/all") ? "전체 회기" : "첫 화면";
    const d = dlg();
    if (d) return `${screen} · ‘${(d.querySelector(".modal-h h3, h3, h2")?.textContent || "").trim() || "열린"}’ 창`;
    const parts = [];
    const add = (sel, name) => { for (const el of app().querySelectorAll(sel)) if (hit(el.getBoundingClientRect(), r)) { parts.push(typeof name === "function" ? name(el) : name); break; } };
    add(".paper-head", "일지 위쪽(요약·메모)");
    add(".paper-info", "회기 정보 칸");
    for (const el of app().querySelectorAll(".paper-row")) if (hit(el.getBoundingClientRect(), r)) parts.push(`‘${(el.querySelector(".pr-label")?.textContent || "").trim()}’ 칸`);
    add("aside.tx", "축어록");
    add(".folders", "왼쪽 폴더 목록");
    return [screen, ...new Set(parts)].join(" · ");
  }

  function place(el, r, grow) {
    const e = el.getBoundingClientRect(), vw = innerWidth, vh = innerHeight;
    let top = r.y + r.h * (1 + grow) + 10;
    if (top + e.height > vh - 8) top = r.y - r.h * grow - e.height - 10;
    top = Math.max(8, Math.min(top, vh - e.height - 8));
    const left = Math.max(8, Math.min(r.x - r.w * grow, vw - e.width - 8));
    el.style.left = px(left); el.style.top = px(top);
  }
  function close() {
    if (!B) return;
    if (B.ai?.changes?.length) record(B, "그대로");
    for (const k of ["lens", "menu", "pane", "mark"]) B[k]?.remove();
    B = null;
  }
  function open(r) {
    close();
    const pick = pickText(r);
    B = { r, pick };
    B.lens = makeLens(r);
    const m = (B.menu = document.createElement("div"));
    m.className = "cn-menu"; m.setAttribute("role", "toolbar"); m.setAttribute("aria-label", "고른 부분으로 할 일");
    m.innerHTML = `${canAI() ? `<button type="button" data-cn="ai">${SP}AI 도움 받기</button>` : ""}<button type="button" data-cn="fb">의견 보내기</button>`;
    host().append(m);
    place(m, r, GROW);
    m.querySelector("button").focus({ preventScroll: true });
  }
  function pane(html, grow) {
    if (!B.pane) { B.pane = document.createElement("div"); B.pane.className = "cn-pane"; host().append(B.pane); }
    B.pane.innerHTML = html;
    place(B.pane, B.r, grow);
  }

  function record(b, result) {
    const ask = b?.ai?.ask;
    if (!ask) return;
    api("POST", "/api/report/ai", { ask, where: b.pick.where || (onSession() ? "네모·회기 화면" : "네모·내담자 폴더"), n: b.pick.keys.length, result }).catch(() => {});
  }
  const CHIPS = [["짧게", "더 짧게 줄여 줘"], ["쉬운 말로", "쉬운 말로 바꿔 줘"], ["객관적으로", "더 객관적으로 써 줘"]];
  const ASKS = [["달라진 점", "지난 회기들과 비교해서 달라진 점 알려 줘"], ["목표·과제 정리", "지금까지의 상담목표와 과제를 정리해 줘"]];
  function startAI() {
    B.lens.remove(); B.lens = null; B.menu.remove(); B.menu = null;
    const mk = (B.mark = document.createElement("div"));
    mk.className = "cn-box cn-mark";
    Object.assign(mk.style, { left: px(B.r.x), top: px(B.r.y), width: px(B.r.w), height: px(B.r.h) });
    host().append(mk);
    B.ai = { text: "" };
    paintAI();
    B.pane.querySelector("#cn-ask")?.focus();
  }
  function paintAI() {
    const a = B.ai, picked = B.pick.keys.length > 0;
    const q = picked ? `<p class="cn-q">꺼낸 글: <b>${esc(B.pick.shown.length > 140 ? B.pick.shown.slice(0, 140) + "…" : B.pick.shown)}</b></p>` : "";
    let body;
    if (a.busy) body = `<p class="muted"><span class="spinner"></span>${picked ? "생각하는 중…" : "일지를 살펴보는 중…"}</p>`;
    else if (a.answer != null) body = `
      <p class="cn-said">${SP} ${esc(a.ask)}</p>
      <div class="cn-ans">${esc(a.answer)}</div>
      ${a.sessions?.length ? `<div class="cn-chips">${a.sessions.map((x) => `<a class="cn-ch-link" href="#/s/${x.id}">${x.no}회기 보기</a>`).join("")}</div>` : ""}
      <p class="cn-warn">일지에 적힌 것만 보고 한 답입니다. 위험 기록은 보지 않았습니다.</p>
      <div class="cn-acts"><button data-cn="again">다시 묻기</button><button class="link quiet" data-cn="close">닫기</button></div>`;
    else if (a.names) body = `
      <p><b>AI에 보내기 전에, 이 말을 가릴까요?</b></p><p class="cn-warn">이름처럼 보이지만 가릴 목록에 없는 말입니다. 이름이 아니면 체크를 빼 주세요.</p>
      ${a.names.map((x, i) => `<label class="cn-nm"><input type="checkbox" data-cn-nm="${i}" checked> <b>${esc(x.word)}</b></label>`).join("")}
      <div class="cn-acts"><button class="primary" data-cn="names">정하고 계속</button><button data-cn="close">그만두기</button></div>`;
    else if (a.undo) body = `<p>${a.undo.length}곳을 바꿨습니다.${a.missed ? ` 그사이 직접 고치신 ${a.missed}곳은 그대로 두었습니다.` : ""}</p>
      <div class="cn-acts"><button data-cn="undo">↺ 되돌리기</button><button class="link quiet" data-cn="close">닫기</button></div>`;
    else if (a.changes?.length) body = `
      <p class="cn-said">${SP} ${esc(a.ask)}</p>
      ${a.changes.map((x) => `<div class="cn-ch"><span class="cn-k">${esc(SECTION_TITLE[x.section] || "")} · ${!x.key ? "새 문장" : x.after ? "고침" : "빼기"}</span>
        ${x.before ? `<div class="cn-old">${esc(x.before)}</div>` : ""}${x.after ? `<div class="cn-new">${esc(x.after)}</div>` : ""}${x.warn ? `<div class="chk-text">확인: ${esc(x.warn)}</div>` : ""}</div>`).join("")}
      <div class="cn-acts"><button class="primary" data-cn="apply">바꾸기</button><button data-cn="close">그대로</button></div>`;
    else body = `
      <form class="cn-row" id="cn-form">${SP}<input id="cn-ask" autocomplete="off" maxlength="300" aria-label="AI에게 할 부탁" placeholder="${picked ? "어떻게 고칠까요? 물어봐도 됩니다" : "무엇을 도와 드릴까요? 예: 잠 이야기 나온 회기 찾아 줘"}" value="${esc(a.text)}"><button class="cn-go" aria-label="보내기">↵</button></form>
      <div class="cn-chips">${(picked ? CHIPS : ASKS).map(([l, t]) => `<button type="button" data-cn-chip="${esc(t)}">${l}</button>`).join("")}</div>
      ${a.note ? `<p class="muted">${esc(a.note)}</p>` : ""}${a.err ? `<div class="error">${esc(a.err)}</div>` : ""}
      <p class="cn-warn">${picked ? `고치기는 고른 문장 ${B.pick.keys.length}개만, ` : ""}이 내담자의 일지 문장만 이름을 가려 보냅니다 (축어록·위험 기록은 보내지 않음).</p>`;
    pane(q + body, 0);
  }
  async function ask(text) {
    text = (text || "").trim();
    if (!text || !B?.ai || B.ai.busy) return;
    const me = B, a = (B.ai = { text, ask: text, busy: true });
    paintAI();
    try {
      const ses = onSession();
      if (ses) await savedForAI();
      if (B !== me) return;
      const r = await api("POST", "/api/help", { ask: text, sid: ses ? S.data.id : null, case: ses ? "" : folderCase(), keys: me.pick.keys, quote: me.pick.quote });
      if (B !== me) return;
      if (r.mode === "답") { Object.assign(a, { answer: r.답, sessions: r.회기 }); record(me, "답함"); }
      else {
        Object.assign(a, { changes: r.changes, note: r.note, names: r.names?.length ? r.names : null });
        if (!a.names && !r.changes?.length) record(me, "고칠 곳 없음");
      }
    } catch (e) {
      if (B !== me || reloadIfChanged(e)) return;
      a.err = e.message;
      record(me, "오류");
    }
    a.busy = false;
    if (B === me) paintAI();
  }
  async function applyAI() {
    const a = B.ai, { undo, missed } = applyChanges(a.changes, a.ask);
    if (!undo.length) { Object.assign(a, { changes: null, err: "기다리는 동안 문장이 바뀌어 적지 않았습니다. 다시 부탁해 주세요." }); paintAI(); return; }
    record(B, "바꿈");
    B.ai = { undo, missed: missed.length, ask: a.ask };
    paintAI();
    await save();
    if (S?.review && !fullOpen()) autoDigest();
  }
  async function undoAI() {
    record(B, "되돌림");
    undoChanges(B.ai.undo); close();
    await save();
    if (S?.review && !fullOpen()) autoDigest();
  }
  async function decideNames() {
    const a = B.ai, me = B;
    const items = a.names.map((x, i) => ({ word: x.word, as_: x.as || "", kind: x.kind || "인물", mask: !!B.pane.querySelector(`[data-cn-nm="${i}"]`)?.checked }));
    try {
      const d = await api("PUT", `/api/sessions/${S.data.id}/names`, { items });
      if (B !== me) return;
      S.data.ai = d.ai;
      me.ai = { text: a.ask };
      return ask(a.ask);
    } catch (e) { if (B === me && !reloadIfChanged(e)) { a.err = e.message; paintAI(); } }
  }

  async function startFeedback() {
    const me = B;
    B.menu.remove(); B.menu = null;
    let st = null;
    try { st = await api("GET", "/api/report?hide=1"); } catch { st = null; }
    if (B !== me) return;
    const hide = st ? (st.hide || []).flatMap((n) => (n.length === 3 ? [n, n.slice(1)] : [n])) : null;
    const cv = maskedPicture(B.r, hide);
    cv.style.width = px(B.r.w); cv.style.height = px(B.r.h);
    B.picture = cv;
    B.lens.replaceChildren(cv.cloneNode(false));
    B.lens.firstChild.getContext("2d").drawImage(cv, 0, 0);
    B.where = placeOf(B.r);
    paintFeedback(st);
  }
  function paintFeedback(st) {
    const auto = !!(st?.on && st?.key_set), old = B.pane?.querySelector("#cn-fb")?.value || "";
    B.auto = auto;
    pane(`
      <p class="cn-q">함께 가는 것: <b>위 그림(이름만 가림)</b> · ${esc(B.where)}.</p>
      <textarea id="cn-fb" aria-label="의견" placeholder="이 부분에서 불편하거나 바랐던 것을 적어 주세요">${esc(old)}</textarea>
      <p class="cn-warn">내담자 이름이나 상담 내용은 적지 말아 주세요.</p>
      <div class="cn-acts">${auto ? `<button class="primary" data-cn="fb-send">보내기</button>` : `<button class="primary" data-cn="fb-make">보낼 글 만들기</button>`}<button data-cn="close">닫기</button></div>
      <div id="cn-fb-out"></div>`, GROW);
    const t = B.pane.querySelector("#cn-fb");
    t.focus(); t.setSelectionRange(t.value.length, t.value.length);
  }
  async function sendFeedback() {
    const t = B.pane.querySelector("#cn-fb"), out = B.pane.querySelector("#cn-fb-out"), me = B;
    if (!t.value.trim()) { t.focus(); return; }
    out.innerHTML = `<p class="muted"><span class="spinner"></span>보내는 중…</p>`;
    try {
      const r = await api("POST", "/api/report/feedback", { kind: "불편한 점", text: t.value, where: me.where, errors: true,
        page_errors: typeof pageErrors !== "undefined" ? pageErrors.slice(-5) : [], picture: me.picture.toDataURL("image/png") });
      if (B !== me) return;
      if (r.names.length) { out.innerHTML = `<div class="error">이름처럼 보이는 말이 있어 보내지 않았습니다: ${r.names.map(esc).join(", ")}. 지우고 다시 보내 주세요.</div>`; return; }
      if (!r.queued) return makeFeedback();
      me.sent = true;
      B.pane.innerHTML = `<p class="ok-msg">✔ 개발자에게 보냈습니다. 고맙습니다.</p>`;
      setTimeout(() => { if (B === me) close(); }, 1600);
    } catch (e) { if (B === me) out.innerHTML = `<div class="error">${esc(e.message)}</div>`; }
  }

  window.renderReport = async function renderReport(msg = "") {
    const el = document.getElementById("report-box");
    if (!el) return;
    let st;
    try { st = await api("GET", "/api/report"); } catch (e) { el.innerHTML = `<div class="error">${esc(e.message)}</div>`; return; }
    el.innerHTML = `
      <label><input type="checkbox" id="rp-on" ${st.on ? "checked" : ""}> 의견과 AI 부탁 기록을 개발자에게 자동으로 보내기</label>
      <p class="muted small">보내는 것: 네모로 보낸 의견과 그 자리 화면 그림(이름만 가림, 화면에 보이던 일지 글이 들어갈 수 있음), AI에 부탁한 말과 그 결과(바꿈·그대로 등).<br>
        보내지 않는 것: AI 부탁 기록에는 일지 문장·AI가 고친 문장이 들어가지 않습니다. 녹음은 보내지 않습니다. 위험 관련 말이 든 부탁은 기록하지 않습니다.</p>
      ${st.key_set ? `<p class="muted small">보낸 것 ${st.sent}건${st.pending ? ` · 보낼 차례 ${st.pending}건` : ""}</p>` : `
        <p class="muted small">이 설치본은 아직 보내기가 연결되지 않아, 지금은 보내지 않습니다.</p>
        <details class="small"><summary>보내기 열쇠 넣기 (받은 열쇠가 있을 때)</summary>
        <p class="upd-key"><input type="password" id="rp-key" placeholder="github_pat_…" autocomplete="off"><button class="primary" id="rp-save">저장</button></p></details>`}
      ${st.last_error && st.on && st.key_set ? `<p class="muted small">지난번에 보내지 못했습니다. 인터넷이 되면 다시 보냅니다.</p>` : ""}
      <div id="rp-msg">${msg}</div>`;
    const put = async (body, ok) => {
      try { await api("PUT", "/api/report", body); renderReport(ok); } catch (e) { document.getElementById("rp-msg").innerHTML = `<div class="error">${esc(e.message)}</div>`; }
    };
    document.getElementById("rp-on").addEventListener("change", (e) => put({ on: e.target.checked }, e.target.checked ? "" : `<p class="muted small">껐습니다. 이제 아무것도 보내지 않습니다.</p>`));
    document.getElementById("rp-save")?.addEventListener("click", () => put({ key: document.getElementById("rp-key").value.trim() }, `<p class="ok-msg">✔ 저장했습니다.</p>`));
  };
  async function makeFeedback() {
    const t = B.pane.querySelector("#cn-fb"), out = B.pane.querySelector("#cn-fb-out"), me = B;
    if (!t.value.trim()) { t.focus(); return; }
    try {
      const r = await api("POST", "/api/feedback", { kind: "불편한 점", text: `[${me.where}] ${t.value}`, errors: true, page_errors: typeof pageErrors !== "undefined" ? pageErrors.slice(-5) : [] });
      if (B !== me) return;
      out.innerHTML = `
        ${r.names.length ? `<div class="error">이름처럼 보이는 말이 있습니다: ${r.names.map(esc).join(", ")}. 내담자 이름이면 지워 주세요.</div>` : ""}
        <textarea id="cn-fb-final" aria-label="보낼 글">${esc(r.text)}</textarea>
        <div class="cn-acts"><button class="primary" data-cn="copy-text">글 복사</button><button data-cn="copy-pic">그림 복사</button><span id="cn-fb-done" class="cn-warn"></span></div>
        <p class="cn-warn">프로그램이 직접 보내지 않습니다. 글과 그림을 카톡이나 메일에 붙여 넣어 주세요.</p>`;
      place(B.pane, B.r, GROW);
    } catch (e) { out.innerHTML = `<div class="error">${esc(e.message)}</div>`; }
  }
  async function copyText() {
    const t = B.pane.querySelector("#cn-fb-final");
    try { await navigator.clipboard.writeText(t.value); } catch { t.select(); document.execCommand("copy"); }
    B.pane.querySelector("#cn-fb-done").textContent = "✔ 글을 복사했습니다";
  }
  async function copyPicture() {
    const done = B.pane.querySelector("#cn-fb-done"), cv = B.picture;
    const blob = await new Promise((res) => cv.toBlob(res, "image/png"));
    try {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      done.textContent = "✔ 그림을 복사했습니다";
    } catch {
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "의견_그림.png"; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      done.textContent = "✔ 그림을 파일로 받았습니다";
    }
  }

  const insideFloat = (e) => {
    if (!B) return false;
    if (e.target instanceof Element && e.target.closest(".cn-menu, .cn-pane")) return true;
    const l = B.lens?.getBoundingClientRect();
    return !!l && e.clientX >= l.left && e.clientX <= l.right && e.clientY >= l.top && e.clientY <= l.bottom;
  };
  document.addEventListener("mousedown", (e) => {
    if (e.button !== 0) return;
    if (B && !insideFloat(e)) close();
    if (B || !canStart(e)) return;
    P = { x: e.clientX, y: e.clientY };
  }, true);
  addEventListener("mousemove", (e) => {
    if (!P) return;
    if (!P.box) {
      if (Math.hypot(e.clientX - P.x, e.clientY - P.y) < MOVE) return;
      measureZoom();
      P.box = document.createElement("div"); P.box.className = "cn-box";
      host().append(P.box); document.body.classList.add("cn-boxing");
      getSelection()?.removeAllRanges();
    }
    P.r = { x: Math.min(P.x, e.clientX), y: Math.min(P.y, e.clientY), w: Math.abs(e.clientX - P.x), h: Math.abs(e.clientY - P.y) };
    Object.assign(P.box.style, { left: px(P.r.x), top: px(P.r.y), width: px(P.r.w), height: px(P.r.h) });
  });
  addEventListener("mouseup", () => {
    if (!P) return;
    const p = P; P = null;
    if (!p.box) return;
    p.box.remove(); document.body.classList.remove("cn-boxing");
    const swallow = (e) => { e.stopPropagation(); e.preventDefault(); };
    addEventListener("click", swallow, { capture: true, once: true });
    setTimeout(() => removeEventListener("click", swallow, { capture: true }), 0);
    if (p.r.w >= 8 && p.r.h >= 8) open(p.r);
  });
  document.addEventListener("selectstart", (e) => { if (P) e.preventDefault(); }, true);
  document.addEventListener("dragstart", (e) => { if (P) e.preventDefault(); }, true);
  addEventListener("keydown", (e) => { if (e.key === "Escape" && B) { e.stopPropagation(); e.preventDefault(); close(); } }, true);
  addEventListener("hashchange", close);
  addEventListener("resize", close);
  addEventListener("scroll", () => { if (!B) return; if (!B.pane) close(); else { B.mark?.remove(); B.mark = null; } });

  document.addEventListener("click", (e) => {
    const b = B && e.target instanceof Element && e.target.closest(".cn-menu [data-cn], .cn-pane [data-cn], .cn-pane [data-cn-chip]");
    if (!b) return;
    if (b.dataset.cnChip) return ask(b.dataset.cnChip);
    switch (b.dataset.cn) {
      case "ai": return startAI();
      case "again": B.ai = { text: "" }; paintAI(); return B.pane.querySelector("#cn-ask")?.focus();
      case "fb": return startFeedback();
      case "close": return close();
      case "apply": return applyAI();
      case "undo": return undoAI();
      case "names": return decideNames();
      case "fb-make": return makeFeedback();
      case "fb-send": return sendFeedback();
      case "copy-text": return copyText();
      case "copy-pic": return copyPicture();
    }
  });
  document.addEventListener("submit", (e) => {
    if (e.target.id !== "cn-form") return;
    e.preventDefault();
    ask(e.target.querySelector("#cn-ask").value);
  });
  document.addEventListener("input", (e) => { if (B?.ai && e.target.id === "cn-ask") B.ai.text = e.target.value; });
})();
