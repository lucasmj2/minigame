
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { PlayerIcon, EnemyIcon } from './icons';
import type { Projectile, Enemy } from '../types';

interface GameProps {
  score: number;
  setScore: React.Dispatch<React.SetStateAction<number>>;
  gameOver: (finalScore: number) => void;
}

const PLAYER_SIZE = 40;
const ENEMY_SIZE = 35;
const PROJECTILE_WIDTH = 5;
const PROJECTILE_HEIGHT = 15;
const PLAYER_SPEED_FACTOR = 0.9;
const ENEMY_SPEED = 1;
const PROJECTILE_SPEED = 5;

const Game: React.FC<GameProps> = ({ score, setScore, gameOver }) => {
  const gameAreaRef = useRef<HTMLDivElement>(null);
  
  const [playerPos, setPlayerPos] = useState({ x: 0, y: 0 });
  const [projectiles, setProjectiles] = useState<Projectile[]>([]);
  const [enemies, setEnemies] = useState<Enemy[]>([]);
  
  const animationFrameId = useRef<number>();
  const lastEnemySpawnTime = useRef(Date.now());
  const lastShotTime = useRef(Date.now());

  const targetPlayerX = useRef(0);

  // Initialize player position
  useEffect(() => {
    if (gameAreaRef.current) {
      const rect = gameAreaRef.current.getBoundingClientRect();
      const initialX = rect.width / 2 - PLAYER_SIZE / 2;
      const initialY = rect.height - PLAYER_SIZE - 20;
      setPlayerPos({ x: initialX, y: initialY });
      targetPlayerX.current = initialX;
    }
  }, []);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!gameAreaRef.current) return;
    const rect = gameAreaRef.current.getBoundingClientRect();
    const newX = e.clientX - rect.left - PLAYER_SIZE / 2;
    const clampedX = Math.max(0, Math.min(newX, rect.width - PLAYER_SIZE));
    targetPlayerX.current = clampedX;
  }, []);

  const gameLoop = useCallback(() => {
    if (!gameAreaRef.current) return;

    const gameRect = gameAreaRef.current.getBoundingClientRect();

    // Smooth player movement
    setPlayerPos(prev => {
        const dx = targetPlayerX.current - prev.x;
        return { ...prev, x: prev.x + dx * PLAYER_SPEED_FACTOR };
    });

    // Move projectiles
    let updatedProjectiles = projectiles.map(p => ({ ...p, y: p.y - PROJECTILE_SPEED })).filter(p => p.y > -PROJECTILE_HEIGHT);

    // Move enemies
    let updatedEnemies = enemies.map(e => ({ ...e, y: e.y + ENEMY_SPEED })).filter(e => e.y < gameRect.height);
    
    // Spawn enemies
    if (Date.now() - lastEnemySpawnTime.current > 1000) {
      lastEnemySpawnTime.current = Date.now();
      const newEnemy: Enemy = {
        id: Date.now(),
        x: Math.random() * (gameRect.width - ENEMY_SIZE),
        y: -ENEMY_SIZE,
        width: ENEMY_SIZE,
        height: ENEMY_SIZE,
      };
      updatedEnemies.push(newEnemy);
    }
    
    // Spawn projectiles
    if (Date.now() - lastShotTime.current > 300) {
        lastShotTime.current = Date.now();
        const newProjectile: Projectile = {
            id: Date.now(),
            x: playerPos.x + PLAYER_SIZE / 2 - PROJECTILE_WIDTH / 2,
            y: playerPos.y,
            width: PROJECTILE_WIDTH,
            height: PROJECTILE_HEIGHT,
        };
        updatedProjectiles.push(newProjectile);
    }

    // Collision detection
    const projectilesToRemove = new Set<number>();
    const enemiesToRemove = new Set<number>();

    for (const projectile of updatedProjectiles) {
      for (const enemy of updatedEnemies) {
        if (
          projectile.x < enemy.x + enemy.width &&
          projectile.x + projectile.width > enemy.x &&
          projectile.y < enemy.y + enemy.height &&
          projectile.y + projectile.height > enemy.y
        ) {
          projectilesToRemove.add(projectile.id);
          enemiesToRemove.add(enemy.id);
          setScore(s => s + 10);
        }
      }
    }
    
    updatedProjectiles = updatedProjectiles.filter(p => !projectilesToRemove.has(p.id));
    updatedEnemies = updatedEnemies.filter(e => !enemiesToRemove.has(e.id));

    // Player collision
    for (const enemy of updatedEnemies) {
        if (
            playerPos.x < enemy.x + enemy.width &&
            playerPos.x + PLAYER_SIZE > enemy.x &&
            playerPos.y < enemy.y + enemy.height &&
            playerPos.y + PLAYER_SIZE > enemy.y
        ) {
            gameOver(score);
            return;
        }
    }

    setProjectiles(updatedProjectiles);
    setEnemies(updatedEnemies);

    animationFrameId.current = requestAnimationFrame(gameLoop);
  }, [projectiles, enemies, playerPos.x, playerPos.y, gameOver, setScore, score]);

  useEffect(() => {
    animationFrameId.current = requestAnimationFrame(gameLoop);
    return () => {
      if(animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameLoop]);

  return (
    <div
      ref={gameAreaRef}
      className="w-full h-full relative cursor-none"
      onPointerMove={handlePointerMove}
    >
      <div className="absolute top-2 left-2 text-white text-2xl font-bold z-10">
        Score: {score}
      </div>

      {/* Player */}
      <div style={{ transform: `translate(${playerPos.x}px, ${playerPos.y}px)`, position: 'absolute', width: PLAYER_SIZE, height: PLAYER_SIZE }}>
        <PlayerIcon className="text-cyan-400 w-full h-full" />
      </div>

      {/* Enemies */}
      {enemies.map(enemy => (
        <div key={enemy.id} style={{ transform: `translate(${enemy.x}px, ${enemy.y}px)`, position: 'absolute', width: ENEMY_SIZE, height: ENEMY_SIZE }}>
          <EnemyIcon className="text-red-500 w-full h-full" />
        </div>
      ))}
      
      {/* Projectiles */}
      {projectiles.map(projectile => (
        <div
          key={projectile.id}
          className="bg-yellow-400 rounded-full shadow-lg shadow-yellow-400/50"
          style={{
            position: 'absolute',
            left: projectile.x,
            top: projectile.y,
            width: `${PROJECTILE_WIDTH}px`,
            height: `${PROJECTILE_HEIGHT}px`,
          }}
        />
      ))}
    </div>
  );
};

export default Game;
