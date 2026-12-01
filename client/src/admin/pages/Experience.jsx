import { Controller, useForm } from 'react-hook-form';
import { FiBriefcase } from 'react-icons/fi';
import ResourceManager, { FormActions } from '../components/ResourceManager';
import { Badge, Field, Input, Select, TagInput, Textarea, Toggle } from '../components/ui';
import { expDuration } from '../../utils';

const TYPES = ['Full-time', 'Part-time', 'Internship', 'Freelance', 'Contract', 'Apprenticeship', 'Self-employed'];
const toInputDate = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');

function ExperienceForm({ initial, onSubmit, saving, onCancel }) {
  const { register, control, handleSubmit, watch, formState: { errors } } = useForm({
    defaultValues: { ...initial, startDate: toInputDate(initial.startDate), endDate: toInputDate(initial.endDate), responsibilities: (initial.responsibilities || []).join('\n') },
  });
  const current = watch('current');
  const submit = (v) =>
    onSubmit({
      company: v.company, designation: v.designation, employmentType: v.employmentType, location: v.location, startDate: v.startDate,
      endDate: v.current ? null : v.endDate || null, current: v.current, description: v.description, responsibilities: v.responsibilities,
      technologies: v.technologies, visible: v.visible,
    });
  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Company *" htmlFor="company" error={errors.company}><Input id="company" autoFocus aria-invalid={!!errors.company} {...register('company', { required: 'Company is required' })} /></Field>
        <Field label="Designation *" htmlFor="designation" error={errors.designation}><Input id="designation" aria-invalid={!!errors.designation} {...register('designation', { required: 'Designation is required' })} /></Field>
        <Field label="Employment type" htmlFor="employmentType"><Select id="employmentType" options={TYPES} {...register('employmentType')} /></Field>
        <Field label="Location" htmlFor="location"><Input id="location" placeholder="Remote / City" {...register('location')} /></Field>
        <Field label="Start date *" htmlFor="startDate" error={errors.startDate}><Input id="startDate" type="date" aria-invalid={!!errors.startDate} {...register('startDate', { required: 'Start date is required' })} /></Field>
        <Field label="End date" htmlFor="endDate" error={errors.endDate}>
          <Input id="endDate" type="date" disabled={current} {...register('endDate', {
            validate: (v, all) => all.current || !v || !all.startDate || v >= all.startDate || 'End date is before start date',
          })} />
        </Field>
      </div>
      <Controller control={control} name="current" render={({ field }) => <Toggle checked={field.value} onChange={field.onChange} label="I currently work here" />} />
      <Field label="Description" htmlFor="description"><Textarea id="description" rows={3} {...register('description')} /></Field>
      <Field label="Responsibilities" htmlFor="responsibilities" hint="One per line, shown as bullet points"><Textarea id="responsibilities" rows={4} {...register('responsibilities')} /></Field>
      <Field label="Technologies used" htmlFor="etech">
        <Controller control={control} name="technologies" render={({ field }) => <TagInput id="etech" value={field.value || []} onChange={field.onChange} />} />
      </Field>
      <Controller control={control} name="visible" render={({ field }) => <Toggle checked={field.value} onChange={field.onChange} label="Visible on site" />} />
      <FormActions saving={saving} onCancel={onCancel} />
    </form>
  );
}

export default function Experience() {
  return (
    <ResourceManager
      title="Experience"
      singular="Experience"
      description="Work history shown in the Experience tab. Leave empty if you have none yet; the tab hides itself."
      endpoint="/experience"
      toggleField="visible"
      toggleLabel="Visible"
      emptyIcon={<FiBriefcase />}
      searchKeys={['company', 'designation']}
      defaults={{ company: '', designation: '', employmentType: 'Full-time', location: '', startDate: '', endDate: '', current: false, description: '', responsibilities: [], technologies: [], visible: true }}
      Form={ExperienceForm}
      renderRow={(e) => (
        <div className="min-w-0">
          <p className="truncate font-medium">{e.designation} <span className="font-normal text-gray-500">at {e.company}</span></p>
          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-gray-500">
            <Badge>{e.employmentType}</Badge>
            {e.current && <Badge tone="green">current</Badge>}
            <span>{expDuration(e)}</span>
          </div>
        </div>
      )}
    />
  );
}
