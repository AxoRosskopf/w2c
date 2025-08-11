import React, { useState } from 'react'
import { FiArrowUp } from "react-icons/fi";
import { useMovieSearch } from '../context/MovieSearchContext';
import { useRouter } from 'next/navigation';
import styles from './inputprompt.module.css';

const InputPrompt = () => {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { setQuery } = useMovieSearch();

const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData(event.currentTarget);
      const text = (formData.get('text') as string) || '';
      setQuery(text);
      router.push(`/movies`);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  return (
        <form onSubmit={handleSubmit} className={styles.form}>
          <input
            className={styles.input}
            type="text"
            name="text"
            placeholder="I’m down for a comedy something chill"
            autoComplete="off"
            disabled={loading}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault(); 
                (e.target as HTMLInputElement).form?.requestSubmit(); 
              }
            }}
          />
          <button type="submit" className={styles.button} disabled={loading}>
            <FiArrowUp className={styles.icon} size={20} />
          </button>
        </form>
  )
}

export default InputPrompt