import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiEye, FiEyeOff, FiLock } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { errMsg } from '../../services/api';
import { Button, Field, Input } from '../components/ui';

export default function Login() {
  const { admin, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState('');
  const [show, setShow] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();

  if (admin) return <Navigate to={location.state?.from || '/admin/dashboard'} replace />;

  const onSubmit = async ({ email, password }) => {
    setError('');
    try {
      await login(email, password);
      navigate(location.state?.from || '/admin/dashboard', { replace: true });
    } catch (e) {
      setError(errMsg(e, 'Login failed'));
    }
  };

  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden bg-gray-50 p-4 dark:bg-grey-900">
      <div className="hero-glow" aria-hidden="true"><div><span className="g1" /><span className="g2" /><span className="g3" /></div></div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm rounded-2xl border border-gray-200 bg-white/90 p-7 shadow-xl backdrop-blur dark:border-white/5 dark:bg-grey-800/90">
        <div className="mb-6 text-center">
          <span className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-xl bg-violet-600 text-white"><FiLock size={20} /></span>
          <h1 className="text-xl font-semibold">Admin login</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Sign in to manage your portfolio</p>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <Field label="Email" htmlFor="email" error={errors.email}>
            <Input id="email" type="email" autoComplete="username" autoFocus aria-invalid={!!errors.email} {...register('email', { required: 'Email is required' })} />
          </Field>
          <Field label="Password" htmlFor="password" error={errors.password}>
            <div className="relative">
              <Input id="password" type={show ? 'text' : 'password'} autoComplete="current-password" aria-invalid={!!errors.password} className="pr-10" {...register('password', { required: 'Password is required' })} />
              <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700">
                {show ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
          </Field>
          {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-500/10">{error}</p>}
          <Button type="submit" loading={isSubmitting} className="w-full">Sign in</Button>
        </form>
        <a href="/" className="mt-5 block text-center text-sm text-gray-500 hover:text-violet-600">← Back to website</a>
      </motion.div>
    </div>
  );
}
