import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Cpu,
  Info,
  X,
} from 'lucide-react';
import { cn } from '../../utils/cn';
import { initials } from '../../utils/format';
import { ToastMessage } from '../../types';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  ...props
}) => {
  const variants = {
    primary:
      'bg-[#059669] text-white hover:bg-[#047857] active:bg-[#065F46] shadow-xs disabled:opacity-50',
    secondary:
      'bg-[#064E3B] text-white hover:bg-[#065F46] disabled:opacity-50',
    outline:
      'bg-white text-[#111827] border border-slate-200 hover:bg-slate-50 hover:border-slate-300 disabled:opacity-50',
    ghost:
      'text-slate-600 hover:text-[#111827] hover:bg-slate-100 disabled:opacity-50',
    danger:
      'bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-50',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs gap-1.5 rounded-lg',
    md: 'px-4 py-2.5 text-sm gap-2 rounded-lg',
    lg: 'px-6 py-3 text-sm gap-2 rounded-xl',
  };

  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/40 whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    />
  );
};

export const Surface: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  ...props
}) => (
  <div
    className={cn(
      'bg-white border border-slate-200/80 rounded-2xl',
      className
    )}
    {...props}
  />
);

export const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = ({
  className,
  ...props
}) => (
  <input
    className={cn(
      'w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/15 transition-colors',
      className
    )}
    {...props}
  />
);

export const Textarea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = ({
  className,
  ...props
}) => (
  <textarea
    className={cn(
      'w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/15 transition-colors',
      className
    )}
    {...props}
  />
);

export const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = ({
  className,
  children,
  ...props
}) => (
  <select
    className={cn(
      'w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/15 transition-colors cursor-pointer',
      className
    )}
    {...props}
  >
    {children}
  </select>
);

export const Field: React.FC<{
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}> = ({ label, error, hint, children }) => (
  <label className="block space-y-1.5">
    <span className="block text-sm font-medium text-[#111827]">{label}</span>
    {children}
    {error ? (
      <span className="block text-xs text-rose-600">{error}</span>
    ) : hint ? (
      <span className="block text-xs text-slate-500">{hint}</span>
    ) : null}
  </label>
);

export const SafeImage: React.FC<{
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}> = ({ src, alt, className, fallbackLabel }) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={cn(
          'flex flex-col items-center justify-center bg-gradient-to-br from-emerald-50 via-slate-100 to-teal-50 text-emerald-900/70 p-4 text-center',
          className
        )}
        role="img"
        aria-label={alt}
      >
        <Cpu className="w-7 h-7 mb-2 stroke-[1.5]" />
        <span className="text-xs font-medium">{fallbackLabel || alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={cn('object-cover', className)}
    />
  );
};

export const PartnerAvatar: React.FC<{
  name: string;
  src?: string;
  tone?: string;
  size?: 'sm' | 'md' | 'lg';
}> = ({ name, src, tone = 'bg-emerald-900 text-white', size = 'md' }) => {
  const [failed, setFailed] = useState(false);
  const sizes = {
    sm: 'w-9 h-9 text-xs',
    md: 'w-12 h-12 text-sm',
    lg: 'w-16 h-16 text-lg',
  };

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={cn('rounded-xl object-cover shrink-0 bg-slate-100', sizes[size])}
      />
    );
  }

  return (
    <div
      className={cn(
        'rounded-xl font-semibold flex items-center justify-center shrink-0 select-none',
        tone,
        sizes[size]
      )}
      aria-hidden="true"
    >
      {initials(name)}
    </div>
  );
};

export const StatusText: React.FC<{
  status: string;
  label?: string;
}> = ({ status, label }) => {
  const normalized = status.toLowerCase();
  const display =
    label ??
    status
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());

  let color = 'text-slate-600';
  if (
    ['verified', 'completed', 'settled', 'accepted', 'active', 'approved', 'resolved', 'processed', 'processed_demo'].includes(normalized)
  ) {
    color = 'text-emerald-700';
  } else if (
    ['pending', 'scheduled', 'in_progress', 'in_sorting', 'reviewing', 'quoted', 'awaiting'].includes(normalized)
  ) {
    color = 'text-amber-700';
  } else if (['rejected', 'cancelled', 'open', 'flagged'].includes(normalized)) {
    color = normalized === 'open' ? 'text-slate-700' : 'text-rose-700';
  }

  return (
    <span className={cn('text-xs font-medium whitespace-nowrap', color)}>
      {display}
    </span>
  );
};

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  maxWidth?: 'md' | 'lg' | 'xl' | '2xl';
}> = ({ open, onClose, title, description, children, maxWidth = 'lg' }) => {
  if (!open) return null;

  const widths = {
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={cn(
          'w-full bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden max-h-[90vh] flex flex-col',
          widths[maxWidth]
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-slate-100">
          <div>
            <h3 className="text-lg font-semibold text-[#111827]">{title}</h3>
            {description && (
              <p className="text-sm text-slate-500 mt-0.5">{description}</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center text-center py-14 px-6 bg-white border border-slate-200/80 rounded-2xl">
    <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center mb-4">
      {icon}
    </div>
    <h3 className="text-base font-semibold text-[#111827]">{title}</h3>
    <p className="text-sm text-slate-500 max-w-sm mt-1.5">{description}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const StatCell: React.FC<{
  label: string;
  value: string;
  meta?: string;
  accent?: boolean;
}> = ({ label, value, meta, accent }) => (
  <div className="bg-white border border-slate-200/80 rounded-2xl p-5 flex flex-col justify-between gap-2">
    <span className="text-xs font-medium text-slate-500">{label}</span>
    <span
      className={cn(
        'text-2xl font-bold tracking-tight tabular-nums font-display',
        accent ? 'text-[#059669]' : 'text-[#111827]'
      )}
    >
      {value}
    </span>
    {meta && <span className="text-xs text-slate-500 tabular-nums">{meta}</span>}
  </div>
);

export const ToastStack: React.FC<{
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 w-[calc(100vw-2.5rem)] max-w-sm">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="bg-[#111827] text-white rounded-xl px-4 py-3 shadow-lg flex items-start gap-3 border border-slate-800"
        >
          {toast.variant === 'error' ? (
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          ) : toast.variant === 'info' ? (
            <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium leading-snug">{toast.title}</p>
            {toast.description && (
              <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
                {toast.description}
              </p>
            )}
          </div>
          <button
            onClick={() => onDismiss(toast.id)}
            className="text-slate-400 hover:text-white transition-colors cursor-pointer"
            aria-label="Dismiss notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
