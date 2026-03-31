import React, { useState, useEffect, useRef, useCallback } from 'react';
import { TopBar } from './firecommand/TopBar';
import { FloorPlan } from './firecommand/FloorPlan';
import { TacticalStatus } from './firecommand/TacticalStatus';
import { VoiceConsole } from './firecommand/VoiceConsole';
import { EventLog } from './firecommand/EventLog';
import { AlertBanner } from './firecommand/AlertBanner';
import { BuildingState, VoiceState, Alert as FireAlert, EventLogEntry } from '@/types/firecommand';
import { initializeBuildingState, updateBuildingState } from '@/lib/buildingSimulation';

// Extend Window for speech recognition
declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognitionInstance;
    webkitSpeechRecognition: new () => SpeechRecognitionInstance;
  }
}

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

interface SpeechRecognitionEvent {
  results: { [index: number]: { [index: number]: { transcript: string } } };
}

function generateId() {
  return Math.random().toString(36).substr(2, 9);
}

const AI_PROMPTS: string[] = [
  "Structural integrity of Room 107 is compromised. Recommend avoiding that sector. Your current path appears viable. Proceed with caution — smoke density increasing in corridor.",
  "CO levels in adjacent rooms are within survivable range. Maintain current heading toward Stairwell A. Teammate Martinez is 2 rooms ahead — link up if possible.",
  "Thermal imaging indicates fire spread will accelerate in approximately 3 minutes. Exit window narrowing. Prioritize evacuation over search.",
  "Rerouting recommended — Room 110 corridor now reporting 420ppm CO. Alternative path via Room 113 to Exit Hall shows clear conditions.",
  "All teammates accounted for. Oxygen levels critical for Chen. Recommend immediate rendezvous at Room 109 for combined evacuation.",
  "Warning — sensor feed integrity check failed. Operating on last verified data. Proceed with heightened caution.",
];

function getContextualAIResponse(transcript: string, state: BuildingState): string {
  const lower = transcript.toLowerCase();
  if (lower.includes('status') || lower.includes('situation')) {
    const fireRooms = state.rooms.filter(r => r.onFire).map(r => r.id).join(', ');
    return `Current situation: Fire active in Room(s) ${fireRooms}. ${state.teammates.filter(t => t.oxygen < 30).length} teammates in critical oxygen range. Recommended exit: Stairwell A via Room 109. Time to evacuate: ~${Math.floor(state.fireSpreadTimer / 60) + 2} minutes.`;
  }
  if (lower.includes('route') || lower.includes('path') || lower.includes('exit')) {
    return `Optimal exit route from Room ${state.firefighter.roomId}: Head toward Room 113 (Lobby), then proceed to Room 109 (Stairwell A). Avoid Rooms 104-108 — hazard levels critical. Estimated safe egress: 2 minutes 30 seconds.`;
  }
  if (lower.includes('teammate') || lower.includes('team') || lower.includes('partner')) {
    return state.teammates.map(tm => 
      `${tm.name}: Room ${tm.roomId}, O₂ at ${tm.oxygen}% — ${tm.status.toUpperCase()}`
    ).join('. ') + '. All team positions confirmed.';
  }
  if (lower.includes('fire') || lower.includes('spread')) {
    const fireRoom = state.rooms.find(r => r.onFire);
    return `Fire origin: Room ${state.fireOriginRoomId} (${fireRoom?.name}). Current spread: ${state.rooms.filter(r => r.onFire).length} room(s) affected. Next projected spread target: Room ${state.nextSpreadTarget} in ~${Math.floor(state.fireSpreadTimer / 60)}:${String(state.fireSpreadTimer % 60).padStart(2, '0')}.`;
  }
  if (lower.includes('oxygen') || lower.includes('air') || lower.includes('o2')) {
    return `Your oxygen pack at estimated 85% capacity. Teammate oxygen levels: ${state.teammates.map(t => `${t.name} ${t.oxygen}%`).join(', ')}. Recommend prioritizing ${state.teammates.sort((a, b) => a.oxygen - b.oxygen)[0].name} for immediate extraction.`;
  }
  if (lower.includes('dismiss') || lower.includes('clear') || lower.includes('acknowledge')) {
    return 'Alert acknowledged. Continuing tactical assessment. Stay alert — conditions remain volatile.';
  }
  return AI_PROMPTS[Math.floor(Math.random() * AI_PROMPTS.length)];
}

