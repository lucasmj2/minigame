
export interface Position {
  x: number;
  y: number;
}

export interface GameObject extends Position {
  id: number;
}

export interface Projectile extends GameObject {
  width: number;
  height: number;
}

export interface Enemy extends GameObject {
  width: number;
  height: number;
}

export type GameState = 'start' | 'playing' | 'gameOver';
