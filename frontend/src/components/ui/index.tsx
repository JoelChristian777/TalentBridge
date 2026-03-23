/**
 * UI Components — Reusable Button, Input, Card, Badge, Avatar, etc.
 */
'use client';
import * as React from 'react';
import { cn, getInitials } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

// ── Button ──
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', loading, disabled, children, ...props }, ref) => {
    const base = 'inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#0d0f14] disabled:opacity-50 disabled:pointer-events-none';
    const variants = {
      primary: 'bg-amber-400 hover:bg-amber-300 text-gray-950 focus:ring-amber-400',
      secondary: 'bg-[#1e2330] hover:bg-[#252b3b] text-gray-100 border border-[#2a3045] focus:ring-[#2a3045]',
      outline: 'border border-[#2a3045] hover:border-amber-400/50 hover:bg-amber-400/5 text-gray-300 hover:text-amber-400 focus:ring-amber-400',
      ghost: 'hover:bg-[#1e2330] text-gray-400 hover:text-gray-100 focus:ring-[#2a3045]',
      danger: 'bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 focus:ring-red-500',
    };
    const sizes = {
      sm: 'text-xs px-3 py-1.5 h-8',
      md: 'text-sm px-4 py-2 h-10',
      lg: 'text-base px-6 py-3 h-12',
    };
    return (
      <button
        ref={ref}
        className={cn(base, variants[variant], sizes[size], className)}
        disabled={disabled || loading}
        {...props}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        {children}
      </button>
    );
  }
);
Button.displayName = 'Button';

// ── Input ──
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}
export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, helperText, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="text-xs font-semibold uppercase tracking-wider text-gray-400">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={cn(
            'w-full rounded-xl bg-[#1e2330] border border-[#2a3045] text-gray-100 placeholder-gray-600',
            'px-4 py-2.5 text-sm outline-none transition-all',
            'focus:border-amber-400/60 focus:ring-2 focus:ring-amber-400/10',
            error && 'border-red-500/60 focus:border-red-500/60 focus:ring-red-500/10',
            className
          )}
          {...props}
        />
        {error && <p className="text-xs text-red-400">{error}</p>}
        {helperText && !error && <p className="text-xs text-gray-500">{helperText}</p>}
      </div>
    );
  }
);
Input.displayName = 'Input';

// ── Textarea ──
interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
}
export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, helperText, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="text-xs font-semibold uppercase tracking-wider text-gray-400">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={inputId}
          className={cn(
            'w-full rounded-xl bg-[#1e2330] border border-[#2a3045] text-gray-100 placeholder-gray-600',
            'px-4 py-2.5 text-sm outline-none transition-all resize-y min-h-[100px]',
            'focus:border-amber-400/60 focus:ring-2 focus:ring-amber-400/10',
            error && 'border-red-500/60',
            className
          )}
          {...props}
        />
        {error && <p className="text-xs text-red-400">{error}</p>}
        {helperText && !error && <p className="text-xs text-gray-500">{helperText}</p>}
      </div>
    );
  }
);
Textarea.displayName = 'Textarea';

// ── Select ──
interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: { value: string; label: string }[];
}
export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, options, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="text-xs font-semibold uppercase tracking-wider text-gray-400">
            {label}
          </label>
        )}
        <select
          ref={ref}
          id={inputId}
          className={cn(
            'w-full rounded-xl bg-[#1e2330] border border-[#2a3045] text-gray-100',
            'px-4 py-2.5 text-sm outline-none transition-all cursor-pointer',
            'focus:border-amber-400/60 focus:ring-2 focus:ring-amber-400/10',
            error && 'border-red-500/60',
            className
          )}
          {...props}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value} className="bg-[#1e2330]">
              {o.label}
            </option>
          ))}
        </select>
        {error && <p className="text-xs text-red-400">{error}</p>}
      </div>
    );
  }
);
Select.displayName = 'Select';

// ── Badge ──
interface BadgeProps {
  children: React.ReactNode;
  className?: string;
}
export const Badge = ({ children, className }: BadgeProps) => (
  <span
    className={cn(
      'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border',
      'font-mono tracking-tight',
      className
    )}
  >
    {children}
  </span>
);

// ── Card ──
interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
}
export const Card = ({ children, className, hover, onClick }: CardProps) => (
  <div
    onClick={onClick}
    className={cn(
      'bg-[#161922] border border-[#2a3045] rounded-2xl',
      hover && 'cursor-pointer transition-all duration-200 hover:border-amber-400/30 hover:shadow-lg hover:shadow-amber-400/5 hover:-translate-y-0.5',
      onClick && 'cursor-pointer',
      className
    )}
  >
    {children}
  </div>
);

// ── Avatar ──
interface AvatarProps {
  name?: string;
  src?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}
