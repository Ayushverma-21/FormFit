import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Lock } from '../../components/common/icons';
import { adminApi } from '../../services/api';
import { setCredentials } from '../../store/authSlice';
import { addToast } from '../../store/uiSlice';
import useDocumentHead from '../../hooks/useDocumentHead';

export default function AdminLoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');

  useDocumentHead({
    title: 'Admin Sign In – FormFit',
    description: 'Protected FormFit administration portal.',
    canonicalPath: '/admin/login',
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const res = await adminApi.login(values);
      const data = res.data?.data;
      dispatch(
        setCredentials({
          accessToken: data.access_token,
          admin: data.admin,
        })
      );
      dispatch(addToast({ type: 'success', message: 'Signed in to Admin Portal' }));
      navigate('/admin', { replace: true });
    } catch (err) {
      setServerError(
        err.response?.data?.error?.message || 'Invalid credentials. Please try again.'
      );
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4 dark:bg-[#0F172A]">
      <div className="ff-card w-full max-w-md p-6 sm:p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB] dark:bg-blue-950/60">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">
            FormFit Admin Portal
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Authorized administrators only. Public registration is disabled.
          </p>
        </div>

        {serverError && (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-[#DC2626] dark:border-red-900 dark:bg-red-950/60"
          >
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Email Address
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="username"
              className="ff-input"
              {...register('email', { required: 'Email is required' })}
            />
            {errors.email && (
              <p className="mt-1 text-xs text-[#DC2626]">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="admin-password" className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              className="ff-input"
              {...register('password', { required: 'Password is required' })}
            />
            {errors.password && (
              <p className="mt-1 text-xs text-[#DC2626]">{errors.password.message}</p>
            )}
          </div>

          <button type="submit" disabled={isSubmitting} className="ff-btn-primary w-full">
            {isSubmitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
