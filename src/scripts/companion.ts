/**
 * Dot, the full stop from the "P." logo, hops out and keeps the visitor company.
 *
 * Mouse: trails the cursor, sits beside links, and reads out `data-dot="..."` hints once each.
 * Touch: rides along the bottom edge, showing how far down the page you are.
 * Purely decorative: hidden from assistive tech, never takes clicks, off with reduced motion,
 * and any `[data-dot-toggle]` button sends it away for good (remembered in localStorage).
 *
 * The blog and the portfolio each keep a copy of this file.
 */
const KEY = "dot-resting";
const SIZE = 30;
const SLEEP_AFTER = 7000;

const CSS = `
.dot-pal{position:fixed;left:0;top:0;z-index:55;width:${SIZE}px;height:${SIZE}px;margin:${-SIZE / 2}px 0 0 ${-SIZE / 2}px;pointer-events:none;will-change:transform}
.dot-pal svg{display:block;width:100%;height:100%;overflow:visible}
.dot-pal .lids{transform-box:fill-box;transform-origin:center;animation:dot-blink 4.6s infinite}
.dot-pal .white{transform-box:fill-box;transform-origin:center;transition:transform .18s}
.dot-pal[data-mood=curious] .white{transform:scale(1.22)}
.dot-pal[data-mood=asleep] .lids{animation:none;transform:scaleY(.12)}
.dot-pal .hop{animation:none}
.dot-pal[data-hop] .hop{animation:dot-hop .45s cubic-bezier(.3,0,.3,1)}
.dot-pal[data-mood=asleep] .hop{animation:dot-breathe 2.8s ease-in-out infinite;transform-origin:50% 100%}
.dot-say{position:fixed;left:0;top:0;z-index:55;max-width:15rem;padding:.5rem .8rem;background:#F2A65A;color:#14243A;font:600 .875rem/1.45 inherit;font-family:inherit;border-radius:.9rem .9rem .9rem .15rem;pointer-events:none;opacity:0;transition:opacity .18s}
.dot-say[data-side=left]{border-radius:.9rem .9rem .15rem .9rem}
.dot-say[data-open]{opacity:1}
@keyframes dot-blink{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.08)}}
@keyframes dot-hop{0%,100%{transform:none}35%{transform:translateY(-16px) scale(.94,1.08)}85%{transform:scale(1.14,.86)}}
@keyframes dot-breathe{50%{transform:scale(1.05,.95)}}
`;

const BODY = `<svg viewBox="0 0 30 30"><g class="hop"><circle cx="15" cy="15" r="13" fill="#F2A65A"/><g class="lids"><g class="eyes"><ellipse class="white" cx="10.6" cy="13.5" rx="3.5" ry="4.2" fill="#fff"/><ellipse class="white" cx="19.4" cy="13.5" rx="3.5" ry="4.2" fill="#fff"/><g class="pupils"><circle cx="10.6" cy="13.5" r="1.9" fill="#14243A"/><circle cx="19.4" cy="13.5" r="1.9" fill="#14243A"/></g></g></g></g></svg>`;

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

