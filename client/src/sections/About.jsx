import { motion } from 'framer-motion';
import { BiLinkExternal } from 'react-icons/bi';
import { FiMail, FiMapPin, FiPhone } from 'react-icons/fi';
import SectionWrapper from '../components/SectionWrapper';
import Img from '../components/Img';
import SocialIcon, { socialLabel } from '../components/SocialIcon';
import { assetUrl } from '../services/api';
import { scrollToId } from '../utils';

const fade = (d = 0) => ({
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.3 },
  transition: { duration: 0.6, delay: d, ease: 'easeOut' },
});

export default function About({ profile, title, showContact }) {
  const { fullName, title: role, about, background, careerObjective, aboutImage, aboutTagline, resumeUrl, socials = [], email, phone, location } = profile;

  return (
    <SectionWrapper id="about" className="bg-gradient-to-b from-white to-gray-100/20 pt-12 dark:from-grey-900 dark:to-grey-900 pb-16 md:pb-24">
      <h2 className="section-title">{title}</h2>

      <div className="mx-auto mt-2 flex w-full flex-col items-center justify-between md:gap-4 lg:mt-20 lg:w-11/12 lg:flex-row 2xl:w-4/5">
        <motion.figure
          {...fade()}
          className="mx-auto mt-6 flex w-56 flex-col items-center gap-2 self-center rounded-2xl bg-white p-3 transition-transform duration-300 hover:-translate-y-2 dark:bg-grey-800 md:w-2/5 lg:mx-16 lg:mt-0 lg:w-72 lg:-rotate-3 lg:self-start"
        >
          <Img src={aboutImage} alt={fullName} className="h-60 w-full rounded-2xl bg-violet-100 object-cover grayscale transition-all duration-500 hover:grayscale-0 md:h-80" />
          {aboutTagline && <figcaption className="font-sans font-medium">{aboutTagline}</figcaption>}
        </motion.figure>

        <div className="mx-4 mt-6 flex-1 text-left md:mx-0 md:mt-0 md:p-6">
          <div className="flex flex-col gap-2.5">
            <motion.p {...fade(0.05)} className="text-2xl font-semibold md:text-3xl">{fullName}</motion.p>
            {role && <motion.p {...fade(0.1)} className="w-fit rounded bg-violet-50 px-2 py-1 text-sm text-violet-800 dark:bg-violet-900/10 dark:text-violet-500">{role}</motion.p>}
            {about && <motion.p {...fade(0.15)} className="my-2 whitespace-pre-line text-sm text-gray-600 dark:text-gray-300 md:text-base">{about}</motion.p>}
            {background && (
              <motion.div {...fade(0.2)}>
                <h3 className="font-medium">Background</h3>
                <p className="mt-1 whitespace-pre-line text-sm text-gray-600 dark:text-gray-300 md:text-base">{background}</p>
              </motion.div>
            )}
            {careerObjective && (
              <motion.div {...fade(0.25)}>
                <h3 className="font-medium">Career objective</h3>
                <p className="mt-1 whitespace-pre-line text-sm text-gray-600 dark:text-gray-300 md:text-base">{careerObjective}</p>
              </motion.div>
            )}

            {(email || phone || location) && (
              <motion.ul {...fade(0.25)} className="mt-1 flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-600 dark:text-gray-300">
                {email && <li className="flex items-center gap-2"><FiMail className="text-violet-600" /><a className="hover:text-violet-600" href={`mailto:${email}`}>{email}</a></li>}
                {phone && <li className="flex items-center gap-2"><FiPhone className="text-violet-600" /><a className="hover:text-violet-600" href={`tel:${phone.replace(/\s/g, '')}`}>{phone}</a></li>}
                {location && <li className="flex items-center gap-2"><FiMapPin className="text-violet-600" />{location}</li>}
              </motion.ul>
            )}

            <motion.div {...fade(0.3)} className="mt-2 flex flex-wrap items-center gap-4 md:mt-4">
              {resumeUrl && (
                <a href={assetUrl(resumeUrl)} target="_blank" rel="noopener noreferrer" className="btn-primary">Resume</a>
              )}
              {showContact && (
                <button onClick={() => scrollToId('contact')} className="btn-ghost">Get in touch <BiLinkExternal /></button>
              )}
            </motion.div>

            {socials.length > 0 && (
              <motion.div {...fade(0.35)} className="mt-2 flex items-center gap-2">
                {socials.map((s) => (
                  <a key={s._id || s.url} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={socialLabel(s.platform)} title={socialLabel(s.platform)}
                    className="grid h-10 w-10 place-items-center rounded-full bg-white text-gray-600 transition hover:-translate-y-1 hover:bg-violet-600 hover:text-white dark:bg-grey-800 dark:text-gray-300">
                    <SocialIcon platform={s.platform} />
                  </a>
                ))}
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}
