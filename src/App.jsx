import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ArrowRight, BriefcaseBusiness, Languages, MapPin, Menu, X } from 'lucide-react';
import { content } from './content.js';
import { CvLink, Photo, ProjectDialog, SectionHead, SocialLinks, Timeline } from './components/Sections.jsx';
import { chronological, contactLinks, sectionEnabled, visibleProjects } from './utils/content.js';
import { useReveal, useScrollVariables } from './utils/motion.js';
import en from './locales/en.json';
import ar from './locales/ar.json';

const { profile, settings, theme } = content;
const preferenceKey = 'safhatech:portfolio:' + profile.id + ':language';
const projects = visibleProjects(content.projects);
const experience = chronological(content.experience);
const education = chronological(content.education);
const skills = [...content.skills].sort((a, b) => a.order - b.order);
const themeStyle = Object.fromEntries(Object.entries(theme).map(([key, value]) => ['--' + key, value]));
const stagger = (index, step = 60) => ({ '--d': index * step + 'ms' });

function startingLanguage() {
  try {
    const saved = localStorage.getItem(preferenceKey);
    if (saved === 'en' || saved === 'ar') return saved;
  } catch { /* Language remains available in this tab. */ }
  return settings.defaultLanguage;
}

// Runs a state change inside a View Transition when the browser supports it and motion is on.
function withTransition(change, after) {
  if (!document.startViewTransition || !document.documentElement.classList.contains('motion')) {
    change();
    after?.();
    return;
  }
  document.startViewTransition(() => flushSync(change)).finished.finally(() => after?.());
}

// Skills grouped by their optional category (in data order). Skills without a category form the first group.
function groupSkills(list, lang) {
  const groups = [];
  for (const skill of list) {
    const key = skill.category?.en ?? '';
    let group = groups.find(item => item.key === key);
    if (!group) groups.push(group = { key, title: skill.category?.[lang] ?? null, items: [] });
    group.items.push(skill);
  }
  return groups.sort((a, b) => (a.key ? 1 : 0) - (b.key ? 1 : 0));
}

// Which section is currently in the middle of the screen (for the side index).
function useActiveSection(ids) {
  const [active, setActive] = useState(null);
  const key = ids.join(',');
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
    }, { rootMargin: '-35% 0px -60% 0px' });
    key.split(',').forEach(id => { const element = document.getElementById(id); if (element) observer.observe(element); });
    return () => observer.disconnect();
  }, [key]);
  return active;
}

