import {
  CanvasTexture, Color, ExtrudeGeometry, Group, Mesh, MeshBasicMaterial, PerspectiveCamera,
  PlaneGeometry, Scene, Shape, SRGBColorSpace, TextureLoader, WebGLRenderer,
} from 'three';

/**
 * Die Szene im Hero: Carina in der Mitte, ihre Arbeiten kreisen um sie.
 *
 * Eine Einheit ist ein Pixel und die Ebene z = 0 liegt genau auf der
 * Seite. Carinas Fläche übernimmt deshalb Ort und Größe von dem normalen
 * Bild im Markup – wer kein WebGL hat, sieht einfach dieses Bild.
 *
 * Die Bahn ist gekippt: hinten hoch, vorn tief. So ziehen die Karten
 * hinter den Schultern und vor den Knien vorbei, nie vor dem Gesicht.
 */
const BLICKWINKEL = 28;

function kartenform(b, h, r) {
  const f = new Shape();
  const x = -b / 2, y = -h / 2;
  f.moveTo(x + r, y);
  f.lineTo(x + b - r, y); f.quadraticCurveTo(x + b, y, x + b, y + r);
  f.lineTo(x + b, y + h - r); f.quadraticCurveTo(x + b, y + h, x + b - r, y + h);
  f.lineTo(x + r, y + h); f.quadraticCurveTo(x, y + h, x, y + h - r);
  f.lineTo(x, y + r); f.quadraticCurveTo(x, y, x + r, y);
  const g = new ExtrudeGeometry(f, { depth: 7, bevelEnabled: true, bevelThickness: 1.5, bevelSize: 1.5, bevelSegments: 2, curveSegments: 10 });
  // Das Foto über die Vorderseite spannen.
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i += 1) uv.setXY(i, p.getX(i) / b + 0.5, p.getY(i) / h + 0.5);
  return g;
}

function ladeBild(src) {
  return new Promise((ja, nein) => {
    const i = new Image();
    i.onload = () => ja(i);
    i.onerror = nein;
    i.src = src;
  });
}

/** Auf Kartengröße verkleinern: elf Fotos in voller Größe füllen sonst den Grafikspeicher. */
function textur(bild, lang = 640) {
  const k = lang / Math.max(bild.naturalWidth, bild.naturalHeight);
  const c = document.createElement('canvas');
  c.width = Math.round(bild.naturalWidth * k);
  c.height = Math.round(bild.naturalHeight * k);
  c.getContext('2d').drawImage(bild, 0, 0, c.width, c.height);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function schattenTextur() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const s = c.getContext('2d');
  const v = s.createRadialGradient(64, 64, 8, 64, 64, 62);
  v.addColorStop(0, 'rgba(30,14,8,0.42)');
  v.addColorStop(1, 'rgba(30,14,8,0)');
  s.fillStyle = v;
  s.fillRect(0, 0, 128, 128);
  return new CanvasTexture(c);
}

