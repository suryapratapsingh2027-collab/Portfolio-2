import { forwardRef, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BiLinkExternal } from 'react-icons/bi';
import { FaGithub } from 'react-icons/fa';
import { FiInfo, FiStar } from 'react-icons/fi';
import SectionWrapper from '../components/SectionWrapper';
import Img from '../components/Img';
import Modal from '../components/Modal';
import { scrollToId } from '../utils';

const PAGE = 6;

function IconLink({ href, label, children, onClick }) {
  const cls = 'rounded-lg bg-white p-2 text-black transition-all hover:bg-black hover:text-white';
  if (onClick) return <button onClick={onClick} aria-label={label} title={label} className={cls}>{children}</button>;
  return <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label} className={cls} onClick={(e) => e.stopPropagation()}>{children}</a>;
}

const ProjectCard = forwardRef(function ProjectCard({ project, onOpen }, ref) {
  const { title, image, technologies = [], shortDescription, liveUrl, githubUrl, featured } = project;
  return (
    <motion.article
      ref={ref}
      layout
      initial={{ y: 50, opacity: 0 }}
      whileInView={{ y: 0, opacity: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, ease: 'easeInOut' }}
      className="group/card flex flex-col gap-2 rounded-lg bg-white p-4 transition-shadow hover:shadow-xl hover:shadow-violet-500/5 dark:bg-grey-800"
    >
      <div className="group relative overflow-hidden rounded-lg bg-violet-50 dark:bg-grey-900">
        <Img src={image} alt={`${title} screenshot`} className="h-48 w-full rounded-lg object-cover object-top transition-transform duration-500 group-hover:scale-105" />
        {featured && (
          <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-yellow-400 px-2 py-0.5 text-xs font-medium text-black"><FiStar /> Featured</span>
        )}
        <div className="absolute inset-0 flex origin-left scale-x-0 items-center justify-center gap-4 rounded-lg bg-gray-800/60 transition-transform duration-200 ease-linear group-hover:scale-x-100 group-focus-within:scale-x-100">
          {liveUrl && <IconLink href={liveUrl} label={`Open ${title} live demo`}><BiLinkExternal size={20} /></IconLink>}
          {githubUrl && <IconLink href={githubUrl} label={`View ${title} source on GitHub`}><FaGithub size={20} /></IconLink>}
          <IconLink label={`View ${title} details`} onClick={() => onOpen(project)}><FiInfo size={20} /></IconLink>
        </div>
      </div>
      <div className="my-2 flex flex-1 flex-col gap-3">
        <h3 className="text-xl font-medium">
          <button onClick={() => onOpen(project)} className="text-left transition-colors hover:text-violet-600">{title}</button>
        </h3>
        {shortDescription && <p className="text-sm text-gray-500 dark:text-gray-400">{shortDescription}</p>}
        {technologies.length > 0 && (
          <p className="text-sm text-gray-400"><span className="font-medium">Tech Stack:</span> {technologies.join(', ')}</p>
        )}
        <div className="mt-auto flex items-center gap-4 pt-1 text-sm">
          {liveUrl && <a href={liveUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-violet-600 hover:underline dark:text-violet-400">Live <BiLinkExternal /></a>}
          {githubUrl && <a href={githubUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-gray-500 hover:text-violet-600 dark:text-gray-400">Code <FaGithub /></a>}
          <button onClick={() => onOpen(project)} className="ml-auto text-gray-500 hover:text-violet-600 dark:text-gray-400">Details →</button>
        </div>
      </div>
    </motion.article>
  );
});

function ProjectDetails({ project }) {
  if (!project) return null;
  const { title, image, description, shortDescription, technologies = [], liveUrl, githubUrl, category } = project;
  return (
    <div>
      <Img src={image} alt={`${title} screenshot`} className="max-h-[50vh] w-full rounded-t-2xl bg-violet-50 object-cover object-top dark:bg-grey-900" />
      <div className="flex flex-col gap-4 p-5 md:p-7">
        <div>
          {category && <span className="text-xs uppercase tracking-wider text-violet-600">{category}</span>}
          <h3 className="text-2xl font-semibold">{title}</h3>
        </div>
        <p className="whitespace-pre-line text-sm text-gray-600 dark:text-gray-300 md:text-base">{description || shortDescription}</p>
        {technologies.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {technologies.map((t) => <span key={t} className="rounded bg-violet-50 px-2 py-1 text-xs text-violet-800 dark:bg-violet-900/20 dark:text-violet-300">{t}</span>)}
          </div>
        )}
        <div className="flex flex-wrap gap-3">
          {liveUrl && <a href={liveUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">Live demo <BiLinkExternal /></a>}
          {githubUrl && <a href={githubUrl} target="_blank" rel="noopener noreferrer" className="btn-outline"><FaGithub /> Source code</a>}
        </div>
      </div>
    </div>
  );
}

export function ViewAll({ expanded, onToggle, scrollTo }) {
  return (
    <>
      <div className="z-20 mx-auto h-16 w-4/5 -translate-y-14 bg-white blur-xl dark:bg-grey-900" aria-hidden="true" />
      <div className="-translate-y-24 text-center">
        <button
          onClick={() => { if (expanded) scrollToId(scrollTo); onToggle(); }}
          className={`rounded-md bg-violet-600 px-4 py-1.5 text-white transition-all hover:shadow-xl ${expanded ? '' : 'animate-bounce'}`}
        >
          {expanded ? 'Okay, I got it' : 'View All'}
        </button>
      </div>
    </>
  );
}

export default function Projects({ projects, title }) {
  const categories = useMemo(() => ['All', ...Array.from(new Set(projects.map((p) => p.category).filter(Boolean)))], [projects]);
  const [category, setCategory] = useState('All');
  const [viewAll, setViewAll] = useState(false);
  const [open, setOpen] = useState(null);

  const filtered = category === 'All' ? projects : projects.filter((p) => p.category === category);
  const visible = viewAll ? filtered : filtered.slice(0, PAGE);

  return (
    <SectionWrapper id="projects" className="mx-4 pb-16 pt-8 md:mx-0">
      <h2 className="section-title">{title}</h2>

      {categories.length > 2 && (
        <div role="tablist" aria-label="Project categories" className="pill-tabs max-w-screen-sm justify-between md:w-full">
          {categories.map((c) => (
            <button key={c} role="tab" aria-selected={category === c} onClick={() => { setCategory(c); setViewAll(false); }}
              className={`pill-tab relative ${category === c ? 'text-white' : 'hover:bg-gray-100 dark:hover:bg-grey-900'}`}>
              {category === c && <motion.span layoutId="project-pill" className="absolute inset-0 rounded-md bg-violet-600" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
              <span className="relative">{c}</span>
            </button>
          ))}
        </div>
      )}

      <motion.div layout className="mx-auto my-4 grid gap-4 md:mx-6 md:my-8 md:grid-cols-2 md:gap-10 lg:mx-auto lg:w-5/6 xl:grid-cols-3 2xl:w-3/4">
        <AnimatePresence mode="popLayout">
          {visible.map((p) => <ProjectCard key={p._id} project={p} onOpen={setOpen} />)}
        </AnimatePresence>
      </motion.div>
      {filtered.length === 0 && <p className="py-10 text-center text-gray-500">No projects in this category yet.</p>}

      {filtered.length > PAGE && <ViewAll expanded={viewAll} onToggle={() => setViewAll((v) => !v)} scrollTo="projects" />}

      <Modal open={Boolean(open)} onClose={() => setOpen(null)} title={open?.title || 'Project'} wide>
        <ProjectDetails project={open} />
      </Modal>
    </SectionWrapper>
  );
}
