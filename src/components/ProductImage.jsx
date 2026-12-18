import { useState, useEffect } from 'react';
import { Package } from 'lucide-react';

// size: 'sm' (table), 'lg' (details), 'preview' (form). onStatus reports 'ok' | 'error' for live previews.
export default function ProductImage({ src, alt = '', size = 'sm', onStatus }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => { setFailed(false); }, [src]);
  const showImg = !!src && !failed;
  return (
    <div className={`pimg pimg-${size}`}>
      {showImg ? (
        <img
          src={src} alt={alt} loading="lazy" referrerPolicy="no-referrer"
          onLoad={() => onStatus?.('ok')}
          onError={() => { setFailed(true); onStatus?.('error'); }}
        />
      ) : (
        <span className="pimg-ph" aria-label="No product image"><Package size={size === 'sm' ? 18 : 30} /></span>
      )}
    </div>
  );
}