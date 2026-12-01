import { useEffect, useState } from 'react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { FiArrowDown, FiArrowUp, FiEye, FiEyeOff } from 'react-icons/fi';
import api, { errMsg } from '../../services/api';
import FileUpload from '../components/FileUpload';
import { Button, Card, Field, IconButton, Input, PageHeader, Select, TagInput, Textarea, Toggle } from '../components/ui';

const SECTION_NOTES = {
  about: 'About Me',
  skills: 'Tech Stack',
  projects: 'Projects',
  experience: 'Experience tab',
  education: 'Education tab',
  contact: 'Contact form',
  cta: 'Gradient call-to-action banner',
};

export default function Settings() {
  const [loading, setLoading] = useState(true);
  const { register, control, handleSubmit, reset, watch, formState: { isSubmitting, isDirty, errors } } = useForm();
  const { fields, move } = useFieldArray({ control, name: 'sections' });

  useEffect(() => {
    api.get('/settings')
      .then((r) => {
        const d = r.data.data;
        reset({ ...d, sections: [...d.sections].sort((a, b) => a.order - b.order) });
        setLoading(false);
      })
      .catch((e) => toast.error(errMsg(e)));
  }, [reset]);

  const onSubmit = async (v) => {
    const payload = {
      siteTitle: v.siteTitle, metaDescription: v.metaDescription, metaKeywords: v.metaKeywords, siteUrl: v.siteUrl, ogImage: v.ogImage,
      favicon: v.favicon, themeDefault: v.themeDefault, footerText: v.footerText, contactHeading: v.contactHeading, contactIntro: v.contactIntro,
      ctaTitle: v.ctaTitle, ctaHighlight: v.ctaHighlight, ctaText: v.ctaText, ctaButtonLabel: v.ctaButtonLabel,
      sections: v.sections.map((s, i) => ({ key: s.key, label: s.label, visible: s.visible, order: i + 1 })),
    };
    try {
      const { data } = await api.put('/settings', payload);
      reset({ ...data.data, sections: [...data.data.sections].sort((a, b) => a.order - b.order) });
      toast.success('Settings saved, live on the site now');
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  if (loading) return <div className="h-96 animate-pulse rounded-xl bg-gray-200/60 dark:bg-white/5" />;
  const desc = watch('metaDescription') || '';

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <PageHeader title="Website Settings" description="Section visibility and order, SEO, favicon and site-wide text."
        actions={<Button type="submit" loading={isSubmitting} disabled={!isDirty}>Save settings</Button>} />

      <div className="grid gap-6 xl:grid-cols-2">
        <Card title="Sections" description="Toggle and reorder sections of the public page. Experience and Education share one tabbed block." className="xl:row-span-2">
          <ul className="space-y-2">
            {fields.map((f, i) => {
              const visible = watch(`sections.${i}.visible`);
              return (
                <li key={f.id} className={`flex items-center gap-2 rounded-lg border border-gray-200 p-2 dark:border-white/10 ${visible ? '' : 'opacity-60'}`}>
                  <div className="flex flex-col">
                    <IconButton label="Move up" disabled={i === 0} onClick={() => move(i, i - 1)} className="!h-6 !w-6"><FiArrowUp size={14} /></IconButton>
                    <IconButton label="Move down" disabled={i === fields.length - 1} onClick={() => move(i, i + 1)} className="!h-6 !w-6"><FiArrowDown size={14} /></IconButton>
                  </div>
                  <div className="min-w-0 flex-1">
                    <Input aria-label={`${f.key} heading`} {...register(`sections.${i}.label`)} />
                    <p className="mt-1 px-1 text-xs text-gray-400">{SECTION_NOTES[f.key]}</p>
                  </div>
                  <Controller control={control} name={`sections.${i}.visible`}
                    render={({ field }) => (
                      <Toggle checked={field.value} onChange={field.onChange} label={field.value ? <FiEye className="text-gray-500" /> : <FiEyeOff className="text-gray-400" />} />
                    )} />
                </li>
              );
            })}
          </ul>
        </Card>

        <Card title="SEO">
          <div className="space-y-4">
            <Field label="Website title" htmlFor="siteTitle"><Input id="siteTitle" {...register('siteTitle')} /></Field>
            <Field label="Meta description" htmlFor="metaDescription" hint={`${desc.length}/320 · ideally 120–160 characters`}><Textarea id="metaDescription" rows={3} maxLength={320} {...register('metaDescription')} /></Field>
            <Field label="Keywords"><Controller control={control} name="metaKeywords" render={({ field }) => <TagInput value={field.value || []} onChange={field.onChange} />} /></Field>
            <Field label="Site URL" htmlFor="siteUrl" hint="Your public domain, used for Open Graph" error={errors.siteUrl}>
              <Input id="siteUrl" placeholder="https://your-site.vercel.app" {...register('siteUrl', { pattern: { value: /^(https?:\/\/\S+)?$/, message: 'Must start with https://' } })} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Favicon"><Controller control={control} name="favicon" render={({ field }) => <FileUpload value={field.value} onChange={field.onChange} label="Upload" aspect="aspect-square" allowUrl={false} />} /></Field>
              <Field label="Social share image"><Controller control={control} name="ogImage" render={({ field }) => <FileUpload value={field.value} onChange={field.onChange} label="Upload" allowUrl={false} />} /></Field>
            </div>
          </div>
        </Card>

        <Card title="Appearance & text">
          <div className="space-y-4">
            <Field label="Default theme for new visitors" htmlFor="themeDefault">
              <Select id="themeDefault" options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }, { value: 'system', label: 'Follow device' }]} {...register('themeDefault')} />
            </Field>
            <Field label="Footer text" htmlFor="footerText"><Input id="footerText" {...register('footerText')} /></Field>
            <Field label="Contact heading" htmlFor="contactHeading"><Input id="contactHeading" {...register('contactHeading')} /></Field>
            <Field label="Contact intro" htmlFor="contactIntro"><Textarea id="contactIntro" rows={3} {...register('contactIntro')} /></Field>
          </div>
        </Card>

        <Card title="Call-to-action banner" className="xl:col-span-2">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Title" htmlFor="ctaTitle"><Input id="ctaTitle" {...register('ctaTitle')} /></Field>
            <Field label="Highlighted words" htmlFor="ctaHighlight" hint="Part of the title shown in yellow"><Input id="ctaHighlight" {...register('ctaHighlight')} /></Field>
            <Field label="Text" htmlFor="ctaText" className="sm:col-span-2"><Textarea id="ctaText" rows={2} {...register('ctaText')} /></Field>
            <Field label="Button label" htmlFor="ctaButtonLabel"><Input id="ctaButtonLabel" {...register('ctaButtonLabel')} /></Field>
          </div>
        </Card>
      </div>

      <div className="mt-6 flex justify-end"><Button type="submit" loading={isSubmitting} disabled={!isDirty}>Save settings</Button></div>
    </form>
  );
}
