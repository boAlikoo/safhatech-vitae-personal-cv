import { existsSync, readFileSync } from 'node:fs';
export function readData() {
  const keys=['profile','projects','experience','education','skills','certifications','achievements','languages','services','settings','theme'];
  const data=Object.fromEntries(keys.map(key=>[key,JSON.parse(readFileSync(new URL('../src/data/'+key+'.json',import.meta.url),'utf8'))]));
  for(const lang of ['en','ar']) data[lang]=JSON.parse(readFileSync(new URL('../src/locales/'+lang+'.json',import.meta.url),'utf8'));
  return data;
}
export const exists = path => existsSync(new URL('../public'+path,import.meta.url));
