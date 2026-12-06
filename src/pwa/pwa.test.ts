import { describe, expect, test } from 'bun:test';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(import.meta.dir, '../..');
const PUBLIC_DIR = join(ROOT, 'public');

function readPngDimensions(filePath: string): { width: number; height: number } {
  const buf = readFileSync(filePath);
  const pngSig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  for (let i = 0; i < pngSig.length; i++) {
    expect(buf[i]).toBe(pngSig[i]);
  }
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  return { width, height };
}

describe('PWA Manifest & Icons', () => {
  test('manifest.webmanifest is valid and specifies standalone installability metadata', () => {
    const manifestPath = join(PUBLIC_DIR, 'manifest.webmanifest');
    expect(existsSync(manifestPath)).toBe(true);
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf-8')) as {
      id: string;
      start_url: string;
      scope: string;
      name: string;
      short_name: string;
      display: string;
      icons: Array<{ src: string; sizes: string; type: string; purpose?: string }>;
    };

    expect(manifest.id).toBe('./');
    expect(manifest.start_url).toBe('./');
    expect(manifest.scope).toBe('./');
    expect(manifest.display).toBe('standalone');
    expect(manifest.name.length).toBeGreaterThan(0);
    expect(manifest.short_name.length).toBeGreaterThan(0);

    const has192 = manifest.icons.some((i) => i.sizes === '192x192' && i.type === 'image/png');
    const has512 = manifest.icons.some((i) => i.sizes === '512x512' && i.type === 'image/png');
    const hasMaskable = manifest.icons.some((i) => i.purpose === 'maskable');
    expect(has192).toBe(true);
    expect(has512).toBe(true);
    expect(hasMaskable).toBe(true);
  });

  test('all referenced PNG icons and apple-touch-icon exist with exact PNG headers and sizes', () => {
    const manifestPath = join(PUBLIC_DIR, 'manifest.webmanifest');
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf-8')) as {
      icons: Array<{ src: string; sizes: string; type: string }>;
    };

    for (const icon of manifest.icons) {
      const rel = icon.src.replace(/^\.\//, '');
      const abs = join(PUBLIC_DIR, rel);
      expect(existsSync(abs)).toBe(true);
      if (icon.type === 'image/png') {
        const [w, h] = icon.sizes.split('x').map(Number);
        const dims = readPngDimensions(abs);
        expect(dims.width).toBe(w);
        expect(dims.height).toBe(h);
      }
    }

    const appleIcon = join(PUBLIC_DIR, 'icons/apple-touch-icon.png');
    expect(existsSync(appleIcon)).toBe(true);
    expect(readPngDimensions(appleIcon)).toEqual({ width: 180, height: 180 });
  });
});