export default function App() {
  const [lang, setLang] = useState(startingLanguage);
  const [menu, setMenu] = useState(false);
  const [project, setProject] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const menuButton = useRef(null);
  const t = lang === 'ar' ? ar : en;
  const enabled = (key, items) => sectionEnabled(settings, key, items);
  const show = {
    about: enabled('about', profile.bio),
    experience: enabled('experience', experience),
    education: enabled('education', education),
    skills: enabled('skills', skills),
    languages: enabled('languages', content.languages),
    certifications: enabled('certifications', content.certifications),
    achievements: enabled('achievements', content.achievements),
    services: enabled('services', content.services),
    work: enabled('work', projects),
  };
  const links = contactLinks(profile.contact, t, lang);
  show.contact = settings.sections.contact !== false && (links.length > 0 || settings.demo);
  const current = experience.find(item => item.end == null);

  // Sections in page order. The numbers in headings and in the side index come from this list.
  const sections = [
    show.about && { id: 'about', label: t.about, title: t.aboutTitle },
    show.experience && { id: 'experience', label: t.experience },
    show.education && { id: 'education', label: t.education },
    (show.skills || show.languages) && { id: show.skills ? 'skills' : 'languages', label: show.skills ? t.skills : t.languages },
    show.certifications && { id: 'certifications', label: t.certifications },
    show.achievements && { id: 'achievements', label: t.achievements },
    show.services && { id: 'services', label: t.services },
    show.work && { id: 'work', label: t.work, title: t.selected },
    show.contact && { id: 'contact', label: t.contact },
  ].filter(Boolean).map((section, index) => ({ ...section, number: index + 1 }));
  const number = id => sections.find(section => section.id === id)?.number;
  const headerNav = sections.filter(section => ['about', 'experience', 'education', 'skills', 'languages', 'contact'].includes(section.id));
  const active = useActiveSection(sections.map(section => section.id));

  // settings.secondaryAction chooses the emphasis of the two opening actions.
  const cv = profile.cv && <CvLink cv={profile.cv} label={t.download} className={'button' + (settings.secondaryAction !== 'contact' ? ' solid' : '')} />;
  const contactAction = show.contact && settings.secondaryAction !== 'none' &&
    <a className={'button' + (settings.secondaryAction === 'contact' ? ' solid' : '')} href="#contact">{t.contact}<ArrowRight className="direction" size={18} aria-hidden="true" /></a>;
  const heroActions = settings.secondaryAction === 'contact' ? [contactAction, cv] : [cv, contactAction];

  useReveal([lang]);
  useScrollVariables([lang]);

  useEffect(() => {
    const update = () => setScrolled(scrollY > 8);
    update();
    addEventListener('scroll', update, { passive: true });
    return () => removeEventListener('scroll', update);
  }, []);

  // Layout effect so direction and language are already correct when a view transition snapshots the page.
  useLayoutEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = profile.metadata.title[lang];
    const setMeta = (selector, value) => { document.querySelector(selector).content = value; };
    setMeta('meta[name="description"]', profile.metadata.description[lang]);
    setMeta('meta[property="og:title"]', profile.metadata.title[lang]);
    setMeta('meta[property="og:description"]', profile.metadata.description[lang]);
    setMeta('meta[property="og:image"]', new URL(profile.metadata.image, location.origin).href);
    document.querySelector('link[rel="icon"]').href = profile.metadata.favicon;
    try { localStorage.setItem(preferenceKey, lang); } catch { /* Keep the selection in React state. */ }
  }, [lang]);

  // The project image grows into the dialog: the card image and the dialog image share one transition name.
  const card = id => document.querySelector('[data-project="' + id + '"]');
  const openProject = next => {
    card(next.id)?.querySelector('.project-button')?.focus({ preventScroll: true });
    const image = card(next.id)?.querySelector('.project-image');
    if (image) image.style.viewTransitionName = 'project-media';
    withTransition(() => {
      if (image) image.style.viewTransitionName = '';
      setProject(next);
    });
  };
  const closeProject = () => {
    const image = card(project.id)?.querySelector('.project-image');
    withTransition(() => {
      setProject(null);
      if (image) image.style.viewTransitionName = 'project-media';
    }, () => { if (image) image.style.viewTransitionName = ''; });
  };
  const switchLanguage = () => withTransition(() => setLang(lang === 'en' ? 'ar' : 'en'));

  const listSection = key => show[key] && <section key={key} id={key} className={'listing listing-' + key} aria-labelledby={key + '-title'}>
    <SectionHead id={key + '-title'} number={number(key)}>{t[key]}</SectionHead>
    <ul>{content[key].map((item, index) => <li key={item.id} data-reveal style={stagger(index, 80)}>
      <h3>{item.title[lang]}</h3>{item.description && <p>{item.description[lang]}</p>}</li>)}</ul>
  </section>;

  const languageTable = show.languages && <div className="language-table" id={show.skills ? 'languages' : undefined} data-reveal>
    <h3 id="languages-title">{t.languages}</h3>
    <dl>{content.languages.map(item => <div key={item.id}><dt>{item.title[lang]}</dt>{item.description && <dd>{item.description[lang]}</dd>}</div>)}</dl>
  </div>;

  return <div className={'site' + (menu ? ' menu-open' : '')} style={themeStyle}>
    <a className="skip" href="#main">{t.skip}</a>
    <header className={'topbar' + (scrolled ? ' is-scrolled' : '')} onKeyDown={event => {
      if (event.key === 'Escape' && menu) { setMenu(false); menuButton.current?.focus(); }
    }}>
      <a className="brand" href="#home" onClick={() => setMenu(false)}>
        <span className="monogram" dir="ltr" aria-hidden="true">{profile.initials}</span>
        <span className="brand-name">{profile.name[lang]}</span>
      </a>
      <nav id="navigation" className={'navigation' + (menu ? ' is-open' : '')} aria-label={t.open}>
        <ul>{(menu ? sections : headerNav).map((section, index) => <li key={section.id} style={stagger(index, 50)}>
          <a href={'#' + section.id} aria-current={active === section.id ? 'location' : undefined} onClick={() => setMenu(false)}>{section.label}</a></li>)}</ul>
        {profile.cv && <div className="menu-cv"><CvLink cv={profile.cv} label={t.download} className="button solid" /></div>}
      </nav>
      <div className="header-actions">
        <button className="language" type="button" aria-label={t.switch} onClick={switchLanguage} dir="ltr">
          <span className={lang === 'en' ? 'active' : ''}>EN</span><span aria-hidden="true">/</span><span className={lang === 'ar' ? 'active' : ''}>AR</span></button>
        {profile.cv && <CvLink cv={profile.cv} label={t.download} className="button solid header-cv" />}
        <button ref={menuButton} type="button" className="menu-button" aria-label={menu ? t.close : t.open}
          aria-expanded={menu} aria-controls="navigation" onClick={() => setMenu(!menu)}>{menu ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}</button>
      </div>
    </header>

    <main id="main" tabIndex={-1}>
      <section className={'intro' + (profile.portrait ? ' has-portrait' : '')} id="home" aria-labelledby="intro-name">
        <div className="intro-copy">
          <h1 id="intro-name"><span className="line"><span>{profile.name[lang]}</span></span></h1>
          <p className="intro-title">{profile.headline[lang]} {profile.headlineStrong[lang]} <mark>{profile.headlineAccent[lang]}</mark></p>
          <p className="intro-text">{profile.intro[lang]}</p>
          <div className="intro-actions">{heroActions}</div>
        </div>
        {profile.portrait && <div className="intro-visual">
          <figure className="portrait"><Photo image={profile.portrait} lang={lang} priority /></figure>
          {/* A short summary taken from the CV data itself. */}
          {(current || profile.location || show.languages) && <dl className="fact-card">
            {current && <div><dt><BriefcaseBusiness size={18} aria-hidden="true" /><span className="sr-only">{t.experience}</span></dt>
              <dd><strong>{current.position[lang]}</strong><span>{current.organization[lang]}</span></dd></div>}
            {profile.location && <div><dt><MapPin size={18} aria-hidden="true" /></dt><dd>{profile.location[lang]}</dd></div>}
            {show.languages && <div><dt><Languages size={18} aria-hidden="true" /><span className="sr-only">{t.languages}</span></dt>
              <dd>{content.languages.map(item => item.title[lang]).join(' · ')}</dd></div>}
          </dl>}
        </div>}
        {!profile.portrait && profile.location && <p className="intro-location"><MapPin size={18} aria-hidden="true" />{profile.location[lang]}</p>}
      </section>

      <div className="document">
        <aside className="index">
          <ol>{sections.map(section => <li key={section.id} className={active === section.id ? 'is-active' : undefined}>
            <a href={'#' + section.id}><span className="index-number" aria-hidden="true">{String(section.number).padStart(2, '0')}</span>{section.label}</a></li>)}</ol>
          {profile.cv && <div className="index-cv">
            <CvLink cv={profile.cv} label={t.download} className="button solid" />
            <p dir="ltr"><bdi>{profile.cv.filename}</bdi></p>
          </div>}
        </aside>

        <div className="chapters">
          {show.about && <section id="about" className="about" aria-labelledby="about-title">
            <SectionHead id="about-title" number={number('about')}>{t.aboutTitle}</SectionHead>
            <div className={'about-body' + (profile.aboutPhoto ? ' has-photo' : '')}>
              <div data-reveal>
                {profile.bio.map((value, index) => <p key={value.en} className={index === 0 ? 'lead' : undefined}>{value[lang]}</p>)}
                {!!profile.interests?.length && <ul className="interests">{profile.interests.map(value => <li key={value.en}>{value[lang]}</li>)}</ul>}
              </div>
              {profile.aboutPhoto && <figure className="about-photo" data-reveal="clip" data-scroll>
                <div className="about-image"><Photo image={profile.aboutPhoto} lang={lang} /></div></figure>}
            </div>
          </section>}

          {show.experience && <section id="experience" className="career" data-stage aria-labelledby="experience-title">
            <SectionHead id="experience-title" number={number('experience')}>{t.experience}</SectionHead>
            <Timeline items={experience} lang={lang} current={t.current} />
          </section>}

          {show.education && <section id="education" className="education" aria-labelledby="education-title">
            <SectionHead id="education-title" number={number('education')}>{t.education}</SectionHead>
            <ol className="degrees">{education.map((item, index) => <li key={item.id} data-reveal style={stagger(index, 90)}>
              <div>
                <h3>{item.degree[lang]}<span className="degree-field">{item.field[lang]}</span></h3>
                <p className="organization">{item.institution[lang]}{item.location && ' · ' + item.location[lang]}</p>
                {item.description && <p className="entry-text">{item.description[lang]}</p>}
              </div>
              <p className="degree-years"><bdi>{item.start}</bdi> — <bdi>{item.end ?? t.current}</bdi></p>
            </li>)}</ol>
          </section>}

          {(show.skills || show.languages) && <section id={show.skills ? 'skills' : 'languages'} className="skills" aria-labelledby="skills-title">
            <SectionHead id="skills-title" number={number(show.skills ? 'skills' : 'languages')}>{show.skills ? t.skills : t.languages}</SectionHead>
            <div className={'skills-body' + (show.skills && show.languages ? ' split' : '')}>
              {show.skills && <div className="skill-groups">{groupSkills(skills, lang).map((group, index) =>
                <div key={group.key || 'general'} className="skill-group" data-reveal style={stagger(index, 90)}>
                  {group.title && <h3>{group.title}</h3>}
                  <ul>{group.items.map(skill => <li key={skill.id}><bdi>{skill.label[lang]}</bdi></li>)}</ul>
                </div>)}</div>}
              {show.skills ? languageTable : show.languages && <dl className="language-table solo">{content.languages.map(item =>
                <div key={item.id}><dt>{item.title[lang]}</dt>{item.description && <dd>{item.description[lang]}</dd>}</div>)}</dl>}
            </div>
          </section>}

          {['certifications', 'achievements', 'services'].map(listSection)}

          {show.work && <section id="work" className="projects" aria-labelledby="work-title">
            <SectionHead id="work-title" number={number('work')}>{t.selected}</SectionHead>
            <div className="project-list">
              {projects.map((item, index) => <article key={item.id} className="project" data-project={item.id} onClick={() => openProject(item)}
                data-reveal style={stagger(index, 100)}>
                <div className="project-media"><div className="project-image"><Photo image={item.cover} lang={lang} /></div></div>
                <div className="project-copy">
                  <p className="eyebrow">{item.category[lang]}</p>
                  <h3><button type="button" className="project-button" aria-haspopup="dialog">{item.title[lang]}</button></h3>
                  <p>{item.summary[lang]}</p>
                  <span className="text-link" aria-hidden="true">{t.details}<ArrowRight className="direction" size={16} /></span>
                </div>
              </article>)}
            </div>
          </section>}
        </div>
      </div>

      {show.contact && <section className="contact" id="contact" aria-labelledby="contact-title">
        <div className="contact-inner">
          <div data-reveal>
            <p className="section-number on-dark" aria-hidden="true">{String(number('contact')).padStart(2, '0')}</p>
            <h2 id="contact-title">{profile.contactHeading[lang]} <em>{profile.contactAccent[lang]}</em></h2>
          </div>
          <div className="contact-body" data-reveal style={stagger(1, 120)}>
            {!!links.length && <p>{profile.contactIntro[lang]}</p>}
            {!links.length && settings.demo && <p>{t.demoContact}</p>}
            <div className="actions">
              {!!links.length && <a className="button sand" href={links[0].url}>{links[0].label}<ArrowRight className="direction" size={18} aria-hidden="true" /></a>}
              {profile.cv && <CvLink cv={profile.cv} label={t.download} className={'button ' + (links.length ? 'on-dark' : 'sand')} />}
            </div>
            {profile.location && <p className="contact-location"><MapPin size={18} aria-hidden="true" />{profile.location[lang]}</p>}
            {!!links.length && <SocialLinks links={links} />}
          </div>
        </div>
      </section>}
    </main>

    {(settings.copyright || sections.length > 0) && <footer className="footer">
      <a className="brand" href="#home" aria-label={profile.name[lang]}><span className="monogram" dir="ltr" aria-hidden="true">{profile.initials}</span></a>
      {settings.copyright && <p>© {new Date().getFullYear()} {profile.name[lang]}</p>}
      <nav aria-label={profile.name[lang]}>{headerNav.map(section => <a key={section.id} href={'#' + section.id}>{section.label}</a>)}</nav>
    </footer>}
    {project && <ProjectDialog {...{ project, lang, t }} close={closeProject} />}
  </div>;
}
