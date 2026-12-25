/* =========================================================
   intro-video.js – Steuert das Hintergrund-Video ganz oben
   - Startet es automatisch und stumm. Die Dauerschleife kommt vom
     Attribut "loop" am <video> in der HTML-Datei.
   - Wer "weniger Bewegung" eingestellt hat, sieht nur das Standbild.
   - Ein kleiner runder Knopf hält das Video an oder startet es.
     (Bewegte Inhalte müssen sich anhalten lassen, das verlangt die
     Barrierefreiheit.)
   - Ist es aus dem Bild gescrollt, pausiert es.
   Ohne JavaScript bleibt einfach das Standbild stehen.
   ========================================================= */

(function () {
  const video = document.getElementById("intro-video");
  const knopf = document.getElementById("intro-knopf");
  if (!video || !knopf) return;

  const TEXTE = {
    de: { abspielen: "Video abspielen", pause: "Video anhalten" },
    en: { abspielen: "Play video", pause: "Pause video" }
  };
  const t = TEXTE[document.documentElement.lang === "en" ? "en" : "de"];

  function aktualisiereKnopf() {
    knopf.hidden = false;
    knopf.dataset.zustand = video.paused ? "angehalten" : "laeuft"; // CSS zeigt danach das passende Symbol
    knopf.setAttribute("aria-label", video.paused ? t.abspielen : t.pause);
  }

  // Hat jemand selbst auf Pause gedrückt, startet das Video nicht mehr von allein
  const wenigerBewegung = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let vonHandAngehalten = wenigerBewegung;

  knopf.addEventListener("click", function () {
    vonHandAngehalten = !video.paused;
    if (video.paused) video.play();
    else video.pause();
  });

  ["play", "pause"].forEach(function (ereignis) {
    video.addEventListener(ereignis, aktualisiereKnopf);
  });
  aktualisiereKnopf();

  // Automatisch starten, außer bei "weniger Bewegung".
  // play() kann scheitern (z. B. Stromsparmodus): dann bleibt das Standbild stehen.
  if (!wenigerBewegung) {
    video.play().catch(aktualisiereKnopf);
  }

  // Außerhalb des Bildschirms anhalten (spart Akku und Rechenzeit), beim Zurückscrollen weiterlaufen
  if (!("IntersectionObserver" in window)) return;
  new IntersectionObserver(function (eintraege) {
    if (!eintraege[eintraege.length - 1].isIntersecting) video.pause();
    else if (!vonHandAngehalten && video.paused) video.play().catch(aktualisiereKnopf);
  }).observe(video);
})();
