
import React from 'react';
import { RevealData } from '../types';
import { ImageIcon } from './icons';

interface RevealScreenProps {
  revealData: RevealData;
  locationName: string;
  locationType: 'CITY' | 'COUNTRY';
  pointsEarned: number;
  onNextRound: () => void;
}

const ImageWithLoader: React.FC<{src: string; alt: string}> = ({ src, alt }) => {
    const [loaded, setLoaded] = React.useState(false);
    return (
        <div className="relative bg-gray-700 rounded-lg overflow-hidden flex items-center justify-center">
            {!loaded && (
                <div className="absolute inset-0 flex items-center justify-center text-brand-secondary">
                    <ImageIcon className="w-10 h-10" />
                </div>
            )}
            <img 
                src={src} 
                alt={alt} 
                className={`w-full h-full object-cover transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
                onLoad={() => setLoaded(true)}
            />
        </div>
    );
};


const RevealScreen: React.FC<RevealScreenProps> = ({ revealData, locationName, locationType, pointsEarned, onNextRound }) => {
  return (
    <div className="bg-brand-surface p-6 rounded-lg shadow-lg text-center animate-fade-in">
      <h2 className="text-2xl font-bold text-white">The location was:</h2>
      <p className="text-4xl font-extrabold text-brand-accent my-2">{locationName} ({locationType})</p>
      
      {pointsEarned > 0 ? (
          <p className="text-xl text-brand-correct mb-6">You earned {pointsEarned} points!</p>
      ) : (
          <p className="text-xl text-brand-incorrect mb-6">You earned 0 points this round.</p>
      )}

      <p className="text-lg text-gray-300 mb-6 max-w-3xl mx-auto">{revealData.summary}</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div>
            <h3 className="text-lg font-semibold text-white mb-2">Inspirational View</h3>
            <ImageWithLoader src={revealData.inspirationalImage} alt={`Inspirational view of ${locationName}`} />
        </div>
        <div>
            <h3 className="text-lg font-semibold text-white mb-2">Geographic Context</h3>
            <ImageWithLoader src={revealData.geographicImage} alt={`Geographic view of ${locationName}`} />
        </div>
      </div>

      <button
        onClick={onNextRound}
        className="bg-brand-primary text-white font-bold py-3 px-8 rounded-lg text-lg hover:bg-blue-500 transition-colors"
      >
        Next Mission
      </button>
    </div>
  );
};

export default RevealScreen;
