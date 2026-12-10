import React from 'react';

interface LumeLogoProps {
  size?: 'sm' | 'md';
}

export const LumeStarIcon: React.FC<{ className?: string; size?: number }> = ({
  className = '',
  size = 18,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M12 3L14.4 9.6L21 12L14.4 14.4L12 21L9.6 14.4L3 12L9.6 9.6L12 3Z"
      fill="currentColor"
    />
  </svg>
);

export const LumeBrandMark: React.FC<LumeLogoProps> = ({ size = 'md' }) => {
  const boxSize = size === 'sm' ? 'w-6 h-6' : 'w-8 h-8';
  const iconSize = size === 'sm' ? 14 : 18;
  return (
    <span
      className={`inline-flex items-center justify-center ${boxSize} rounded bg-light-primary text-light-on-primary shrink-0`}
      aria-hidden="true"
    >
      <LumeStarIcon size={iconSize} />
    </span>
  );
};
