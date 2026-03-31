import React, { useEffect, useState } from 'react';
import { Shield, ShieldAlert, Wifi, WifiOff, Clock } from 'lucide-react';

interface TopBarProps {
  incidentId: string;
  missionStartTime: Date;
  feedCompromised: boolean;
  onToggleFeed: () => void;
}

export function TopBar({ incidentId, missionStartTime, feedCompromised, onToggleFeed }: TopBarProps) {
  const [elapsed, setElapsed] = useState('00:00:00');

  useEffect(() => {
    const interval = setInterval(() => {
      const diff = Math.floor((Date.now() - missionStartTime.getTime()) / 1000);
      const h = String(Math.floor(diff / 3600)).padStart(2, '0');
      const m = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
      const s = String(diff % 60).padStart(2, '0');
      setElapsed(`${h}:${m}:${s}`);
    }, 1000);
    return () => clearInterval(interval);
  }, [missionStartTime]);

  return (
    <div className="hud-topbar flex items-center justify-between px-6 py-3 border-b border-cyan-500/20 bg-[rgba(13,17,23,0.95)] backdrop-blur-xl">
      {/* Left: App name */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center shadow-lg shadow-red-500/30">
            <span className="text-white text-xs font-bold">🔥</span>
          </div>
          <div>
            <div className="text-cyan-400 font-bold tracking-widest text-sm" style={{ fontFamily: 'Syne, sans-serif' }}>
              FIRECOMMAND AI
            </div>
            <div className="text-gray-500 text-xs font-mono">FIELD ASSISTANT v2.4.1</div>
          </div>
        </div>
        <div className="h-8 w-px bg-cyan-500/20" />
        <div>
          <div className="text-gray-500 text-xs font-mono">INCIDENT ID</div>
          <div className="text-cyan-300 text-sm font-mono font-bold tracking-wider">{incidentId}</div>
        </div>
      </div>

      {/* Center: Timer */}
      <div className="flex items-center gap-2 bg-[rgba(255,255,255,0.03)] border border-cyan-500/20 rounded-lg px-4 py-2">
        <Clock className="w-4 h-4 text-cyan-400" />
        <div>
          <div className="text-gray-500 text-xs font-mono">MISSION TIME</div>
          <div className="text-white text-lg font-mono font-bold tracking-widest tabular-nums">{elapsed}</div>
        </div>
      </div>

      {/* Right: Status indicators */}
      <div className="flex items-center gap-3">
        {/* Connection */}
        <div className="flex items-center gap-2 bg-[rgba(255,255,255,0.03)] border border-cyan-500/20 rounded-lg px-3 py-2">
          <Wifi className="w-4 h-4 text-green-400" />
          <div>
            <div className="text-gray-500 text-xs font-mono">UPLINK</div>
            <div className="text-green-400 text-xs font-mono font-bold">LIVE</div>
          </div>
        </div>

        {/* Feed integrity toggle */}
        <button
          onClick={onToggleFeed}
          className={`flex items-center gap-2 rounded-lg px-3 py-2 border transition-all duration-300 ${
            feedCompromised
              ? 'bg-red-500/10 border-red-500/40 shadow-lg shadow-red-500/20 animate-pulse'
              : 'bg-[rgba(255,255,255,0.03)] border-cyan-500/20'
          }`}
        >
          {feedCompromised ? (
            <>
              <ShieldAlert className="w-4 h-4 text-red-400" />
              <div>
                <div className="text-gray-500 text-xs font-mono">FEED STATUS</div>
                <div className="text-red-400 text-xs font-mono font-bold">COMPROMISED</div>
              </div>
            </>
          ) : (
            <>
              <Shield className="w-4 h-4 text-cyan-400" />
              <div>
                <div className="text-gray-500 text-xs font-mono">FEED STATUS</div>
                <div className="text-cyan-400 text-xs font-mono font-bold">VERIFIED</div>
              </div>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
