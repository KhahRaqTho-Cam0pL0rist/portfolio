import { type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';

type ButtonVariant = 'primary' | 'secondary' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface BaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  className?: string;
  children: ReactNode;
}

type ButtonProps = BaseProps & ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };
type LinkButtonProps = BaseProps & AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--color-primary)] text-[var(--color-on-primary)] hover:bg-[var(--color-primary-hover)] border border-transparent shadow-xs',
  secondary:
    'bg-[var(--color-surface)] text-[var(--color-heading)] border border-[var(--color-border)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]',
  ghost:
    'bg-transparent text-[var(--color-heading)] border border-transparent hover:bg-[var(--color-surface-soft)] hover:text-[var(--color-primary)]',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'min-h-[38px] px-3.5 py-2 text-[length:var(--text-sm)] gap-1.5',
  md: 'min-h-[44px] px-5 py-2.5 text-[length:var(--text-sm)] gap-2',
  lg: 'min-h-[48px] px-6 py-3 text-[length:var(--text-body)] gap-2.5',
};

export function Button(props: ButtonProps | LinkButtonProps) {
  const {
    variant = 'primary',
    size = 'md',
    leftIcon,
    rightIcon,
    className,
    children,
  } = props;

  const classes = clsx(
    'inline-flex items-center justify-center font-medium cursor-pointer select-none',
    'rounded-[var(--radius-md)] transition-colors duration-[var(--duration-quick)] ease-[var(--ease-out-expo)]',
    'disabled:opacity-50 disabled:pointer-events-none',
    variantStyles[variant],
    sizeStyles[size],
    className
  );

  if (props.href !== undefined) {
    const {
      variant: _v,
      size: _s,
      leftIcon: _l,
      rightIcon: _r,
      className: _c,
      children: _ch,
      ...anchorProps
    } = props;
    return (
      <a className={classes} {...anchorProps}>
        {leftIcon && <span aria-hidden="true">{leftIcon}</span>}
        <span>{children}</span>
        {rightIcon && <span aria-hidden="true">{rightIcon}</span>}
      </a>
    );
  }

  const {
    variant: _v,
    size: _s,
    leftIcon: _l,
    rightIcon: _r,
    className: _c,
    children: _ch,
    type = 'button',
    ...buttonProps
  } = props;

  return (
    <button type={type} className={classes} {...buttonProps}>
      {leftIcon && <span aria-hidden="true">{leftIcon}</span>}
      <span>{children}</span>
      {rightIcon && <span aria-hidden="true">{rightIcon}</span>}
    </button>
  );
}
