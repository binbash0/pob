import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Bitcoin, Zap, ArrowRight, ShieldCheck, Activity, Check } from 'lucide-react';

interface InputScreenProps {
  onGenerate: (address: string) => void;
  isLoading: boolean;
  completionTime?: string | null;
}

export default function InputScreen({ onGenerate, isLoading, completionTime }: InputScreenProps) {
  const [address, setAddress] = useState('');
  const [elapsed, setElapsed] = useState('0.0');

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLoading) {
      const start = Date.now();
      setElapsed('0.0');
      interval = setInterval(() => {
        setElapsed(((Date.now() - start) / 1000).toFixed(1));
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (address.trim() && !isLoading && !completionTime) {
      onGenerate(address.trim());
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] w-full max-w-2xl mx-auto px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full text-center space-y-6"
      >
        <div className="inline-flex items-center justify-center p-4 bg-orange-500/10 rounded-full mb-4">
          <Bitcoin className="w-12 h-12 text-orange-500" />
        </div>
        
        <h1 className="text-4xl md:text-5xl font-display font-bold tracking-tight text-white">
          Proof-of-Business
        </h1>
        <p className="text-lg text-neutral-400 font-sans max-w-lg mx-auto">
          Generate an instant, trustless business passport using on-chain Bitcoin or Lightning Network activity.
        </p>

        <form onSubmit={handleSubmit} className="mt-10 w-full relative">
          <div className="relative flex items-center">
            <div className="absolute left-4 text-neutral-500">
              <Zap className="w-5 h-5" />
            </div>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Enter BTC Address or Lightning Node ID..."
              disabled={isLoading || !!completionTime}
              className="w-full bg-neutral-900 border border-neutral-800 rounded-2xl py-4 pl-12 pr-48 text-neutral-200 placeholder:text-neutral-600 focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-all font-mono text-sm md:text-base disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={isLoading || !!completionTime || !address.trim()}
              className="absolute right-2 top-2 bottom-2 bg-neutral-100 hover:bg-white text-neutral-900 px-6 rounded-xl font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-100 disabled:cursor-not-allowed min-w-[140px]"
            >
              {completionTime ? (
                <span className="flex items-center gap-2 text-green-700 font-bold">
                  <Check className="w-4 h-4" />
                  {completionTime}s
                </span>
              ) : isLoading ? (
                <span className="flex items-center gap-2 text-neutral-600">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                  >
                    <Activity className="w-4 h-4" />
                  </motion.div>
                  {elapsed}s
                </span>
              ) : (
                <>
                  Generate <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 pt-8 border-t border-neutral-800/50">
          <div className="flex flex-col items-center gap-2 text-neutral-500 text-sm">
            <ShieldCheck className="w-5 h-5 text-neutral-400" />
            <span>Zero-Knowledge</span>
          </div>
          <div className="flex flex-col items-center gap-2 text-neutral-500 text-sm">
            <Activity className="w-5 h-5 text-neutral-400" />
            <span>On-chain Analysis</span>
          </div>
          <div className="flex flex-col items-center gap-2 text-neutral-500 text-sm">
            <Zap className="w-5 h-5 text-neutral-400" />
            <span>Lightning Native</span>
          </div>
          <div className="flex flex-col items-center gap-2 text-neutral-500 text-sm">
            <Bitcoin className="w-5 h-5 text-neutral-400" />
            <span>Censorship Resistant</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
