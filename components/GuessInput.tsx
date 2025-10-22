
import React, { useState } from 'react';

interface GuessInputProps {
  onGuess: (guess: string) => void;
  disabled: boolean;
  feedback: string;
}

const GuessInput: React.FC<GuessInputProps> = ({ onGuess, disabled, feedback }) => {
  const [guess, setGuess] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (guess.trim() && !disabled) {
      onGuess(guess.trim());
      setGuess('');
    }
  };

  const feedbackColor = feedback.includes('Incorrect') || feedback.includes('Sorry')
    ? 'text-brand-incorrect'
    : 'text-brand-correct';

  return (
    <div className="mt-6">
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4">
        <input
          type="text"
          value={guess}
          onChange={(e) => setGuess(e.target.value)}
          placeholder="Enter your guess..."
          disabled={disabled}
          className="flex-grow bg-gray-700 text-white placeholder-gray-400 border-2 border-brand-surface focus:border-brand-primary focus:ring-0 rounded-lg px-4 py-3 text-lg transition-colors"
        />
        <button
          type="submit"
          disabled={disabled || !guess.trim()}
          className="bg-brand-primary text-white font-bold py-3 px-8 rounded-lg text-lg hover:bg-blue-500 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
        >
          Guess
        </button>
      </form>
      {feedback && <p className={`mt-4 text-center text-lg font-semibold ${feedbackColor}`}>{feedback}</p>}
    </div>
  );
};

export default GuessInput;
