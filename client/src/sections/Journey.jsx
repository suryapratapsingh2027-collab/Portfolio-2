import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MdSchool, MdWork } from 'react-icons/md';
import SectionWrapper from '../components/SectionWrapper';
import Img from '../components/Img';
import { ViewAll } from './Projects';
import { eduDuration, expDuration } from '../utils';

const LIMIT = 3;

function TimelineCard({ index, kind, entry }) {
  const isWork = kind === 'experience';
  const heading = isWork ? entry.company : entry.institution;
  const sub = isWork
    ? [entry.designation, entry.employmentType].filter(Boolean).join(' · ')
    : [entry.degree, entry.fieldOfStudy].filter(Boolean).join(', ');
  const duration = isWork ? expDuration(entry) : eduDuration(entry);
  const left = index % 2 === 0;

  return (
    <div className={`mb-6 flex w-full items-center md:mb-8 md:justify-between ${left ? 'md:flex-row-reverse' : ''}`}>
      <div className="order-1 hidden md:block md:w-5/12" />
      <span className="z-20 order-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-violet-200 ring-4 ring-white dark:bg-violet-900 dark:ring-grey-800 md:h-9 md:w-9 md:ring-8">
        {isWork ? <MdWork className="text-base text-violet-600 dark:text-violet-400 md:text-xl" /> : <MdSchool className="text-base text-violet-600 dark:text-violet-400 md:text-xl" />}
      </span>
      <motion.div
        initial={{ x: left ? 20 : -20, opacity: 0 }}
        whileInView={{ x: 0, opacity: 1 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.6, ease: 'easeInOut' }}
        className="order-1 ml-3 w-full rounded-lg bg-white p-3 transition-shadow hover:shadow-lg hover:shadow-violet-500/5 dark:bg-grey-800 md:ml-0 md:w-5/12 md:px-4 md:py-4"
      >
        <div className="flex items-start gap-3">
          {!isWork && entry.image && <Img src={entry.image} alt="" className="hidden h-12 w-12 shrink-0 rounded-md object-cover sm:block" />}
          <div className="min-w-0">
            <h3 className="mb-1 text-lg font-medium md:text-xl">{heading}</h3>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
              {sub}
              {duration && <> | {duration}</>}
            </p>
            {(entry.location || entry.board || entry.grade) && (
              <p className="mt-0.5 text-xs text-gray-400">{[entry.board && `Affiliated: ${entry.board}`, entry.grade, entry.location].filter(Boolean).join(' · ')}</p>
            )}
          </div>
        </div>
        {entry.description && <p className="mt-2 whitespace-pre-line text-sm text-gray-500 dark:text-gray-400">{entry.description}</p>}
        {isWork && entry.responsibilities?.length > 0 && (
          <ul className="ml-4 mt-2 list-disc text-sm text-gray-400">
            {entry.responsibilities.map((r, i) => <li key={i} className="mb-0.5">{r}</li>)}
          </ul>
        )}
        {isWork && entry.technologies?.length > 0 && (
          <p className="mt-2 text-xs text-gray-400"><span className="font-medium">Skills:</span> {entry.technologies.join(', ')}</p>
        )}
      </motion.div>
    </div>
  );
}

export default function Journey({ experience, education, showExperience, showEducation, expLabel, eduLabel }) {
  const tabs = [
    showExperience && experience.length > 0 && { key: 'experience', label: expLabel || 'Experience', items: experience },
    showEducation && education.length > 0 && { key: 'education', label: eduLabel || 'Education', items: education },
  ].filter(Boolean);
  const [tab, setTab] = useState(tabs[0]?.key);
  const [viewAll, setViewAll] = useState(false);
  if (!tabs.length) return null;
  const current = tabs.find((t) => t.key === tab) || tabs[0];
  const items = viewAll ? current.items : current.items.slice(0, LIMIT);

  return (
    <SectionWrapper id="experience" className="pb-12 pt-8">
      <h2 className="section-title">{tabs.length > 1 ? 'Experience' : current.label}</h2>

      {tabs.length > 1 && (
        <div role="tablist" className="mx-auto mt-6 flex w-fit items-center gap-2 rounded-md bg-white p-2 dark:bg-grey-800">
          {tabs.map((t) => (
            <button key={t.key} role="tab" aria-selected={current.key === t.key} onClick={() => { setTab(t.key); setViewAll(false); }}
              className={`relative rounded-md px-4 py-2 transition-colors ${current.key === t.key ? 'text-white' : 'hover:bg-gray-100 dark:hover:bg-grey-900'}`}>
              {current.key === t.key && <motion.span layoutId="journey-pill" className="absolute inset-0 rounded-md bg-violet-600" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
              <span className="relative">{t.label}</span>
            </button>
          ))}
        </div>
      )}

      <div className="sm:mx-4 lg:container lg:mx-auto lg:w-5/6 2xl:w-3/4">
        <AnimatePresence mode="wait">
          <motion.div key={current.key} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
            className="relative overflow-hidden p-4 md:px-0 md:py-10">
            <div className="absolute left-7 h-full border border-gray-400/20 dark:border-grey-800 md:left-1/2" aria-hidden="true" />
            {items.map((e, i) => <TimelineCard key={e._id} index={i} kind={current.key} entry={e} />)}
          </motion.div>
        </AnimatePresence>
      </div>

      {current.items.length > LIMIT && <ViewAll expanded={viewAll} onToggle={() => setViewAll((v) => !v)} scrollTo="experience" />}
    </SectionWrapper>
  );
}
