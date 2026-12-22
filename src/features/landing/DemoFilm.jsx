import { useEffect, useRef } from 'react';

// Plays only while it is on the screen, and never by itself for people who asked for less motion.
const DemoFilm = () => {
  const filmRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const film = filmRef.current;
    const observer = new IntersectionObserver(([entry]) => {
      // A browser may refuse to start a film, for example to save power. The controls still work.
      if (entry.isIntersecting) film.play()?.catch(() => {});
      else film.pause();
    }, { threshold: 0.4 });
    observer.observe(film);
    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={filmRef} src="/assets/video/tour.mp4" poster="/assets/video/tour.webp" width="1440" height="788"
      preload="none" muted loop playsInline controls
      aria-label="A company reads its recommendations in CV Connect, interviews a freelancer by video and sends a message"
    />
  );
};

export default DemoFilm;
