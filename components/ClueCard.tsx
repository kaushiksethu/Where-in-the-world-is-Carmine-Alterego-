
import React from 'react';
import { Clue } from '../types';
import { ImageIcon } from './icons';

interface ClueCardProps {
  clue: Clue;
}

const ClueCard: React.FC<ClueCardProps> = ({ clue }) => {
  const [imageLoaded, setImageLoaded] = React.useState(false);

  return (
    <div className="bg-brand-surface rounded-lg shadow-lg overflow-hidden animate-fade-in">
      <div className="aspect-w-16 aspect-h-9 bg-gray-700 flex items-center justify-center">
        {!imageLoaded && (
            <div className="w-full h-full flex flex-col items-center justify-center text-brand-secondary">
                <ImageIcon className="w-12 h-12 mb-2" />
                <p>Loading clue image...</p>
            </div>
        )}
        <img 
            src={clue.image} 
            alt="Clue for the current location" 
            className={`object-cover w-full h-full transition-opacity duration-500 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
            onLoad={() => setImageLoaded(true)}
        />
      </div>
      <div className="p-6">
        <p className="text-lg text-center text-white italic">"{clue.description}"</p>
      </div>
    </div>
  );
};

export default ClueCard;
