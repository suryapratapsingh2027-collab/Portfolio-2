import { Controller, useForm } from 'react-hook-form';
import { FiBookOpen } from 'react-icons/fi';
import ResourceManager, { FormActions } from '../components/ResourceManager';
import FileUpload from '../components/FileUpload';
import { Badge, Field, Input, Textarea, Toggle } from '../components/ui';
import { assetUrl } from '../../services/api';
import { eduDuration } from '../../utils';

const yearRule = { min: { value: 1950, message: 'Too early' }, max: { value: 2100, message: 'Too late' } };

function EducationForm({ initial, onSubmit, saving, onCancel }) {
  const { register, control, handleSubmit, watch, formState: { errors } } = useForm({ defaultValues: initial });
  const current = watch('current');
  const submit = (v) =>
    onSubmit({
      institution: v.institution, degree: v.degree, fieldOfStudy: v.fieldOfStudy, board: v.board, location: v.location,
      startYear: v.startYear || null, endYear: v.current ? null : v.endYear || null, current: v.current, grade: v.grade,
      description: v.description, image: v.image, visible: v.visible,
    });
  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Institution *" htmlFor="institution" error={errors.institution} className="sm:col-span-2">
          <Input id="institution" autoFocus aria-invalid={!!errors.institution} {...register('institution', { required: 'Institution is required' })} />
        </Field>
        <Field label="Degree / course *" htmlFor="degree" error={errors.degree}><Input id="degree" aria-invalid={!!errors.degree} {...register('degree', { required: 'Degree is required' })} /></Field>
        <Field label="Field of study" htmlFor="fieldOfStudy"><Input id="fieldOfStudy" {...register('fieldOfStudy')} /></Field>
        <Field label="University / board" htmlFor="board"><Input id="board" {...register('board')} /></Field>
        <Field label="Location" htmlFor="elocation"><Input id="elocation" {...register('location')} /></Field>
        <Field label="Start year" htmlFor="startYear" error={errors.startYear}><Input id="startYear" type="number" inputMode="numeric" {...register('startYear', { ...yearRule, valueAsNumber: true })} /></Field>
        <Field label="End year" htmlFor="endYear" error={errors.endYear}>
          <Input id="endYear" type="number" inputMode="numeric" disabled={current} {...register('endYear', {
            ...yearRule, valueAsNumber: true,
            validate: (v, all) => all.current || !v || !all.startYear || v >= all.startYear || 'End year is before start year',
          })} />
        </Field>
        <Field label="Grade / percentage" htmlFor="grade" hint="Optional, e.g. CGPA: 8.1"><Input id="grade" {...register('grade')} /></Field>
      </div>
      <Controller control={control} name="current" render={({ field }) => <Toggle checked={field.value} onChange={field.onChange} label="Currently studying here" />} />
      <Field label="Description" htmlFor="edesc"><Textarea id="edesc" rows={3} {...register('description')} /></Field>
      <Field label="Logo / image">
        <Controller control={control} name="image" render={({ field }) => <FileUpload value={field.value} onChange={field.onChange} label="Upload logo" aspect="aspect-square" />} />
      </Field>
      <Controller control={control} name="visible" render={({ field }) => <Toggle checked={field.value} onChange={field.onChange} label="Visible on site" />} />
      <FormActions saving={saving} onCancel={onCancel} />
    </form>
  );
}

export default function Education() {
  return (
    <ResourceManager
      title="Education"
      singular="Education"
      description="Shown in the Education tab of the Experience section."
      endpoint="/education"
      toggleField="visible"
      toggleLabel="Visible"
      emptyIcon={<FiBookOpen />}
      searchKeys={['institution', 'degree']}
      defaults={{ institution: '', degree: '', fieldOfStudy: '', board: '', location: '', startYear: '', endYear: '', current: false, grade: '', description: '', image: '', visible: true }}
      Form={EducationForm}
      renderRow={(e) => (
        <div className="flex items-center gap-3">
          {e.image ? <img src={assetUrl(e.image)} alt="" className="h-11 w-11 shrink-0 rounded-md object-cover" /> : <span className="grid h-11 w-11 shrink-0 place-items-center rounded-md bg-gray-100 text-gray-400 dark:bg-grey-900"><FiBookOpen /></span>}
          <div className="min-w-0">
            <p className="truncate font-medium">{e.institution}</p>
            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-gray-500">
              <span>{[e.degree, e.fieldOfStudy].filter(Boolean).join(', ')}</span>
              {eduDuration(e) && <Badge>{eduDuration(e)}</Badge>}
              {e.grade && <Badge tone="violet">{e.grade}</Badge>}
            </div>
          </div>
        </div>
      )}
    />
  );
}
