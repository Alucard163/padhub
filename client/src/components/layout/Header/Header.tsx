import styles from './Header.module.css';

export function Header() {
  return (
    <header className={styles.header}>
      <h1 className={styles.title}>
        Pad<span className={styles.titleAccent}>Hub</span>
      </h1>
      <p className={styles.subtitle}>Расписание пробных тренировок</p>
    </header>
  );
}
