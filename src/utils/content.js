export function safeUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch { return false; }
}

export function visibleProjects(projects) {
  return projects.filter(project => project.visible).sort((a, b) =>
    Number(b.featured) - Number(a.featured) || a.order - b.order);
}

export const chronological = (items) => [...items].sort((a, b) => b.start.localeCompare(a.start));

export function contactLinks(contact, t, lang) {
  const links = [];
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email ?? '')) links.push({ label:t.email, url:'mailto:'+contact.email, icon:'email' });
  if (/^\+[1-9]\d{6,14}$/.test(contact.phone ?? '')) links.push({ label:t.phone, url:'tel:'+contact.phone, icon:'phone' });
  if (/^[1-9]\d{6,14}$/.test(contact.whatsapp ?? '')) links.push({ label:t.whatsapp, url:'https://wa.me/'+contact.whatsapp, icon:'whatsapp' });
  const brands = { linkedin:'LinkedIn', github:'GitHub', instagram:'Instagram' };
  for (const [key,label] of Object.entries(brands)) {
    if (safeUrl(contact[key])) links.push({ label, url:contact[key], icon:key });
  }
  for (const item of contact.additional ?? []) {
    if (safeUrl(item.url)) links.push({ label:item.label[lang], url:item.url, icon:'external' });
  }
  return links;
}

export function sectionEnabled(settings, key, items) {
  return settings.sections[key] !== false && items.length > 0;
}
