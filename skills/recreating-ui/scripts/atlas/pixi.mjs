// Browser module. Bundlers should resolve pixi.js from the consuming game.
import { ImageSource, NineSliceSprite, Sprite, Spritesheet, Texture } from 'pixi.js';

async function readJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not load ${url} (HTTP ${response.status})`);
  return response.json();
}

// Relative URLs discard the index query. Keep the public build revision on
// every page and PNG without copying unrelated query parameters.
function partUrl(file, parent) {
  const url = new URL(file, parent);
  const revision = parent.searchParams.get('v');
  if (revision && url.origin === parent.origin) url.searchParams.set('v', revision);
  return url;
}

// Pass an absolute index URL. This loader owns its textures and never looks up
// unqualified frame aliases in Pixi's shared Assets cache.
export async function loadUiAtlas(indexUrl) {
  const index = new URL(indexUrl);
  const { pages, assets } = await readJson(index);
  const sheets = [];
  const textures = new Map();
  try {
    for (const [page, name] of pages.entries()) {
      const pageUrl = partUrl(name, index);
      const data = await readJson(pageUrl);
      const image = new Image();
      image.crossOrigin = 'anonymous';
      image.src = partUrl(data.meta.image, pageUrl).href;
      await image.decode();
      if (image.naturalWidth !== data.meta.size.w || image.naturalHeight !== data.meta.size.h) {
        throw new Error(`Atlas image dimensions disagree with ${name}`);
      }
      const texture = new Texture({ source: new ImageSource({ resource: image, resolution: 1 }) });
      const sheet = new Spritesheet({ texture, data });
      sheets.push(sheet);
      await sheet.parse();
      for (const [alias, frame] of Object.entries(sheet.textures)) {
        const entry = assets[alias];
        if (entry?.page !== page || entry.size[0] !== frame.width || entry.size[1] !== frame.height) {
          throw new Error(`Atlas frame ${alias} in ${name} disagrees with kit.json`);
        }
        textures.set(alias, frame);
      }
    }
    for (const alias of Object.keys(assets)) {
      if (!textures.has(alias)) throw new Error(`Missing atlas frame ${alias} listed in kit.json`);
    }
  } catch (error) {
    for (const sheet of sheets) sheet.destroy(true);
    throw error;
  }
  return { assets, textures, destroy: () => { for (const sheet of sheets) sheet.destroy(true); } };
}

// Width/height are in gameplay layout units. Input textures have scale 1.
// For nine-slices, vertex sizes and UV borders share Pixi's texture-space units.
export function makeUiSprite(texture, asset, { width, height } = {}) {
  if (!texture || !asset || texture.source.resolution !== 1 ||
      texture.width !== asset.size[0] || texture.height !== asset.size[1]) {
    throw new Error('Expected an untrimmed 1x texture matching its kit record');
  }
  const density = asset.pixelsPerUnit;
  const nativeWidth = texture.width / density;
  const nativeHeight = texture.height / density;
  width ??= nativeWidth;
  height ??= nativeHeight;
  if (![width, height].every(value => Number.isFinite(value) && value > 0)) {
    throw new Error('Expected positive logical dimensions');
  }
  if (asset.kind === 'fixed') {
    if (width !== nativeWidth || height !== nativeHeight) throw new Error('Fixed sprite needs native size');
    const sprite = new Sprite(texture);
    sprite.scale.set(1 / density);
    return sprite;
  }
  if (asset.kind === 'band' && height !== nativeHeight) throw new Error('Band needs native height');
  const [left, top, right, bottom] = asset.insets;
  if (width * density < left + right || height * density < top + bottom) {
    throw new Error('Target is too small to preserve the fixed borders');
  }
  const sprite = new NineSliceSprite({
    texture, width: width * density, height: height * density,
    leftWidth: left, topHeight: top, rightWidth: right, bottomHeight: bottom,
  });
  sprite.scale.set(1 / density);
  return sprite;
}
