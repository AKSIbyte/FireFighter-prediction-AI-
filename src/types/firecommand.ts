export type HazardLevel = 'safe' | 'caution' | 'danger' | 'critical';

export interface SensorData {
  co: number; // ppm
  temp: number; // °F
  smoke: number; // 0-100%
}

export interface Room {
  id: string;
  name: string;
  row: number;
  col: number;
  width?: number;
  height?: number;
  hazardLevel: HazardLevel;
  sensors: SensorData;
  onFire: boolean;
  blocked?: boolean;
}

export interface Teammate {
  id: string;
  name: string;
  roomId: string;
  oxygen: number; // 0-100%
  status: 'active' | 'distress' | 'evacuated' | 'unknown';
  row: number;
  col: number;
}

export interface FirefighterPosition {
  roomId: string;
  row: number;
  col: number;
}

export interface Alert {
  id: string;
  timestamp: Date;
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  roomId?: string;
  dismissed: boolean;
}

export interface EventLogEntry {
  id: string;
  timestamp: Date;
  type: 'sensor' | 'ai' | 'alert' | 'voice' | 'system' | 'gesture';
  message: string;
}

export interface BuildingState {
  rooms: Room[];
  teammates: Teammate[];
  firefighter: FirefighterPosition;
  alerts: Alert[];
  eventLog: EventLogEntry[];
  incidentId: string;
  missionStartTime: Date;
  feedCompromised: boolean;
  aiRecommendation: string;
  recommendedPath: string[];
  fireOriginRoomId: string;
  fireSpreadTimer: number; // seconds until next spread
  nextSpreadTarget: string;
}

export interface VoiceState {
  status: 'idle' | 'listening' | 'processing';
  transcript: string;
  aiResponse: string;
  isTyping: boolean;
}
