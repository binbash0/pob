import React from 'react';
import { motion } from 'motion/react';
import { cn } from '../utils';

interface ScoreCardProps {
  score: number;
  label: string;
  size?: 'sm' | 'lg';
  className?: string;
}

export default function ScoreCard({ score, label, size = 'sm', className }: ScoreCardProps) {
  // Determine color based on score
  let colorClass = "text-green-500";
  let bgClass = "bg-green-500/10";
  let borderClass = "border-green-500/20";
  
  if (score < 40) {
    colorClass = "text-red-500";
    bgClass = "bg-red-500/10";
    borderClass = "border-red-500/20";
  } else if (score < 70) {
    colorClass = "text-yellow-500";
    bgClass = "bg-yellow-500/10";
    borderClass = "border-yellow-500/20";
  }

  return (
    <div className={cn("flex flex-col items-center justify-center rounded-2xl border bg-neutral-900/50 backdrop-blur p-4", borderClass, className)}>
      <motion.div 
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 20 }}
        className={cn("flex items-center justify-center rounded-full font-display font-bold", colorClass, bgClass, 
          size === 'lg' ? "w-24 h-24 text-4xl" : "w-16 h-16 text-2xl"
        )}
      >
        {score}
      </motion.div>
      <span className={cn("mt-3 font-medium text-neutral-400 text-center", size === 'lg' ? "text-lg" : "text-sm")}>
        {label}
      </span>
    </div>
  );
}
