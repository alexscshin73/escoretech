#!/usr/bin/env node
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { randomBytes, randomUUID, scryptSync } from 'node:crypto';
const dir = path.resolve(process.env.INSIGHTS_DATA_DIR || '.data/insights');
await fs.mkdir(dir, { recursive: true, mode: 0o700 });
const authFile = path.join(dir, 'auth.json');
try { await fs.access(authFile); console.log('Insights 관리자 설정이 이미 존재합니다. 기존 인증 정보를 유지합니다.'); process.exit(0); } catch (error) { if (error.code !== 'ENOENT') throw error; }
const password = randomBytes(24).toString('base64url');
const salt = randomBytes(24).toString('hex');
await fs.writeFile(path.join(dir, 'admin-password.txt'), password + '\n', { mode: 0o600, flag: 'wx' });
await fs.writeFile(authFile, JSON.stringify({ salt, hash: scryptSync(password, salt, 64).toString('hex') }), { mode: 0o600, flag: 'wx' });
const databaseFile = path.join(dir, 'content.json');
try {
  await fs.access(databaseFile);
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
  const posts = ['이제 Caja에서 나오셔도 됩니다.', '2027년 전자근태관리 준비', '주문받았다는데, 주방은 모른다고?', 'KIWI 솔루션 소개서'].map((title, i) => ({ id: randomUUID(), slug: i === 3 ? 'kiwi-brochure' : `kiwi-story-0${i + 1}`, category: i === 3 ? 'resources' : 'product-info', status: 'draft', pinned: false, publishedAt: new Date().toISOString().slice(0,10), translations: { ko: { title, summary: '', body: '', images: [], attachments: [], relatedSolution: '/solutions/kiwi/' } } }));
  const media = [];
  const brochure = path.resolve('../kiwi-source/KIWI_Presentacion.pdf');
  try {
    const bytes = await fs.readFile(brochure);
    if (bytes.subarray(0,5).toString() === '%PDF-' && bytes.length <= 10 * 1024 * 1024 && bytes.subarray(-1024).includes(Buffer.from('%%EOF'))) {
      const id = randomUUID(); const filename = `${id}.pdf`;
      const item = { id, url: `/api/insights/media/${id}/`, name: 'KIWI_Presentacion.pdf', alt: 'KIWI 솔루션 소개서', mime: 'application/pdf' };
      await fs.mkdir(path.join(dir, 'uploads'), { recursive: true, mode: 0o700 });
      await fs.writeFile(path.join(dir, 'uploads', filename), bytes, { mode: 0o600, flag: 'wx' });
      media.push({ ...item, filename }); posts[3].translations.ko.attachments.push(item);
    }
  } catch (error) { if (error.code !== 'ENOENT') throw error; }
  await fs.writeFile(databaseFile, JSON.stringify({ posts, media, sessions: [], attempts: [] }, null, 2), { mode: 0o600, flag: 'wx' });
}
console.log(`관리자 설정 완료. 비밀번호 파일: ${path.join(dir, 'admin-password.txt')}`);
console.log('이 파일은 공개 폴더 밖에 있으며 소유자만 읽을 수 있습니다. 안전한 비밀번호 관리자에 보관한 후 삭제하세요.');
