import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Globe2, Fingerprint } from 'lucide-react';
import type { PoBData } from '../types';

export default function PassportVisual({ data }: { data: PoBData }) {
  const { address, aiAnalysis, blockchainData } = data;
  const verificationUrl = `https://verify.pob.network/p/${address}`;

  // Generate MRZ (Machine Readable Zone)
  const mrzLine1 = `P<BTCOENTITY<<ON<CHAIN<<<<<<<<<<<<<<<<<<<<<<`.substring(0, 44);
  const derivedAddressChars = address.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  const mrzLine2 = `${derivedAddressChars.substring(0, 30).padEnd(30, '<')}<<<<${blockchainData.baseScore.toString().padStart(2, '0')}<<<<<<`.substring(0, 44);

  // Generate a deterministic abstract gradient based on the address
  const generateGradient = (seed: string) => {
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
        hash = seed.charCodeAt(i) + ((hash << 5) - hash);
    }
    const h1 = Math.abs((hash % 360));
    const h2 = Math.abs(((hash * 2) % 360));
    return `linear-gradient(135deg, hsl(${h1}, 70%, 40%), hsl(${h2}, 70%, 20%))`;
  };

  return (
    <div className="w-full bg-[#f4f1ea] rounded-xl overflow-hidden text-neutral-900 border border-neutral-300/50 shadow-inner relative font-sans select-none">
      {/* Background Security Pattern (Simulated) */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none flex flex-wrap overflow-hidden" aria-hidden="true">
        {Array.from({ length: 150 }).map((_, i) => (
          <div key={i} className="text-xs font-mono tracking-widest whitespace-nowrap -rotate-12 translate-y-10 origin-center">
            {address.toUpperCase()} 
          </div>
        ))}
      </div>

      {/* Header */}
      <div className="bg-[#1a2f4c] text-[#e5d4a1] px-6 py-4 flex items-center justify-between border-b-4 border-[#cda434]">
        <div className="flex items-center gap-3">
          <Globe2 className="w-8 h-8 opacity-90" />
          <div>
            <h2 className="text-xl font-display font-bold tracking-widest uppercase leading-none">Business Passport</h2>
            <p className="text-[10px] tracking-widest uppercase opacity-80 mt-1">Proof of Business Network</p>
          </div>
        </div>
        <div className="text-right">
          <span className="text-3xl font-display font-light tracking-widest">P<span className="text-opacity-50 text-[#e5d4a1]">&lt;</span></span>
        </div>
      </div>

      <div className="p-6 pb-2">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Left Column: Photo / Identity Area */}
          <div className="flex flex-col gap-4 w-full md:w-32 shrink-0">
            <div 
              className="w-32 h-40 rounded border-2 border-neutral-300 shadow-sm relative overflow-hidden flex items-center justify-center p-2"
              style={{ background: generateGradient(address) }}
            >
               <Fingerprint className="w-20 h-20 text-white/20 absolute inset-0 m-auto mix-blend-overlay" />
               <div className="bg-white p-1 rounded shadow-sm z-10">
                 <QRCodeSVG value={verificationUrl} size={80} level="L" marginSize={0} />
               </div>
            </div>
            {/* Signature mock */}
            <div className="text-center border-b border-neutral-400 pb-1 px-2 mt-2">
               <span className="font-mrs-saint-delafield text-xl italic text-neutral-800 opacity-80 mix-blend-multiply" style={{ fontFamily: 'cursive' }}>
                 Verified Entity
               </span>
            </div>
            <p className="text-[9px] text-center uppercase text-neutral-500 tracking-wider">Bearer Signature</p>
          </div>

          {/* Right Column: Passport Data Fields */}
          <div className="flex-1 grid grid-cols-2 lg:grid-cols-3 gap-y-5 gap-x-2">
            <div className="col-span-2 lg:col-span-3">
              <span className="block text-[10px] uppercase text-neutral-500 font-semibold tracking-wider mb-0.5">Type / Type / Tipo</span>
              <span className="font-mono text-base font-bold text-neutral-800">PB <span className="font-sans text-neutral-400 font-normal ml-2">Business Passport</span></span>
            </div>

            <div className="col-span-2 lg:col-span-3">
              <span className="block text-[10px] uppercase text-neutral-500 font-semibold tracking-wider mb-0.5">Primary Identifier / Identifiant</span>
              <span className="font-mono text-sm font-bold text-neutral-800 truncate block pr-4" title={address}>
                 {address.length > 34 ? `${address.substring(0, 34)}...` : address}
              </span>
            </div>

            <div>
              <span className="block text-[10px] uppercase text-neutral-500 font-semibold tracking-wider mb-0.5">Network Stage / Réseau</span>
              <span className="font-sans text-sm font-bold text-neutral-800 uppercase">
                {blockchainData.isLightning ? "Lightning & BTC" : "Bitcoin Mainnet"}
              </span>
            </div>

            <div>
              <span className="block text-[10px] uppercase text-neutral-500 font-semibold tracking-wider mb-0.5">Wallet Age / Ancienneté</span>
              <span className="font-sans text-sm font-bold text-neutral-800 uppercase">{aiAnalysis.businessAge}</span>
            </div>

            <div>
              <span className="block text-[10px] uppercase text-neutral-500 font-semibold tracking-wider mb-0.5">Authority / Autorité</span>
              <span className="font-sans text-sm font-bold text-neutral-800 uppercase">PoB Consensus</span>
            </div>

            <div>
              <span className="block text-[10px] uppercase text-neutral-500 font-semibold tracking-wider mb-0.5">Date of Issue / Délivrance</span>
              <span className="font-sans text-sm font-bold text-neutral-800 uppercase">{new Date().toLocaleDateString('en-GB')}</span>
            </div>

            <div>
              <span className="block text-[10px] uppercase text-neutral-500 font-semibold tracking-wider mb-0.5">Date of Expiry / Expiration</span>
              <span className="font-sans text-sm font-bold text-neutral-800 uppercase">Dynamic (Real-time)</span>
            </div>
            
            <div>
              <span className="block text-[10px] uppercase text-neutral-500 font-semibold tracking-wider mb-0.5">Activity Level / Activité</span>
              <span className="font-sans text-sm font-bold text-neutral-800 uppercase">{aiAnalysis.activityLevel}</span>
            </div>
          </div>
        </div>

        {/* Machine Readable Zone (MRZ) */}
        <div className="mt-8 mb-4 pt-4 border-t border-neutral-300">
          <div className="font-mono text-[14px] leading-tight tracking-[0.1em] text-neutral-700 bg-neutral-200/50 p-2 rounded-md break-all md:whitespace-nowrap overflow-hidden flex flex-col gap-1 w-full justify-center">
            <span>{mrzLine1}</span>
            <span>{mrzLine2}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
