import type { ButtonHTMLAttributes, AnchorHTMLAttributes, ReactNode } from 'react';
import './Button.css';

type ButtonVariant = 'primary' | 'outline' | 'text';

type BaseProps = {
  variant?: ButtonVariant;
  children: ReactNode;
  className?: string;
};

type AsButtonProps = BaseProps & Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof BaseProps> & {
  as?: 'button';
};

type AsAnchorProps = BaseProps & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof BaseProps> & {
  as: 'a';
};

export type ButtonProps = AsButtonProps | AsAnchorProps;

export function Button({ variant = 'primary', as = 'button', className = '', children, ...props }: ButtonProps) {
  if (as === 'a') {
    return (
      <a className={`btn btn-${variant} ${className}`} {...(props as AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {children}
      </a>
    );
  }
  return (
    <button className={`btn btn-${variant} ${className}`} {...(props as ButtonHTMLAttributes<HTMLButtonElement>)}>
      {children}
    </button>
  );
}
