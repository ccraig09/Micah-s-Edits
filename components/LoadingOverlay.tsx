import React from 'react';
import { Loader2, Zap, Layers } from 'lucide-react';

interface LoadingOverlayProps {
  message: string;
}

export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({ message }) => {
  return (
    <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-md z-50 flex flex-col items-center justify-center p-4 text-white">
      <div className="relative">
        <div className="absolute inset-0 animate-pulse opacity-20">
             <Zap className="w-20 h-20 text-indigo-400 fill-indigo-400" />
        </div>
        <Loader2 className="w-20 h-20 text-indigo-500 animate-spin relative z-10" />
      </div>
      <h3 className="mt-8 text-2xl font-bold text-white tracking-tight animate-pulse">
        Manifesting Reality
      </h3>
      <p className="mt-3 text-slate-400 text-center max-w-md font-mono text-sm">
        {message}
      </p>
      <div className="mt-10 flex items-center gap-2 text-xs text-slate-500 uppercase tracking-widest">
        <Layers size={14} />
        <span>Powered by Google Veo</span>
      </div>
    </div>
  );
};