"use strict";
// 홍보 페이지의 단추와 이 화면을 잇는다. 네모를 그려 보일 때는 마우스 움직임만 흉내 내고, 네모 자체는 프로그램의 lift.js가 그린다.
{
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const nap = (ms) => new Promise((r) => setTimeout(r, ms));
  let run = 0, hand = null, down = null, teaching = false, spot = null;

  const zoom = () => Number(getComputedStyle(document.body).zoom) || 1;
  const at = (x, y) => { if (hand) { hand.style.left = x / zoom() + "px"; hand.style.top = y / zoom() + "px"; } };
  const mouse = (type, x, y) => (document.elementFromPoint(x, y) || document.body).dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, composed: true, view: window, clientX: x, clientY: y, button: 0, buttons: type === "mouseup" ? 0 : 1 }));
  function stop() {
    run++; teaching = false; spot?.remove(); spot = null;
    if (down) { const [x, y] = down; down = null; mouse("mouseup", x, y); }
    hand?.remove(); hand = null;
  }
  // 보는 사람이 직접 만지면 바로 넘겨준다. 그려 보이는 동안에는 진짜 마우스의 움직임이 섞이지 않게 한다
  addEventListener("mousedown", (e) => { if (e.isTrusted && (hand || teaching)) stop(); }, true);
  addEventListener("touchstart", () => { if (hand || teaching) stop(); }, { capture: true, passive: true });
  addEventListener("mousemove", (e) => { if (e.isTrusted && down) e.stopImmediatePropagation(); }, true);

  async function until(fn) { for (let i = 0; i < 60; i++) { const v = fn(); if (v) return v; await nap(50); } return null; }
  async function draw([x0, y0, x1, y1], me) {
    hand = document.createElement("div");
    hand.setAttribute("aria-hidden", "true");
    hand.style.cssText = "position:fixed;z-index:9400;width:20px;height:26px;pointer-events:none;filter:drop-shadow(0 1px 1px rgb(0 0 0/.35))";
    hand.innerHTML = `<svg viewBox="0 0 20 26"><path d="M2 1v19l5-4.600 3.400 8 3.600-1.500-3.400-7.900H18z" fill="#fff" stroke="#121212" stroke-width="1.500"/></svg>`;
    document.body.append(hand); at(x0, y0);
    const N = calm ? 2 : 42;
    await nap(calm ? 0 : 450); if (me !== run) return;
    down = [x0, y0]; mouse("mousedown", x0, y0);
    for (let k = 1; k <= N; k++) {
      const t = k / N, f = t * t * (3 - 2 * t), x = x0 + (x1 - x0) * f, y = y0 + (y1 - y0) * f;
      at(x, y); down = [x, y]; mouse("mousemove", x, y);
      await nap(calm ? 0 : 20); if (me !== run) return;
    }
    await nap(120); if (me !== run) return;
    down = null; mouse("mouseup", x1, y1);
    await nap(700); if (me !== run) return;
    hand?.remove(); hand = null;
  }

  // 시범을 보인 자리를 점선으로 남긴다. 그림일 뿐이라 누르고 끄는 것은 모두 프로그램(lift.js)의 기준대로 된다
  const css = document.createElement("style");
  css.textContent = `html{overscroll-behavior-x:none} /* 네모를 옆으로 끌 때 '뒤로 가기'로 넘어가지 않게 */
#try-here{position:absolute;left:0;top:0;z-index:20;pointer-events:none;border:2px dashed #b4681f;border-radius:8px;background:rgb(221 138 56/.1);animation:try-here 1.6s ease-in-out infinite alternate}
#try-here::after{content:"점에서부터 끌어 네모를 그려 보세요";position:absolute;left:calc(100% + 10px);top:50%;transform:translateY(-50%);padding:9px 14px;border-radius:10px;background:#121212;color:#fff;font-size:14px;font-weight:600;line-height:1.3;white-space:nowrap}
#try-here::before{content:"";position:absolute;left:-7px;top:-7px;width:12px;height:12px;border-radius:50%;background:#b4681f;box-shadow:0 0 0 3px #fff}
@keyframes try-here{to{background:rgb(221 138 56/.24)}}
@media(max-width:1000px){#try-here::after{left:8px;top:calc(100% + 8px);transform:none}}
@media(pointer:coarse){#try-here::after{content:"점에서부터 손가락으로 끌어 보세요"}}
@media(prefers-reduced-motion:reduce){#try-here{animation:none}}
@media(pointer:coarse){
*{touch-action:pan-y pinch-zoom;-webkit-tap-highlight-color:transparent}
:not(input):not(textarea){-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-user-drag:none}
#app textarea:not(:focus){pointer-events:none} /* 꾹 눌러도 글자가 골라지지 않게. 톡 누르면 아래 touchend가 글쓰기를 연다 */
}
html.finger{overflow:hidden}
.finger,.finger *{-webkit-user-select:none!important;user-select:none!important;-webkit-touch-callout:none!important}
#finger{position:fixed;z-index:9400;width:56px;height:56px;margin:-28px 0 0 -28px;border:2px solid #b4681f;border-radius:50%;background:rgb(221 138 56/.2);pointer-events:none}
@media(max-width:640px){
.folders{flex-wrap:wrap;gap:4px 6px}.side-actions{margin:0;flex-wrap:wrap}.side-btn{white-space:nowrap;padding:6px 7px;font-size:13px}
.cn-pane input,.cn-pane textarea,#csearch{font-size:16px}
table.sessions:not(.flow-t):not(.files-t) :is(th,td):last-child{display:none}
table.sessions td.title-cell{min-width:0}table.sessions td.st,table.sessions th{white-space:nowrap}
.files-t tr{display:flex;flex-wrap:wrap;align-items:center}.files-t td{border:0;width:auto!important}.files-t td:first-child{flex:1 0 100%;padding-bottom:0}
.flow-t,.flow-t tbody,.flow-t tr,.flow-t td{display:block}.flow-t tr:has(th){display:none}
.flow-t tr{padding:8px 0;border-bottom:1px solid var(--line)}.flow-t td{border:0;padding:4px 14px}
.flow-t tr:not(.goal-tr) td:nth-child(n+2)::before{display:block;font-size:12px;font-weight:600;color:var(--sub);content:"나눈 이야기"}
.flow-t tr:not(.goal-tr) td:nth-child(3)::before{content:"지난 회기와 달라진 점"}.flow-t tr:not(.goal-tr) td:nth-child(4)::before{content:"과제·다음 계획"}
.paper-info input{font-size:13px;letter-spacing:-.04em;padding-inline:2px}
.upd-bar{left:10px;right:10px;bottom:10px;max-width:none}
}`;
  document.head.append(css);
  function leaveSpot([x0, y0, x1, y1]) {
    const el = spot = document.createElement("div"), z = zoom();
    el.id = "try-here"; el.setAttribute("aria-hidden", "true");
    Object.assign(el.style, { width: (x1 - x0) / z + "px", height: (y1 - y0) / z + "px" });
    document.getElementById("app").append(el);
    const b = el.getBoundingClientRect();
    el.style.left = (x0 - b.left) / z + "px"; el.style.top = (y0 - b.top) / z + "px";
  }
  addEventListener("mousemove", () => { if (spot && document.querySelector(".cn-box")) { spot.remove(); spot = null; } });
  addEventListener("click", (e) => { if (e.isTrusted && spot) { spot.remove(); spot = null; } });
  addEventListener("mouseup", (e) => { if (e.isTrusted && !e.target.closest?.(".cn-menu, .cn-pane") && document.querySelector(".cn-menu [data-cn=ai]")) parent.postMessage({ demo: "drew" }, "*"); });
  // 시범은 그 자리가 화면에 보일 때 시작한다
  const seen = (el) => new Promise((r) => { const o = new IntersectionObserver((es) => { if (es.some((x) => x.intersectionRatio >= .6)) { o.disconnect(); r(); } }, { threshold: [.6, 1] }); o.observe(el); });

  // 손가락으로 네모 그리기(체험에만 있다. 프로그램은 마우스로 그린다). 손가락의 움직임을 마우스로 바꿔 프로그램의 lift.js에 넘긴다.
  // 점선 자리에서는 바로, 다른 곳에서는 꾹 눌렀다가 끌면 네모가 된다. 그냥 쓸어 넘기면 화면이 넘어간다
  let T = null;
  const root = document.documentElement;
  // 그리는 동안 이 화면과 바깥 페이지를 잠근다. 브라우저가 손가락 움직임을 막을 수 없게 넘기는 때가 있어 preventDefault만으로는 모자라다
  const lock = (on) => { root.classList.toggle("finger", on); try { parent.document.documentElement.classList.toggle("finger", on); } catch { /* 다른 주소에 끼워 넣었을 때 */ } };
  const outerY = () => { try { return parent.scrollY; } catch { return 0; } };
  // 느린 기기에서는 잠그기 직전에 몇 픽셀 밀릴 수 있다. 손가락이 닿았을 때의 자리로 되돌린다
  const keep = (inner) => {
    if (inner && Math.abs(scrollY - T.iy) > .5) scrollTo({ top: T.iy, behavior: "instant" });
    try { if (Math.abs(parent.scrollY - T.oy) > .5) parent.scrollTo({ top: T.oy, behavior: "instant" }); } catch { /* 다른 주소에 끼워 넣었을 때 */ }
  };
  function fingerDown() {
    const el = document.querySelector("dialog[open]") || document.getElementById("app"), real = document.caretRangeFromPoint;
    document.caretRangeFromPoint = () => null; // 손가락은 글자를 피해 누르기 어려우니 글자 위에서 시작해도 된다
    try { el.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true, view: window, clientX: T.x, clientY: T.y, button: 0, buttons: 1 })); }
    finally { document.caretRangeFromPoint = real; }
    T.on = true; lock(true);
  }
  function fingerEnd() { if (!T) return; clearTimeout(T.timer); T.ring?.remove(); lock(false); T = null; }
  addEventListener("touchstart", (e) => {
    if (T?.on) mouse("mouseup", T.lx, T.ly);
    fingerEnd();
    const p = e.touches[0];
    if (e.touches.length > 1 || e.target.closest?.(".cn-menu, .cn-pane, .cn-lens, input, textarea, select")) return;
    const b = spot?.getBoundingClientRect(), x = p.clientX, y = p.clientY;
    T = { iy: scrollY, oy: outerY(), at: e.timeStamp, x, y, lx: x, ly: y, on: false, moved: false, dot: !!b && Math.hypot(x - b.left, y - b.top) < 40, inSpot: !!b && x >= b.left && x <= b.right && y >= b.top && y <= b.bottom };
    if (T.dot) lock(true);
    T.timer = setTimeout(() => {
      if (!T || T.on) return;
      fingerDown(); navigator.vibrate?.(12);
      T.ring = document.createElement("div"); T.ring.id = "finger"; document.body.append(T.ring);
      T.ring.style.left = x / zoom() + "px"; T.ring.style.top = y / zoom() + "px";
    }, 350);
  }, { passive: true });
  addEventListener("touchmove", (e) => {
    if (!T) return;
    const p = e.touches[0], dx = Math.abs(p.clientX - T.x), dy = Math.abs(p.clientY - T.y);
    if (!T.on) {
      const far = Math.hypot(dx, dy);
      if (T.dot && e.cancelable) e.preventDefault();
      if (far < 3 || (far < 10 && !T.dot && !(T.inSpot && dx > dy * .6))) return; // 누르고 있는 손가락은 조금씩 흔들린다
      if (!T.dot && !(T.inSpot && dx > dy * .6) && e.timeStamp - T.at < 350) return fingerEnd(); // 쓸어 넘기기
      clearTimeout(T.timer); fingerDown();
    }
    if (e.cancelable) e.preventDefault();
    keep(true); T.moved = true; T.ring?.remove(); T.lx = p.clientX; T.ly = p.clientY;
    mouse("mousemove", T.lx, T.ly);
  }, { passive: false });
  addEventListener("touchend", (e) => {
    if (!T) return;
    const { on, moved, lx, ly } = T;
    if (on) keep(false);
    fingerEnd();
    if (!on) {
      const ta = !e.target.closest?.("button, a, summary, label, dialog") && [...document.querySelectorAll("#app textarea")].find((el) => { const b = el.getBoundingClientRect(); return lx >= b.left && lx <= b.right && ly >= b.top && ly <= b.bottom; });
      if (ta) { e.preventDefault(); ta.focus({ preventScroll: true }); ta.setSelectionRange(ta.value.length, ta.value.length); ta.click(); }
      return;
    }
    if (moved && e.cancelable) e.preventDefault();
    mouse("mouseup", lx, ly);
    if (moved && document.querySelector(".cn-menu [data-cn=ai]")) parent.postMessage({ demo: "drew" }, "*");
  }, { passive: false });
  addEventListener("touchcancel", () => { if (T?.on) mouse("mouseup", T.lx, T.ly); fingerEnd(); });
  const touch = matchMedia("(pointer: coarse)");
  addEventListener("contextmenu", (e) => { if (touch.matches && !e.target.closest?.("input, textarea")) e.preventDefault(); }, true);
  addEventListener("dragstart", (e) => { if (touch.matches) e.preventDefault(); }, true);

  const box = (sel) => document.querySelector(sel)?.getBoundingClientRect();
  // [주소, 준비, 네모 자리]
  const STOPS = {
    draft: ["#/s/3", async () => {
      await until(() => S?.review && $(".paper"));
      S.full = true; S.dg = null; S.showTx = innerWidth > 980; S.evOpen = new Set(["c3"]); render();
      await until(() => box('textarea[data-doc="c3"]')); window.scrollBy(0, box(".paper-info").top - 75);
    }],
    sum: ["#/s/3", async () => {
      await until(() => S?.review && $(".paper"));
      S.full = false; S.dg = "1"; S.showTx = false; render(); // 요약만 펴고, 한 줄은 바탕 문장까지 열어 둔다
      const b = await until(() => box(innerHeight < 600 ? ".dg .dg-g" : ".dg")); window.scrollBy(0, b.top - (box("header.top")?.height || 0) - 16);
    }, () => {
      const d = box(".dg"), a = box(".dg .dg-g"), z = box('[data-dg="0"]');
      return [Math.max(4, d.left - 14), a.top + 3, innerWidth > 700 ? d.left + d.width * .62 : d.right - 2, z.bottom + 2];
    }, '[data-dg="1"]'],
    add: ["#/c/2026-014", async () => { (await until(() => $("[data-lact=toggle-add]")))?.click(); await until(() => $(".newsess")); }],
    start: ["#/s/3", async () => { await until(() => S?.review); S.review = null; S.data.draft_source = ""; S.data.ai.consent = true; render(); await until(() => $(".start")); }],
    box: ["#/s/3", async () => {
      await until(() => S?.review && $(".paper"));
      S.full = true; S.dg = null; render();
      await until(() => box('textarea[data-doc="c2"]'));
      const b = box('textarea[data-doc="c2"]'); window.scrollBy(0, b.top - Math.max(110, innerHeight * .16, (box("header.top")?.height || 0) + 24));
    }, () => { const b = box('textarea[data-doc="c2"]'); return [b.left - 12, b.top - 2, b.right + 2, b.bottom + 2]; }],
    brief: ["#/c/2026-014", () => until(() => $("#brief-box .br-grid"))],
    ask: ["#/c/2026-014", async () => {
      await until(() => $("#brief-box .br-grid") && $("#fbody table"));
      const b = box(".ftools"); window.scrollBy(0, b.top - innerHeight * .3);
    }, () => { const b = box("#fbody table"), r = document.querySelectorAll("#fbody tr"), e = r[Math.min(2, r.length - 1)].getBoundingClientRect(); return innerWidth > 640 ? [b.left - 8, b.top - 6, b.left + b.width * .62, e.bottom] : [b.left + 3, b.top - 6, b.left + b.width * .84, e.bottom]; }],
    flow: ["#/c/2026-014", async () => {
      (await until(() => $("[data-ftab=flow]")))?.click();
      await until(() => $(".flow-t")); window.scrollBy(0, box(".ftools").top - 90);
    }],
    find: ["#/c/2026-014", async () => {
      const i = await until(() => $("#csearch"));
      i.value = "긴장"; i.dispatchEvent(new Event("input", { bubbles: true }));
      await until(() => $(".found")); window.scrollBy(0, box(".ftools").top - 90);
    }],
    fb: ["#/", () => until(() => $(".tiles .tile")), () => { const t = document.querySelectorAll(".tiles .tile"), a = t[0].getBoundingClientRect(), z = t[innerWidth > 640 ? Math.min(1, t.length - 1) : 0].getBoundingClientRect(); return [a.left - 8, a.top - 7, z.right + 7, z.bottom + 8]; }],
    update: ["#/", async () => { await until(() => $(".tiles")); demoUpdate(true); updLater = 0; await loadUpdate(); }],
  };
  async function visit(key, play) {
    const stopAt = STOPS[key];
    if (!stopAt) return;
    stop(); const me = run, [hash, ready, rect, below] = stopAt;
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" })); // 떠 있던 네모를 닫는다
    document.querySelectorAll("dialog[open]").forEach((d) => d.close());
    demoUpdate(false); $("#upd-bar")?.remove(); if (U) U.available = null;
    F = { cid: null, q: "", tab: "list", res: null, flow: null, err: null };
    window.scrollTo(0, 0);
    if (location.hash !== hash) location.replace(hash); else route();
    await nap(60); if (me !== run) return;
    try { await ready(); } catch (e) { if (me === run) throw e; } // 다른 단추를 눌러 화면이 바뀐 뒤면 그만둔다
    if (me !== run) return;
    if (!play || !rect) return;
    if (below) { teaching = true; await seen($(innerWidth > 640 ? below : '[data-dg="0"]')); if (me !== run) return; }
    await nap(250); if (me !== run) return;
    await draw(rect(), me);
    if (!below || me !== run) return;
    await nap(1500); if (me !== run) return;
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    teaching = false; leaveSpot(rect());
  }

  // 바깥 페이지가 늦게 준비되면(글꼴을 늦게 받을 때) 첫 알림을 놓친다. 그래서 바깥에서 물으면 다시 답한다
  const tell = () => parent.postMessage({ demo: "ready", again: window.name.startsWith("demo-up") }, "*");
  let loaded = false;
  addEventListener("message", (e) => {
    if (e.source !== parent) return;
    if (e.data?.hello && loaded) tell();
    if (e.data?.visit) visit(e.data.visit, e.data.play);
  });
  addEventListener("load", () => setTimeout(() => {
    loaded = true; if (parent !== window) tell();
  }, 0));
}
