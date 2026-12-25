/**
 * Holt die Bilder aus Version 1. Es wird nur gelesen, nie dorthin
 * geschrieben. So gibt es jedes Foto einmal, und ein neues Bild in
 * ../public erscheint beim nächsten Build auch hier.
 */
import { copyFile, cp, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const hier = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const von = path.join(hier, '../public');
const nach = path.join(hier, 'public');

await mkdir(nach, { recursive: true });
for (const ordner of ['gallery', 'instagram', 'services', 'statement']) {
  await cp(path.join(von, ordner), path.join(nach, ordner), { recursive: true });
}
for (const datei of ['logo.png', 'logo-hell.png', 'logo-mark.png', 'logo-mark-hell.png', 'og-bild.jpg']) {
  await copyFile(path.join(von, datei), path.join(nach, datei));
}
await copyFile(path.join(hier, '../app/icon.png'), path.join(nach, 'icon.png'));
await copyFile(path.join(hier, '../app/apple-icon.png'), path.join(nach, 'apple-icon.png'));
console.log('Bilder aus Version 1 übernommen');
