import { motion } from 'framer-motion';

/** Fades a section in the first time it scrolls into view (matches the reference). */
export default function SectionWrapper({ id, className = '', children }) {
  return (
    <motion.section
      id={id}
      className={`scroll-mt-20 ${className}`}
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6, ease: 'easeInOut' }}
    >
      {children}
    </motion.section>
  );
}
