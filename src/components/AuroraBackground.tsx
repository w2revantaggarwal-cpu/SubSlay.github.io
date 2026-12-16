import React from 'react';

export const AuroraBackground: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Crimson orb (top-left) */}
      <div
        className="animate-aurora-a absolute -top-36 -left-32 h-[38rem] w-[38rem] rounded-full opacity-[0.16]"
        style={{
          background:
            'radial-gradient(circle at center, rgba(255, 45, 85, 0.72) 0%, rgba(255, 45, 85, 0.24) 38%, rgba(255, 45, 85, 0) 70%)',
        }}
      />

      {/* Violet orb (top-right / mid) */}
      <div
        className="animate-aurora-b absolute top-[10%] -right-36 h-[42rem] w-[42rem] rounded-full opacity-[0.18]"
        style={{
          background:
            'radial-gradient(circle at center, rgba(124, 58, 237, 0.75) 0%, rgba(124, 58, 237, 0.26) 38%, rgba(124, 58, 237, 0) 70%)',
        }}
      />

      {/* Emerald orb (bottom-center) */}
      <div
        className="animate-aurora-c absolute -bottom-44 left-[28%] h-[36rem] w-[36rem] rounded-full opacity-[0.14]"
        style={{
          background:
            'radial-gradient(circle at center, rgba(16, 185, 129, 0.7) 0%, rgba(16, 185, 129, 0.22) 38%, rgba(16, 185, 129, 0) 70%)',
        }}
      />
    </div>
  );
};
