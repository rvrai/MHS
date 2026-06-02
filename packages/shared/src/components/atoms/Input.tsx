import { InputHTMLAttributes, forwardRef } from 'react';
import { cn } from '../../utils/cn';

/**
 * Input component — dark glassmorphic styling.
 * Supports text, number, password, email, search types.
 * Error state with red glow border.
 */
export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, helperText, leftIcon, rightIcon, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-text-secondary mb-1.5"
          >
            {label}
            {props.required && <span className="text-error ml-1">*</span>}
          </label>
        )}

        <div className="relative">
          {leftIcon && (
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary">
              {leftIcon}
            </span>
          )}

          <input
            ref={ref}
            id={inputId}
            className={cn(
              'w-full h-10 px-3 rounded-md bg-bg-deep/60 backdrop-blur-glass-sm border text-text-primary placeholder:text-text-tertiary text-base font-sans transition-all duration-200',
              'focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 focus:shadow-glow-primary',
              'hover:border-glass-border-hover',
              'disabled:opacity-40 disabled:cursor-not-allowed',
              error
                ? 'border-error ring-2 ring-error/15 shadow-glow-error'
                : 'border-glass-border',
              leftIcon && 'pl-10',
              rightIcon && 'pr-10',
              className
            )}
            {...props}
          />

          {rightIcon && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-text-tertiary">
              {rightIcon}
            </span>
          )}
        </div>

        {error && (
          <p className="mt-1 text-sm text-error" role="alert">
            {error}
          </p>
        )}
        {helperText && !error && (
          <p className="mt-1 text-xs text-text-tertiary">{helperText}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
export { Input };
