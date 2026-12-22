import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Opens every page at its top, or at the section the link names
const ScrollToTop = () => {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const section = hash && document.getElementById(hash.slice(1));
    if (section) section.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
};

export default ScrollToTop;