export default function FireCommandApp() {
  const [state, setState] = useState<BuildingState>(() => initializeBuildingState());
  const [voiceState, setVoiceState] = useState<VoiceState>({
    status: 'idle',
    transcript: '',
    aiResponse: '',
    isTyping: false,
  });
  const [activeAlertBanner, setActiveAlertBanner] = useState<FireAlert | null>(null);
  const [highlightedRoomId, setHighlightedRoomId] = useState<string | undefined>();
  const [eventLogExpanded, setEventLogExpanded] = useState(false);
  const [criticalFlash, setCriticalFlash] = useState(false);
  const [gestureStatus, setGestureStatus] = useState<'none' | 'waiting' | 'nod' | 'shake'>('none');
  const [awaitingConfirmation, setAwaitingConfirmation] = useState(false);
  const [panelsVisible, setPanelsVisible] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const typewriterRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const processedAlertIds = useRef<Set<string>>(new Set());

  // Panel entrance animation
  useEffect(() => {
    setTimeout(() => setPanelsVisible(true), 100);
  }, []);

  // Sensor simulation loop
  useEffect(() => {
    const interval = setInterval(() => {
      setState(prev => {
        const updates = updateBuildingState(prev);
        const newState = { ...prev, ...updates };

        // Check for new unprocessed alerts
        const newAlerts = (updates.alerts || []).filter(
          a => !processedAlertIds.current.has(a.id) && !a.dismissed
        );

        if (newAlerts.length > 0) {
          const latest = newAlerts[newAlerts.length - 1];
          processedAlertIds.current.add(latest.id);
          
          // Show banner
          setActiveAlertBanner(latest);
          setCriticalFlash(true);
          setTimeout(() => setCriticalFlash(false), 3000);

          // Highlight room
          if (latest.roomId) {
            setHighlightedRoomId(latest.roomId);
            setTimeout(() => setHighlightedRoomId(undefined), 5000);
          }

          // Speak alert
          if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(latest.message);
            utterance.rate = 1.1;
            utterance.pitch = 0.8;
            window.speechSynthesis.cancel();
            window.speechSynthesis.speak(utterance);
          }
        }

        return newState;
      });
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // Typewriter effect
  const typewriterEffect = useCallback((text: string) => {
    if (typewriterRef.current) clearTimeout(typewriterRef.current);
    
    setVoiceState(prev => ({ ...prev, aiResponse: '', isTyping: true }));
    
    let i = 0;
    const chars = text.split('');
    
    const type = () => {
      if (i < chars.length) {
        const current = chars.slice(0, i + 1).join('');
        setVoiceState(prev => ({ ...prev, aiResponse: current }));
        i++;
        typewriterRef.current = setTimeout(type, 18);
      } else {
        setVoiceState(prev => ({ ...prev, isTyping: false }));
      }
    };
    
    typewriterRef.current = setTimeout(type, 100);
  }, []);

  // Voice recognition
  const startListening = useCallback(() => {
    const SpeechRecognitionCtor = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognitionCtor) {
      // Simulate for demo
      setVoiceState(prev => ({ ...prev, status: 'listening' }));
      setTimeout(() => {
        const demo = 'What is the current status?';
        setVoiceState(prev => ({ ...prev, status: 'processing', transcript: demo }));
        
        setTimeout(() => {
          setState(current => {
            const response = getContextualAIResponse(demo, current);
            setVoiceState(prev => ({ ...prev, status: 'idle' }));
            typewriterEffect(response);
            
            if ('speechSynthesis' in window) {
              const utterance = new SpeechSynthesisUtterance(response);
              utterance.rate = 1.0;
              window.speechSynthesis.cancel();
              window.speechSynthesis.speak(utterance);
            }
            
            const newEntry: EventLogEntry = {
              id: generateId(),
              timestamp: new Date(),
              type: 'voice',
              message: `Command: "${demo}" → AI responded`,
            };
            
            return { ...current, eventLog: [...current.eventLog, newEntry].slice(-100) };
          });
        }, 1500);
      }, 2000);
      return;
    }

    try {
      const recognition = new SpeechRecognitionCtor();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';
      recognitionRef.current = recognition;

      setVoiceState(prev => ({ ...prev, status: 'listening' }));

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setVoiceState(prev => ({ ...prev, status: 'processing', transcript }));

        setTimeout(() => {
          setState(current => {
            const response = getContextualAIResponse(transcript, current);
            
            setVoiceState(prev => ({ ...prev, status: 'idle' }));
            typewriterEffect(response);

            if ('speechSynthesis' in window) {
              const utterance = new SpeechSynthesisUtterance(response);
              utterance.rate = 1.0;
              window.speechSynthesis.cancel();
              window.speechSynthesis.speak(utterance);
            }

            // Check if needs confirmation
            if (response.toLowerCase().includes('reroute') || response.toLowerCase().includes('recommend')) {
              setAwaitingConfirmation(true);
              setGestureStatus('waiting');
              // Simulate gesture after delay
              setTimeout(() => {
                const confirmed = Math.random() > 0.4;
                setGestureStatus(confirmed ? 'nod' : 'shake');
                setAwaitingConfirmation(false);
                setTimeout(() => setGestureStatus('none'), 2000);
              }, 4000);
            }

            const newEntry: EventLogEntry = {
              id: generateId(),
              timestamp: new Date(),
              type: 'voice',
              message: `Command: "${transcript}" → AI responded`,
            };
            
            const aiEntry: EventLogEntry = {
              id: generateId(),
              timestamp: new Date(),
              type: 'ai',
              message: response.substring(0, 80) + (response.length > 80 ? '...' : ''),
            };

            return { ...current, eventLog: [...current.eventLog, newEntry, aiEntry].slice(-100) };
          });
        }, 1200);
      };

      recognition.onerror = () => {
        setVoiceState(prev => ({ ...prev, status: 'idle' }));
      };

      recognition.onend = () => {
        if (voiceState.status === 'listening') {
          setVoiceState(prev => ({ ...prev, status: 'idle' }));
        }
      };

      recognition.start();
    } catch {
      setVoiceState(prev => ({ ...prev, status: 'idle' }));
    }
  }, [typewriterEffect, voiceState.status]);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setVoiceState(prev => ({ ...prev, status: 'idle' }));
  }, []);

  const dismissAlert = useCallback(() => {
    if (activeAlertBanner) {
      setState(prev => ({
        ...prev,
        alerts: prev.alerts.map(a =>
          a.id === activeAlertBanner.id ? { ...a, dismissed: true } : a
        ),
      }));
      setActiveAlertBanner(null);
      setCriticalFlash(false);
    }
  }, [activeAlertBanner]);

  const toggleFeed = useCallback(() => {
    setState(prev => {
      const compromised = !prev.feedCompromised;
      const newEntry: EventLogEntry = {
        id: generateId(),
        timestamp: new Date(),
        type: 'system',
        message: compromised
          ? 'WARNING: Sensor feed integrity check failed. Operating on last verified data.'
          : 'Feed integrity restored. Sensor data verified.',
      };
      
      if (compromised && 'speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(
          'Warning — sensor feed integrity check failed. Operating on last verified data.'
        );
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utterance);
      }
      
      return {
        ...prev,
        feedCompromised: compromised,
        aiRecommendation: compromised
          ? 'Warning — sensor feed integrity check failed. Operating on last verified data. All sensor readings may be inaccurate. Treat all hazard levels as potentially higher than displayed.'
          : prev.aiRecommendation,
        eventLog: [...prev.eventLog, newEntry].slice(-100),
      };
    });
  }, []);

  return (
    <div
      className="firecommand-root w-full h-screen flex flex-col overflow-hidden select-none"
      style={{
        background: '#0f1923',
        fontFamily: 'Space Grotesk, sans-serif',
      }}
    >
      {/* Critical flash overlay */}
      {criticalFlash && (
        <div
          className="fixed inset-0 pointer-events-none z-40"
          style={{
            boxShadow: 'inset 0 0 80px rgba(239,68,68,0.3)',
            animation: 'criticalBorderPulse 0.5s ease-in-out 3',
          }}
        />
      )}

      {/* Alert banner */}
      {activeAlertBanner && (
        <AlertBanner alert={activeAlertBanner} onDismiss={dismissAlert} />
      )}

      {/* Compromised feed banner */}
      {state.feedCompromised && (
        <div
          className="w-full py-1.5 px-6 flex items-center justify-center gap-3 text-xs font-mono text-red-300 flex-shrink-0"
          style={{
            background: 'rgba(239,68,68,0.08)',
            borderBottom: '1px solid rgba(239,68,68,0.3)',
          }}
        >
          <span className="animate-pulse text-red-400 font-bold">⚠</span>
          FEED COMPROMISED — AI OPERATING ON LAST VERIFIED DATA — SENSOR READINGS MAY BE INACCURATE
          <span className="animate-pulse text-red-400 font-bold">⚠</span>
        </div>
      )}

      {/* Top bar */}
      <div
        className={`flex-shrink-0 transition-all duration-700 ${panelsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}
      >
        <TopBar
          incidentId={state.incidentId}
          missionStartTime={state.missionStartTime}
          feedCompromised={state.feedCompromised}
          onToggleFeed={toggleFeed}
        />
      </div>

      {/* Grid background overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(rgba(6,182,212,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(6,182,212,0.03) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
        }}
      />

      {/* Main content area */}
      <div className="flex-1 flex gap-0 overflow-hidden relative">
        {/* Left panel — Floor plan */}
        <div
          className={`flex-shrink-0 border-r border-cyan-500/10 bg-[rgba(255,255,255,0.01)] backdrop-blur-sm transition-all duration-700 delay-100 ${
            panelsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
          style={{ width: '45%' }}
        >
          <FloorPlan
            rooms={state.rooms}
            firefighter={state.firefighter}
            teammates={state.teammates}
            recommendedPath={state.recommendedPath}
            highlightedRoomId={highlightedRoomId}
          />
        </div>

        {/* Right panel — Tactical status */}
        <div
          className={`flex-1 border-l border-cyan-500/10 bg-[rgba(255,255,255,0.01)] backdrop-blur-sm overflow-hidden transition-all duration-700 delay-200 ${
            panelsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          <TacticalStatus state={state} />
        </div>
      </div>

      {/* Bottom panel — Voice console */}
      <div
        className={`flex-shrink-0 border-t border-cyan-500/10 bg-[rgba(13,17,23,0.95)] backdrop-blur-xl transition-all duration-700 delay-300 ${
          panelsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}
        style={{ height: '90px' }}
      >
        <VoiceConsole
          voiceState={voiceState}
          onStartListening={startListening}
          onStopListening={stopListening}
          gestureStatus={gestureStatus}
          awaitingConfirmation={awaitingConfirmation}
        />
      </div>

      {/* Event log */}
      <div
        className={`flex-shrink-0 transition-all duration-700 delay-400 ${
          panelsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}
      >
        <EventLog
          entries={state.eventLog}
          isExpanded={eventLogExpanded}
          onToggle={() => setEventLogExpanded(prev => !prev)}
        />
      </div>
    </div>
  );
}
