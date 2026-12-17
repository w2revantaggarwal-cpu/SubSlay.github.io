import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useReducedMotion } from '@/src/hooks';
import { soundEngine } from '@/src/utils/sound';

interface BauhausClusterProps {
  slainCount?: number;
}

export const BauhausCluster: React.FC<BauhausClusterProps> = ({ slainCount = 0 }) => {
  const reducedMotion = useReducedMotion();
  const [assembled, setAssembled] = useState(false);
  const [pulseId, setPulseId] = useState<string | null>(null);

  const triggerBlock = (id: string) => {
    soundEngine.playPing();
    setPulseId(id);
    window.setTimeout(() => setPulseId(null), 420);
  };

  return (
    <div
      className="relative flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#111318]/75 px-4 py-3 backdrop-blur-md"
      aria-label="Interactive modular ledger blocks"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex items-center gap-2">
          {/* Cobalt Quarter-Arch Block */}
          <motion.button
            type="button"
            aria-label="Toggle cobalt plan block"
            onClick={() => triggerBlock('cobalt')}
            animate={
              reducedMotion
                ? undefined
                : {
                    rotate: pulseId === 'cobalt' ? 90 : assembled ? 0 : -6,
                    y: assembled ? 0 : -2,
                  }
            }
            whileHover={reducedMotion ? undefined : { scale: 1.12, rotate: 12 }}
            whileTap={reducedMotion ? undefined : { scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 360, damping: 20 }}
            className="h-7 w-7 rounded-tl-full bg-[#3B6EFF] shadow-[inset_0_-3px_0_rgba(0,0,0,0.28)] cursor-pointer shrink-0"
          />

          {/* Vermilion Drain Block (shrinks / flips to jade if all 3 slain) */}
          <motion.button
            type="button"
            aria-label="Toggle vermilion drain block"
            onClick={() => triggerBlock('vermilion')}
            animate={
              reducedMotion
                ? undefined
                : {
                    rotate: pulseId === 'vermilion' ? 180 : assembled ? 0 : 8,
                    scale: slainCount >= 3 ? 0.85 : 1,
                  }
            }
            whileHover={reducedMotion ? undefined : { scale: 1.14, rotate: -14 }}
            whileTap={reducedMotion ? undefined : { scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 380, damping: 18 }}
            className={`h-7 w-7 rounded-full shadow-[inset_0_-3px_0_rgba(0,0,0,0.28)] cursor-pointer shrink-0 transition-colors duration-300 ${
              slainCount >= 3 ? 'bg-[#10D48E]' : 'bg-[#FF453A]'
            }`}
          />

          {/* Ochre Pillar Block */}
          <motion.button
            type="button"
            aria-label="Toggle ochre pillar block"
            onClick={() => triggerBlock('ochre')}
            animate={
              reducedMotion
                ? undefined
                : {
                    rotate: pulseId === 'ochre' ? -90 : assembled ? 0 : -4,
                    y: assembled ? 0 : 2,
                  }
            }
            whileHover={reducedMotion ? undefined : { scale: 1.12, y: -3 }}
            whileTap={reducedMotion ? undefined : { scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 360, damping: 20 }}
            className="h-7 w-4 rounded-sm bg-[#F5A623] shadow-[inset_0_-3px_0_rgba(0,0,0,0.25)] cursor-pointer shrink-0"
          />

          {/* Jade Ledger Tile */}
          <motion.button
            type="button"
            aria-label="Toggle jade savings tile"
            onClick={() => triggerBlock('jade')}
            animate={
              reducedMotion
                ? undefined
                : {
                    rotate: pulseId === 'jade' ? 90 : assembled ? 0 : 5,
                  }
            }
            whileHover={reducedMotion ? undefined : { scale: 1.12, rotate: 8 }}
            whileTap={reducedMotion ? undefined : { scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 360, damping: 20 }}
            className="h-7 w-7 rounded-br-2xl bg-[#10D48E] shadow-[inset_0_-3px_0_rgba(0,0,0,0.25)] cursor-pointer shrink-0"
          />
        </div>

        <span className="text-xs text-slate-300 truncate">
          {slainCount === 0 ? (
            <>
              <span className="hidden sm:inline">Modular audit blocks · </span>
              <span>Click to snap</span>
            </>
          ) : (
            `${slainCount}/3 leaks neutralized`
          )}
        </span>
      </div>

      <button
        type="button"
        onClick={() => {
          soundEngine.playClick();
          setAssembled((prev) => !prev);
        }}
        className="text-[11px] font-medium text-[#85A6FF] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        {assembled ? 'Scatter' : 'Snap Grid'}
      </button>
    </div>
  );
};
