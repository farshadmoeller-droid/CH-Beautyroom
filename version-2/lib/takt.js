'use client';

import { lies } from './zustand';

/**
 * Ein Takt für alle räumlichen Teile der Seite.
 *
 * Jede Szene meldet sich mit ihrem Element an und wird nur gerechnet,
 * solange es im Fenster steht. Erst werden alle Maße gelesen, dann wird
 * gezeichnet – durcheinander müsste der Browser das Layout in jedem Bild
 * mehrfach berechnen.
 */
const szenen = new Set();
const maus = { x: 0, y: 0, zx: 0, zy: 0 };
let bild = 0;
let letzte = 0;
let waechter;

function takt(zeit) {
  bild = 0;
  // Nach einem Tabwechsel kämen Sprünge von Sekunden – deckeln.
  const dt = Math.min((zeit - letzte) / 1000 || 0, 1 / 20);
  letzte = zeit;
  const { ruhig, pause } = lies();
  const weich = 1 - Math.exp(-dt * 6);
  maus.x += ((ruhig ? 0 : maus.zx) - maus.x) * weich;
  maus.y += ((ruhig ? 0 : maus.zy) - maus.y) * weich;

  const aktiv = [...szenen].filter((s) => s.sichtbar);
  const masse = aktiv.map((s) => s.element.getBoundingClientRect());
  const h = window.innerHeight;
  aktiv.forEach((s, i) => {
    const r = masse[i];
    s.zeichne({
      dt,
      zeit: zeit / 1000,
      maus,
      rahmen: r,
      /** -1: kommt unten herein · 0: steht mittig · 1: ist oben hinaus. */
      lauf: ruhig ? 0 : Math.max(-1, Math.min(1, (h / 2 - (r.top + r.height / 2)) / ((h + r.height) / 2))),
      ruhig,
      steht: ruhig || pause,
    });
  });
  if (aktiv.length) anwerfen();
}

function anwerfen() {
  if (!bild) bild = requestAnimationFrame(takt);
}

function einrichten() {
  if (waechter) return;
  waechter = new IntersectionObserver((eintraege) => {
    for (const e of eintraege) {
      for (const s of szenen) if (s.element === e.target) s.sichtbar = e.isIntersecting;
    }
    anwerfen();
  }, { rootMargin: '10% 0px' });
  // Auf dem Telefon gibt es keinen Zeiger, dem etwas folgen könnte.
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    window.addEventListener('pointermove', (e) => {
      maus.zx = (e.clientX / window.innerWidth) * 2 - 1;
      maus.zy = (e.clientY / window.innerHeight) * 2 - 1;
    }, { passive: true });
  }
}

export function imTakt(element, zeichne) {
  einrichten();
  const szene = { element, zeichne, sichtbar: false };
  szenen.add(szene);
  waechter.observe(element);
  return () => {
    szenen.delete(szene);
    waechter.unobserve(element);
  };
}
