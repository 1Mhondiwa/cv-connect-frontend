import { useState } from 'react';
import { fileUrl } from '../../lib/format';

const initialsOf = (name) =>
  (name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase();

// The person's picture, or their initials when there is none.
const Avatar = ({ name, src, size = 40 }) => {
  const [failedSrc, setFailedSrc] = useState(null);
  const style = { width: size, height: size, fontSize: size * 0.38 };
  if (src && src !== failedSrc) {
    return <img className="ui-avatar" src={fileUrl(src)} alt="" style={style} onError={() => setFailedSrc(src)} />;
  }
  return <span className="ui-avatar" style={style} aria-hidden="true">{initialsOf(name)}</span>;
};

export default Avatar;
