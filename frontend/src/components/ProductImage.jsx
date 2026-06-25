import { useState } from 'react';
import { imageUrl } from '../api/client.js';

// Renders a product image pulled from MongoDB by productId + index.
// While loading / on error it shows a neutral placeholder with a hint,
// mirroring the drop-slot behaviour of the original prototype.
export default function ProductImage({ productId, index = 0, hint = '', className = '', onClick, contain = false }) {
  const [status, setStatus] = useState('loading'); // loading | loaded | error

  return (
    <div
      className={`relative bg-white overflow-hidden ${onClick ? 'cursor-pointer' : ''} ${className}`}
      onClick={onClick}
    >
      <img
        key={`${productId}-${index}`}
        src={imageUrl(productId, index)}
        alt={hint}
        loading="lazy"
        onLoad={() => setStatus('loaded')}
        onError={() => setStatus('error')}
        className={`absolute inset-0 h-full w-full transition-opacity duration-300 ${
          contain ? 'object-contain' : 'object-cover'
        } ${status === 'loaded' ? 'opacity-100' : 'opacity-0'}`}
      />
      {status !== 'loaded' && (
        <div className="absolute inset-0 bg-[#ede9e3] overflow-hidden">
          <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.4s_infinite] bg-gradient-to-r from-transparent via-white/40 to-transparent" />
        </div>
      )}
    </div>
  );
}
