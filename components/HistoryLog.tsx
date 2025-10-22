
import React, { useState } from 'react';
import { HistoryEntry } from '../types';
import { ChevronDownIcon } from './icons';

const HistoryItem: React.FC<{ entry: HistoryEntry }> = ({ entry }) => {
  const [isOpen, setIsOpen] = useState(false);
  const { roundData, pointsEarned, isCorrect } = entry;

  return (
    <div className="bg-brand-surface/50 rounded-lg">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex justify-between items-center p-4 text-left"
      >
        <div className="flex items-center gap-4">
          <span className={`w-3 h-3 rounded-full ${isCorrect ? 'bg-brand-correct' : 'bg-brand-incorrect'}`}></span>
          <span className="font-bold text-lg text-white">{roundData.locationName}</span>
          <span className="text-sm text-gray-400">({roundData.locationType})</span>
        </div>
        <div className="flex items-center gap-4">
          <span className={`font-bold text-lg ${pointsEarned > 0 ? 'text-brand-accent' : 'text-gray-400'}`}>
            {pointsEarned} pts
          </span>
          <ChevronDownIcon className={`w-6 h-6 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </div>
      </button>
      {isOpen && (
        <div className="p-4 border-t border-gray-600">
          <p className="text-gray-300 mb-4">{entry.revealData.summary}</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {roundData.clues.map((clue, index) => (
              <div key={index} className="bg-gray-700 p-3 rounded">
                <p className="font-semibold text-sm text-gray-300 mb-1">Clue {index + 1}</p>
                <p className="text-xs text-gray-400 italic">"{clue.description}"</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};


const HistoryLog: React.FC<{ history: HistoryEntry[] }> = ({ history }) => {
  return (
    <div className="mt-12">
      <h2 className="text-2xl font-bold text-white mb-4 text-center">Mission History</h2>
      <div className="space-y-4 max-h-96 overflow-y-auto p-1">
        {history.map((entry, index) => (
          <HistoryItem key={`${entry.roundData.locationName}-${index}`} entry={entry} />
        ))}
      </div>
    </div>
  );
};

export default HistoryLog;
