'use client';

import styles from './page.module.css';
import InputpPrompt from '@/components/InputPrompt';

export default function Home() {
  return (
    <div className={styles.container}>
      <div className={styles.content_box}>
        <h1 className={styles.title}>
          See <br /> what  <br/>
          <span style={{ fontStyle: 'italic' }}> today? </span>
        </h1>
        <InputpPrompt />
      </div>
    </div>
  );
}
