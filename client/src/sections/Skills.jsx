import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import SectionWrapper from '../components/SectionWrapper';
import Img from '../components/Img';
import useAverageColor from '../hooks/useAverageColor';

const ORDER = ['Frontend', 'Backend', 'Database', 'Tools & Technologies', 'Other Skills'];
const SHORT = { 'Tools & Technologies': 'Tools', 'Other Skills': 'Others' };

function SkillBubble({ skill }) {
  const tint = useAverageColor(skill.icon);
  return (
    <motion.div
      layout
      variants={{ hidden: { opacity: 0, y: 20, scale: 0.9 }, show: { opacity: 1, y: 0, scale: 1 } }}
      className="group flex flex-col items-center justify-center gap-2"
    >
      <div
        title={skill.name}
        style={tint ? { backgroundColor: tint } : undefined}
        className="flex h-20 w-20 items-center justify-center rounded-full bg-gray-100 transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-105 dark:bg-grey-800 md:h-24 md:w-24"
      >
        <Img src={skill.icon} alt="" className={`h-12 w-12 object-contain md:h-14 md:w-14 ${skill.invertInDark ? 'dark:invert' : ''}`} />
      </div>
      <p className="text-center text-sm md:text-base">{skill.name}</p>
      {skill.level && <span className="-mt-1.5 text-xs text-gray-400">{skill.level}</span>}
    </motion.div>
  );
}

export default function Skills({ skills, title }) {
  const categories = useMemo(() => ORDER.filter((c) => skills.some((s) => s.category === c)), [skills]);
  const [category, setCategory] = useState(categories[0]);
  const current = categories.includes(category) ? category : categories[0];
  const shown = skills.filter((s) => s.category === current);

  return (
    <SectionWrapper id="skills" className="mx-4 mt-12 py-8 md:mx-0 md:mt-0 md:min-h-[60vh] xl:my-12">
      <h2 className="section-title">{title}</h2>

      {categories.length > 1 && (
        <div role="tablist" aria-label="Skill categories" className="pill-tabs justify-between md:w-2/3 lg:w-1/2 xl:w-2/5">
          {categories.map((c) => (
            <button key={c} role="tab" aria-selected={current === c} onClick={() => setCategory(c)}
              className={`pill-tab relative ${current === c ? 'text-white' : 'hover:bg-gray-100 dark:hover:bg-grey-900'}`}>
              {current === c && <motion.span layoutId="skill-pill" className="absolute inset-0 rounded-md bg-violet-600" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
              <span className="relative">{SHORT[c] || c}</span>
            </button>
          ))}
        </div>
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial="hidden"
          animate="show"
          exit={{ opacity: 0, transition: { duration: 0.15 } }}
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05 } } }}
          className="mx-auto my-8 grid grid-cols-3 place-items-center gap-8 md:grid-cols-4 md:px-12 lg:w-3/4 xl:grid-cols-5 2xl:w-3/5"
        >
          {shown.map((s) => <SkillBubble key={s._id} skill={s} />)}
        </motion.div>
      </AnimatePresence>
    </SectionWrapper>
  );
}
