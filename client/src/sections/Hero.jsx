import { motion } from 'framer-motion';
import { IoIosArrowForward } from 'react-icons/io';
import { FiDownload } from 'react-icons/fi';
import Typewriter from '../components/Typewriter';
import Img from '../components/Img';
import { assetUrl } from '../services/api';
import { scrollToId } from '../utils';

const container = { hidden: {}, show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } } };
const item = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } } };

// Floating tech bubbles around the avatar (positions mirror the reference layout).
const BUBBLES = [
  'absolute -top-6 -left-12 lg:-top-14 lg:-left-32 w-16 h-16 md:w-20 md:h-20',
  'absolute top-0 -right-12 lg:-right-4 w-14 h-14',
  'absolute bottom-[4rem] md:bottom-24 -right-16 md:-right-20 lg:bottom-[8.5rem] lg:-right-12 w-12 h-12 md:w-16 md:h-16',
  'absolute -bottom-10 -right-8 lg:bottom-0 lg:right-6 w-14 h-14 md:w-16 md:h-16',
];

function DotGrid() {
  return (
    <svg className="absolute bottom-0 right-0 hidden translate-x-6 translate-y-4 text-gray-400 opacity-25 md:block lg:opacity-60 dark:text-gray-600" width="186" height="186" aria-hidden="true">
      <defs>
        <pattern id="dots" x="0" y="0" width="30.4" height="30.4" patternUnits="userSpaceOnUse">
          <circle cx="2.4" cy="2.4" r="2" fill="currentColor" />
        </pattern>
      </defs>
      <rect width="186" height="186" fill="url(#dots)" />
    </svg>
  );
}

export default function Hero({ profile, heroSkills, showProjects, showContact }) {
  const { fullName, greeting, animatedTitles = [], heroIntro, heroImage, resumeUrl } = profile;

  return (
    <section id="home" className="relative mx-auto min-h-screen w-full overflow-hidden">
      <div className="hero-glow" aria-hidden="true">
        <div className="animate-drift">
          <span className="g1" />
          <span className="g2" />
          <span className="g3" />
        </div>
      </div>

      <div className="flex flex-col-reverse justify-around gap-10 pb-16 pt-24 lg:flex-row lg:gap-0 lg:py-48">
        <motion.div variants={container} initial="hidden" animate="show" className="mx-4 flex flex-col gap-4 text-left md:mx-6 md:gap-6 lg:w-1/2 xl:mx-0 2xl:w-1/3">
          <motion.div variants={item} className="flex items-center gap-2">
            <span className="inline-block origin-[70%_70%] animate-wave text-2xl md:text-3xl" role="img" aria-label="waving hand">👋</span>
            <p className="mt-1 text-lg md:text-xl">{greeting || 'Hey'}</p>
          </motion.div>
          {fullName && (
            <motion.h1 variants={item} className="text-4xl font-bold leading-tight md:text-6xl">
              I&apos;m {fullName}
            </motion.h1>
          )}
          {animatedTitles.length > 0 && (
            <motion.div variants={item} className="flex flex-row flex-wrap items-center gap-1.5">
              <h2 className="text-lg md:text-2xl">I am into</h2>
              <Typewriter words={animatedTitles} className="text-lg font-medium text-violet-700 dark:text-violet-500 md:text-2xl" />
            </motion.div>
          )}
          {heroIntro && (
            <motion.p variants={item} className="max-w-xl text-sm text-gray-600 dark:text-gray-300 md:text-base">
              {heroIntro}
            </motion.p>
          )}
          <motion.div variants={item} className="flex flex-wrap items-center gap-3">
            {showProjects && (
              <button onClick={() => scrollToId('projects')} className="btn-primary group">
                View Projects <IoIosArrowForward className="transition-transform group-hover:translate-x-1" />
              </button>
            )}
            {resumeUrl && (
              <a href={assetUrl(resumeUrl)} target="_blank" rel="noopener noreferrer" download className="btn-outline group">
                Download Resume <FiDownload className="transition-transform group-hover:translate-y-0.5" />
              </a>
            )}
            {showContact && (
              <button onClick={() => scrollToId('contact')} className="btn-ghost">
                Contact Me
              </button>
            )}
          </motion.div>
        </motion.div>

        <motion.div
          className="relative mx-auto mt-12 md:mt-16 lg:mx-0 lg:mt-0"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: 'easeOut', delay: 0.2 }}
        >
          <div className="h-56 w-56 md:h-80 md:w-80 lg:-translate-x-16">
            <Img eager src={heroImage} alt={fullName ? `${fullName} avatar` : 'avatar'} className="h-full w-full rounded-full object-cover object-top shadow-2xl shadow-violet-500/10" />
          </div>
          {heroSkills.slice(0, 4).map((s, i) => (
            <motion.div
              key={s._id}
              title={s.name}
              className={`${BUBBLES[i]} grid place-items-center rounded-full bg-white transition-shadow hover:shadow-lg dark:bg-grey-800`}
              initial={{ opacity: 0, scale: 0.4 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 + i * 0.12, type: 'spring', stiffness: 260, damping: 18 }}
            >
              <div className="animate-float" style={{ animationDelay: `${i * 0.6}s` }}>
                <Img src={s.icon} alt={s.name} className={`h-7 w-7 rounded-md object-contain md:h-10 md:w-10 ${s.invertInDark ? 'dark:invert' : ''}`} />
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
      <DotGrid />
    </section>
  );
}
