import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readData,exists } from '../scripts/read-data.js';
import { validate } from '../src/utils/validate.js';
import { chronological,contactLinks,safeUrl,sectionEnabled,visibleProjects } from '../src/utils/content.js';
const data=readData();

test('validates the demo data and local assets',()=>assert.deepEqual(validate(data,exists),[]));
test('detects duplicate IDs, insecure links and missing assets',()=>{
 const fixture=structuredClone(data);
 fixture.projects.push({...fixture.projects[0],liveUrl:'javascript:alert(1)'});
 fixture.projects[0].cover.src='/images/missing.webp';
 const errors=validate(fixture,exists).join('\n');
 assert.match(errors,/unique ID/);assert.match(errors,/safe HTTPS/);assert.match(errors,/local image/);
 assert.equal(safeUrl('https://user:pass@example.org'),false);
});
test('orders available projects for empty and growing collections',()=>{
 for(const n of [0,1,2,3,5]){
  const fixture=Array.from({length:n},(_,i)=>({...data.projects[0],id:'fixture-'+i,order:n-i}));
  assert.deepEqual(visibleProjects(fixture).map(p=>p.order),Array.from({length:n},(_,i)=>i+1));
 }
 assert.equal(visibleProjects([{visible:false}]).length,0);
});
test('shows only valid contacts and never supplies a demo recipient',()=>{
 assert.deepEqual(contactLinks(data.profile.contact,data.en,'en'),[]);
 const links=contactLinks({email:'example@example.org',instagram:'http://example.org',github:'https://example.org',additional:[]},data.en,'en');
 assert.deepEqual(links.map(x=>x.url),['mailto:example@example.org','https://example.org']);
});
test('handles hidden, empty and populated optional sections',()=>{
 assert.equal(sectionEnabled(data.settings,'services',[{}]),false);
 assert.equal(sectionEnabled(data.settings,'education',[]),false);
 assert.equal(sectionEnabled(data.settings,'education',data.education),true);
 assert.deepEqual(chronological(data.experience).map(x=>x.start),['2021','2018','2016']);
});
test('local download has a PDF header and cross-reference table',()=>{
 const pdf=readFileSync(new URL('../public'+data.profile.cv.path,import.meta.url),'latin1');
 assert.match(pdf,/^%PDF-/);assert.match(pdf,/startxref\s+\d+\s+%%EOF/);
});
