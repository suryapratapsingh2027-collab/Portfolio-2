import { FiDownload } from 'react-icons/fi';
import { IoIosArrowForward } from 'react-icons/io';
import SectionWrapper from '../components/SectionWrapper';
import Img from '../components/Img';
import { assetUrl } from '../services/api';
import { scrollToId } from '../utils';

function Title({ text, highlight }) {
  if (!highlight || !text.includes(highlight)) return text;
  const [a, ...rest] = text.split(highlight);
  return <>{a}<span className="text-yellow-400">{highlight}</span>{rest.join(highlight)}</>;
}

export default function CallToAction({ settings, profile, showContact }) {
  const { ctaTitle, ctaHighlight, ctaText, ctaButtonLabel } = settings;
  if (!ctaTitle) return null;
  return (
    <SectionWrapper id="cta" className="relative z-10 mx-4 my-24 flex flex-col-reverse items-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-violet-700 to-purple-700 p-6 text-white md:flex-row md:gap-0 md:p-8 lg:mx-10 lg:px-12 lg:py-16 xl:mx-auto xl:max-w-6xl">
      <div className="flex flex-col md:w-1/2 lg:w-3/5">
        <h2 className="text-2xl font-extrabold lg:text-4xl"><Title text={ctaTitle} highlight={ctaHighlight} /></h2>
        {ctaText && <p className="mt-2.5 text-sm md:mt-6 md:text-base">{ctaText}</p>}
        <div className="my-4 flex flex-wrap items-center gap-4">
          {showContact && (
            <button onClick={() => scrollToId('contact')} className="group flex w-fit items-center gap-2 rounded-lg bg-white px-4 py-2 text-black transition-shadow hover:shadow-xl">
              {ctaButtonLabel || "Let's talk"} <IoIosArrowForward className="transition-transform group-hover:translate-x-1" />
            </button>
          )}
          {profile.resumeUrl && (
            <a href={assetUrl(profile.resumeUrl)} target="_blank" rel="noopener noreferrer" className="flex w-fit items-center gap-2 rounded-lg bg-violet-800 px-4 py-2 transition-all hover:bg-violet-900">
              Resume <FiDownload />
            </a>
          )}
        </div>
      </div>
      <div className="relative mx-auto mb-4 grid h-40 w-40 place-items-center md:mb-0 md:h-52 md:w-52">
        <span className="absolute inset-0 animate-pulse rounded-full bg-white/10" />
        <span className="absolute inset-4 rounded-full bg-white/10" />
        <Img src={profile.heroImage} alt="" className="relative h-28 w-28 rounded-full object-cover object-top ring-4 ring-white/40 md:h-40 md:w-40" />
      </div>
      <svg className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 text-white/10" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="4 6" /></svg>
    </SectionWrapper>
  );
}
