
import React, { useState, useCallback } from 'react';
import Game from './components/Game';
import type { GameState } from './types';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>('start');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => Number(localStorage.getItem('highScore')) || 0);

  const startGame = useCallback(() => {
    setScore(0);
    setGameState('playing');
  }, []);

  const gameOver = useCallback((finalScore: number) => {
    setGameState('gameOver');
    if (finalScore > highScore) {
      setHighScore(finalScore);
      localStorage.setItem('highScore', String(finalScore));
    }
  }, [highScore]);
  
  const renderContent = () => {
    switch (gameState) {
      case 'playing':
        return <Game setScore={setScore} gameOver={gameOver} score={score} />;
      case 'gameOver':
        return (
          <div className="flex flex-col items-center justify-center text-white h-full bg-black bg-opacity-50 rounded-lg p-8">
            <h1 className="text-5xl font-bold mb-4 text-red-500">Game Over</h1>
            <p className="text-2xl mb-2">Final Score: {score}</p>
            <p className="text-xl mb-6">High Score: {highScore}</p>
            <button
              onClick={startGame}
              className="px-8 py-4 bg-green-500 text-white font-bold rounded-lg hover:bg-green-600 transition-colors text-2xl"
            >
              Play Again
            </button>
          </div>
        );
      case 'start':
      default:
        return (
          <div className="flex flex-col items-center justify-center text-white h-full bg-black bg-opacity-50 rounded-lg p-8">
            <h1 className="text-6xl font-bold mb-4 text-cyan-400">Aero Invaders</h1>
            <p className="text-xl mb-8 text-center max-w-md">Move your mouse or finger to control the ship. Shoot down the enemies and survive as long as you can!</p>
            <button
              onClick={startGame}
              className="px-8 py-4 bg-blue-500 text-white font-bold rounded-lg hover:bg-blue-600 transition-colors text-2xl animate-pulse"
            >
              Start Game
            </button>
             <p className="text-xl mt-8">High Score: {highScore}</p>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center font-mono p-4">
      <div className="relative w-full max-w-2xl aspect-[3/4] bg-black border-4 border-cyan-400 rounded-lg overflow-hidden shadow-2xl shadow-cyan-500/20">
        <div className="absolute inset-0 bg-repeat" style={{ backgroundImage: "url('https://www.transparenttextures.com/patterns/stardust.png')" }}></div>
        {renderContent()}
      </div>
    </div>
  );
};

export default App;
