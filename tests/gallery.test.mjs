import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { filters, galleryManifest, filterEntries, galleryFilterFromSearch, nextIndex } from '../src/galleryData.ts'

test('all seven requested filters are present',()=>assert.deepEqual(filters,['All','Before & After','Grooming','Bathing','Dental','Happy Clients','Behind the Scenes']))
test('dental close-ups appear only after selecting Dental',()=>{
 for(const filter of filters.filter(f=>f!=='Dental'))assert.ok(filterEntries(galleryManifest,filter).every(e=>e.category!=='Dental'),filter)
 assert.equal(filterEntries(galleryManifest,'Dental').length,4)
 assert.equal(filterEntries(galleryManifest,'All').length,19)
})
test('category links select a single supported topic and default to the non-dental gallery',()=>{
 assert.equal(galleryFilterFromSearch('?category=Dental'),'Dental')
 assert.equal(galleryFilterFromSearch('?category=Before+%26+After'),'Before & After')
 assert.equal(galleryFilterFromSearch('?category=unknown'),'All')
 assert.equal(galleryFilterFromSearch(''),'All')
})
test('Before & After contains only non-dental comparisons',()=>{
 const results=filterEntries(galleryManifest,'Before & After')
 assert.equal(results.length,10)
 assert.ok(results.some(entry=>entry.file==='collie-comparison.jpg'))
 assert.ok(results.every(e=>e.comparison&&e.category!=='Dental'))
})
test('each category returns its own entries',()=>{
 for(const category of ['Grooming','Bathing','Happy Clients','Behind the Scenes'])assert.ok(filterEntries(galleryManifest,category).every(e=>e.category===category))
})
test('lightbox navigation wraps both ways and handles empty collections',()=>{
 assert.equal(nextIndex(0,-1,14),13)
 assert.equal(nextIndex(13,1,14),0)
 assert.equal(nextIndex(0,1,1),0)
 assert.equal(nextIndex(0,1,0),0)
})
test('the 206px originals and all eight supplied JPEGs exist with no duplicates',()=>{
 const hashes=new Set()
 assert.equal(galleryManifest.filter(entry=>entry.file.endsWith('.jpg')).length,8)
 for(const entry of galleryManifest){
  const bytes=readFileSync(new URL(`../src/assets/gallery/${entry.file}`,import.meta.url))
  if(entry.file.endsWith('.jpg')){
   assert.equal(bytes.readUInt16BE(0),0xffd8,entry.file)
   assert.equal(bytes.readUInt16BE(bytes.length-2),0xffd9,entry.file)
  }else{
   assert.equal(bytes.readUInt32BE(16),206,entry.file)
   assert.equal(bytes.readUInt32BE(20),206,entry.file)
  }
  const hash=createHash('sha256').update(bytes).digest('hex')
  assert.ok(!hashes.has(hash),entry.file)
  hashes.add(hash)
  assert.ok(entry.alt.length>20)
 }
})

test('scrapbook includes every supplied photo exactly once, with captions', async()=>{
 const {chapters}=await import('../src/album.ts')
 const photos=chapters.flatMap(chapter=>chapter.photos)
 assert.deepEqual(photos.map(([id])=>id).sort(),galleryManifest.map(entry=>entry.id).sort())
 assert.ok(photos.every(([,caption])=>caption.trim().length))
})
