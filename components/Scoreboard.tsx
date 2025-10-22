
import React from 'react';

interface ScoreboardProps {
  score: number;
  clueNumber: number;
  locationType: 'CITY' | 'COUNTRY';
  isRevealing: boolean;
}

const Scoreboard: React.FC<ScoreboardProps> = ({ score, clueNumber, locationType, isRevealing }) => {
  return (
    <div className="bg-brand-surface p-4 rounded-lg shadow-md flex justify-around items-center text-center text-white">
      <div className="flex flex-col items-center">
        <span className="text-sm uppercase text-brand-secondary font-semibold tracking-wider">Total Score</span>
        <span className="text-3xl font-bold text-brand-accent">{score}</span>
      </div>
      <div className="flex flex-col items-center">
        <span className="text-sm uppercase text-brand-secondary font-semibold tracking-wider">Clue</span>
        <span className="text-3xl font-bold">{isRevealing ? '-' : clueNumber} / 3</span>
      </div>
      <div className="flex flex-col items-center">
        <span className="text-sm uppercase text-brand-secondary font-semibold tracking-wider">Location Type</span>
        <span className="text-3xl font-bold">{locationType}</span>
      </div>
    </div>
  );
};

export default Scoreboard;
