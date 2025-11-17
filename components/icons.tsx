
import React from 'react';

export const PlayerIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
  >
    <path d="M12 2L2.5 21.5h19L12 2zm0 4.34L16.21 18H7.79L12 6.34z" />
  </svg>
);

export const EnemyIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    style={{ transform: 'rotate(180deg)' }}
  >
    <path d="M12 2L2.5 21.5h19L12 2zm0 4.34L16.21 18H7.79L12 6.34z" />
  </svg>
);
