import { forwardRef } from 'react';
import { cn } from '../../utils/cn';
import { nextAriaId } from '../../utils/accessibility';

/**
 * Checkbox — accessible atomic checkbox used for consent fields.
 * Wires `aria-describedby` to the error/description for screen readers.
 */
export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: React.ReactNode;
  description?: string;
  error?: string;
}

const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, description, error, className, id, ...props }, ref) => {
    const inputId = id || nextAriaId('chk');
    const descriptionId = description ? `${inputId}-desc` : undefined;
    const errorId = error ? `${inputId}-err` : undefined;

    return (
      <div className={cn('flex items-start gap-3', className)}>
        <input
          ref={ref}
          id={inputId}
          type="checkbox"
          aria-describedby={[descriptionId, errorId].filter(Boolean).join(' ') || undefined}
          aria-invalid={error ? true : undefined}
          className="mt-0.5 h-4 w-4 shrink-0 rounded border-glass-border bg-bg-deep text-accent
                     focus:outline-none focus:ring-2 focus:ring-accent/40 focus:ring-offset-2 focus:ring-offset-bg-void
                     disabled:cursor-not-allowed disabled:opacity-40"
          {...props}
        />
        <label htmlFor={inputId} className="text-sm text-text-secondary cursor-pointer">
          {label}
          {props.required && <span className="text-error ml-0.5" aria-hidden="true">*</span>}
          {description && (
            <span id={descriptionId} className="block text-xs text-text-tertiary mt-0.5">
              {description}
            </span>
          )}
        </label>
        {error && (
          <span id={errorId} role="alert" className="sr-only">
            {error}
          </span>
        )}
      </div>
    );
  }
);

Checkbox.displayName = 'Checkbox';
export { Checkbox };
