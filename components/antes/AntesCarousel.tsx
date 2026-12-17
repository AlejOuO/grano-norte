"use client";
/* eslint-disable @next/next/no-img-element -- el "antes" usa <img> sin optimizar a propósito */

import { useEffect, useState } from "react";
import clsx from "clsx";
import styles from "./antes.module.css";

interface Slide {
  src: string;
  title: string;
  text: string;
}

const SLIDES: Slide[] = [
  { src: "/antes/slide-1.svg", title: "Bienvenidos a Grano Norte", text: "El mejor café de Villavicencio, ahora con página web." },
  { src: "/antes/slide-2.svg", title: "Café 100% Colombiano", text: "Seleccionamos los mejores granos del Meta y Casanare." },
  { src: "/antes/slide-3.svg", title: "Visítanos", text: "Estamos en el barrio Barzal Alto. ¡Te esperamos!" },
];

/** Carrusel tipo Bootstrap 2: avanza solo cada 5 s y tiene flechas redondas. */
export default function AntesCarousel() {
  const [index, setIndex] = useState<number>(0);

  useEffect(() => {
    const id = window.setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), 5000);
    return () => window.clearInterval(id);
  }, [index]);

  const slide = SLIDES[index];

  return (
    <div className={styles.carousel}>
      <img src={slide.src} alt={slide.title} className={styles.slideImg} />
      <div className={styles.caption}>
        <h4>{slide.title}</h4>
        <p>{slide.text}</p>
      </div>
      <div className={styles.dots}>
        {SLIDES.map((s, i) => (
          <button
            key={s.src}
            type="button"
            aria-label={`Ir a la imagen ${i + 1}`}
            className={clsx(styles.dot, i === index && styles.dotActive)}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
      <button
        type="button"
        aria-label="Anterior"
        className={clsx(styles.carouselControl, styles.controlLeft)}
        onClick={() => setIndex((i) => (i - 1 + SLIDES.length) % SLIDES.length)}
      >
        ‹
      </button>
      <button
        type="button"
        aria-label="Siguiente"
        className={clsx(styles.carouselControl, styles.controlRight)}
        onClick={() => setIndex((i) => (i + 1) % SLIDES.length)}
      >
        ›
      </button>
    </div>
  );
}
