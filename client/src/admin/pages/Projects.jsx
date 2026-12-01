import { Controller, useForm } from 'react-hook-form';
import { FiFolder, FiGithub, FiExternalLink, FiStar } from 'react-icons/fi';
import ResourceManager, { FormActions } from '../components/ResourceManager';
import FileUpload from '../components/FileUpload';
import { Badge, Field, Input, TagInput, Textarea, Toggle } from '../components/ui';
import { assetUrl } from '../../services/api';

const CATEGORY_SUGGESTIONS = ['MERN Stack', 'React.js', 'Full Stack', 'Frontend', 'Backend', 'Other'];
const TECH_SUGGESTIONS = ['React', 'Node.js', 'Express', 'MongoDB', 'Tailwind CSS', 'JavaScript', 'TypeScript', 'Framer Motion', 'Redux', 'Next.js', 'REST API', 'JWT'];
const url = { pattern: { value: /^https?:\/\/\S+$/i, message: 'Must start with http:// or https://' } };

function ProjectForm({ initial, onSubmit, saving, onCancel }) {
  const { register, control, handleSubmit, formState: { errors } } = useForm({ defaultValues: initial });
  const submit = (v) =>
    onSubmit({
      title: v.title, shortDescription: v.shortDescription, description: v.description, category: v.category || 'Other',
      technologies: v.technologies, image: v.image, liveUrl: v.liveUrl, githubUrl: v.githubUrl, featured: v.featured, published: v.published,
    });
  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Title *" htmlFor="title" error={errors.title}><Input id="title" autoFocus aria-invalid={!!errors.title} {...register('title', { required: 'Title is required' })} /></Field>
        <Field label="Category" htmlFor="category" hint="Used for the filter tabs">
          <Input id="category" list="project-cats" {...register('category')} />
          <datalist id="project-cats">{CATEGORY_SUGGESTIONS.map((c) => <option key={c} value={c} />)}</datalist>
        </Field>
      </div>
      <Field label="Short description" htmlFor="shortDescription" hint="One or two lines for the card" error={errors.shortDescription}>
        <Input id="shortDescription" {...register('shortDescription', { maxLength: { value: 300, message: 'Max 300 characters' } })} />
      </Field>
      <Field label="Detailed description" htmlFor="description" hint="Shown in the project details modal">
        <Textarea id="description" rows={6} {...register('description')} />
      </Field>
      <Field label="Technologies" htmlFor="tech">
        <Controller control={control} name="technologies" render={({ field }) => <TagInput id="tech" value={field.value || []} onChange={field.onChange} suggestions={TECH_SUGGESTIONS} />} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Live demo URL" htmlFor="liveUrl" error={errors.liveUrl}><Input id="liveUrl" placeholder="https://…" aria-invalid={!!errors.liveUrl} {...register('liveUrl', url)} /></Field>
        <Field label="GitHub URL" htmlFor="githubUrl" error={errors.githubUrl}><Input id="githubUrl" placeholder="https://github.com/…" aria-invalid={!!errors.githubUrl} {...register('githubUrl', url)} /></Field>
      </div>
      <Field label="Thumbnail">
        <Controller control={control} name="image" render={({ field }) => <FileUpload value={field.value} onChange={field.onChange} label="Upload screenshot" />} />
      </Field>
      <div className="flex flex-wrap gap-6">
        <Controller control={control} name="published" render={({ field }) => <Toggle checked={field.value} onChange={field.onChange} label="Published" />} />
        <Controller control={control} name="featured" render={({ field }) => <Toggle checked={field.value} onChange={field.onChange} label="Featured (shown first)" />} />
      </div>
      <FormActions saving={saving} onCancel={onCancel} />
    </form>
  );
}

export default function Projects() {
  return (
    <ResourceManager
      title="Projects"
      singular="Project"
      description="Featured projects are listed first. Unpublished projects are hidden from visitors."
      endpoint="/projects"
      toggleField="published"
      toggleLabel="Published"
      emptyIcon={<FiFolder />}
      searchKeys={['title', 'category', 'technologies']}
      defaults={{ title: '', shortDescription: '', description: '', category: 'MERN Stack', technologies: [], image: '', liveUrl: '', githubUrl: '', featured: false, published: true }}
      Form={ProjectForm}
      renderRow={(p) => (
        <div className="flex items-center gap-3">
          {p.image ? <img src={assetUrl(p.image)} alt="" className="h-12 w-20 shrink-0 rounded-md bg-gray-100 object-cover object-top" /> : <span className="grid h-12 w-20 shrink-0 place-items-center rounded-md bg-gray-100 text-gray-400 dark:bg-grey-900"><FiFolder /></span>}
          <div className="min-w-0">
            <p className="flex items-center gap-2 truncate font-medium">{p.title}{p.featured && <FiStar className="shrink-0 text-yellow-500" title="Featured" />}</p>
            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-gray-500">
              <Badge tone="violet">{p.category}</Badge>
              {!p.published && <Badge tone="yellow">draft</Badge>}
              {p.liveUrl && <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="hover:text-violet-600" aria-label="Live demo"><FiExternalLink /></a>}
              {p.githubUrl && <a href={p.githubUrl} target="_blank" rel="noopener noreferrer" className="hover:text-violet-600" aria-label="GitHub"><FiGithub /></a>}
              <span className="hidden truncate sm:inline">{p.technologies?.join(', ')}</span>
            </div>
          </div>
        </div>
      )}
    />
  );
}
