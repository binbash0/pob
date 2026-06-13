export interface BlockchainData {
  identifier: string;
  isLightning: boolean;
  tx_count: number;
  avg_utxo_age: number;
  wallet_age_days: number;
  payment_frequency: number;
  lightning_channels: number;
  liquidity_score: number;
  uptime_percent: number;
  baseScore: number;
}

export interface PoBCategories {
  transactionConsistency: number;
  utxoStability: number;
  lightningReliability: number;
  networkParticipation: number;
  peerTrustScore: number;
}

export interface AIAnalysis {
  reliabilityScore: number;
  businessAge: string;
  activityLevel: string;
  financialBehaviorSummary: string;
  insights: string[];
  categories: PoBCategories;
}

export interface PoBData {
  address: string;
  blockchainData: BlockchainData;
  aiAnalysis: AIAnalysis;
}

export interface APIResponse {
  success?: boolean;
  data?: PoBData;
  error?: string;
}
