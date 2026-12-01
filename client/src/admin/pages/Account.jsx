import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Button, Card, Field, Input, PageHeader } from '../components/ui';

export default function Account() {
  const { admin, replaceToken } = useAuth();
  const { register, handleSubmit, reset, watch, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async ({ currentPassword, newPassword }) => {
    try {
      const { data } = await api.put('/auth/password', { currentPassword, newPassword });
      replaceToken(data.token);
      reset();
      toast.success('Password updated. Other sessions were signed out.');
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  return (
    <div className="max-w-xl">
      <PageHeader title="Account" description={`Signed in as ${admin?.email}`} />
      <Card title="Change password" description="Changing the password signs out every other session.">
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <Field label="Current password" htmlFor="currentPassword" error={errors.currentPassword}>
            <Input id="currentPassword" type="password" autoComplete="current-password" {...register('currentPassword', { required: 'Required' })} />
          </Field>
          <Field label="New password" htmlFor="newPassword" hint="At least 10 characters with a letter and a number" error={errors.newPassword}>
            <Input id="newPassword" type="password" autoComplete="new-password" {...register('newPassword', {
              required: 'Required',
              minLength: { value: 10, message: 'At least 10 characters' },
              validate: (v) => (/[A-Za-z]/.test(v) && /\d/.test(v)) || 'Needs a letter and a number',
            })} />
          </Field>
          <Field label="Confirm new password" htmlFor="confirm" error={errors.confirm}>
            <Input id="confirm" type="password" autoComplete="new-password" {...register('confirm', { validate: (v) => v === watch('newPassword') || 'Passwords do not match' })} />
          </Field>
          <Button type="submit" loading={isSubmitting}>Update password</Button>
        </form>
      </Card>
    </div>
  );
}
