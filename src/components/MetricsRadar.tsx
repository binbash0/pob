import React from 'react';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import type { PoBCategories } from '../types';

export default function MetricsRadar({ categories }: { categories: PoBCategories }) {
  const data = [
    { subject: 'Consistency', A: categories.transactionConsistency, fullMark: 100 },
    { subject: 'UTXO Stable', A: categories.utxoStability, fullMark: 100 },
    { subject: 'Lightning', A: categories.lightningReliability, fullMark: 100 },
    { subject: 'Network', A: categories.networkParticipation, fullMark: 100 },
    { subject: 'Peer Trust', A: categories.peerTrustScore, fullMark: 100 },
  ];

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
          <PolarGrid stroke="#333" />
          <PolarAngleAxis dataKey="subject" tick={{ fill: '#888', fontSize: 12 }} />
          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
          <Radar
            name="Score"
            dataKey="A"
            stroke="#f97316"
            fill="#f97316"
            fillOpacity={0.4}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
