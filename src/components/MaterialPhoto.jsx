import { useEffect, useState } from 'react';
import { loadPhoto } from '../utils/imageDb';

export function MaterialPhoto({ id, alt, className, version }) {
  const [url, setUrl] = useState(null);

  useEffect(() => {
    let objectUrl;
    let cancelled = false;
    loadPhoto(id).then((blob) => {
      if (cancelled || !blob) return;
      objectUrl = URL.createObjectURL(blob);
      setUrl(objectUrl);
    });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [id, version]);

  if (!url) return <div className={`${className ?? ''} photo-placeholder`} aria-hidden="true" />;
  return <img src={url} alt={alt} className={className} />;
}
