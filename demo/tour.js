"use strict";
// 홍보 페이지의 단추와 이 화면을 잇는다. 네모를 그려 보일 때는 마우스 움직임만 흉내 내고, 네모 자체는 프로그램의 lift.js가 그린다.
{
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const nap = (ms) => new Promise((r) => setTimeout(r, ms));
  let run = 0, hand = null, down = null;

  const zoom = () => Number(getComputedStyle(document.body).zoom) || 1;
  const at = (x, y) => { if (hand) { hand.style.left = x / zoom() + "px"; hand.style.top = y / zoom() + "px"; } };
  const mouse = (type, x, y) => (document.elementFromPoint(x, y) || document.body).dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, composed: true, view: window, clientX: x, clientY: y, button: 0, buttons: type === "mouseup" ? 0 : 1 }));
  function stop() {
    run++;
    if (down) { const [x, y] = down; down = null; mouse("mouseup", x, y); }
    hand?.remove(); hand = null;
  }
  // 보는 사람이 직접 만지면 바로 넘겨준다. 그려 보이는 동안에는 진짜 마우스의 움직임이 섞이지 않게 한다
  addEventListener("mousedown", (e) => { if (e.isTrusted && hand) stop(); }, true);
  addEventListener("touchstart", () => { if (hand) stop(); }, { capture: true, passive: true });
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
      const b = await until(() => box(".dg")); window.scrollBy(0, b.top - (box("header.top")?.height || 0) - 16);
    }],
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
    }, () => { const b = box("#fbody table"), r = document.querySelectorAll("#fbody tr"), e = r[Math.min(2, r.length - 1)].getBoundingClientRect(); return [b.left - 8, b.top - 6, b.left + b.width * .62, e.bottom]; }],
    flow: ["#/c/2026-014", async () => {
      (await until(() => $("[data-ftab=flow]")))?.click();
      await until(() => $(".flow-t")); window.scrollBy(0, box(".ftools").top - 90);
    }],
    find: ["#/c/2026-014", async () => {
      const i = await until(() => $("#csearch"));
      i.value = "긴장"; i.dispatchEvent(new Event("input", { bubbles: true }));
      await until(() => $(".found")); window.scrollBy(0, box(".ftools").top - 90);
    }],
    fb: ["#/", () => until(() => $(".tiles .tile")), () => { const t = document.querySelectorAll(".tiles .tile"), a = t[0].getBoundingClientRect(), z = t[Math.min(1, t.length - 1)].getBoundingClientRect(); return [a.left - 8, a.top - 7, z.right + 7, z.bottom + 8]; }],
    update: ["#/", async () => { await until(() => $(".tiles")); demoUpdate(true); updLater = 0; await loadUpdate(); }],
  };
  async function visit(key, play) {
    const stopAt = STOPS[key];
    if (!stopAt) return;
    stop(); const me = run, [hash, ready, rect] = stopAt;
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" })); // 떠 있던 네모를 닫는다
    document.querySelectorAll("dialog[open]").forEach((d) => d.close());
    demoUpdate(false); $("#upd-bar")?.remove(); if (U) U.available = null;
    F = { cid: null, q: "", tab: "list", res: null, flow: null, err: null };
    window.scrollTo(0, 0);
    if (location.hash !== hash) location.replace(hash); else route();
    await nap(60); if (me !== run) return;
    try { await ready(); } catch (e) { if (me === run) throw e; } // 다른 단추를 눌러 화면이 바뀐 뒤면 그만둔다
    if (me !== run) return;
    if (play && rect) { await nap(250); if (me === run) await draw(rect(), me); }
  }

  addEventListener("message", (e) => { if (e.source === parent && e.data?.visit) visit(e.data.visit, e.data.play); });
  addEventListener("load", () => setTimeout(() => {
    if (parent !== window) parent.postMessage({ demo: "ready", again: window.name.startsWith("demo-up") }, "*");
  }, 0));
}
