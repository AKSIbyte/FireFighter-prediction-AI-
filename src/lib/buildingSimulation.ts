import { BuildingState, HazardLevel, Room, SensorData } from '@/types/firecommand';

const ROOM_LAYOUTS: Array<{ id: string; name: string; row: number; col: number }> = [
  { id: '101', name: 'Entry Hall', row: 0, col: 0 },
  { id: '102', name: 'Office A', row: 0, col: 1 },
  { id: '103', name: 'Conference', row: 0, col: 2 },
  { id: '104', name: 'Server Room', row: 0, col: 3 },
  { id: '105', name: 'Storage A', row: 1, col: 0 },
  { id: '106', name: 'Kitchen', row: 1, col: 1 },
  { id: '107', name: 'Office B', row: 1, col: 2 },
  { id: '108', name: 'Utility', row: 1, col: 3 },
  { id: '109', name: 'Stairwell A', row: 2, col: 0 },
  { id: '110', name: 'Corridor', row: 2, col: 1 },
  { id: '111', name: 'Lab', row: 2, col: 2 },
  { id: '112', name: 'Stairwell B', row: 2, col: 3 },
  { id: '113', name: 'Lobby', row: 3, col: 0 },
  { id: '114', name: 'Storage B', row: 3, col: 1 },
  { id: '115', name: 'Manager', row: 3, col: 2 },
  { id: '116', name: 'Exit Hall', row: 3, col: 3 },
];

const FIRE_SPREAD_MAP: Record<string, string[]> = {
  '101': ['102', '105'],
  '102': ['101', '103', '106'],
  '103': ['102', '104', '107'],
  '104': ['103', '108'],
  '105': ['101', '106', '109'],
  '106': ['102', '105', '107', '110'],
  '107': ['103', '106', '108', '111'],
  '108': ['104', '107', '112'],
  '109': ['105', '110', '113'],
  '110': ['106', '109', '111', '114'],
  '111': ['107', '110', '112', '115'],
  '112': ['108', '111', '116'],
  '113': ['109', '114'],
  '114': ['110', '113', '115'],
  '115': ['111', '114', '116'],
  '116': ['112', '115'],
};

const TEAMMATE_NAMES = ['Chen', 'Martinez', 'Okafor'];

function randomBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getHazardLevel(sensors: SensorData, onFire: boolean): HazardLevel {
  if (onFire || sensors.co > 500 || sensors.temp > 400) return 'critical';
  if (sensors.co > 300 || sensors.temp > 250 || sensors.smoke > 60) return 'danger';
  if (sensors.co > 100 || sensors.temp > 150 || sensors.smoke > 30) return 'caution';
  return 'safe';
}

function generateIncidentId(): string {
  const codes = ['ALPHA', 'BRAVO', 'CHARLIE', 'DELTA', 'ECHO'];
  const code = codes[Math.floor(Math.random() * codes.length)];
  const num = randomBetween(1000, 9999);
  return `INC-${code}-${num}`;
}

export function initializeBuildingState(): BuildingState {
  // Random fire origin
  const fireOriginOptions = ['104', '107', '111', '106'];
  const fireOriginRoomId = fireOriginOptions[Math.floor(Math.random() * fireOriginOptions.length)];

  // Random firefighter position (not in fire room)
  const safeRooms = ROOM_LAYOUTS.filter(r => r.id !== fireOriginRoomId && !['104', '111'].includes(r.id));
  const ffRoom = safeRooms[Math.floor(Math.random() * safeRooms.length)];

  // Random teammate positions
  const usedRooms = new Set<string>([fireOriginRoomId, ffRoom.id]);
  const teammateRooms: typeof ROOM_LAYOUTS[0][] = [];
  for (let i = 0; i < 3; i++) {
    const available = ROOM_LAYOUTS.filter(r => !usedRooms.has(r.id));
    const chosen = available[Math.floor(Math.random() * available.length)];
    usedRooms.add(chosen.id);
    teammateRooms.push(chosen);
  }

  // Build rooms
  const rooms: Room[] = ROOM_LAYOUTS.map(layout => {
    const onFire = layout.id === fireOriginRoomId;
    const isAdjacent = FIRE_SPREAD_MAP[fireOriginRoomId]?.includes(layout.id);

    let co = randomBetween(20, 80);
    let temp = randomBetween(70, 110);
    let smoke = randomBetween(0, 15);

    if (onFire) {
      co = randomBetween(600, 900);
      temp = randomBetween(500, 800);
      smoke = randomBetween(80, 100);
    } else if (isAdjacent) {
      co = randomBetween(250, 450);
      temp = randomBetween(200, 350);
      smoke = randomBetween(40, 70);
    }

    const sensors: SensorData = { co, temp, smoke };

    return {
      ...layout,
      sensors,
      onFire,
      hazardLevel: getHazardLevel(sensors, onFire),
    };
  });

  const teammates = TEAMMATE_NAMES.map((name, i) => ({
    id: `tm-${i}`,
    name,
    roomId: teammateRooms[i].id,
    oxygen: randomBetween(60, 90),
    status: 'active' as const,
    row: teammateRooms[i].row,
    col: teammateRooms[i].col,
  }));

  // Determine next fire spread target
  const adjacentNonFire = (FIRE_SPREAD_MAP[fireOriginRoomId] || []).filter(
    id => !rooms.find(r => r.id === id)?.onFire
  );
  const nextSpreadTarget = adjacentNonFire[0] || '102';

  // Recommended path: route away from fire
  const recommendedPath = [ffRoom.id, '113', '109'];

  const initialRecommendation = `Detected fire origin in Room ${fireOriginRoomId}. Recommend immediate evacuation via Stairwell A (Room 109). Avoid rooms 103-108. Your position is Room ${ffRoom.id}. Proceed to Room 113 → 109. ETA: ~2 min.`;

  return {
    rooms,
    teammates,
    firefighter: { roomId: ffRoom.id, row: ffRoom.row, col: ffRoom.col },
    alerts: [],
    eventLog: [
      {
        id: 'e0',
        timestamp: new Date(),
        type: 'system',
        message: `FireCommand AI initialized. Incident ${generateIncidentId()} active.`,
      },
      {
        id: 'e1',
        timestamp: new Date(),
        type: 'alert',
        message: `CRITICAL: Fire detected in Room ${fireOriginRoomId} (${rooms.find(r => r.id === fireOriginRoomId)?.name}). CO: ${rooms.find(r => r.id === fireOriginRoomId)?.sensors.co}ppm.`,
      },
    ],
    incidentId: generateIncidentId(),
    missionStartTime: new Date(),
    feedCompromised: false,
    aiRecommendation: initialRecommendation,
    recommendedPath,
    fireOriginRoomId,
    fireSpreadTimer: randomBetween(180, 300),
    nextSpreadTarget,
  };
}

