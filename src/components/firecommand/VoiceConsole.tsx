import React, { useEffect, useRef } from 'react';
import { Mic, MicOff, Cpu, Circle } from 'lucide-react';
import { VoiceState } from '@/types/firecommand';

interface VoiceConsoleProps {
  voiceState: VoiceState;
  onStartListening: () => void;
  onStopListening: () => void;
  gestureStatus: 'none' | 'waiting' | 'nod' | 'shake';
  awaitingConfirmation: boolean;
}

function TypingText({ text, isTyping }: { text: string; isTyping: boolean }) {
  return (
    <span>
      {text}
      {isTyping && <span className="typing-cursor">▋</span>}
    </span>
  );
}

export function VoiceConsole({
  voiceState,
  onStartListening,
  onStopListening,
  gestureStatus,
  awaitingConfirmation,
}: VoiceConsoleProps) {
  const { status, transcript, aiResponse, isTyping } = voiceState;
  const responseRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (responseRef.current) {
      responseRef.current.scrollTop = responseRef.current.scrollHeight;
    }
  }, [aiResponse]);

  const micActive = status === 'listening';
  const isProcessing = status === 'processing';

  return (
    <div className="h-full flex items-stretch gap-3 p-3">
      {/* Mic button */}
      <div className="flex flex-col items-center justify-center gap-2 flex-shrink-0">
        <button
          onClick={micActive ? onStopListening : onStartListening}
          disabled={isProcessing}
          className={`relative w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300 ${
            micActive
              ? 'bg-red-500/20 border-2 border-red-500 shadow-lg shadow-red-500/30'
              : isProcessing
              ? 'bg-yellow-500/20 border-2 border-yellow-500/50 opacity-70 cursor-not-allowed'
              : 'bg-cyan-500/10 border-2 border-cyan-500/40 hover:bg-cyan-500/20 hover:border-cyan-500'
          }`}
        >
          {micActive ? (
            <Mic className="w-6 h-6 text-red-400" />
          ) : (
            <Mic className="w-6 h-6 text-cyan-400" />
          )}
          {micActive && (
            <div className="absolute inset-0 rounded-full border-2 border-red-400/30 animate-ping" />
          )}
        </button>
        <div
          className={`text-xs font-mono text-center ${
            micActive ? 'text-red-400' : isProcessing ? 'text-yellow-400' : 'text-gray-500'
          }`}
          style={{ fontSize: '9px' }}
        >
          {micActive ? 'LISTENING' : isProcessing ? 'PROCESSING' : 'IDLE'}
        </div>
      </div>

      {/* Transcript area */}
      <div className="flex-1 flex flex-col gap-1 min-w-0">
        {transcript && (
          <div className="text-xs font-mono">
            <span className="text-gray-500">YOU: </span>
            <span className="text-gray-300 italic">"{transcript}"</span>
          </div>
        )}
        <div ref={responseRef} className="flex-1 overflow-hidden">
          {aiResponse ? (
            <div className="text-xs leading-relaxed" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              <span className="text-cyan-400 font-mono font-bold">AI: </span>
              <span className="text-gray-200">
                <TypingText text={aiResponse} isTyping={isTyping} />
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2 h-full">
              <Cpu className="w-3 h-3 text-gray-600" />
              <span className="text-gray-600 text-xs font-mono italic">
                Press mic to activate voice command...
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Gesture status */}
      <div className="flex flex-col items-center justify-center gap-1 flex-shrink-0 pl-2 border-l border-white/5">
        <div
          className={`w-10 h-10 rounded-full flex items-center justify-center border ${
            gestureStatus === 'waiting'
              ? 'border-yellow-500/50 bg-yellow-500/10 animate-pulse'
              : gestureStatus === 'nod'
              ? 'border-green-500/50 bg-green-500/10'
              : gestureStatus === 'shake'
              ? 'border-red-500/50 bg-red-500/10'
              : 'border-gray-600/30 bg-transparent'
          }`}
        >
          <span className="text-sm">
            {gestureStatus === 'waiting' ? '👀' : gestureStatus === 'nod' ? '✅' : gestureStatus === 'shake' ? '❌' : '🎭'}
          </span>
        </div>
        <div className="text-xs font-mono text-gray-600 text-center" style={{ fontSize: '9px' }}>
          {gestureStatus === 'waiting' ? 'AWAITING' : gestureStatus === 'nod' ? 'NOD ✓' : gestureStatus === 'shake' ? 'SHAKE ✗' : 'GESTURE'}
        </div>
        {awaitingConfirmation && (
          <div className="text-yellow-400 text-xs font-mono text-center animate-pulse" style={{ fontSize: '8px' }}>
            CONFIRM?
          </div>
        )}
      </div>
    </div>
  );
}
