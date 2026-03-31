import React from 'react';
import { BuildingState, Teammate, Alert } from '@/types/firecommand';
import { AlertTriangle, Flame, User, Timer, Brain } from 'lucide-react';

interface TacticalStatusProps {
  state: BuildingState;
}

function getStatusColor(status: Teammate['status']) {
  switch (status) {
    case 'active': return 'text-green-400';
    case 'distress': return 'text-red-400';
    case 'evacuated': return 'text-cyan-400';
    default: return 'text-gray-400';
  }
}

function getStatusBg(status: Teammate['status']) {
  switch (status) {
    case 'active': return 'bg-green-400/10 border-green-400/30';
    case 'distress': return 'bg-red-400/10 border-red-400/40 animate-pulse';
    case 'evacuated': return 'bg-cyan-400/10 border-cyan-400/30';
    default: return 'bg-gray-400/10 border-gray-400/30';
  }
}

function OxygenBar({ value }: { value: number }) {
  const color = value > 50 ? '#22c55e' : value > 25 ? '#eab308' : '#ef4444';
  return (
    <div className="w-full bg-gray-800 rounded-full h-1.5 mt-1">
      <div
        className="h-1.5 rounded-full transition-all duration-1000"
        style={{ width: `${value}%`, background: color, boxShadow: `0 0 6px ${color}50` }}
      />
    </div>
  );
}

function AlertSeverityBadge({ severity }: { severity: Alert['severity'] }) {
  const map = {
    low: 'text-gray-400 bg-gray-400/10 border-gray-400/20',
    medium: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',
    high: 'text-orange-400 bg-orange-400/10 border-orange-400/20',
    critical: 'text-red-400 bg-red-400/10 border-red-400/30',
  };
  return (
    <span className={`text-xs font-mono font-bold px-1.5 py-0.5 rounded border ${map[severity]}`}>
      {severity.toUpperCase()}
    </span>
  );
}

