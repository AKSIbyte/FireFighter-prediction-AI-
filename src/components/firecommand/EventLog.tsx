import React, { useRef, useEffect } from 'react';
import { EventLogEntry } from '@/types/firecommand';
import { ChevronDown, ChevronUp, Terminal } from 'lucide-react';

interface EventLogProps {
  entries: EventLogEntry[];
  isExpanded: boolean;
  onToggle: () => void;
}

function getEntryColor(type: EventLogEntry['type']) {
  switch (type) {
    case 'alert': return 'text-red-400';
    case 'ai': return 'text-cyan-400';
    case 'voice': return 'text-purple-400';
    case 'sensor': return 'text-yellow-400/70';
    case 'gesture': return 'text-green-400';
    default: return 'text-gray-400';
  }
}

function getEntryPrefix(type: EventLogEntry['type']) {
  switch (type) {
    case 'alert': return '[ALERT]';
    case 'ai': return '[AI]';
    case 'voice': return '[VOICE]';
    case 'sensor': return '[SENSOR]';
    case 'gesture': return '[GESTURE]';
    default: return '[SYS]';
  }
}

export function EventLog({ entries, isExpanded, onToggle }: EventLogProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current && isExpanded) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [entries, isExpanded]);

  return (
    <div
      className="border-t border-cyan-500/10 bg-[rgba(13,17,23,0.95)] transition-all duration-300"
      style={{ height: isExpanded ? '200px' : '40px', overflow: 'hidden' }}
    >
      {/* Header */}
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between px-4 py-2 hover:bg-white/2 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Terminal className="w-3 h-3 text-cyan-500" />
          <span className="text-cyan-500 text-xs font-mono uppercase tracking-wider">
            Mission Event Log
          </span>
          <span className="text-gray-600 text-xs font-mono">({entries.length} entries)</span>
        </div>
        {isExpanded ? (
          <ChevronDown className="w-3 h-3 text-gray-500" />
        ) : (
          <ChevronUp className="w-3 h-3 text-gray-500" />
        )}
      </button>

      {/* Log entries */}
      {isExpanded && (
        <div
          ref={scrollRef}
          className="h-[160px] overflow-y-auto px-4 pb-3 space-y-0.5"
          style={{ scrollbarWidth: 'thin', scrollbarColor: '#06b6d430 transparent' }}
        >
          {[...entries].reverse().map(entry => (
            <div key={entry.id} className="flex items-start gap-2 leading-tight">
              <span className="text-gray-600 font-mono flex-shrink-0" style={{ fontSize: '10px' }}>
                {entry.timestamp.toLocaleTimeString()}
              </span>
              <span
                className={`font-mono font-bold flex-shrink-0 ${getEntryColor(entry.type)}`}
                style={{ fontSize: '10px' }}
              >
                {getEntryPrefix(entry.type)}
              </span>
              <span className="text-gray-300 font-mono" style={{ fontSize: '10px' }}>
                {entry.message}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
