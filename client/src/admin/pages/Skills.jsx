import { Controller, useForm } from 'react-hook-form';
import { FiAward } from 'react-icons/fi';
import ResourceManager, { FormActions } from '../components/ResourceManager';
import FileUpload from '../components/FileUpload';
import { Badge, Field, Input, Select, Toggle } from '../components/ui';
import { assetUrl } from '../../services/api';

const CATEGORIES = ['Frontend', 'Backend', 'Database', 'Tools & Technologies', 'Other Skills'];
const LEVELS = ['', 'Learning', 'Familiar', 'Comfortable', 'Proficient'];

function SkillForm({ initial, onSubmit, saving, onCancel }) {
  const { register, control, handleSubmit, formState: { errors } } = useForm({ defaultValues: initial });
  const submit = ({ name, category, icon, level, enabled, showInHero, invertInDark }) => onSubmit({ name, category, icon, level, enabled, showInHero, invertInDark });
  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name *" htmlFor="name" error={errors.name}><Input id="name" autoFocus aria-invalid={!!errors.name} {...register('name', { required: 'Name is required' })} /></Field>
        <Field label="Category" htmlFor="category"><Select id="category" options={CATEGORIES} {...register('category')} /></Field>
        <Field label="Experience level" htmlFor="level" hint="Optional descriptive level (no percentages)"><Select id="level" options={LEVELS.map((l) => ({ value: l, label: l || 'Not shown' }))} {...register('level')} /></Field>
      </div>
      <Field label="Icon" hint="Square PNG/WEBP with transparent background works best">
        <Controller control={control} name="icon" render={({ field }) => <FileUpload value={field.value} onChange={field.onChange} label="Upload icon" aspect="aspect-square" />} />
      </Field>
      <div className="flex flex-wrap gap-6">
        <Controller control={control} name="enabled" render={({ field }) => <Toggle checked={field.value} onChange={field.onChange} label="Visible on site" />} />
        <Controller control={control} name="showInHero" render={({ field }) => <Toggle checked={field.value} onChange={field.onChange} label="Float around hero avatar" />} />
        <Controller control={control} name="invertInDark" render={({ field }) => <Toggle checked={field.value} onChange={field.onChange} label="Invert icon in dark mode" />} />
      </div>
      <FormActions saving={saving} onCancel={onCancel} />
    </form>
  );
}

export default function Skills() {
  return (
    <ResourceManager
      title="Skills"
      singular="Skill"
      description="Shown in the Tech Stack section, grouped by category. Up to 4 skills marked “hero” float around your avatar."
      endpoint="/skills"
      toggleField="enabled"
      toggleLabel="Visible"
      emptyIcon={<FiAward />}
      searchKeys={['name', 'category']}
      groupBy={(s) => s.category}
      defaults={{ name: '', category: 'Frontend', icon: '', level: '', enabled: true, showInHero: false, invertInDark: false }}
      Form={SkillForm}
      renderRow={(s) => (
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gray-100 dark:bg-grey-900">
            {s.icon ? <img src={assetUrl(s.icon)} alt="" className={`h-6 w-6 object-contain ${s.invertInDark ? 'dark:invert' : ''}`} /> : <FiAward className="text-gray-400" />}
          </span>
          <div className="min-w-0">
            <p className="truncate font-medium">{s.name}</p>
            <div className="mt-0.5 flex flex-wrap gap-1">
              {s.level && <Badge>{s.level}</Badge>}
              {s.showInHero && <Badge tone="violet">hero</Badge>}
            </div>
          </div>
        </div>
      )}
    />
  );
}