export const Avatar = ({ name = '', src, size = 'md', className }: AvatarProps) => {
  const sizeClasses = { sm: 'w-8 h-8 text-xs', md: 'w-10 h-10 text-sm', lg: 'w-14 h-14 text-lg', xl: 'w-20 h-20 text-2xl' };
  const initials = getInitials(name);
  return (
    <div className={cn('rounded-full overflow-hidden flex items-center justify-center flex-shrink-0', sizeClasses[size], className)}>
      {src ? (
        <img src={src} alt={name} className="w-full h-full object-cover" />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center font-bold text-gray-950">
          {initials || '?'}
        </div>
      )}
    </div>
  );
};

// ── Spinner ──
export const Spinner = ({ className }: { className?: string }) => (
  <Loader2 className={cn('animate-spin text-amber-400', className)} />
);

// ── Divider ──
export const Divider = ({ className }: { className?: string }) => (
  <hr className={cn('border-[#2a3045]', className)} />
);

// ── Empty State ──
interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}
export const EmptyState = ({ icon, title, description, action }: EmptyStateProps) => (
  <div className="flex flex-col items-center justify-center py-16 text-center gap-3">
    {icon && <div className="text-5xl opacity-40 mb-2">{icon}</div>}
    <p className="text-lg font-semibold text-gray-300">{title}</p>
    {description && <p className="text-sm text-gray-500 max-w-xs">{description}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

// ── Stat Card ──
interface StatCardProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  color?: string;
  sub?: string;
}
export const StatCard = ({ label, value, icon, color = 'text-amber-400', sub }: StatCardProps) => (
  <Card className="p-5">
    <div className="flex items-start justify-between mb-3">
      <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">{label}</p>
      {icon && <div className="text-gray-600">{icon}</div>}
    </div>
    <p className={cn('text-3xl font-bold', color)}>{value}</p>
    {sub && <p className="text-xs text-gray-600 mt-1">{sub}</p>}
  </Card>
);

// ── Tags Input ──
interface TagsInputProps {
  value: string[];
  onChange: (tags: string[]) => void;
  label?: string;
  placeholder?: string;
}
export const TagsInput = ({ value, onChange, label, placeholder }: TagsInputProps) => {
  const [input, setInput] = React.useState('');
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.key === 'Enter' || e.key === ',') && input.trim()) {
      e.preventDefault();
      const newTag = input.trim().replace(/,$/, '');
      if (newTag && !value.includes(newTag)) {
        onChange([...value, newTag]);
      }
      setInput('');
    }
    if (e.key === 'Backspace' && !input && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  };
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-xs font-semibold uppercase tracking-wider text-gray-400">{label}</label>}
      <div className="flex flex-wrap gap-2 rounded-xl bg-[#1e2330] border border-[#2a3045] px-3 py-2 focus-within:border-amber-400/60 transition-all min-h-[42px]">
        {value.map((tag) => (
          <span key={tag} className="inline-flex items-center gap-1 bg-amber-400/10 text-amber-400 border border-amber-400/20 px-2 py-0.5 rounded-lg text-xs font-medium">
            {tag}
            <button type="button" onClick={() => onChange(value.filter(t => t !== tag))} className="hover:text-red-400 transition-colors ml-0.5">×</button>
          </span>
        ))}
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={value.length === 0 ? (placeholder || 'Type and press Enter') : ''}
          className="bg-transparent outline-none text-sm text-gray-100 placeholder-gray-600 flex-1 min-w-[120px]"
        />
      </div>
      <p className="text-xs text-gray-600">Press Enter or comma to add</p>
    </div>
  );
};

// ── List Items Input (for responsibilities, qualifications) ──
interface ListInputProps {
  value: string[];
  onChange: (items: string[]) => void;
  label?: string;
  placeholder?: string;
}
export const ListInput = ({ value, onChange, label, placeholder }: ListInputProps) => {
  const [input, setInput] = React.useState('');
  const add = () => {
    if (input.trim() && !value.includes(input.trim())) {
      onChange([...value, input.trim()]);
      setInput('');
    }
  };
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-xs font-semibold uppercase tracking-wider text-gray-400">{label}</label>}
      <div className="flex gap-2">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add(); }}}
          placeholder={placeholder || 'Add item and press Enter'}
          className="flex-1 rounded-xl bg-[#1e2330] border border-[#2a3045] text-gray-100 placeholder-gray-600 px-4 py-2.5 text-sm outline-none focus:border-amber-400/60"
        />
        <Button type="button" variant="secondary" size="sm" onClick={add}>Add</Button>
      </div>
      {value.length > 0 && (
        <ul className="space-y-1.5 mt-1">
          {value.map((item, i) => (
            <li key={i} className="flex items-start gap-2 bg-[#1e2330] rounded-lg px-3 py-2 text-sm text-gray-300">
              <span className="text-amber-400 mt-0.5">•</span>
              <span className="flex-1">{item}</span>
              <button type="button" onClick={() => onChange(value.filter((_, idx) => idx !== i))} className="text-gray-600 hover:text-red-400 transition-colors text-xs mt-0.5">✕</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
