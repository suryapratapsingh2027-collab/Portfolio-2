import { useEffect, useState } from 'react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { FiPlus, FiTrash2 } from 'react-icons/fi';
import api, { errMsg } from '../../services/api';
import FileUpload from '../components/FileUpload';
import { Button, Card, Field, IconButton, Input, PageHeader, Select, TagInput, Textarea, Toggle } from '../components/ui';
import SocialIcon, { SOCIAL_PLATFORMS, socialLabel } from '../../components/SocialIcon';

export default function Profile() {
  const [loading, setLoading] = useState(true);
  const { register, control, handleSubmit, reset, watch, formState: { errors, isSubmitting, isDirty } } = useForm();
  const { fields, append, remove } = useFieldArray({ control, name: 'socials' });

  useEffect(() => {
    api.get('/profile').then((r) => { reset(r.data.data); setLoading(false); }).catch((e) => toast.error(errMsg(e)));
  }, [reset]);

  const onSubmit = async (values) => {
    const { _id, createdAt, updatedAt, __v, ...payload } = values; // eslint-disable-line no-unused-vars
    payload.socials = (payload.socials || []).map(({ platform, url, visible }) => ({ platform, url, visible }));
    try {
      const { data } = await api.put('/profile', payload);
      reset(data.data);
      toast.success('Profile saved, live on the site now');
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  if (loading) return <div className="h-96 animate-pulse rounded-xl bg-gray-200/60 dark:bg-white/5" />;

  const upload = (name, kind, label, aspect) => (
    <Controller control={control} name={name} render={({ field }) => <FileUpload value={field.value} onChange={field.onChange} kind={kind} label={label} aspect={aspect} />} />
  );

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <PageHeader title="Profile" description="Your identity, hero text, About Me content, contact details, social links and resume."
        actions={<Button type="submit" loading={isSubmitting} disabled={!isDirty}>Save changes</Button>} />

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <Card title="Identity & hero">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name" htmlFor="fullName"><Input id="fullName" {...register('fullName')} /></Field>
              <Field label="Short name" htmlFor="shortName" hint="Shown as the navbar logo"><Input id="shortName" {...register('shortName')} /></Field>
              <Field label="Professional title" htmlFor="title"><Input id="title" {...register('title')} /></Field>
              <Field label="Greeting" htmlFor="greeting" hint="e.g. Hey, Hi there"><Input id="greeting" {...register('greeting')} /></Field>
              <Field label="Animated titles" className="sm:col-span-2" hint="Cycle in the typewriter after “I am into…”. Press Enter after each.">
                <Controller control={control} name="animatedTitles" render={({ field }) => <TagInput value={field.value || []} onChange={field.onChange} placeholder="Full Stack Development" />} />
              </Field>
              <Field label="Hero introduction" htmlFor="heroIntro" className="sm:col-span-2"><Textarea id="heroIntro" rows={3} {...register('heroIntro')} /></Field>
            </div>
          </Card>

          <Card title="About me">
            <div className="grid gap-4">
              <Field label="Photo caption" htmlFor="aboutTagline"><Input id="aboutTagline" {...register('aboutTagline')} /></Field>
              <Field label="About" htmlFor="about"><Textarea id="about" rows={6} {...register('about')} /></Field>
              <Field label="Professional background" htmlFor="background" hint="Optional, shown under About when filled"><Textarea id="background" rows={3} {...register('background')} /></Field>
              <Field label="Career objective" htmlFor="careerObjective" hint="Optional"><Textarea id="careerObjective" rows={3} {...register('careerObjective')} /></Field>
            </div>
          </Card>

          <Card title="Contact details">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Email" htmlFor="email" error={errors.email}><Input id="email" type="email" {...register('email')} /></Field>
              <Field label="Phone" htmlFor="phone"><Input id="phone" {...register('phone')} /></Field>
              <Field label="Location" htmlFor="location" className="sm:col-span-2"><Input id="location" {...register('location')} /></Field>
            </div>
          </Card>

          <Card title="Social links" description="Shown in the side rail, About, Contact and footer."
            actions={<Button type="button" variant="secondary" onClick={() => append({ platform: 'github', url: '', visible: true })}><FiPlus /> Add link</Button>}>
            {fields.length === 0 && <p className="text-sm text-gray-500">No social links yet.</p>}
            <ul className="space-y-3">
              {fields.map((f, i) => (
                <li key={f.id} className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-gray-100 dark:bg-grey-900"><SocialIcon platform={watch(`socials.${i}.platform`) || ''} /></span>
                  <Select aria-label="Platform" className="!w-40" options={SOCIAL_PLATFORMS.map((p) => ({ value: p, label: socialLabel(p) }))} {...register(`socials.${i}.platform`)} />
                  <Input aria-label="URL" placeholder="https://…" className="min-w-0 flex-1"
                    {...register(`socials.${i}.url`, { required: true, pattern: /^(https?:\/\/|mailto:)/i })} aria-invalid={!!errors.socials?.[i]?.url} />
                  <Controller control={control} name={`socials.${i}.visible`} render={({ field }) => <Toggle size="sm" checked={field.value !== false} onChange={field.onChange} label="Show" />} />
                  <IconButton label="Remove link" onClick={() => remove(i)} className="hover:!text-red-500"><FiTrash2 /></IconButton>
                </li>
              ))}
            </ul>
            {errors.socials && <p className="mt-2 text-xs text-red-500">Each link needs a URL starting with https:// or mailto:</p>}
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Images">
            <div className="space-y-5">
              <Field label="Logo" hint="Shown in the navbar. Square PNG/WEBP works best.">{upload('logo', 'image', 'Upload logo', 'aspect-square')}</Field>
              <Field label="Hero avatar">{upload('heroImage', 'image', 'Upload avatar', 'aspect-square')}</Field>
              <Field label="About photo">{upload('aboutImage', 'image', 'Upload photo', 'aspect-[3/4]')}</Field>
              <Field label="Contact illustration">{upload('contactImage', 'image', 'Upload image', 'aspect-video')}</Field>
            </div>
          </Card>
          <Card title="Resume" description="PDF used by every Resume / Download button.">
            {upload('resumeUrl', 'resume', 'Upload PDF')}
          </Card>
        </div>
      </div>

      <div className="mt-6 flex justify-end">
        <Button type="submit" loading={isSubmitting} disabled={!isDirty}>Save changes</Button>
      </div>
    </form>
  );
}