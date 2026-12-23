import { forwardRef } from 'react';

export function Button({ secondary = false, className = '', ...props }) {
  return <button type="button" className={`${secondary ? 'ff-btn-secondary' : 'ff-btn-primary'} ${className}`} {...props} />;
}

export const Input = forwardRef(function Input({ label, id, className = '', ...props }, ref) {
  return <label htmlFor={id} className="block text-sm font-medium"><span className="mb-2 block">{label}</span><input ref={ref} id={id} className={`ff-input ${className}`} {...props} /></label>;
});

export function Select({ label, id, children, ...props }) {
  return <label htmlFor={id} className="min-w-0 text-sm"><span className="sr-only">{label}</span><select id={id} className="ff-input min-h-10 cursor-pointer" {...props}>{children}</select></label>;
}

export function StatusMessage({ children, error = false }) {
  return <p role={error ? 'alert' : 'status'} className={`text-sm leading-relaxed ${error ? 'text-red-700 dark:text-ff-error' : 'text-slate-600 dark:text-ff-heading'}`}>{children}</p>;
}
