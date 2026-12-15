import { memo } from 'react';
import Link from 'next/link';
import styles from '../styles/ModuleCard.module.css';

function ModuleCard({ title, description, href }) {
  return (
    <Link href={href} prefetch={false} className={styles.card}>
      <h3 className={styles.cardTitle}>{title}</h3>
      <p className={styles.cardDescription}>{description}</p>
    </Link>
  );
}

export default memo(ModuleCard);