export async function baueBuehne({ leinwand, rahmen, vorbild, quellen }) {
  const renderer = new WebGLRenderer({ canvas: leinwand, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = SRGBColorSpace;
  const szene = new Scene();
  const kamera = new PerspectiveCamera(BLICKWINKEL, 1, 100, 9000);

  const [personBild, ...fotos] = await Promise.all([
    new TextureLoader().loadAsync(vorbild.currentSrc || vorbild.src),
    ...quellen.map((q) => ladeBild(q.src)),
  ]);
  personBild.colorSpace = SRGBColorSpace;
  personBild.anisotropy = 4;

  // Leicht gewölbt statt flach: Bewegt sich die Kamera, verschiebt sich
  // die Mitte gegen die Ränder, und aus der Fläche wird ein Körper.
  const personForm = new PlaneGeometry(1, 1, 24, 1);
  const pp = personForm.attributes.position;
  for (let i = 0; i < pp.count; i += 1) pp.setZ(i, Math.cos(pp.getX(i) * Math.PI) * 0.09);
  const personStoff = new MeshBasicMaterial({ map: personBild, transparent: true, depthWrite: false });
  const person = new Mesh(personForm, personStoff);
  person.renderOrder = 1;
  szene.add(person);

  const kante = new MeshBasicMaterial({ color: '#fff7f0' });
  const schattenBild = schattenTextur();
  const karten = fotos.map((bild, i) => {
    const v = bild.naturalWidth / bild.naturalHeight;
    // Gleiche Fläche für jedes Format, damit keines vorlaut wird.
    const b = Math.sqrt(48000 * v), h = b / v;
    const stoff = new MeshBasicMaterial({ map: textur(bild) });
    const gruppe = new Group();
    const karte = new Mesh(kartenform(b, h, 14), [stoff, kante]);
    const schatten = new Mesh(new PlaneGeometry(b * 1.7, h * 1.6), new MeshBasicMaterial({ map: schattenBild, transparent: true, depthWrite: false }));
    schatten.position.set(0, -h * 0.12, -40);
    schatten.renderOrder = 2;
    gruppe.add(karte, schatten);
    szene.add(gruppe);
    return { gruppe, stoff, schatten, phase: (i / fotos.length) * Math.PI * 2, eigen: (i * 2.4) % 6.28 };
  });

  let B = 0, H = 0, mass;
  function groesse() {
    B = rahmen.clientWidth;
    H = rahmen.clientHeight;
    const flaeche = B * H;
    // Höchstens rund vier Millionen Bildpunkte – darüber sieht man keinen Unterschied mehr.
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(4e6 / flaeche)));
    renderer.setSize(B, H, false);
    kamera.aspect = B / H;
    kamera.updateProjectionMatrix();
    const x = vorbild.offsetLeft, y = vorbild.offsetTop, b = vorbild.offsetWidth, h = vorbild.offsetHeight;
    mass = { mx: x + b / 2 - B / 2, my: H / 2 - (y + h / 2), b, h };
    person.position.set(mass.mx, mass.my, 0);
    person.scale.set(b, h, b);
  }
  groesse();
  const beobachter = new ResizeObserver(groesse);
  beobachter.observe(rahmen);

  let winkel = 0.35, auftritt = 0, dunkel = 0, scrollAlt = window.scrollY;
  const farbe = new Color();

  function zeichne({ dt, zeit, maus, lauf, steht, ruhig }, nacht) {
    const gescrollt = window.scrollY - scrollAlt;
    scrollAlt = window.scrollY;
    if (!steht) winkel += dt * 0.22;
    if (!ruhig) winkel += gescrollt * 0.0011;
    auftritt = ruhig ? 1 : Math.min(1, auftritt + dt / 1.6);
    const auf = 1 - Math.pow(1 - auftritt, 4);
    dunkel += ((nacht ? 1 : 0) - dunkel) * (1 - Math.exp(-dt * 5));

    const abstand = H / 2 / Math.tan((BLICKWINKEL / 2) * (Math.PI / 180));
    kamera.position.set(maus.x * B * 0.09, -maus.y * 70 + lauf * 160, abstand);
    kamera.lookAt(0, lauf * 24, 0);
    personStoff.color.setRGB(1 - 0.36 * dunkel, 1 - 0.46 * dunkel, 1 - 0.52 * dunkel);

    const schmal = B < 760;
    const rx = schmal ? Math.min(B * 0.4, 230) : Math.min(B * 0.25, mass.b * 0.61);
    const rz = schmal ? 200 : 380;
    const gross = (schmal ? Math.min(0.62, B / 660) : Math.min(1, mass.b / 560)) * (0.55 + 0.45 * auf);
    // Mitte der Bahn auf Höhe der verschränkten Arme.
    const my = mass.my - mass.h * (schmal ? -0.05 : 0.045);
    for (const k of karten) {
      const a = k.phase + winkel;
      const tief = Math.cos(a);
      k.gruppe.position.set(
        mass.mx + Math.sin(a) * rx * auf,
        my - tief * mass.h * (schmal ? 0.085 : 0.15) + Math.sin(zeit * (ruhig ? 0 : 0.8) + k.eigen) * 7,
        tief * rz * auf,
      );
      k.gruppe.rotation.set(-0.05 + tief * 0.05, Math.sin(a) * 0.72, Math.sin(k.eigen) * 0.07);
      k.gruppe.scale.setScalar(gross);
      const hell = (0.74 + 0.26 * (tief * 0.5 + 0.5)) * (1 - 0.3 * dunkel);
      k.stoff.color.copy(farbe.setRGB(hell, hell * (1 - 0.05 * dunkel), hell * (1 - 0.12 * dunkel)));
      // Schatten nur, wo er auf Carina fällt – dahinter gäbe es keine Fläche für ihn.
      k.schatten.material.opacity = Math.max(0, tief);
    }
    renderer.render(szene, kamera);
  }

  return {
    zeichne,
    /** Für Prüfungen: Rechteck jeder vorderen Karte und Winkel der Bahn. */
    stand: () => ({ winkel, karten: karten.map((k) => k.gruppe.position.toArray().map(Math.round)) }),
    weg() {
      beobachter.disconnect();
      szene.traverse((o) => {
        o.geometry?.dispose();
        [o.material].flat().forEach((m) => { m?.map?.dispose(); m?.dispose(); });
      });
      renderer.dispose();
    },
  };
}