export function mountCompanion(): () => void {
  const stop = new AbortController();
  let dismiss: (() => void) | null = null;

  const resting = () => {
    try {
      return localStorage.getItem(KEY) === "1";
    } catch {
      return false;
    }
  };
  const motionOff = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const buttons = [...document.querySelectorAll<HTMLButtonElement>("[data-dot-toggle]")];
  const label = () =>
    buttons.forEach((b) => {
      b.hidden = motionOff;
      b.textContent = (dismiss ? b.dataset.rest : b.dataset.wake) ?? "";
    });
  buttons.forEach((b) =>
    b.addEventListener(
      "click",
      () => {
        try {
          if (dismiss) localStorage.setItem(KEY, "1");
          else localStorage.removeItem(KEY);
        } catch {
          /* private mode: the choice just lasts for this page */
        }
        if (dismiss) {
          dismiss();
          dismiss = null;
        } else dismiss = appear();
        label();
      },
      { signal: stop.signal }
    )
  );

  if (!motionOff && !resting()) dismiss = appear();
  label();

  return () => {
    stop.abort();
    dismiss?.();
  };

  function appear() {
    const gone = new AbortController();
    const opts = { signal: gone.signal, passive: true } as const;
    const touch = !window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    const style = document.createElement("style");
    style.textContent = CSS;
    const pal = document.createElement("div");
    pal.className = "dot-pal";
    pal.setAttribute("aria-hidden", "true");
    pal.innerHTML = BODY;
    const say = document.createElement("div");
    say.className = "dot-say";
    say.setAttribute("aria-hidden", "true");
    document.body.append(style, pal, say);
    const pupils = pal.querySelector<SVGGElement>(".pupils")!;
    const eyes = pal.querySelector<SVGGElement>(".eyes")!;

    // Start on the full stop of the logo in the header
    const logo = document.querySelector("header svg")?.getBoundingClientRect();
    let x = logo ? logo.left + logo.width * 0.64 : 40;
    let y = logo ? logo.top + logo.height * 0.86 : 40;
    let vx = 0;
    let vy = 0;
    let mouseX = x + 60;
    let mouseY = y + 50;
    let perch: Element | null = null;
    let stretch = 0;
    let lastScroll = window.scrollY;
    let frame = 0;
    let sleepTimer = 0;
    let sayTimer = 0;
    const told = new Set<string>();

    const goal = (): [number, number] => {
      // Asleep: drop to the floor, out of the way of whatever is being read
      if (!touch && pal.dataset.mood === "asleep") return [clamp(x, SIZE, innerWidth - 90), innerHeight - SIZE * 0.6];
      if (touch) {
        const total = document.documentElement.scrollHeight - innerHeight;
        const p = total > 0 ? clamp(scrollY / total, 0, 1) : 0;
        return [SIZE + p * (innerWidth - SIZE * 2), innerHeight - 3]; // peeks over the edge, so it hides as little as possible
      }
      if (perch?.isConnected) {
        const r = perch.getBoundingClientRect();
        return [clamp(r.right + SIZE * 0.75, SIZE, innerWidth - SIZE * 0.6), clamp(r.top + r.height / 2, SIZE, innerHeight - SIZE)];
      }
      return [clamp(mouseX + 28, SIZE, innerWidth - SIZE * 0.6), clamp(mouseY + 30, SIZE, innerHeight - SIZE * 0.6)];
    };

    let before = 0;
    const tick = (now: number) => {
      const dt = before ? Math.min((now - before) / 16.7, 2.5) : 1;
      before = now;
      const [gx, gy] = goal();
      const damping = Math.pow(0.76, dt);
      vx = (vx + (gx - x) * 0.055 * dt) * damping;
      vy = (vy + (gy - y) * 0.055 * dt) * damping;
      x += vx * dt;
      y += vy * dt;
      stretch *= Math.pow(0.86, dt);

      const speed = Math.hypot(vx, vy);
      const pull = clamp(speed * 0.014, 0, 0.32);
      const angle = speed > 0.6 ? Math.atan2(vy, vx) : 0;
      const tall = clamp(Math.abs(stretch) * 0.004, 0, 0.3);
      pal.style.transform = `translate(${x}px,${y}px) rotate(${angle}rad) scale(${1 + pull},${1 - pull}) rotate(${-angle}rad) scale(${1 - tall * 0.6},${1 + tall})`;

      const ex = (touch ? gx + 40 : mouseX) - x;
      const ey = (touch ? y - 60 : mouseY) - y;
      const far = Math.hypot(ex, ey) || 1;
      pupils.setAttribute("transform", `translate(${(ex / far) * 1.5} ${(ey / far) * 1.9})`);
      eyes.setAttribute("transform", `translate(${(ex / far) * 1.8} ${(ey / far) * 1.8})`);

      if (say.dataset.open !== undefined) {
        const left = x + say.offsetWidth + SIZE > innerWidth;
        say.dataset.side = left ? "left" : "right";
        const bx = left ? x - say.offsetWidth - SIZE * 0.3 : x + SIZE * 0.3;
        say.style.transform = `translate(${bx}px,${Math.max(8, y - say.offsetHeight - SIZE * 0.6)}px)`;
      }

      const settled = speed < 0.03 && Math.abs(gx - x) + Math.abs(gy - y) < 0.4 && Math.abs(stretch) < 0.5;
      if (settled || document.hidden) {
        frame = 0;
        before = 0;
      } else frame = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (pal.dataset.mood === "asleep") pal.dataset.mood = perch ? "curious" : "";
      clearTimeout(sleepTimer);
      sleepTimer = window.setTimeout(() => {
        pal.dataset.mood = "asleep";
        if (!frame) frame = requestAnimationFrame(tick);
      }, SLEEP_AFTER);
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const speak = (text: string) => {
      if (told.has(text)) return;
      told.add(text);
      say.textContent = text;
      say.dataset.open = "";
      clearTimeout(sayTimer);
      sayTimer = window.setTimeout(() => delete say.dataset.open, 1800 + text.length * 60);
      wake();
    };

    const hop = () => {
      delete pal.dataset.hop;
      void pal.offsetWidth; // restart the animation
      pal.dataset.hop = "";
      wake();
    };
    pal.addEventListener("animationend", () => delete pal.dataset.hop, opts);

    const meet = (el: Element | null) => {
      const hint = el?.closest<HTMLElement>("[data-dot]")?.dataset.dot;
      if (hint) speak(hint);
      const link = el?.closest("a, button, summary") ?? null;
      // Sit beside small targets only; next to a whole card it would look lost
      const box = link?.getBoundingClientRect();
      perch = link && box && box.width < 340 && box.height < 90 && !(link instanceof SVGElement) ? link : null;
      pal.dataset.mood = link ? "curious" : "";
    };

    if (!touch) {
      document.addEventListener(
        "pointermove",
        (e) => {
          mouseX = e.clientX;
          mouseY = e.clientY;
          wake();
        },
        opts
      );
      document.addEventListener("pointerover", (e) => meet(e.target as Element), opts);
    }
    document.addEventListener("pointerdown", hop, opts);
    window.addEventListener(
      "scroll",
      () => {
        stretch = clamp(stretch + (window.scrollY - lastScroll), -90, 90);
        lastScroll = window.scrollY;
        wake();
      },
      opts
    );
    window.addEventListener("resize", wake, opts);
    document.addEventListener("visibilitychange", wake, opts);
    wake();

    return () => {
      gone.abort();
      cancelAnimationFrame(frame);
      clearTimeout(sleepTimer);
      clearTimeout(sayTimer);
      style.remove();
      pal.remove();
      say.remove();
    };
  }
}
