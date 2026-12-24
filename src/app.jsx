import { useEffect, useState } from 'react';
import { Theme } from '@astryxdesign/core/theme';
import { neutralTheme } from '@astryxdesign/theme-neutral/built';
import { TopNav, TopNavHeading, TopNavItem } from '@astryxdesign/core/TopNav';
import { MobileNav } from '@astryxdesign/core/MobileNav';
import { IconButton } from '@astryxdesign/core/IconButton';
import { Journey } from './journey.jsx';
import { About, Paintings, Resume, Projects, Blog, Contact } from './pages.jsx';
import { goTo } from './scroll.js';

const NAV = [
  ['about', 'About'],
  ['gallery', 'Art'],
  ['resume', 'Resume'],
  ['projects', 'Projects'],
  ['blogs', 'Blog'],
  ['contact', 'Connect'],
];
const Bars = () => (
  <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <path d="M3 6h14M3 14h14" />
  </svg>
);

export function App({ site, posts }) {
  const [here, setHere] = useState(''),
    [menu, setMenu] = useState(false);
  useEffect(() => {
    const seen = new IntersectionObserver(
      (list) =>
        list.forEach((e) => {
          if (e.isIntersecting) setHere(e.target.id === 'skills' ? 'resume' : e.target.id);
        }),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    document.querySelectorAll('.sheet, .journey').forEach((e) => seen.observe(e));
    return () => seen.disconnect();
  }, []);
  const go = (id) => (e) => {
    e.preventDefault();
    goTo(id);
  };
  const pick = (id) => (e) => {
    e.preventDefault();
    setMenu(false);
    setTimeout(() => goTo(id), 380);
  };
  return (
    <Theme theme={neutralTheme} mode="dark">
      <div className="page">
        <a className="skip" href="#about" onClick={go('about')}>
          Skip to about me
        </a>
        <header data-solid={here && here !== 'home' ? '' : undefined}>
          <TopNav
            label="Main"
            heading={<TopNavHeading heading={site.name} headingHref="#home" onClick={go('home')} />}
            endContent={
              <>
                <div className="wide">
                  {NAV.map(([id, label]) => (
                    <TopNavItem key={id} label={label} href={'#' + id} isSelected={here === id} onClick={go(id)} />
                  ))}
                </div>
                <div className="narrow">
                  <IconButton label="Menu" icon={<Bars />} variant="ghost" size="lg" aria-expanded={menu} onClick={() => setMenu(true)} />
                </div>
              </>
            }
          />
        </header>
        <MobileNav isOpen={menu} onOpenChange={setMenu} side="end" header={site.name} label="Menu">
          <nav className="menu">
            {NAV.map(([id, label]) => (
              <a key={id} href={'#' + id} onClick={pick(id)}>
                {label}
              </a>
            ))}
          </nav>
        </MobileNav>
        <main>
          <Journey site={site} />
          <div className="pages">
            <About about={site.about} />
            <Paintings paintings={site.paintings} instagram={site.links.Instagram} />
            <Resume site={site} />
            <Projects projects={site.projects} />
            <Blog posts={posts} />
            <Contact contact={site.contact} links={site.links} />
          </div>
        </main>
        <footer>
          <p>
            © {new Date().getFullYear()} {site.name}
          </p>
          <a href="#home" onClick={go('home')}>
            Back to the globe
          </a>
        </footer>
      </div>
    </Theme>
  );
}
