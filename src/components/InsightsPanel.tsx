import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, TrendingUp, AlertTriangle, ShieldCheck } from 'lucide-react';
import type { AIAnalysis } from '../types';

export default function InsightsPanel({ analysis }: { analysis: AIAnalysis }) {
  return (
    <div className="space-y-6">
      <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-orange-500/10 rounded-lg">
            <Sparkles className="w-5 h-5 text-orange-500" />
          </div>
          <h3 className="text-xl font-display font-semibold">AI Business Summary</h3>
        </div>
        <p className="text-neutral-300 leading-relaxed font-sans text-lg">
          {analysis.financialBehaviorSummary}
        </p>
        
        <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-neutral-800">
          <div>
            <span className="block text-sm text-neutral-500 mb-1">Estimated Business Age</span>
            <span className="text-lg font-medium text-white">{analysis.businessAge}</span>
          </div>
          <div>
            <span className="block text-sm text-neutral-500 mb-1">Activity Level</span>
            <span className="text-lg font-medium text-white">{analysis.activityLevel}</span>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <h4 className="text-sm font-medium text-neutral-500 uppercase tracking-wider ml-2">Key Indicators</h4>
        {analysis.insights.map((insight, idx) => (
          <motion.div 
            key={idx}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 * idx }}
            className="flex items-start gap-4 p-4 rounded-xl bg-neutral-900/50 border border-neutral-800/50"
          >
            {idx === 0 ? (
               <TrendingUp className="w-5 h-5 text-green-500 mt-0.5 shrink-0" />
            ) : idx === 1 ? (
               <ShieldCheck className="w-5 h-5 text-blue-500 mt-0.5 shrink-0" />
            ) : (
               <AlertTriangle className="w-5 h-5 text-yellow-500 mt-0.5 shrink-0" />
            )}
            <p className="text-neutral-300 text-sm leading-relaxed">{insight}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
