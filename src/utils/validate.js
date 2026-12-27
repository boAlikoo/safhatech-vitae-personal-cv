import { safeUrl } from './content.js';

export function validate(data, exists) {
  const errors = [];
  function need(ok, field) { if (!ok) errors.push(field); }
  const localized = (value) => ['en','ar'].every(lang => typeof value?.[lang] === 'string' && value[lang].trim());
  const id = (value) => typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
  const asset = (path, pattern) => typeof path === 'string' && pattern.test(path) && exists(path);
  const imagePath = /^\/images\/(?:[\w-]+\/)*[\w-]+\.(webp|png|jpe?g|avif)$/i;
  function image(value, field) {
    need(asset(value?.src,imagePath) && localized(value?.alt) && Number.isInteger(value?.width) && value.width>0 &&
      Number.isInteger(value?.height) && value.height>0,field+' needs a local image, dimensions and bilingual alt text');
  }
  function list(values, field, visit) {
    if (!Array.isArray(values)) { errors.push(field+' must be an array'); return; }
    const seen = new Set();
    for (const [i,item] of values.entries()) {
      const key=field+'['+i+']';
      if (!item || typeof item !== 'object') {errors.push(key+' must be an object');continue;}
      need(id(item.id) && !seen.has(item.id),key+' needs a unique ID');
      seen.add(item.id); visit(item,key);
    }
  }
  function copy(item, required, field) {
    for (const key of required) need(localized(item?.[key]),field+'.'+key+' needs English and Arabic text');
  }
  function bilingualList(values, key) {
    need(Array.isArray(values) && values.every(localized), key+' must contain bilingual text');
  }
  const { profile, settings, theme } = data;
  need(id(profile?.id),'profile.id must be a stable lowercase ID');
  need(typeof profile?.initials === 'string' && profile.initials.trim(),'profile.initials is required');
  copy(profile,['name','headline','headlineStrong','headlineAccent','intro','contactHeading','contactAccent','contactIntro'],'profile');
  bilingualList(profile?.bio,'profile.bio');
  for (const key of ['portrait','aboutPhoto']) if (profile?.[key]) image(profile[key],'profile.'+key);
  if (profile?.location) copy(profile,['location'],'profile');
  if (profile?.interests) bilingualList(profile.interests,'profile.interests');
  copy(profile?.metadata,['title','description'],'profile.metadata');
  need(asset(profile?.metadata?.image,imagePath),'profile.metadata.image must exist');
  need(asset(profile?.metadata?.favicon,/^\/[\w-]+\.(svg|ico|png)$/i),'profile.metadata.favicon must exist');
  if (profile?.cv) {
    need(asset(profile.cv.path,/^\/documents\/[\w-]+\.pdf$/i),'profile.cv.path must name a local PDF');
    need(typeof profile.cv.filename === 'string' && /^[\w-]+\.pdf$/i.test(profile.cv.filename),'profile.cv.filename must be a safe PDF filename');
  }
  const contact=profile?.contact;
  need(contact && typeof contact === 'object','profile.contact is required');
  for (const key of ['linkedin','github','instagram']) if (contact?.[key]) need(safeUrl(contact[key]),'profile.contact.'+key+' requires a safe HTTPS URL');
  if (contact?.email) need(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email),'profile.contact.email is invalid');
  if (contact?.phone) need(/^\+[1-9]\d{6,14}$/.test(contact.phone),'profile.contact.phone requires international dialing format');
  if (contact?.whatsapp) need(/^[1-9]\d{6,14}$/.test(contact.whatsapp),'profile.contact.whatsapp requires international digits');
  list(contact?.additional ?? [],'profile.contact.additional',(item,key)=>{copy(item,['label'],key);need(safeUrl(item.url),key+'.url requires safe HTTPS');});
  list(data.projects,'projects',(item,key)=>{
    copy(item,['title','category','summary','description'],key);image(item.cover,key+'.cover');
    need(typeof item.visible==='boolean' && typeof item.featured==='boolean' && typeof item.demo==='boolean' && Number.isInteger(item.order),key+' needs flags and display order');
    for (const link of ['liveUrl','githubUrl']) if (item[link]) need(safeUrl(item[link]),key+'.'+link+' requires safe HTTPS');
    if (item.images !== undefined) {
      need(Array.isArray(item.images),key+'.images must be an array');
      if(Array.isArray(item.images)) item.images.forEach(value=>image(value,key+'.images'));
    }
    if (item.skills) bilingualList(item.skills,key+'.skills');
  });
  for (const [group,required] of [['experience',['position','organization','description']],['education',['institution','degree','field']]]) {
    list(data[group],group,(item,key)=>{
      copy(item,required,key);
      const year = value => typeof value === 'string' && /^\d{4}$/.test(value);
      need(year(item.start) && (item.end===null || (year(item.end) && item.end>=item.start)),key+' needs valid start and end years');
      if(item.location) copy(item,['location'],key);
      if(item.description) copy(item,['description'],key);
      if(item.responsibilities) bilingualList(item.responsibilities,key+'.responsibilities');
    });
  }
  list(data.skills,'skills',(item,key)=>{
    copy(item,['label'],key);need(['technical','professional'].includes(item.kind) && Number.isInteger(item.order),key+' needs a kind and order');
    if(item.category)copy(item,['category'],key);
  });
  for(const group of ['certifications','achievements','languages','services']) list(data[group],group,(item,key)=>{
    copy(item,['title'],key);if(item.description)copy(item,['description'],key);
  });
  need(settings?.schemaVersion===1 && ['en','ar'].includes(settings?.defaultLanguage),'settings needs schema version 1 and a language');
  need(['cv','contact','none'].includes(settings?.secondaryAction),'settings.secondaryAction is invalid');
  for(const key of ['copyright','demo'])need(typeof settings?.[key]==='boolean','settings.'+key+' must be boolean');
  for(const key of ['work','about','experience','education','skills','contact','certifications','achievements','languages','services'])
    need(typeof settings?.sections?.[key]==='boolean','settings.sections.'+key+' must be boolean');
  for(const key of ['background','secondary','primary','paper','accent','text','muted','border'])
    need(/^#[0-9a-f]{6}$/i.test(theme?.[key]),'theme.'+key+' must be a hex color');
  for(const key of ['headingFont','bodyFont','arabicFont','contentWidth','gutter'])
    need(typeof theme?.[key]==='string' && theme[key].trim(),'theme.'+key+' must be a nonempty CSS value');
  for(const key of new Set([...Object.keys(data.en ?? {}),...Object.keys(data.ar ?? {})]))
    need(localized({en:data.en?.[key],ar:data.ar?.[key]}),'Missing translation for '+key);
  return errors;
}
