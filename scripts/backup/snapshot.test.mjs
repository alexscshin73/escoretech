import test from 'node:test';
import assert from 'node:assert/strict';
import { snapshot } from './snapshot.mjs';
const id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
const post = (status, date = '2026-01-01', slug = status) => ({status, publishedAt:date, slug, category:'kiwi-stories', translations:{ko:{title:'공개', body:`/api/insights/media/${id}`, images:[]}}});
const media = [{id, filename:'photo.png'}];
test('only published and due posts, with no database credentials', () => {
 const result = snapshot({posts:[post('draft'),post('private'),post('published','2099-01-01'),post('published')],media,sessions:[{hash:'SECRET'}]},Date.parse('2026-12-14'));
 assert.equal(result.posts.length,1); assert.equal(result.posts[0].category,'product-info'); assert.ok(!JSON.stringify(result).includes('SECRET'));
 assert.equal(result.posts[0].translations.ko.body,`/backup-media/${id}.png`);
 assert.deepEqual(result.files,[{source:'photo.png',filename:`${id}.png`}]);
});
test('newest posts first; source database is unchanged', () => {
 const db={posts:[post('published','2026-01-01','old'),post('published','2026-02-01','new')],media};
 assert.equal(snapshot(db).posts[0].slug,'new');assert.equal(db.posts[0].category,'kiwi-stories');
});
test('missing or escaping media stops the build', () => {
 assert.throws(()=>snapshot({posts:[post('published')],media:[]}));
 assert.throws(()=>snapshot({posts:[post('published')],media:[{id,filename:'../secret'}]}));
});
test('unpublished attachments are never selected', () => {
 const db={posts:[post('draft')],media};assert.deepEqual(snapshot(db).files,[]);
});
test('media trailing slashes are removed while query strings are preserved', () => {
 const article=post('published');
 article.translations.ko.body=`/api/insights/media/${id}/?download=1`;
 assert.equal(snapshot({posts:[article],media}).posts[0].translations.ko.body,`/backup-media/${id}.png?download=1`);
});
