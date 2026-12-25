'use client';

import {
  AmbientLight, BoxGeometry, Color, CylinderGeometry, DirectionalLight, Group, LatheGeometry, Mesh,
  MeshStandardMaterial, PerspectiveCamera, PMREMGenerator, Scene, SRGBColorSpace, Vector2, WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Neutrale 3D-Gefäße für die Pflegeprodukte.
 *
 * Es sind Symbole, keine Produktfotos: ohne Marke und ohne Aufschrift.
 * Alle Karten teilen sich einen einzigen Zeichner, der reihum in ihre
 * Flächen malt – Browser erlauben nur eine Handvoll 3D-Kontexte pro Seite.
 */
const GROESSE = 520;
let werk;

const drehkoerper = (punkte) => new LatheGeometry(punkte.map(([x, y]) => new Vector2(x, y)), 72);

function rolle(r, h, k = 0.05) {
  return drehkoerper([[0, 0], [r - k, 0], [r - k * 0.3, k * 0.3], [r, k], [r, h - k], [r - k * 0.3, h - k * 0.3], [r - k, h], [0, h]]);
}

function baue(form, hell, bunt) {
  if (form === 'gruppe') {
    const alle = new Group();
    [['pumpe', 0.8, -0.52, 0.15, -0.3], ['tropfer', 0.6, 0.62, -0.08, 0], ['tiegel', 0.42, 0.06, -0.475, 0.75]].forEach(([f, k, x, y, z]) => {
      const teil = baue(f, hell, bunt);
      teil.scale.multiplyScalar(k);
      teil.position.set(x, y, z);
      alle.add(teil);
    });
    alle.scale.setScalar(1.12);
    return alle;
  }
  const g = new Group();
  const teil = (geo, stoff, y = 0, x = 0, z = 0) => {
    const m = new Mesh(geo, stoff);
    m.position.set(x, y, z);
    g.add(m);
    return m;
  };
  if (form === 'pumpe') {
    teil(rolle(0.52, 1.7, 0.12), hell);
    teil(rolle(0.27, 0.24), bunt, 1.7);
    teil(new CylinderGeometry(0.07, 0.07, 0.3, 24), bunt, 2.05);
    teil(rolle(0.2, 0.16), bunt, 2.14);
    const arm = teil(new CylinderGeometry(0.06, 0.075, 0.5, 20), bunt, 2.23, 0.3);
    arm.rotation.z = Math.PI / 2 - 0.12;
  } else if (form === 'flasche') {
    teil(drehkoerper([[0, 0], [0.4, 0], [0.46, 0.06], [0.46, 1.5], [0.42, 1.66], [0.26, 1.78], [0.24, 1.86], [0, 1.86]]), hell);
    teil(rolle(0.28, 0.5), bunt, 1.84);
  } else if (form === 'tropfer') {
    teil(drehkoerper([[0, 0], [0.42, 0], [0.48, 0.06], [0.48, 1.05], [0.42, 1.2], [0.22, 1.28], [0.21, 1.36], [0, 1.36]]), hell);
    teil(rolle(0.26, 0.3), bunt, 1.34);
    teil(drehkoerper([[0, 0], [0.17, 0], [0.17, 0.32], [0.13, 0.5], [0.05, 0.58], [0, 0.59]]), hell, 1.64);
  } else if (form === 'tiegel') {
    teil(rolle(0.86, 0.72, 0.1), hell);
    teil(rolle(0.89, 0.42, 0.05), bunt, 0.74);
  } else if (form === 'stift') {
    teil(rolle(0.25, 1.15, 0.03), hell);
    const kappe = teil(rolle(0.27, 0.72, 0.04), bunt, 0, 0.72, 0.12);
    kappe.rotation.z = -0.24;
    teil(drehkoerper([[0, 0], [0.19, 0], [0.19, 0.34], [0.15, 0.46], [0, 0.52]]), bunt, 1.14);
  } else if (form === 'tube') {
    teil(rolle(0.36, 0.42), bunt);
    // Unten rund, oben flach gequetscht – erst das macht aus dem Zylinder eine Tube.
    const geo = new CylinderGeometry(0.5, 0.46, 1.75, 64, 24, false);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i += 1) {
      const t = (p.getY(i) / 1.75 + 0.5) ** 1.6;
      p.setZ(i, p.getZ(i) * (1 - 0.94 * t));
      p.setX(i, p.getX(i) * (1 + 0.24 * t));
    }
    geo.computeVertexNormals();
    teil(geo, hell, 1.29);
  } else {
    teil(rolle(0.66, 1.15, 0.08), hell);
    teil(rolle(0.69, 0.34, 0.05), bunt, 1.16);
    teil(new BoxGeometry(0.001, 0.001, 0.001), bunt);
  }
  // Mittig um den Ursprung, damit sich das Gefäß um sich selbst neigt.
  let oben = 0;
  g.children.forEach((m) => { m.geometry.computeBoundingBox(); oben = Math.max(oben, m.position.y + m.geometry.boundingBox.max.y); });
  g.children.forEach((m) => { m.position.y -= oben / 2; });
  const aussen = new Group();
  aussen.add(g);
  aussen.scale.setScalar(2.3 / Math.max(oben, 1.9));
  return aussen;
}

export function holeWerk() {
  if (werk !== undefined) return werk;
  try {
    const renderer = new WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(GROESSE, GROESSE, false);
    renderer.outputColorSpace = SRGBColorSpace;
    const szene = new Scene();
    szene.environment = new PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
    szene.environmentIntensity = 0.55;
    const licht = new DirectionalLight('#fff4e8', 2.3);
    licht.position.set(-3, 4, 5);
    szene.add(licht, new AmbientLight('#ffe9dc', 0.35));
    const kamera = new PerspectiveCamera(26, 1, 0.1, 50);
    kamera.position.set(0, 0.35, 6.6);
    kamera.lookAt(0, 0, 0);
    const hell = new MeshStandardMaterial({ color: '#fff3e8', roughness: 0.34 });
    const bunt = new MeshStandardMaterial({ color: '#b93f24', roughness: 0.42 });
    const lager = {};
    const farbe = new Color();
    werk = {
      groesse: GROESSE,
      faerbe(knall) { bunt.color.copy(farbe.set(knall)); },
      male(stift, form, x, y, z) {
        lager[form] ??= baue(form, hell, bunt);
        const g = lager[form];
        g.rotation.set(x, y, z);
        szene.add(g);
        renderer.render(szene, kamera);
        szene.remove(g);
        stift.clearRect(0, 0, GROESSE, GROESSE);
        stift.drawImage(renderer.domElement, 0, 0);
      },
    };
  } catch {
    werk = null;
  }
  return werk;
}
