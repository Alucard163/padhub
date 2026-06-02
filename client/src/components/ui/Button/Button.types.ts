import type { ReactNode, MouseEventHandler } from 'react';

export interface ButtonProps {
  variant: 'primary' | 'ghost';
  children: ReactNode;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  disabled?: boolean;
}
