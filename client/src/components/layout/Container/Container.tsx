import type { ContainerProps } from './Container.types';
import styles from './Container.module.css';

export function Container({ children }: ContainerProps) {
  return <div className={styles.container}>{children}</div>;
}
