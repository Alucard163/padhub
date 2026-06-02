import type { ButtonProps } from './Button.types';
import styles from './Button.module.css';

const VARIANT_MAP = {
  primary: styles.primary,
  ghost: styles.ghost,
} as const;

export function Button({ variant, children, onClick, disabled }: ButtonProps) {
  return (
    <button
      className={`${styles.button} ${VARIANT_MAP[variant]}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}
