import { motion } from 'framer-motion';
import SocialIcon, { socialLabel } from '../components/SocialIcon';

/** Fixed vertical social links bottom-left on large screens. */
export default function SocialRail({ socials }) {
  if (!socials?.length) return null;
  return (
    <motion.nav
      aria-label="Social links"
      className="fixed z-20 hidden flex-col gap-3 lg:flex xl:bottom-4 xl:left-4 2xl:bottom-10 2xl:left-10 bottom-4 left-4"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 1, duration: 0.5 }}
    >
      {socials.map((s) => (
        <a
          key={s._id || s.url}
          href={s.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={socialLabel(s.platform)}
          title={socialLabel(s.platform)}
          className="grid place-items-center rounded-full bg-violet-700 p-3 text-white transition hover:animate-bounce hover:bg-violet-600"
        >
          <SocialIcon platform={s.platform} />
        </a>
      ))}
    </motion.nav>
  );
}
