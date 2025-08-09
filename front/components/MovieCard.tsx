import React from 'react'
import Image from 'next/image'
import styles from './movieCard.module.css';
import { FiPlay } from "react-icons/fi";


const urlPoster = "https://image.tmdb.org/t/p/w500/";

function formatDate(dateString: string) {
  const date = new Date(dateString); 
  const day = date.getDate(); 
  const year = date.getFullYear(); 
  const month = date.toLocaleString('default', { month: 'long' });
  return `${day} ${month} of ${year}`; 
}


const MovieCard = ({data}:{data:any}) => {
  return (
    <div className={styles.container}>
      <div className={styles.imageBox}>
            <div className={styles.posterWrapper}>
                <Image
                    className={styles.poster}
                    src={`${urlPoster}${data?.poster_path}`}
                    alt={data?.title} 
                    fill
                />
            </div>
            <a href={`/movies/${data?.id}`}>
              <button className={styles.watchButton}> <FiPlay color='white' size={16} /> Watch</button>
            </a>
      </div>
      <div className={styles.textBox}>
        <div>
            <h2 className={styles.title}>{data?.title}</h2>
            <div className={styles.subInfoBox}>
                <span className={styles.subInfo}>
                    {formatDate(data?.release_date)}
                </span>
                <span className={styles.subInfo}>
                    <strong style={{ color:'inherit' }}>Rating </strong> {data?.vote_average}
                </span>
            </div>
        </div>
        <div>
            <span className={styles.overview}>
                <strong style={{ color:'inherit' }}>Overview </strong>
                 {data?.overview}
            </span>
        </div>
      </div>
    </div>
  )
}

export default MovieCard