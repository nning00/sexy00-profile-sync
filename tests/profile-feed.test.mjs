import assert from 'node:assert/strict';
import test from 'node:test';
import { sitemapProfiles, isIndexableProfile } from '../lib/profile-indexing.ts';
import { cachedProfileFeed } from '../lib/profile-sitemap-cache.ts';
import { serveUrlSet } from '../lib/sitemap-xml.ts';

const good = { slug:'sample-a', display_name:'範本一', introduction:'清楚說明'.repeat(10),
  card_image_path:'covers/a.webp', seo_title:'A published title', seo_description:'This is a long synthetic description with no client data.' };
test('sitemap agrees with metadata even when an exact published sibling has no cover', () => {
  const copy = { ...good, slug:'sample-b' };
  assert.equal(isIndexableProfile(good, 2), false);
  assert.deepEqual(sitemapProfiles([good, copy]), []);
  assert.deepEqual(sitemapProfiles([good, {...copy, card_image_path:null}]), []);
  const variant = {...copy, seo_title:'Ａ published title'};
  assert.deepEqual(sitemapProfiles([good,variant]), [good]);
  assert.deepEqual(sitemapProfiles([good,{...copy,seo_description:'Another unique long and legitimate description.'}]).length, 2);
});

const feed='https://sexy00.cc/sitemap-profiles.xml';
const fresh=()=>serveUrlSet(async()=>[{url:'https://sexy00.cc/profiles/sample-a'}]);
test('only complete anonymous public XML can be reused on the canonical and legacy paths',async()=>{
  let cached, reads=0;
  const jobs=[];
  const open=async()=>({match:async()=>cached?.clone(),put:async(k,v)=>{assert.equal(k,feed);cached=v;}});
  const run=(r)=>cachedProfileFeed(r,()=>{reads++;return fresh();},p=>jobs.push(p),open);
  const expected=await (await run(new Request(feed))).text();
  await Promise.all(jobs);
  assert.equal(jobs.length,1);
  assert.match(cached.headers.get('Cache-Control'), /max-age=120,/);
  assert.equal(await (await run(new Request('https://sexy00.cc/sitemaps/profiles.xml'))).text(),expected);
  assert.equal(reads,1);
  for(const r of [new Request(feed+'?test'),new Request(feed,{method:'HEAD'}),new Request('https://sexy00.cc/admin'),
      new Request(feed,{headers:{cookie:'mock'}}),new Request(feed,{headers:{authorization:'mock'}})]) await run(r);
  assert.equal(reads,6);
});
test('failures, HTML and cookies never enter the cache; cache failure still serves the feed',async()=>{
  for(const result of [await serveUrlSet(async()=>[]),new Response('error'),await fresh()]){
    if(result.ok && result.headers.get('content-type').startsWith('application/xml'))result.headers.set('Set-Cookie','mock');
    assert.equal(await cachedProfileFeed(new Request(feed),async()=>result,()=>assert.fail(),async()=>({match:async()=>undefined})),result);
  }
  assert.equal((await cachedProfileFeed(new Request(feed),fresh,()=>assert.fail(),async()=>{throw Error()})).status,200);
});
