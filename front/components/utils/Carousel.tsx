import React, { useEffect, useRef, useState } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import styles from "./carousel.module.css";

const Carousel = ({children}: {children : React.ReactNode}) => {
  const [index, setIndex] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);
  const goTo = (newIndex: number) => {
    setIndex(newIndex);
  };
  const next = () => {
    goTo((index + 1) % React.Children.count(children));
  };
  const prev = () => {
    goTo((index - 1 + React.Children.count(children)) % React.Children.count(children));
  };

  if (!children) {
    return null;
  }
  const childrenArray = React.Children.toArray(children);

  return (
    <div>
      {childrenArray[index]}
      <div className={styles.controls}>
        <span className={`${styles.control} ${styles.prev}`} onClick={prev}>
          <FiChevronLeft />
        </span>
        <span className={`${styles.control} ${styles.next}`} onClick={next}>
          <FiChevronRight />
        </span>
      </div>
    </div>
  )
}

export default Carousel