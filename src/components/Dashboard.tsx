import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, ExternalLink, Download, History, ChevronRight, Loader2 } from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import ScoreCard from './ScoreCard';
import InsightsPanel from './InsightsPanel';
import MetricsRadar from './MetricsRadar';
import PeerAttestations from './PeerAttestations';
import PassportVisual from './PassportVisual';
import type { PoBData } from '../types';

interface DashboardProps {
  data: PoBData;
  onReset: () => void;
  history?: PoBData[];
  onSelectHistory?: (data: PoBData) => void;
}

export default function Dashboard({ data, onReset, history = [], onSelectHistory }: DashboardProps) {
  const { address, blockchainData, aiAnalysis } = data;
  const [isExporting, setIsExporting] = useState(false);
  const passportRef = useRef<HTMLDivElement>(null);

  const handleDownloadPDF = async () => {
    if (!passportRef.current) return;
    
    try {
      setIsExporting(true);
      
      const canvas = await html2canvas(passportRef.current, {
        scale: 2,
        backgroundColor: '#1a1a1a', // match dark theme background
        useCORS: true,
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: [canvas.width / 2, canvas.height / 2]
      });
      
      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width / 2, canvas.height / 2);
      pdf.save(`PoB_Passport_${address.substring(0, 8)}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
    } finally {
      setIsExporting(false);
    }
  };

  // Filter out current address from history and take up to 3
  const pastViews = history.filter(item => item.address !== address).slice(0, 3);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8 md:py-12 pb-24 flex flex-col lg:flex-row gap-8 items-start">
      
      {/* Main Content Area */}
      <div className="flex-1 w-full min-w-0 space-y-8">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row md:items-center justify-between gap-4"
        >
          <button 
            onClick={onReset}
            className="group flex items-center gap-2 text-neutral-400 hover:text-white transition-colors self-start md:self-auto"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span>New Analysis</span>
          </button>

          <div className="flex items-center gap-3">
            <button 
              onClick={handleDownloadPDF}
              disabled={isExporting}
              className="flex items-center justify-center min-w-[140px] gap-2 px-4 py-2 bg-neutral-900 border border-neutral-800 rounded-lg hover:bg-neutral-800 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isExporting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-orange-500" />
                  Generating...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  Export PDF
                </>
              )}
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-[#cda434] hover:bg-[#b08d2d] text-[#1a2f4c] rounded-lg transition-colors text-sm font-bold">
              <ExternalLink className="w-4 h-4" />
              Share
            </button>
          </div>
        </motion.div>

        {/* Capturable Area for PDF Export */}
        <div ref={passportRef} className="space-y-8 bg-[#111111] p-1 -m-1 rounded-3xl">
          {/* Passport Visual Identification */}
          <motion.div
             initial={{ opacity: 0, y: 20 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ delay: 0.1 }}
             className="w-full print:break-inside-avoid"
          >
             <PassportVisual data={data} />
          </motion.div>

          {/* Main Analytics Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-neutral-950 border border-neutral-800 rounded-3xl overflow-hidden shadow-2xl shadow-orange-500/5 print:shadow-none print:border-neutral-500"
          >
          <div className="p-6 md:p-8 border-b border-neutral-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-neutral-900/40">
            <div>
               <h2 className="text-2xl md:text-3xl font-display font-bold text-white mb-2">On-Chain Analytics</h2>
               <p className="text-sm text-neutral-500">In-depth breakdown of business reliability heuristics.</p>
            </div>
            <div className="flex gap-4 shrink-0">
               <ScoreCard score={aiAnalysis.reliabilityScore} label="Reliability Score" size="lg" />
            </div>
          </div>

          <div className="p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Column: Data & Radar */}
            <div className="lg:col-span-5 space-y-8">
              <div>
                <h3 className="text-sm font-medium text-neutral-500 uppercase tracking-wider mb-4">Activity Metrics</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-neutral-900 rounded-xl border border-neutral-800">
                    <div className="text-neutral-400 text-xs mb-1">Total Transactions</div>
                    <div className="text-xl font-mono text-white">{blockchainData.tx_count.toLocaleString()}</div>
                  </div>
                  <div className="p-4 bg-neutral-900 rounded-xl border border-neutral-800">
                    <div className="text-neutral-400 text-xs mb-1">Tx Frequency</div>
                    <div className="text-xl font-mono text-white">{blockchainData.payment_frequency}/mo</div>
                  </div>
                  {blockchainData.isLightning && (
                    <>
                      <div className="p-4 bg-neutral-900 rounded-xl border border-neutral-800">
                        <div className="text-neutral-400 text-xs mb-1">Lightning Channels</div>
                        <div className="text-xl font-mono text-white">{blockchainData.lightning_channels}</div>
                      </div>
                      <div className="p-4 bg-neutral-900 rounded-xl border border-neutral-800">
                        <div className="text-neutral-400 text-xs mb-1">Node Uptime</div>
                        <div className="text-xl font-mono text-white">{blockchainData.uptime_percent}%</div>
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-medium text-neutral-500 uppercase tracking-wider mb-2">Category Breakdown</h3>
                <div className="bg-neutral-900/30 rounded-xl border border-neutral-800 p-2">
                   <MetricsRadar categories={aiAnalysis.categories} />
                </div>
              </div>
            </div>

            {/* Right Column: AI Insights */}
            <div className="lg:col-span-7">
              <InsightsPanel analysis={aiAnalysis} />
            </div>

            {/* Full Width Bottom: Peer Attestations */}
            <div className="lg:col-span-12 pt-6 mt-4 border-t border-neutral-800/50">
               <PeerAttestations address={address} />
            </div>

          </div>
        </motion.div>
        </div>
      </div>

      {/* Sidebar: Recently Viewed */}
      <AnimatePresence>
        {pastViews.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full lg:w-72 shrink-0 print:hidden"
          >
            <div className="bg-neutral-900/30 border border-neutral-800/50 rounded-3xl p-5 sticky top-24">
              <div className="flex items-center gap-2 mb-4">
                <History className="w-4 h-4 text-neutral-400" />
                <h3 className="text-sm font-medium text-neutral-300 uppercase tracking-wider">Recently Viewed</h3>
              </div>
              <div className="space-y-3">
                {pastViews.map((item) => (
                  <button
                    key={item.address}
                    onClick={() => onSelectHistory?.(item)}
                    className="w-full text-left p-3 rounded-xl bg-neutral-900 border border-neutral-800 hover:border-orange-500/50 transition-colors group flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between">
                       <span className="font-mono text-xs text-neutral-400 truncate pr-2" title={item.address}>
                         {item.address.length > 15 ? `${item.address.slice(0, 8)}...${item.address.slice(-6)}` : item.address}
                       </span>
                       <ScoreCard score={item.aiAnalysis.reliabilityScore} label="" size="sm" className="p-1 h-8 w-8 min-h-0 bg-transparent shrink-0" />
                    </div>
                    <div className="flex items-center text-xs font-medium text-orange-500/80 group-hover:text-orange-500 transition-colors">
                      View Passport <ChevronRight className="w-3 h-3 ml-1" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
