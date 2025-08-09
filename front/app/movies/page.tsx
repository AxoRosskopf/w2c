'use client';
import { useEffect, useState } from "react";
import styles from './page.module.css';
import MovieCard from "@/components/MovieCard";
import Carousel from "@/components/utils/Carousel";
import InputPrompt from "@/components/InputPrompt";

const urlPoster = "https://image.tmdb.org/t/p/w500/";

const Page = () => {
  const [movies, setMovies] = useState([]);
  const [title, setTitle] = useState('');


  useEffect(() => {
    const storedMovies = localStorage.getItem('movies');
    if (storedMovies) {
      setMovies(JSON.parse(storedMovies).movies || []);
      setTitle(JSON.parse(storedMovies).title || '');
    }
  },[]);
  console.log(movies);

  return (
    <div className={styles.container}>
      <div className={styles.inputWrapper}>
        <InputPrompt/>
        <h1 className={styles.title}>{title}</h1>
      </div>
      <div className={styles.carouselWrapper}>
        <Carousel>
          {movies.map((movie, index) => (
            <MovieCard key={index} data={movie} />
          ))} 
        </Carousel>
      </div>
    </div>
  )
}

export default Page