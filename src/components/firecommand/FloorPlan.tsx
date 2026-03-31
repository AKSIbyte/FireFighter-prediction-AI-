import React from 'react';
import { Room, FirefighterPosition, Teammate, HazardLevel } from '@/types/firecommand';
import { Thermometer, Wind, Eye } from 'lucide-react';

interface FloorPlanProps {
  rooms: Room[];
  firefighter: FirefighterPosition;
  teammates: Teammate[];
  recommendedPath: string[];
  highlightedRoomId?: string;
}

const HAZARD_COLORS: Record<HazardLevel, { bg: string; border: string; glow: string; text: string }> = {
  safe: {
    bg: 'rgba(34, 197, 94, 0.1)',
    border: 'rgba(34, 197, 94, 0.4)',
    glow: '0 0 12px rgba(34, 197, 94, 0.3)',
    text: '#22c55e',
  },
  caution: {
    bg: 'rgba(234, 179, 8, 0.1)',
    border: 'rgba(234, 179, 8, 0.4)',
    glow: '0 0 12px rgba(234, 179, 8, 0.3)',
    text: '#eab308',
  },
  danger: {
    bg: 'rgba(249, 115, 22, 0.12)',
    border: 'rgba(249, 115, 22, 0.5)',
    glow: '0 0 16px rgba(249, 115, 22, 0.4)',
    text: '#f97316',
  },
  critical: {
    bg: 'rgba(239, 68, 68, 0.15)',
    border: 'rgba(239, 68, 68, 0.6)',
    glow: '0 0 20px rgba(239, 68, 68, 0.5)',
    text: '#ef4444',
  },
};

const GRID_COLS = 4;
const GRID_ROWS = 4;

export function FloorPlan({ rooms, firefighter, teammates, recommendedPath, highlightedRoomId }: FloorPlanProps) {
  const grid: (Room | null)[][] = Array.from({ length: GRID_ROWS }, () => Array(GRID_COLS).fill(null));

  rooms.forEach(room => {
    if (room.row < GRID_ROWS && room.col < GRID_COLS) {
      grid[room.row][room.col] = room;
    }
  });

  return (
    <div className="h-full flex flex-col gap-3 p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-cyan-400 text-sm font-bold tracking-widest uppercase" style={{ fontFamily: 'Syne, sans-serif' }}>
          Live Floor Plan
        </h2>
        <div className="flex items-center gap-3 text-xs font-mono">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#38bdf8] inline-block" />
            <span className="text-gray-400">You</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-orange-400 inline-block" />
            <span className="text-gray-400">Team</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-cyan-400/40 inline-block" />
            <span className="text-gray-400">Route</span>
          </span>
        </div>
      </div>

      {/* Floor label */}
      <div className="text-xs font-mono text-gray-500 tracking-widest uppercase">Floor 2 — Structure Alpha</div>

      {/* Grid */}
      <div className="flex-1 grid gap-2" style={{ gridTemplateColumns: `repeat(${GRID_COLS}, 1fr)`, gridTemplateRows: `repeat(${GRID_ROWS}, 1fr)` }}>
        {grid.flat().map((room, idx) => {
          if (!room) return <div key={idx} className="rounded-lg bg-transparent" />;

          const colors = HAZARD_COLORS[room.hazardLevel];
          const isFFHere = firefighter.roomId === room.id;
          const teammatesHere = teammates.filter(t => t.roomId === room.id);
          const isOnPath = recommendedPath.includes(room.id);
          const isHighlighted = highlightedRoomId === room.id;
          const isCritical = room.hazardLevel === 'critical';

          return (
            <div
              key={room.id}
              className={`relative rounded-lg p-2 flex flex-col justify-between transition-all duration-500 ${
                isCritical ? 'room-critical-pulse' : ''
              } ${isHighlighted ? 'ring-2 ring-red-400' : ''}`}
              style={{
                background: colors.bg,
                border: `1px solid ${isOnPath ? 'rgba(6, 182, 212, 0.5)' : colors.border}`,
                boxShadow: isHighlighted
                  ? '0 0 30px rgba(239,68,68,0.6)'
                  : isCritical
                  ? colors.glow
                  : isOnPath
                  ? '0 0 10px rgba(6,182,212,0.2)'
                  : 'none',
              }}
            >
              {/* Path indicator */}
              {isOnPath && !isFFHere && (
                <div
                  className="absolute inset-0 rounded-lg pointer-events-none"
                  style={{ border: '1px dashed rgba(6,182,212,0.4)' }}
                />
              )}

              {/* Room ID */}
              <div className="flex items-start justify-between">
                <span
                  className="text-xs font-mono font-bold"
                  style={{ color: colors.text, fontSize: '10px' }}
                >
                  {room.id}
                </span>
                {room.onFire && (
                  <span className="text-orange-400 text-xs animate-bounce">🔥</span>
                )}
              </div>

              {/* Room name */}
              <div
                className="text-center text-gray-300 font-medium leading-tight"
                style={{ fontSize: '9px', fontFamily: 'JetBrains Mono, monospace' }}
              >
                {room.name}
              </div>

              {/* Sensor badges */}
              <div className="flex items-center justify-between gap-1">
                <div className="flex items-center gap-0.5">
                  <Wind style={{ width: '8px', height: '8px', color: '#94a3b8' }} />
                  <span style={{ fontSize: '8px', color: '#94a3b8', fontFamily: 'monospace' }}>
                    {room.sensors.co > 999 ? '999+' : room.sensors.co}
                  </span>
                </div>
                <div className="flex items-center gap-0.5">
                  <Thermometer style={{ width: '8px', height: '8px', color: '#94a3b8' }} />
                  <span style={{ fontSize: '8px', color: '#94a3b8', fontFamily: 'monospace' }}>
                    {room.sensors.temp}°
                  </span>
                </div>
                <div className="flex items-center gap-0.5">
                  <Eye style={{ width: '8px', height: '8px', color: '#94a3b8' }} />
                  <span style={{ fontSize: '8px', color: '#94a3b8', fontFamily: 'monospace' }}>
                    {room.sensors.smoke}%
                  </span>
                </div>
              </div>

              {/* People dots */}
              {(isFFHere || teammatesHere.length > 0) && (
                <div className="absolute top-1 right-1 flex gap-1">
                  {isFFHere && (
                    <div className="firefighter-dot w-3 h-3 rounded-full bg-[#38bdf8] flex-shrink-0" style={{ boxShadow: '0 0 8px #38bdf8' }} />
                  )}
                  {teammatesHere.map(tm => (
                    <div key={tm.id} className="relative">
                      <div
                        className="w-3 h-3 rounded-full bg-orange-400 flex-shrink-0"
                        style={{ boxShadow: '0 0 6px rgba(251,146,60,0.6)' }}
                      />
                      <div
                        className="absolute -bottom-3 left-1/2 -translate-x-1/2 text-orange-300 font-mono whitespace-nowrap"
                        style={{ fontSize: '7px' }}
                      >
                        {tm.name}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Hazard level bar */}
              <div
                className="absolute bottom-0 left-0 right-0 h-0.5 rounded-b-lg"
                style={{ background: colors.text, opacity: 0.6 }}
              />
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center justify-between px-1 pt-1">
        {(['safe', 'caution', 'danger', 'critical'] as HazardLevel[]).map(level => (
          <div key={level} className="flex items-center gap-1">
            <div
              className="w-2 h-2 rounded-sm"
              style={{ background: HAZARD_COLORS[level].text }}
            />
            <span className="text-gray-500 uppercase font-mono" style={{ fontSize: '9px' }}>
              {level}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
