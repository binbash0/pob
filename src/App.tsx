import React, { useState } from 'react';
import InputScreen from './components/InputScreen';
import Dashboard from './components/Dashboard';
import type { PoBData, APIResponse } from './types';
import { Network } from 'lucide-react';

export default function App() {
  const [loading, setLoading] = useState(false);
  const [completionTime, setCompletionTime] = useState<string | null>(null);
  const [data, setData] = useState<PoBData | null>(null);
  const [history, setHistory] = useState<PoBData[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (address: string) => {
    setLoading(true);
    setCompletionTime(null);
    setError(null);
    const startTime = Date.now();
    try {
      const res = await fetch('/api/generate-pob', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address })
      });
      
      let result;
      const contentType = res.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
         result = await res.json() as APIResponse;
      } else {
         const text = await res.text();
         throw new Error(`Server returned non-JSON response (${res.status}). This often happens if backend Serverless Functions are not deployed properly on Vercel.`);
      }

      if (!res.ok || !result.success) {
        throw new Error(result.error || 'Failed to generate passport');
      }
      
      if (result.data) {
        const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
        setLoading(false);
        setCompletionTime(elapsed);
        
        setTimeout(() => {
          setData(result.data!);
          setHistory(prev => {
            const filtered = prev.filter(item => item.address !== result.data!.address);
            return [result.data!, ...filtered].slice(0, 4);
          });
          setCompletionTime(null);
        }, 1500);
      } else {
        throw new Error('Invalid response structure');
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred');
      setLoading(false);
      setCompletionTime(null);
    }
  };

  const reset = () => {
    setData(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-50 font-sans selection:bg-orange-500/30">
      {/* Top Banner */}
      <header className="border-b border-neutral-800 bg-neutral-900/50 backdrop-blur sticky top-0 z-50 print:hidden">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-display font-medium text-lg">
            <Network className="w-5 h-5 text-orange-500" />
            PoB Network
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main>
        {error && (
          <div className="max-w-md mx-auto mt-8 p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-center">
            {error}
          </div>
        )}

        {!data ? (
          <InputScreen onGenerate={handleGenerate} isLoading={loading} completionTime={completionTime} />
        ) : (
          <Dashboard data={data} onReset={reset} history={history} onSelectHistory={setData} />
        )}
      </main>
    </div>
  );
}

