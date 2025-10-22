
import React, { useState, useEffect, useCallback } from 'react';
import { GameState, CurrentRound, RevealData, HistoryEntry } from './types';
import { getNewRound, validateGuess, getRevealDetails } from './services/geminiService';
import Scoreboard from './components/Scoreboard';
import ClueCard from './components/ClueCard';
import GuessInput from './components/GuessInput';
import RevealScreen from './components/RevealScreen';
import HistoryLog from './components/HistoryLog';
import { LoadingIcon, GlobeIcon } from './components/icons';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>('loading');
  const [score, setScore] = useState<number>(0);
  const [currentRound, setCurrentRound] = useState<CurrentRound | null>(null);
  const [revealData, setRevealData] = useState<RevealData | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [feedbackMessage, setFeedbackMessage] = useState<string>('');
  const [pointsEarned, setPointsEarned] = useState<number>(0);

  const startNewRound = useCallback(async () => {
    setGameState('loading');
    setFeedbackMessage('');
    setCurrentRound(null);
    setRevealData(null);
    try {
      const roundData = await getNewRound();
      setCurrentRound({ ...roundData, currentClueIndex: 0 });
      setGameState('playing');
    } catch (error) {
      console.error("Failed to start new round:", error);
      setGameState('error');
    }
  }, []);

  useEffect(() => {
    startNewRound();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const triggerReveal = useCallback(async (earnedPoints: number, correctGuess: boolean) => {
    if (!currentRound) return;
    setGameState('loading');
    setPointsEarned(earnedPoints);
    try {
      const details = await getRevealDetails(currentRound.locationName, currentRound.locationType);
      setRevealData(details);
      
      const historyEntry: HistoryEntry = {
        roundData: {
          locationName: currentRound.locationName,
          locationType: currentRound.locationType,
          clues: currentRound.clues,
        },
        pointsEarned: earnedPoints,
        isCorrect: correctGuess,
        revealData: details,
      };
      setHistory(prevHistory => [historyEntry, ...prevHistory]);

    } catch (error) {
      console.error("Failed to get reveal details:", error);
      const fallbackDetails: RevealData = { 
        summary: 'Could not load details for this location.',
        inspirationalImage: 'https://picsum.photos/800/450?grayscale',
        geographicImage: 'https://picsum.photos/800/450?blur=2'
      };
      setRevealData(fallbackDetails);
      const historyEntry: HistoryEntry = {
        roundData: {
          locationName: currentRound.locationName,
          locationType: currentRound.locationType,
          clues: currentRound.clues,
        },
        pointsEarned: earnedPoints,
        isCorrect: correctGuess,
        revealData: fallbackDetails,
      };
      setHistory(prevHistory => [historyEntry, ...prevHistory]);
    } finally {
      setScore(prevScore => prevScore + earnedPoints);
      setGameState('revealing');
    }
  }, [currentRound]);

  const handleGuess = useCallback(async (guess: string) => {
    if (!currentRound) return;

    setGameState('loading');
    setFeedbackMessage('');

    try {
      const { isCorrect } = await validateGuess(guess, currentRound.locationName);
      
      if (isCorrect) {
        const points = [10, 5, 2][currentRound.currentClueIndex];
        setFeedbackMessage(`Correct! The location was ${currentRound.locationName}.`);
        await triggerReveal(points, true);
      } else {
        if (currentRound.currentClueIndex < 2) {
          setFeedbackMessage('Incorrect. Here is the next clue.');
          setCurrentRound(prev => prev ? { ...prev, currentClueIndex: prev.currentClueIndex + 1 } : null);
          setGameState('playing');
        } else {
          setFeedbackMessage(`Sorry, that's incorrect. The correct location was ${currentRound.locationName}.`);
          await triggerReveal(0, false);
        }
      }
    } catch (error) {
      console.error("Failed to validate guess:", error);
      setFeedbackMessage('There was an error checking your guess. Please try again.');
      setGameState('playing');
    }
  }, [currentRound, triggerReveal]);

  const renderContent = () => {
    switch (gameState) {
      case 'loading':
        return (
          <div className="flex flex-col items-center justify-center p-8 text-center bg-brand-surface rounded-lg shadow-lg">
            <LoadingIcon className="w-16 h-16 animate-spin text-brand-primary mb-4" />
            <p className="text-xl">Generating Mission...</p>
          </div>
        );
      case 'playing':
        return currentRound && (
          <>
            <ClueCard clue={currentRound.clues[currentRound.currentClueIndex]} />
            <GuessInput onGuess={handleGuess} disabled={false} feedback={feedbackMessage} />
          </>
        );
      case 'revealing':
        return revealData && currentRound && (
          <RevealScreen 
            revealData={revealData}
            locationName={currentRound.locationName}
            locationType={currentRound.locationType}
            pointsEarned={pointsEarned}
            onNextRound={startNewRound}
          />
        );
      case 'error':
        return (
          <div className="text-center p-8 bg-brand-incorrect/20 border border-brand-incorrect rounded-lg">
            <h2 className="text-2xl font-bold text-brand-incorrect mb-4">Connection Error</h2>
            <p className="mb-6">We couldn't connect to our intelligence network. Please check your connection and try again.</p>
            <button
              onClick={startNewRound}
              className="px-6 py-2 bg-brand-primary text-white font-semibold rounded-lg hover:bg-blue-500 transition-colors"
            >
              Retry
            </button>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-brand-bg font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-8">
          <div className="flex items-center justify-center gap-4">
             <GlobeIcon className="w-12 h-12 text-brand-primary" />
             <h1 className="text-4xl sm:text-5xl font-bold text-white tracking-tight">Where in the world is <span className="text-brand-accent">Carmine Alterego?</span></h1>
          </div>
        </header>

        <main className="space-y-8">
          {currentRound && (
            <Scoreboard
              score={score}
              clueNumber={currentRound.currentClueIndex + 1}
              locationType={currentRound.locationType}
              isRevealing={gameState === 'revealing'}
            />
          )}
          
          <div className="transition-opacity duration-500 ease-in-out">
            {renderContent()}
          </div>
          
          {history.length > 0 && <HistoryLog history={history} />}
        </main>
      </div>
    </div>
  );
};

export default App;
