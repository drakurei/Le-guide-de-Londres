/**
 * Génère les icônes du site à partir de public/favicon.svg (source unique).
 * Sorties dans public/ : favicon.ico (16, 32, 48), apple-touch-icon.png (180),
 * icone-192.png et icone-512.png. Les sorties sont versionnées : ce script n'est
 * relancé que si favicon.svg change (`node scripts/favicon.mjs`).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const PUBLIC = join(dirname(fileURLToPath(import.meta.url)), '..', 'public');
const svg = readFileSync(join(PUBLIC, 'favicon.svg'));

const png = (taille) => sharp(svg, { density: 384 }).resize(taille, taille).png({ compressionLevel: 9 }).toBuffer();

/** ICO avec images PNG intégrées (pris en charge par tous les navigateurs actuels). */
function ico(images) {
  const entete = Buffer.alloc(6);
  entete.writeUInt16LE(1, 2);
  entete.writeUInt16LE(images.length, 4);
  let decalage = 6 + images.length * 16;
  const entrees = images.map(({ taille, donnees }) => {
    const e = Buffer.alloc(16);
    e.writeUInt8(taille, 0);
    e.writeUInt8(taille, 1);
    e.writeUInt16LE(1, 4);
    e.writeUInt16LE(32, 6);
    e.writeUInt32LE(donnees.length, 8);
    e.writeUInt32LE(decalage, 12);
    decalage += donnees.length;
    return e;
  });
  return Buffer.concat([entete, ...entrees, ...images.map((i) => i.donnees)]);
}

const tailles = [16, 32, 48];
const images = await Promise.all(tailles.map(async (taille) => ({ taille, donnees: await png(taille) })));
writeFileSync(join(PUBLIC, 'favicon.ico'), ico(images));

// L'icône tactile et les icônes d'application n'ont pas de coins transparents : fond nuit plein.
const plein = async (taille) => {
  const marge = Math.round(taille * 0.12);
  const interieur = await sharp(svg, { density: 384 }).resize(taille - 2 * marge, taille - 2 * marge).png().toBuffer();
  return sharp({ create: { width: taille, height: taille, channels: 4, background: '#0A1428' } })
    .composite([{ input: interieur, left: marge, top: marge }])
    .png({ compressionLevel: 9 })
    .toBuffer();
};
writeFileSync(join(PUBLIC, 'apple-touch-icon.png'), await plein(180));
writeFileSync(join(PUBLIC, 'icone-192.png'), await plein(192));
writeFileSync(join(PUBLIC, 'icone-512.png'), await plein(512));

console.log('[favicon] favicon.ico (16/32/48), apple-touch-icon.png, icone-192.png, icone-512.png écrits dans public/');
