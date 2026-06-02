import { ButtonHTMLAttributes, forwardRef } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../utils/cn';

/**
 * Button component — supports 5 variants and 5 sizes.
 * All styles follow the DESIGN.md dark glassmorphic system.
 * Maximum 300 lines per coding standard.
 */
const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-md font-medium transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-bg-void disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none',
  {
    variants: {
      variant: {
        primary:
          'bg-gradient-to-br from-primary to-primary-hover text-white shadow-glow-primary hover:shadow-lg hover:shadow-primary/40 hover:-translate-y-px active:translate-y-0 active:shadow-sm',
        secondary:
          'bg-glass-light backdrop-blur-glass-sm border border-glass-border text-text-primary hover:bg-glass-medium hover:border-glass-border-hover',
        ghost:
          'text-text-secondary hover:text-text-primary hover:bg-glass-light',
        danger:
          'bg-gradient-to-br from-error to-red-700 text-white shadow-glow-error hover:shadow-lg hover:shadow-error/40 hover:-translate-y-px',
        success:
          'bg-gradient-to-br from-success to-emerald-600 text-white shadow-md hover:shadow-lg hover:-translate-y-px',
        icon: 'w-10 h-10 p-0 rounded-full bg-glass-light backdrop-blur-glass-sm border border-glass-border text-text-secondary hover:text-text-primary hover:bg-glass-medium hover:border-glass-border-hover',
      },
      size: {
        xs: 'h-7 px-2.5 text-xs',
        sm: 'h-8 px-3.5 text-sm',
        md: 'h-10 px-5 text-base',
        lg: 'h-12 px-6 text-lg',
        xl: 'h-14 px-8 text-xl',
      },
      fullWidth: {
        true: 'w-full',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  /** Show loading spinner instead of content */
  loading?: boolean;
  /** Icon component to render before label */
  leftIcon?: React.ReactNode;
  /** Icon component to render after label */
  rightIcon?: React.ReactNode;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      fullWidth,
      loading,
      leftIcon,
      rightIcon,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size, fullWidth, className }))}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? (
          <svg
            className="animate-spin h-4 w-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
        ) : (
          leftIcon
        )}
        {children}
        {!loading && rightIcon}
      </button>
    );
  }
);

Button.displayName = 'Button';
export { Button, buttonVariants };
