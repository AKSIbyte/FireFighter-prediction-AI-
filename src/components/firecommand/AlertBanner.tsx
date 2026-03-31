import React from 'react';
import { Alert } from '@/types/firecommand';
import { X, AlertTriangle } from 'lucide-react';

interface AlertBannerProps {
  alert: Alert;
  onDismiss: () => void;
}

export function AlertBanner({ alert, onDismiss }: AlertBannerProps) {
  return (
    <div className="alert-banner-slide fixed top-0 left-0 right-0 z-50">
      <div
        className="w-full py-3 px-6 flex items-center justify-between"
        style={{
          background: 'linear-gradient(90deg, rgba(239,68,68,0.15) 0%, rgba(239,68,68,0.08) 50%, rgba(239,68,68,0.15) 100%)',
          borderBottom: '2px solid rgba(239,68,68,0.6)',
          boxShadow: '0 4px 40px rgba(239,68,68,0.3)',
        }}
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-red-500/20 border border-red-500/50 flex items-center justify-center animate-pulse">
            <AlertTriangle className="w-4 h-4 text-red-400" />
          </div>
          <div>
            <div className="text-red-400 text-xs font-mono font-bold tracking-widest uppercase">
              ⚠ Critical Alert — {alert.timestamp.toLocaleTimeString()}
            </div>
            <div className="text-white font-bold text-sm" style={{ fontFamily: 'Syne, sans-serif' }}>
              {alert.message}
            </div>
          </div>
        </div>
        <button
          onClick={onDismiss}
          className="flex items-center gap-1.5 text-xs font-mono text-gray-400 hover:text-white transition-colors px-3 py-1.5 rounded border border-gray-600/30 hover:border-gray-400/50"
        >
          <X className="w-3 h-3" />
          DISMISS
        </button>
      </div>
    </div>
  );
}
