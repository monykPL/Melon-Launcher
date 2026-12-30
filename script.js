// === KONFIGURACJA ===
const YOUTUBE_ID = ""; // np. "abc123XYZ00" (to, co jest po v= w adresie filmu)
const PLIK_DO_POBRANIA = "https://github.com/monykPL/Melon-Launcher/releases/download/Pre-Relase/Melon.Launcher.exe";
const DISCORD = "https://discord.gg/RDwVsa9fm";

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
let jezyk = "pl";

function dymek(pl, en) {
  const d = $(".dymek");
  d.textContent = jezyk === "pl" ? pl : en;
  d.classList.add("widac");
  clearTimeout(d.t);
  d.t = setTimeout(() => d.classList.remove("widac"), 2500);
}

// zmiana języka
$$ ("[data-en]").forEach(e => e.dataset.pl = e.textContent);
$(".flaga").addEventListener("click", () => {
  jezyk = jezyk === "pl" ? "en" : "pl";
  $(".flaga").classList.toggle("pl", jezyk === "pl");
  $(".flaga").classList.toggle("us", jezyk === "en");
  document.documentElement.lang = jezyk;
  document.body.classList.add("zmiana");
  setTimeout(() => {
    $$ ("[data-en]").forEach(e => e.textContent = e.dataset[jezyk]);
    document.body.classList.remove("zmiana");
  }, 250);
});

// płynne przewijanie (działa też, gdy system ma wyłączone animacje)
let lot;
function lec(cel) {
  cancelAnimationFrame(lot);
  const start = scrollY, t0 = performance.now();
  const meta = Math.max(0, Math.min(cel, document.documentElement.scrollHeight - innerHeight));
  (function krok(t) {
    const p = Math.min(1, Math.max(0, (t - t0) / 900));
    const e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    scrollTo(0, start + (meta - start) * e);
    if (p < 1) lot = requestAnimationFrame(krok);
  })(t0);
}
addEventListener("wheel", () => cancelAnimationFrame(lot), { passive: true });
addEventListener("touchstart", () => cancelAnimationFrame(lot), { passive: true });

$$('a[href="#kontakt"]').forEach(a => a.addEventListener("click", e => {
  e.preventDefault();
  lec(document.documentElement.scrollHeight);
}));
$$('a[href="#start"]').forEach(a => a.addEventListener("click", e => {
  e.preventDefault();
  if (location.hash && location.hash !== "#start") location.hash = "start";
  else lec(0);
}));

// płynne przełączanie trybów
let czas;
function pokaz() {
  const id = location.hash.slice(1) || "start";
  if (id === "kontakt") return;
  const nowy = document.getElementById(id), stary = $(".widok.aktywny");
  if (!nowy || !nowy.classList.contains("widok")) return;
  clearTimeout(czas);
  stary.classList.remove("znika");
  if (nowy !== stary) {
    stary.classList.add("znika");
    czas = setTimeout(() => {
      stary.classList.remove("aktywny", "znika");
      nowy.classList.add("aktywny");
    }, 200);
  }
  lec(0);
}
function zaznacz() {
  let id = location.hash.slice(1) || "start";
  if (id === "kontakt") return;
  $$(".menu .btn").forEach(a => a.classList.toggle("wybrany", a.hash === "#" + id));
}
addEventListener("hashchange", pokaz);
addEventListener("hashchange", zaznacz);
zaznacz();
pokaz();

// pojawianie się przy scrollowaniu
const obserwator = new IntersectionObserver(wpisy =>
  wpisy.forEach(w => w.isIntersecting && w.target.classList.add("widac")));
$$(".pojawia").forEach(e => obserwator.observe(e));

// obracanie kursorem i wysuwanie zdjęć na wierzch
const scena = $(".scena");
let ostatnia = 0;
function naWierzch(k) {
  $$(".karta").forEach(x => x.classList.toggle("przod", x === k));
}
scena.addEventListener("pointermove", e => {
  const k = e.target.closest(".karta");
  if (!k) return;
  if (!k.classList.contains("przod") && Date.now() - ostatnia > 400) {
    naWierzch(k);
    ostatnia = Date.now();
  }
  const r = scena.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - .5;
  const y = (e.clientY - r.top) / r.height - .5;
  k.style.setProperty("--ry", x * 18 - 6 + "deg");
  k.style.setProperty("--rx", -y * 18 + "deg");
});
scena.addEventListener("pointerleave", () => {
  naWierzch($(".klient"));
  $$(".karta").forEach(k => { k.style.removeProperty("--rx"); k.style.removeProperty("--ry"); });
});

// film, pobieranie, discord
$(".miniatura").addEventListener("click", () => {
  if (!YOUTUBE_ID) return dymek("Filmik pojawi się wkrótce", "Video coming soon");
  $(".film").innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${YOUTUBE_ID}?autoplay=1"
    title="MelonLauncher" allow="autoplay; fullscreen; encrypted-media" allowfullscreen></iframe>`;
});

$(".pobierz").addEventListener("click", () => {
  if (!PLIK_DO_POBRANIA) return dymek("Pobieranie będzie dostępne wkrótce", "Download coming soon");
  location.href = PLIK_DO_POBRANIA;
});

$(".discord").addEventListener("click", () => {
  if (!DISCORD) return dymek("Discord wkrótce", "Discord coming soon");
  window.open(DISCORD, "_blank", "noopener");
});

// ekran ładowania (znika nawet, gdy któryś plik się zawiesi)
(() => {
  const ekran = $("#ladowanie"), pasek = $("#ladowanie span");
  const pliki = ["melon.png", "tlo.jpg", "klient1.jpg", "klient2.jpg"];
  let gotowe = 0, skonczone = false;
  function koniec() {
    if (skonczone) return;
    skonczone = true;
    pasek.style.width = "100%";
    setTimeout(() => {
      ekran.classList.add("koniec");
      document.body.classList.remove("wczytuje");
    }, 500);
  }
  pliki.forEach(plik => {
    const obraz = new Image();
    obraz.onload = obraz.onerror = () => {
      gotowe++;
      pasek.style.width = gotowe / pliki.length * 90 + "%";
      if (gotowe === pliki.length) setTimeout(koniec, 500);
    };
    obraz.src = plik;
  });
  setTimeout(koniec, 5000);
})();

// gadająca postać
const TEKSTY = [["Witaj!", "Hello!"], ["AŁA", "OUCH"], ["ZOSTAW MNIE", "LEAVE ME ALONE"],
  ["POBIERZ JUŻ TERAZ", "DOWNLOAD NOW"], ["HEJKA", "HEY"], ["ZAPRASZAM NA DISCORDA", "JOIN OUR DISCORD"]];
let poprzedni = -1, znikanie;
$(".postac button").addEventListener("click", () => {
  let i;
  do { i = Math.floor(Math.random() * TEKSTY.length); } while (i === poprzedni);
  poprzedni = i;
  const mowa = $(".mowa");
  mowa.textContent = TEKSTY[i][jezyk === "pl" ? 0 : 1];
  mowa.classList.add("widac");
  clearTimeout(znikanie);
  znikanie = setTimeout(() => mowa.classList.remove("widac"), 2500);
});