export function TacticalStatus({ state }: TacticalStatusProps) {
  const currentRoom = state.rooms.find(r => r.id === state.firefighter.roomId);
  const activeAlerts = state.alerts.filter(a => !a.dismissed).slice(-5).reverse();
  const spreadMin = Math.floor(state.fireSpreadTimer / 60);
  const spreadSec = state.fireSpreadTimer % 60;

  return (
    <div className="h-full flex flex-col gap-3 p-4 overflow-y-auto">
      <h2 className="text-cyan-400 text-sm font-bold tracking-widest uppercase flex-shrink-0" style={{ fontFamily: 'Syne, sans-serif' }}>
        Tactical Status
      </h2>

      {/* Current room hazard */}
      {currentRoom && (
        <div className="flex-shrink-0 rounded-lg p-3 bg-[rgba(255,255,255,0.03)] border border-cyan-500/20">
          <div className="text-xs font-mono text-gray-500 uppercase tracking-wider mb-2">Current Position</div>
          <div className="flex items-center justify-between mb-2">
            <div>
              <span className="text-white font-bold font-mono">Room {currentRoom.id}</span>
              <span className="text-gray-400 text-xs font-mono ml-2">{currentRoom.name}</span>
            </div>
            <span
              className={`text-xs font-bold px-2 py-0.5 rounded font-mono ${
                currentRoom.hazardLevel === 'critical'
                  ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                  : currentRoom.hazardLevel === 'danger'
                  ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
                  : currentRoom.hazardLevel === 'caution'
                  ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                  : 'bg-green-500/20 text-green-400 border border-green-500/30'
              }`}
            >
              {currentRoom.hazardLevel.toUpperCase()}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="text-center p-1.5 rounded bg-[rgba(255,255,255,0.03)] border border-white/5">
              <div className="text-gray-500 text-xs font-mono">CO</div>
              <div
                className="font-mono font-bold text-sm"
                style={{ color: currentRoom.sensors.co > 500 ? '#ef4444' : currentRoom.sensors.co > 300 ? '#f97316' : '#22c55e' }}
              >
                {currentRoom.sensors.co}
              </div>
              <div className="text-gray-600 text-xs font-mono">ppm</div>
            </div>
            <div className="text-center p-1.5 rounded bg-[rgba(255,255,255,0.03)] border border-white/5">
              <div className="text-gray-500 text-xs font-mono">TEMP</div>
              <div
                className="font-mono font-bold text-sm"
                style={{ color: currentRoom.sensors.temp > 400 ? '#ef4444' : currentRoom.sensors.temp > 200 ? '#f97316' : '#22c55e' }}
              >
                {currentRoom.sensors.temp}
              </div>
              <div className="text-gray-600 text-xs font-mono">°F</div>
            </div>
            <div className="text-center p-1.5 rounded bg-[rgba(255,255,255,0.03)] border border-white/5">
              <div className="text-gray-500 text-xs font-mono">SMOKE</div>
              <div
                className="font-mono font-bold text-sm"
                style={{ color: currentRoom.sensors.smoke > 60 ? '#ef4444' : currentRoom.sensors.smoke > 30 ? '#f97316' : '#22c55e' }}
              >
                {currentRoom.sensors.smoke}%
              </div>
              <div className="text-gray-600 text-xs font-mono">vis</div>
            </div>
          </div>
        </div>
      )}

      {/* Teammate cards */}
      <div className="flex-shrink-0">
        <div className="text-xs font-mono text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2">
          <User className="w-3 h-3" />
          Team Status
        </div>
        <div className="flex flex-col gap-2">
          {state.teammates.map(tm => (
            <div
              key={tm.id}
              className={`rounded-lg p-2.5 border ${getStatusBg(tm.status)}`}
            >
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <div
                    className="w-2 h-2 rounded-full"
                    style={{ background: tm.status === 'distress' ? '#ef4444' : tm.status === 'active' ? '#22c55e' : '#06b6d4' }}
                  />
                  <span className="text-white font-mono text-sm font-bold">{tm.name}</span>
                  <span className="text-gray-500 text-xs font-mono">Rm {tm.roomId}</span>
                </div>
                <span className={`text-xs font-mono font-bold ${getStatusColor(tm.status)}`}>
                  {tm.status.toUpperCase()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400 text-xs font-mono">O₂: {tm.oxygen}%</span>
              </div>
              <OxygenBar value={tm.oxygen} />
            </div>
          ))}
        </div>
      </div>

      {/* Fire spread countdown */}
      <div className="flex-shrink-0 rounded-lg p-3 bg-[rgba(239,68,68,0.05)] border border-red-500/20">
        <div className="flex items-center gap-2 mb-1">
          <Flame className="w-3 h-3 text-red-400" />
          <span className="text-red-400 text-xs font-mono uppercase tracking-wider">Fire Spread Prediction</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-gray-300 text-xs font-mono">
            Fire reaches Room {state.nextSpreadTarget} in
          </span>
          <div className="flex items-center gap-1">
            <Timer className="w-3 h-3 text-red-400" />
            <span className="text-red-400 font-mono font-bold">
              ~{spreadMin}:{String(spreadSec).padStart(2, '0')}
            </span>
          </div>
        </div>
      </div>

      {/* AI Recommendation */}
      <div className="flex-shrink-0 rounded-lg p-3 bg-[rgba(6,182,212,0.05)] border border-cyan-500/30">
        <div className="flex items-center gap-2 mb-2">
          <Brain className="w-3 h-3 text-cyan-400" />
          <span className="text-cyan-400 text-xs font-mono uppercase tracking-wider">AI Recommendation</span>
        </div>
        <p className="text-gray-200 text-xs leading-relaxed" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
          {state.aiRecommendation}
        </p>
      </div>

      {/* Active alerts */}
      {activeAlerts.length > 0 && (
        <div className="flex-shrink-0">
          <div className="text-xs font-mono text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2">
            <AlertTriangle className="w-3 h-3" />
            Active Alerts ({activeAlerts.length})
          </div>
          <div className="flex flex-col gap-1.5">
            {activeAlerts.map(alert => (
              <div
                key={alert.id}
                className={`rounded-lg p-2 border ${
                  alert.severity === 'critical'
                    ? 'bg-red-500/5 border-red-500/20'
                    : alert.severity === 'high'
                    ? 'bg-orange-500/5 border-orange-500/20'
                    : 'bg-yellow-500/5 border-yellow-500/20'
                }`}
              >
                <div className="flex items-center gap-2 mb-0.5">
                  <AlertSeverityBadge severity={alert.severity} />
                  <span className="text-gray-500 text-xs font-mono">
                    {alert.timestamp.toLocaleTimeString()}
                  </span>
                </div>
                <p className="text-gray-300 text-xs font-mono leading-snug">{alert.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
