import { useEffect, useRef, useState } from 'react';
import Button from '../../components/ui/Button';

// Plays silently, and only while it is on the screen. People who asked for less
// motion start it themselves. The voice starts when somebody asks for it.
const DemoFilm = () => {
  const filmRef = useRef(null);
  const [isSilent, setIsSilent] = useState(true);

  useEffect(() => {
    const film = filmRef.current;
    const isStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const observer = new IntersectionObserver(([entry]) => {
      // A browser may refuse to start a film, for example to save power. The controls still work.
      if (!entry.isIntersecting) film.pause();
      else if (!isStill) film.play()?.catch(() => {});
    }, { threshold: 0.4 });
    observer.observe(film);
    return () => observer.disconnect();
  }, []);

  const playWithSound = () => {
    const film = filmRef.current;
    film.muted = false;
    film.currentTime = 0;
    film.play()?.catch(() => {});
    film.focus();
  };

  return (
    <div className="landing-film">
      <video
        ref={filmRef} src="/assets/video/tour.mp4" poster="/assets/video/tour.webp" width="1440" height="788"
        preload="none" muted loop={isSilent} playsInline controls onVolumeChange={(event) => setIsSilent(event.target.muted)}
        aria-label="A company interviews a freelancer by video: the company on a computer, the freelancer in the phone app"
      >
        <track kind="captions" src="/assets/video/tour.vtt" srcLang="en" label="English" />
      </video>
      {isSilent && <Button icon="volume-up" className="landing-film__sound" onClick={playWithSound}>Watch with sound</Button>}
    </div>
  );
};

export default DemoFilm;
