// Run after hugo --minify with node tools/social-preview/render.mjs --check.
// Check both drawings in the renderer and the tracked PNGs. Updating the
// renderer alone left the old solid bar in the uploads once before.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const transparent = 'brand/rasputin-mark-transparent.svg';

export async function checkSite(page, root) {
  const paths = [
    ['path', { d: 'M256 86 426 256 256 426 86 256Z', fill: 'none', stroke: '#fa4616', 'stroke-width': '28', 'stroke-linejoin': 'round' }],
    ['path', { d: 'M100 248h312', stroke: '#fa4616', 'stroke-width': '12' }],
    ['path', { d: 'M100 264h312', stroke: '#fa4616', 'stroke-width': '12' }],
  ];
  for (const [file, fill] of [
    ['brand/rasputin-mark.svg', '#0b0c0e'], ['favicon.svg', '#0b0c0e'],
    ['brand/rasputin-mark-light.svg', '#ffffff'], [transparent, null],
  ]) {
    const drawing = await page.evaluate(source => {
      const svg = new DOMParser().parseFromString(source, 'image/svg+xml');
      return [...svg.querySelectorAll('*')].map(el => [
        el.localName, Object.fromEntries([...el.attributes].map(a => [a.name, a.value])),
      ]);
    }, readFileSync(join(root, file), 'utf8'));
    const background = fill ? [['rect', { width: '512', height: '512', fill }]] : [];
    assert.deepEqual(drawing, [
      ['svg', { xmlns: 'http://www.w3.org/2000/svg', viewBox: '0 0 512 512' }],
      ...background, ...paths,
    ], file);
  }

  for (const section of ['', 'docs', 'learn', 'download', 'devlog']) {
    const header = await page.evaluate(html => {
      const doc = new DOMParser().parseFromString(html, 'text/html');
      return [...doc.querySelectorAll('.site-head .brand > *')].map(el =>
        [el.localName, el.getAttribute('src'), el.width, el.height, el.getAttribute('alt')]);
    }, readFileSync(join(root, section, 'index.html'), 'utf8'));
    assert.deepEqual(header, [['img', '/' + transparent, 18, 18, '']], '/' + section);
  }
  return readFileSync(join(root, transparent), 'utf8');
}

export async function checkPreview(page, file, mark) {
  const result = await page.evaluate(async ({ png, mark }) => {
    const template = document.createElement('template');
    template.innerHTML = mark;
    const placements = ['.brand svg', '.ghost-wrap svg'].map(selector => {
      const el = document.querySelector(selector);
      const { width, height } = el.getBoundingClientRect();
      return [el.isEqualNode(template.content.firstElementChild), width, height];
    });

    // Compare only the foreground mark. Fonts and antialiasing vary by machine.
    const card = new Image();
    card.src = 'data:image/png;base64,' + png;
    const reference = new Image();
    reference.src = 'data:image/svg+xml,' + encodeURIComponent(mark);
    await Promise.all([card.decode(), reference.decode()]);
    const { x, y, width, height } = document.querySelector('.brand svg').getBoundingClientRect();
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.drawImage(card, -x, -y);
    const actual = ctx.getImageData(0, 0, width, height).data;
    ctx.fillStyle = '#0b0c0e';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(reference, 0, 0, width, height);
    const expected = ctx.getImageData(0, 0, width, height).data;
    let delta = 0;
    for (let i = 0; i < actual.length; i += 4) delta += Math.abs(actual[i] - expected[i]);
    return { placements, size: [card.width, card.height], error: delta / (width * height) };
  }, { png: readFileSync(file, 'base64'), mark });
  assert.deepEqual(result.placements, [[true, 34, 34], [true, 880, 880]], file);
  assert.deepEqual(result.size, [1280, 640], file);
  // Mean red-channel difference is ~7 after downsampling vs >85 for either old mark.
  assert.ok(result.error < 20, `${file}: foreground differs from A2-R1 by ${result.error.toFixed(1)}. Re-render the cards.`);
}
