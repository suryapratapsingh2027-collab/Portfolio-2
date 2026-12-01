import { useEffect, useMemo } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { useTheme } from '../context/ThemeContext';
import useDocumentHead from '../hooks/useDocumentHead';
import Loader from '../components/Loader';
import Header from '../sections/Header';
import Hero from '../sections/Hero';
import SocialRail from '../sections/SocialRail';
import About from '../sections/About';
import Skills from '../sections/Skills';
import Projects from '../sections/Projects';
import Journey from '../sections/Journey';
import Contact from '../sections/Contact';
import CallToAction from '../sections/CallToAction';
import Footer, { BackToTop } from '../sections/Footer';
import { firstName, scrollToId } from '../utils';

export default function Home() {
  const { data, loading, error, reload } = usePortfolio();
  const { applyDefault } = useTheme();
  useDocumentHead(data?.settings, data?.profile);

  useEffect(() => {
    if (data?.settings) applyDefault(data.settings.themeDefault);
  }, [data?.settings, applyDefault]);

  // Honour a #hash in the URL once content has rendered.
  useEffect(() => {
    if (!data || !window.location.hash) return;
    const id = window.location.hash.slice(1);
    setTimeout(() => scrollToId(id), 300);
  }, [data]);

  const layout = useMemo(() => {
    if (!data) return null;
    const { settings, skills, projects, experience, education } = data;
    const sec = Object.fromEntries((settings.sections || []).map((s) => [s.key, s]));
    const on = (k) => sec[k]?.visible !== false;
    const label = (k, d) => sec[k]?.label || d;

    const hasContent = {
      about: true,
      skills: skills.length > 0,
      projects: projects.length > 0,
      experience: experience.length > 0,
      education: education.length > 0,
      contact: true,
      cta: Boolean(settings.ctaTitle),
    };
    const show = (k) => on(k) && hasContent[k];

    // Experience + Education share one tabbed block, placed where the first of them sits.
    const ordered = [...(settings.sections || [])].sort((a, b) => a.order - b.order).filter((s) => show(s.key));
    const blocks = [];
    ordered.forEach((s) => {
      const k = s.key === 'education' ? 'experience' : s.key;
      if (!blocks.includes(k)) blocks.push(k);
    });

    const navLabel = { about: 'About', projects: 'Projects', contact: 'Contact' };
    const navs = blocks
      .filter((k) => ['about', 'projects', 'experience', 'contact'].includes(k))
      .map((k) => ({ id: k, label: k === 'experience' ? (show('experience') ? 'Experience' : 'Education') : navLabel[k] }));

    return { blocks, navs, show, label };
  }, [data]);

  if (loading && !data) return <Loader label="Loading portfolio" />;
  if (!data) {
    return (
      <div className="grid min-h-screen place-items-center p-6 text-center">
        <div>
          <p className="text-2xl font-semibold">Couldn&apos;t load the portfolio</p>
          <p className="mt-2 text-gray-500">{error || 'No data received from the server.'}</p>
          <button onClick={reload} className="btn-primary mt-6">Try again</button>
        </div>
      </div>
    );
  }

  const { profile, settings, skills, projects, experience, education } = data;
  const { blocks, navs, show, label } = layout;
  const heroSkills = skills.filter((s) => s.showInHero);
  const logo = profile.shortName || firstName(profile.fullName) || 'Portfolio';

  const render = {
    about: () => <About key="about" profile={profile} title={label('about', 'About Me')} showContact={show('contact')} />,
    skills: () => <Skills key="skills" skills={skills} title={label('skills', 'Tech Stack')} />,
    projects: () => <Projects key="projects" projects={projects} title={label('projects', 'Projects')} />,
    experience: () => (
      <Journey key="journey" experience={experience} education={education} showExperience={show('experience')} showEducation={show('education')}
        expLabel={label('experience', 'Experience')} eduLabel={label('education', 'Education')} />
    ),
    contact: () => <Contact key="contact" profile={profile} settings={settings} title={label('contact', 'Contact Me')} />,
    cta: () => <CallToAction key="cta" settings={settings} profile={profile} showContact={show('contact')} />,
  };

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-violet-600 focus:px-4 focus:py-2 focus:text-white">Skip to content</a>
      <Header logo={logo} logoImage={profile.logo} navs={navs} />
      <SocialRail socials={profile.socials} />
      <main id="main">
        <Hero profile={profile} heroSkills={heroSkills} showProjects={show('projects')} showContact={show('contact')} />
        {blocks.map((k) => render[k]?.())}
      </main>
      <Footer name={profile.fullName} socials={profile.socials} navs={navs} footerText={settings.footerText} />
      <BackToTop />
    </>
  );
}