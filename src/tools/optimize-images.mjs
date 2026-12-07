import sharp from 'sharp';
import { mkdir, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const images = fileURLToPath(new URL('../../images/', import.meta.url));
const dest = process.argv[2] || images;
await mkdir(path.join(dest, 'opt'), { recursive: true });
await mkdir(path.join(dest, 'icons'), { recursive: true });
for (const folder of ['work', 'hero']) {
  for (const file of await readdir(path.join(images, folder))) {
    if (!file.endsWith('.jpg')) continue;
    for (const width of [600, 1200]) {
      const output =
        folder + '-' + path.basename(file, '.jpg') + '-' + width + '.avif';
      await sharp(path.join(images, folder, file))
        .rotate()
        .resize({ width })
        .avif({ quality: 60 })
        .toFile(path.join(dest, 'opt', output));
    }
  }
}
for (const [source, output] of [
  ['security-radio', 'security'],
  ['facility-vacuum', 'facility'],
]) {
  await sharp(path.join(images, 'hero', source + '.jpg'))
    .resize(1200, 630, { fit: 'cover' })
    .jpeg()
    .toFile(path.join(dest, 'opt', 'og-' + output + '.jpg'));
}
for (const [size, name] of [
  [180, 'apple-touch-icon'],
  [192, 'icon-192'],
  [512, 'icon-512'],
]) {
  await sharp(path.join(images, 'mts-security-logo.png'))
    .resize(size, size, { fit: 'contain', background: '#1a1a1a' })
    .png()
    .toFile(path.join(dest, 'icons', name + '.png'));
}
