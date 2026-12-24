const $ = (s) => document.querySelector(s);

// Wedding date and time (+02:00 is Cairo). Used by the countdown and calendar.
const WEDDING_DATE = "2026-12-26T17:30:00+02:00";
const [YEAR, MONTH, DAY] = WEDDING_DATE.slice(0, 10).split("-").map(Number);

let c =
  ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]
    .map((d) => `<b>${d}</b>`)
    .join("") +
  "<i></i>".repeat((new Date(YEAR, MONTH - 1, 1).getDay() + 6) % 7);
for (let d = 1; d <= new Date(YEAR, MONTH, 0).getDate(); d++)
  c += `<span${d == DAY ? ' class="d"' : ""}>${d}</span>`;
$("#cal").innerHTML = c;
const tick = () => {
  let s = Math.max(0, ((new Date(WEDDING_DATE) - Date.now()) / 1000) | 0);
  $("#cd").textContent =
    `${(s / 86400) | 0} days ${((s / 3600) % 24) | 0} h ${((s / 60) % 60) | 0} min ${s % 60} sec`;
};
tick();
setInterval(tick, 1000);
/* soft original arpeggio; set SONG to an mp3 data URI to use your own */
const SONG = "music.mp3";
let ac,
  au,
  timer,
  n = 0,
  on = false;
const ch = [
  [262, 330, 392],
  [196, 247, 294],
  [220, 262, 330],
  [165, 196, 247],
  [175, 220, 262],
  [131, 165, 196],
  [175, 220, 262],
  [196, 247, 294],
];
function note() {
  const k = ch[((n / 6) | 0) % 8],
    f = k[[0, 1, 2, 1, 2, 1][n % 6]] * (n % 6 > 2 ? 2 : 1),
    o = ac.createOscillator(),
    g = ac.createGain(),
    t = ac.currentTime;
  o.type = "triangle";
  o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.09, t + 0.03);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
  o.connect(g).connect(ac.destination);
  o.start(t);
  o.stop(t + 1.5);
  n++;
}
function music(p) {
  on = p;
  clearInterval(timer);
  if (SONG) {
    au = au || Object.assign(new Audio(SONG), { loop: true });
    p ? au.play() : au.pause();
  } else {
    ac = ac || new AudioContext();
    if (p) {
      ac.resume();
      timer = setInterval(note, 420);
    }
  }
  $("#mus").textContent = p ? "\u23F8\uFE0E" : "\u266B";
  $("#mus").setAttribute("aria-label", p ? "Pause music" : "Play music");
}
$("#mus").onclick = () => music(!on);
let hold = 0;
["wheel", "touchstart", "touchmove", "keydown", "mousedown"].forEach((t) =>
  addEventListener(
    t,
    () => {
      hold = Date.now() + 4000;
    },
    { passive: true },
  ),
);
const auto = () =>
  setInterval(() => {
    if (Date.now() > hold && !document.activeElement.matches("input,textarea"))
      scrollBy(0, 1);
  }, 25);
$("#open").onclick = () => {
  music(true);
  $("#mus").hidden = false;
  scrollTo(0, 0);
  const v = $("#cover");
  v.style.opacity = 0;
  v.style.pointerEvents = "none";
  setTimeout(() => {
    v.remove();
    $("#env").classList.add("up");
    hold = 0;
    auto();
  }, 1100);
  for (let i = 0; i < 60; i++) {
    const f = document.createElement("span");
    f.className = "f";
    f.textContent = ["🌸", "🌼", "💮", "💙"][i % 4];
    f.style.cssText = `left:${Math.random() * 100}vw;font-size:${16 + Math.random() * 22}px;animation-duration:${2.5 + Math.random() * 3}s;animation-delay:${Math.random()}s`;
    document.body.append(f);
    setTimeout(() => f.remove(), 7000);
  }
};
const gal = $("#gal"),
  im = [...gal.children];
let k = 0;
const show = () =>
  im.forEach((e, i) => {
    const d = ((i - k + im.length + 1) % im.length) - 1,
      back = d == 2;
    e.style.transform = `translateX(${back ? 0 : d * 42}%) rotateY(${back ? 0 : -d * 28}deg) rotate(${back ? 0 : d * 4}deg) scale(${d == 0 ? 1 : 0.8})`;
    e.style.zIndex = d == 0 ? 3 : back ? 1 : 2;
    e.style.filter = d == 0 ? "none" : "brightness(.7)";
  });
show();
setInterval(() => {
  k = (k + 1) % im.length;
  show();
}, 2500);
let db,
  local = [];
function draw(a) {
  $("#list").replaceChildren(
    ...a
      .sort((x, y) => y.t - x.t)
      .map((w) => {
        const d = document.createElement("div"),
          b = document.createElement("b"),
          p = document.createElement("div");
        d.className = "w";
        b.textContent = w.n;
        p.textContent = w.m;
        d.append(b, p);
        return d;
      }),
  );
}
try {
  local = JSON.parse(localStorage.wishes || "[]");
} catch (e) {}
draw(local);
(async () => {
  db = await window.claude?.use?.("db");
  db?.collection("wishes").onSnapshot(
    (s) => draw(s.docs.map((d) => ({ ...d.data() }))),
    () => {},
  );
})();
$("#send").onclick = async () => {
  const w = {
      n: $("#nm").value.trim(),
      m: $("#ms").value.trim(),
      t: Date.now(),
    },
    st = $("#st");
  if (!w.n || !w.m) {
    st.textContent = "Please add your name and wishes.";
    return;
  }
  try {
    if (db) {
      await db
        .collection("wishes")
        .doc("w" + w.t + Math.random().toString(36).slice(2, 6))
        .set(w);
      st.textContent = "Wishes sent.";
    } else {
      local.push(w);
      draw(local);
      try {
        localStorage.wishes = JSON.stringify(local);
      } catch (e) {}
      st.textContent = "Saved on this device only.";
    }
    $("#ms").value = "";
  } catch (e) {
    st.textContent = "Your wishes couldn’t be sent from this account.";
  }
};
let g = "";
try {
  g = decodeURIComponent(location.hash.slice(1)).replace(/-/g, " ").trim();
} catch (e) {}
if (g) {
  $("#guest").textContent = g;
  $("#nm").value = g;
}
