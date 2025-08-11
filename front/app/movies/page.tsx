'use client';
import styles from './page.module.css';
import MovieCard from "@/components/MovieCard";
import Carousel from "@/components/utils/Carousel";
import InputPrompt from "@/components/InputPrompt";
import { useMovieSearch } from "@/context/MovieSearchContext";

const urlPoster = "https://image.tmdb.org/t/p/w500/";

const Page = () => {
  const { movies, title, status } = useMovieSearch();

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