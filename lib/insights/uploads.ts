import { promises as fs } from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { dataDirectory, transaction } from './store';
import { InputError } from './validation';
import type { Media } from './types';
export const uploadLimit = 10 * 1024 * 1024;
export function detectMedia(bytes: Uint8Array): { mime: string; extension: string } {
  const b = Buffer.from(bytes);
  if (b.length >= 24 && b.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10])) && b.toString('ascii',12,16) === 'IHDR') return { mime: 'image/png', extension: 'png' };
  if (b.length >= 4 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff && b[b.length-2] === 0xff && b[b.length-1] === 0xd9) return { mime: 'image/jpeg', extension: 'jpg' };
  if (b.length >= 16 && b.toString('ascii',0,4) === 'RIFF' && b.toString('ascii',8,12) === 'WEBP') return { mime: 'image/webp', extension: 'webp' };
  if (b.length >= 10 && b.toString('ascii',0,5) === '%PDF-' && b.subarray(-1024).includes(Buffer.from('%%EOF'))) return { mime: 'application/pdf', extension: 'pdf' };
  throw new InputError('PNG, JPEG, WebP 이미지 또는 PDF 파일만 업로드할 수 있습니다.');
}
export async function saveUpload(bytes: Uint8Array, originalName: string): Promise<Media> {
  if (!bytes.length || bytes.length > uploadLimit) throw new InputError('파일 크기는 10MB 이하여야 합니다.', 413);
  const format = detectMedia(bytes);
  const id = randomUUID(); const filename = `${id}.${format.extension}`;
  const name = path.basename(originalName).replace(/[\x00-\x1f\x7f"\\/]/g, '_').slice(0, 180) || filename;
  const media: Media = { id, url: `/api/insights/media/${id}/`, name, mime: format.mime, alt: '' };
  const directory = path.join(dataDirectory(), 'uploads'); await fs.mkdir(directory, { recursive: true, mode: 0o700 });
  await fs.writeFile(path.join(directory, filename), bytes, { mode: 0o600 });
  try { await transaction(db => { db.media.push({ ...media, filename }); }); } catch (error) { await fs.unlink(path.join(directory, filename)); throw error; }
  return media;
}
