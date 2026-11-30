import React, { useState } from 'react';
import { PawPrint, Stethoscope, Scissors, Trees, ShoppingBag, Home } from 'lucide-react';
import { BusinessCategory } from '../types';

interface MediaThumbProps {
  src?: string;
  alt: string;
  category?: BusinessCategory | 'Perro' | 'Gato' | 'Otro';
  className?: string;
}

export const MediaThumb: React.FC<MediaThumbProps> = ({
  src,
  alt,
  category,
  className = 'w-full h-48 object-cover',
}) => {
  const [failed, setFailed] = useState(false);

  const renderFallbackIcon = () => {
    switch (category) {
      case 'Veterinaria':
        return <Stethoscope className="w-8 h-8 text-[#2F7879]" />;
      case 'Estética Canina':
        return <Scissors className="w-8 h-8 text-[#DF8A4D]" />;
      case 'Paseos':
      case 'Parque Pet-Friendly':
        return <Trees className="w-8 h-8 text-[#2F7879]" />;
      case 'Pet Shop':
        return <ShoppingBag className="w-8 h-8 text-[#DF8A4D]" />;
      case 'Pensión':
        return <Home className="w-8 h-8 text-[#2F7879]" />;
      default:
        return <PawPrint className="w-8 h-8 text-[#2F7879]" />;
    }
  };

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#E6F1F1] via-[#F2F6F5] to-[#FBEFE6] text-center p-4 ${className}`}
      >
        <div className="w-14 h-14 rounded-2xl bg-white/90 shadow-sm flex items-center justify-center">
          {renderFallbackIcon()}
        </div>
        <span className="text-xs font-medium text-[#3A5656] line-clamp-1 max-w-[85%]">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
