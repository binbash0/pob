import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { UserCheck, Shield, Key } from 'lucide-react';

interface PeerAttestationsProps {
  address: string;
}

export default function PeerAttestations({ address }: PeerAttestationsProps) {
  const attestations = useMemo(() => {
    // Generate deterministic mock data based on address string
    let seed = 0;
    for (let i = 0; i < address.length; i++) {
      seed += address.charCodeAt(i);
    }
    
    // Generate 3 to 5 attestations
    const count = (seed % 3) + 3; 
    
    const mockPeers = [
      "LNBIG.com [01]", "ACINQ", "Kraken ⚡️", "River", "WalletOfSatoshi",
      "CoinGate", "Bitfinex", "Strike", "Breez", "OpenNode", "Fold"
    ];
    
    const types = ["Channel Opened", "Payment Routed", "Identity Verified", "Liquidity Provided"];

    const results = [];
    for (let i = 0; i < count; i++) {
        // Deterministic randomness
        const pIdx = (seed + i * 17) % mockPeers.length;
        const tIdx = (seed + i * 11) % types.length;
        const daysAgo = (seed + i * 13) % 120 + 1;
        
        // Generate a pseudo-hash for signature
        const sigHex1 = ((seed * 31 + i * 11) >>> 0).toString(16).padStart(8, '0');
        const sigHex2 = ((seed * 19 + i * 7) >>> 0).toString(16).padStart(8, '0');
        const sigHex3 = ((seed * 43 + i * 23) >>> 0).toString(16).padStart(8, '0');
        const signature = `sig_${sigHex1}${sigHex2}...${sigHex3}`;
        
        results.push({
            name: mockPeers[pIdx],
            type: types[tIdx],
            timestamp: new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toLocaleDateString(),
            signature: signature
        });
    }
    return results;
  }, [address]);

  return (
    <div>
      <div className="flex items-center gap-2 mb-4">
        <UserCheck className="w-5 h-5 text-orange-500" />
        <h3 className="text-xl font-display font-semibold text-white">Peer Attestations</h3>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {attestations.map((att, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * idx }}
            className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 flex flex-col gap-3"
          >
            <div className="flex items-start gap-3">
              <div className="bg-neutral-800 p-2 rounded-lg">
                <Shield className="w-4 h-4 text-green-500" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-white truncate">{att.name}</p>
                <div className="flex items-center justify-between mt-1">
                   <p className="text-xs text-neutral-500">{att.type}</p>
                   <p className="text-xs text-neutral-500">{att.timestamp}</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono text-neutral-500 bg-neutral-950 px-3 py-2 rounded-lg border border-neutral-800/50 mt-1">
               <Key className="w-3 h-3 shrink-0" />
               <span className="truncate">{att.signature}</span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
