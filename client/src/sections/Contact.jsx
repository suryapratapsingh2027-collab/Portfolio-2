import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { BiLoaderAlt } from 'react-icons/bi';
import { FiMail, FiMapPin, FiPhone } from 'react-icons/fi';
import SectionWrapper from '../components/SectionWrapper';
import Img from '../components/Img';
import SocialIcon, { socialLabel } from '../components/SocialIcon';
import api, { errMsg } from '../services/api';

const Err = ({ e }) => (e ? <span role="alert" className="mt-1 block text-xs text-red-500">{e.message}</span> : null);

export default function Contact({ profile, settings, title }) {
  const started = useRef(Date.now());
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({ mode: 'onTouched' });

  const onSubmit = async (values) => {
    try {
      const { data } = await api.post('/contact', { ...values, startedAt: started.current });
      toast.success(data.message || 'Message sent!');
      reset();
      setSent(true);
      started.current = Date.now();
    } catch (e) {
      toast.error(errMsg(e, 'Could not send your message'));
    }
  };

  const { email, phone, location, socials = [], contactImage } = profile;

  return (
    <SectionWrapper id="contact" className="mx-4 mb-16 pt-8 lg:mx-0">
      <h2 className="section-title">{title}</h2>

      <div className="mx-auto mt-10 flex w-full justify-between gap-6 rounded-xl md:mt-16 lg:w-5/6 2xl:w-3/4">
        {contactImage && (
          <motion.div className="hidden w-1/2 items-center md:flex" initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <Img src={contactImage} alt="" className="h-auto w-full rounded-2xl object-contain mix-blend-multiply dark:rounded-2xl dark:mix-blend-normal dark:opacity-80" />
          </motion.div>
        )}
        <motion.div className="flex-1" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: 0.1 }}>
          <h3 className="text-2xl">{settings.contactHeading || 'Get in touch'}</h3>
          {settings.contactIntro && <p className="mb-4 text-sm text-gray-400 md:text-base">{settings.contactIntro}</p>}

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4 rounded-xl">
            {/* Honeypot: hidden from people, bots tend to fill it */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label>Website<input tabIndex={-1} autoComplete="off" {...register('website')} /></label>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="c-name" className="sr-only">Full name</label>
                <input id="c-name" className="field" placeholder="Full Name *" autoComplete="name" aria-invalid={!!errors.name}
                  {...register('name', { required: 'Please enter your name', maxLength: { value: 100, message: 'Too long' } })} />
                <Err e={errors.name} />
              </div>
              <div>
                <label htmlFor="c-email" className="sr-only">Email</label>
                <input id="c-email" type="email" className="field" placeholder="Email *" autoComplete="email" aria-invalid={!!errors.email}
                  {...register('email', { required: 'Please enter your email', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email' } })} />
                <Err e={errors.email} />
              </div>
            </div>
            <div>
              <label htmlFor="c-subject" className="sr-only">Subject</label>
              <input id="c-subject" className="field" placeholder="Subject" {...register('subject', { maxLength: { value: 200, message: 'Too long' } })} />
              <Err e={errors.subject} />
            </div>
            <div>
              <label htmlFor="c-message" className="sr-only">Message</label>
              <textarea id="c-message" rows={5} className="field resize-none" placeholder="Message *" aria-invalid={!!errors.message}
                {...register('message', { required: 'Please write a message', minLength: { value: 10, message: 'At least 10 characters' }, maxLength: { value: 5000, message: 'Too long' } })} />
              <Err e={errors.message} />
            </div>
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm text-green-600" aria-live="polite">{sent && !isSubmitting ? 'Thanks! I will reply soon.' : ''}</p>
              <button disabled={isSubmitting} className="btn-primary self-end">
                {isSubmitting ? <>Sending <BiLoaderAlt className="animate-spin" /></> : 'Say Hello 👋'}
              </button>
            </div>
          </form>

          {(email || phone || location || socials.length > 0) && (
            <div className="mt-8 flex flex-col gap-3 border-t border-gray-200 pt-6 text-sm text-gray-600 dark:border-grey-800 dark:text-gray-300">
              {email && <a href={`mailto:${email}`} className="flex w-fit items-center gap-3 hover:text-violet-600"><FiMail className="text-violet-600" /> {email}</a>}
              {phone && <a href={`tel:${phone.replace(/\s/g, '')}`} className="flex w-fit items-center gap-3 hover:text-violet-600"><FiPhone className="text-violet-600" /> {phone}</a>}
              {location && <p className="flex items-center gap-3"><FiMapPin className="text-violet-600" /> {location}</p>}
              {socials.length > 0 && (
                <div className="mt-1 flex gap-2">
                  {socials.map((s) => (
                    <a key={s._id || s.url} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={socialLabel(s.platform)}
                      className="grid h-9 w-9 place-items-center rounded-full bg-gray-100 transition hover:-translate-y-0.5 hover:bg-violet-600 hover:text-white dark:bg-grey-800">
                      <SocialIcon platform={s.platform} />
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}
        </motion.div>
      </div>
    </SectionWrapper>
  );
}
