import { useLayoutEffect, useRef } from 'react';
import { ArrowUpRight, Download, ExternalLink, Github, Instagram, Linkedin, Mail, MessageCircle, Phone, X } from 'lucide-react';
import { safeUrl } from '../utils/content.js';

// Staggered reveal delay for list items (milliseconds). Purely visual.
const delay =(index, step = 70) => ({ '--d': index * step + 'ms' });

export function Photo({ image, lang, priority = false }) {
  return <img src={image.src} alt={image.alt[lang]} width={image.width} height={image.height}
    loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined} decoding="async" />;
}

export function CvLink({ cv, label, className = 'button' }) {
  return <a className={className} href={cv.path} download={cv.filename}>
    <Download className="download-icon" size={18} aria-hidden="true" />{label}</a>;
}

// Numbered section heading. The number matches the section index on the side.
export function SectionHead({ id, number, children }) {
  return <header className="section-head" data-reveal>
    <span className="section-number" aria-hidden="true">{String(number).padStart(2, '0')}</span>
    <h2 id={id}>{children}</h2>
  </header>;
}

// Career timeline: years, a rail that draws as the section scrolls in, then the role.
export function Timeline({ items, lang, current }) {
  return <ol className="timeline">
    {items.map((item, index) => <li key={item.id} className={item.end == null ? 'is-current' : undefined} data-reveal style={delay(index, 90)}>
      <p className="years">
        <span className="year-start"><bdi>{item.start}</bdi></span>
        <span className="year-end"><span aria-hidden="true">— </span><bdi>{item.end ?? current}</bdi></span>
      </p>
      <div className="entry">
        <h3>{item.position ? item.position[lang] : item.degree[lang] + ', ' + item.field[lang]}</h3>
        <p className="organization">{(item.organization ?? item.institution)[lang]}{item.location && <span className="place"> · {item.location[lang]}</span>}</p>
        {item.description && <p className="entry-text">{item.description[lang]}</p>}
        {!!item.responsibilities?.length && <ul className="duties">{item.responsibilities.map(value => <li key={value.en}>{value[lang]}</li>)}</ul>}
      </div>
    </li>)}
  </ol>;
}

export function ProjectDialog({ project, lang, t, close }) {
  const ref = useRef(null);
  // Layout effect so the dialog is open before a view transition takes its "after" snapshot.
  useLayoutEffect(() => {
    const dialog = ref.current;
    const trigger = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      trigger?.focus({ preventScroll: true });
    };
  }, []);
  const links = [[project.liveUrl, t.live], [project.githubUrl, t.source]].filter(([url]) => safeUrl(url));
  return <dialog ref={ref} className="project-dialog" aria-labelledby="project-title"
    onCancel={event => { event.preventDefault(); close(); }}
    onClick={event => { if (event.target === event.currentTarget) close(); }}>
    <div className="dialog-media"><Photo image={project.cover} lang={lang} priority /></div>
    <div className="dialog-body">
      <button type="button" className="close-button" onClick={close} aria-label={t.close}><X aria-hidden="true" /></button>
      <p className="eyebrow">{project.category[lang]}</p>
      <h2 id="project-title">{project.title[lang]}</h2>
      <p>{project.description[lang]}</p>
      {!!project.skills?.length && <ul className="dialog-skills">{project.skills.map(skill => <li key={skill.en}><bdi>{skill[lang]}</bdi></li>)}</ul>}
      {project.demo && <p className="demo-note">{t.concept}</p>}
      {!!links.length && <div className="actions">{links.map(([url, label]) =>
        <a key={label} className="button" href={url} target="_blank" rel="noopener noreferrer">{label}<ArrowUpRight size={18} aria-hidden="true" /></a>)}</div>}
    </div>
    {project.images?.map(image => <div className="dialog-extra" key={image.src}><Photo image={image} lang={lang} /></div>)}
  </dialog>;
}

const contactIcons = { email: Mail, phone: Phone, whatsapp: MessageCircle, linkedin: Linkedin, github: Github, instagram: Instagram, external: ExternalLink };
export function SocialLinks({ links }) {
  return <ul className="contact-links">{links.map(({ label, url, icon }) => {
    const Icon = contactIcons[icon];
    const external = url.startsWith('https:');
    return <li key={url}><a href={url} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}>
      <Icon size={20} aria-hidden="true" /><bdi>{label}</bdi><ArrowUpRight className="link-arrow" size={18} aria-hidden="true" /></a></li>;
  })}</ul>;
}