export function updateBuildingState(prev: BuildingState): Partial<BuildingState> {
  const rooms = prev.rooms.map(room => {
    let { co, temp, smoke } = room.sensors;
    let onFire = room.onFire;

    if (onFire) {
      co = Math.min(1200, co + randomBetween(10, 40));
      temp = Math.min(1200, temp + randomBetween(15, 50));
      smoke = Math.min(100, smoke + randomBetween(1, 3));
    } else {
      // Rooms adjacent to fire drift upward
      const adjacentFire = prev.rooms.some(
        r => r.onFire && FIRE_SPREAD_MAP[r.id]?.includes(room.id)
      );
      if (adjacentFire) {
        co = Math.min(600, co + randomBetween(5, 20));
        temp = Math.min(400, temp + randomBetween(5, 15));
        smoke = Math.min(80, smoke + randomBetween(2, 8));
      } else {
        co = Math.max(20, co + randomBetween(-5, 5));
        temp = Math.max(65, temp + randomBetween(-2, 2));
        smoke = Math.max(0, smoke + randomBetween(-1, 1));
      }
    }

    const sensors: SensorData = { co, temp, smoke };
    return { ...room, sensors, hazardLevel: getHazardLevel(sensors, onFire) };
  });

  // Teammate oxygen drops
  const teammates = prev.teammates.map(tm => {
    const room = rooms.find(r => r.id === tm.roomId);
    const oxygenDrop = room?.onFire ? randomBetween(2, 5) : randomBetween(0, 2);
    const oxygen = Math.max(0, tm.oxygen - oxygenDrop);
    let status = tm.status;
    if (oxygen < 10) status = 'distress';
    else if (oxygen < 20) status = 'distress';
    return { ...tm, oxygen, status };
  });

  // Fire spread timer
  const fireSpreadTimer = Math.max(0, prev.fireSpreadTimer - 5);

  const newEventLogEntries: BuildingState['eventLog'] = [];

  // Check alerts
  const newAlerts: BuildingState['alerts'] = [...prev.alerts];

  rooms.forEach(room => {
    const prevRoom = prev.rooms.find(r => r.id === room.id);
    if (room.sensors.co > 500 && (prevRoom?.sensors.co || 0) <= 500) {
      const alert = {
        id: `alert-co-${room.id}-${Date.now()}`,
        timestamp: new Date(),
        severity: 'critical' as const,
        message: `CRITICAL: CO levels exceeded 500ppm in Room ${room.id} (${room.name})!`,
        roomId: room.id,
        dismissed: false,
      };
      newAlerts.push(alert);
      newEventLogEntries.push({
        id: `e-${Date.now()}-co`,
        timestamp: new Date(),
        type: 'alert',
        message: `CO SPIKE: Room ${room.id} — ${room.sensors.co}ppm`,
      });
    }
  });

  teammates.forEach(tm => {
    const prevTm = prev.teammates.find(t => t.id === tm.id);
    if (tm.oxygen < 20 && (prevTm?.oxygen || 100) >= 20) {
      const alert = {
        id: `alert-o2-${tm.id}-${Date.now()}`,
        timestamp: new Date(),
        severity: 'critical' as const,
        message: `CRITICAL: ${tm.name}'s oxygen critically low at ${tm.oxygen}%!`,
        roomId: tm.roomId,
        dismissed: false,
      };
      newAlerts.push(alert);
      newEventLogEntries.push({
        id: `e-${Date.now()}-o2`,
        timestamp: new Date(),
        type: 'alert',
        message: `O2 CRITICAL: ${tm.name} — ${tm.oxygen}% oxygen in Room ${tm.roomId}`,
      });
    }
  });

  // Add periodic sensor log
  newEventLogEntries.push({
    id: `e-${Date.now()}-sensor`,
    timestamp: new Date(),
    type: 'sensor',
    message: `Sensor update: Fire room CO=${rooms.find(r => r.onFire)?.sensors.co || 0}ppm, Temp=${rooms.find(r => r.onFire)?.sensors.temp || 0}°F`,
  });

  return {
    rooms,
    teammates,
    alerts: newAlerts,
    fireSpreadTimer,
    eventLog: [...prev.eventLog, ...newEventLogEntries].slice(-100),
  };
}

export { getHazardLevel, FIRE_SPREAD_MAP };
