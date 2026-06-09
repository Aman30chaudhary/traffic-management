export type City = "Delhi" | "Mumbai" | "Bangalore" | "Lucknow" | "Meerut";

export type Role =
  | "Super Admin"
  | "City Admin"
  | "Traffic Officer"
  | "Traffic Operator"
  | "Viewer";

export type Coordinates = {
  lat: number;
  lng: number;
};

export type CityData = {
  totalVehicles: number;
  trafficDensity: number;
  violations: number;
  activeSignals: number;
  peakTime: string;
  activeCameras: number;
  challans: number;
  congestionIndex: number;
  avgSpeed: number;
  incidents: number;
};

export type Notification = {
  id: string;
  type: "info" | "warning" | "error" | "success";
  message: string;
  time: string;
  city: City;
};

export type ActivityLog = {
  id: string;
  message: string;
  time: string;
  type: "system" | "admin" | "alert";
};

export type CameraStatus = {
  id: string;
  name: string;
  city: City;
  zone: string;
  status: "online" | "offline";
  density: "Low" | "Medium" | "High" | "Critical";
  vehicles: number;
  lastUpdate: string;
  feedUrl: string;
  location: string;
  latencyMs: number;
  health: number;
  coordinates: Coordinates;
};

export type VehicleCounts = {
  car: number;
  motorcycle: number;
  bus: number;
  truck: number;
  auto: number;
  emergency: number;
};

export type OptimizationLog = {
  time: string;
  event: string;
};

export type Violation = {
  id: string;
  type: string;
  vehicle: string;
  location: string;
  time: string;
  status: string;
  priority: "low" | "high" | "critical";
  city: City;
  img?: string;
  fineAmount: number;
  cameraId: string;
  zone: string;
};

export type AccidentReport = {
  id: string;
  city: City;
  location: string;
  severity: "Low" | "Medium" | "High" | "Critical";
  status: "Responding" | "Contained" | "Cleared";
  time: string;
  img: string;
  vehiclesInvolved: number;
  responseEta: number;
};

export type EmergencyEvent = {
  id: string;
  city: City;
  type: "Ambulance" | "Police" | "Fire Brigade";
  route: string;
  location: string;
  status: "Dispatching" | "In Transit" | "On Site";
  priority: "High" | "Critical";
  eta: number;
};

export type ChallanRecord = {
  id: string;
  vehicle: string;
  owner: string;
  city: City;
  violationType: string;
  amount: number;
  status: "Pending" | "Paid" | "Disputed";
  issuedAt: string;
};

export type VehicleRecord = {
  id: string;
  plate: string;
  owner: string;
  phone: string;
  email: string;
  city: City;
  type: string;
  color: string;
  registrationYear: number;
  blacklist: boolean;
};

export type Intersection = {
  id: string;
  city: City;
  name: string;
  zone: string;
  density: number;
  avgSpeed: number;
  signalMode: "Adaptive" | "Manual" | "Priority";
};

export type Hotspot = {
  id: string;
  city: City;
  label: string;
  category: "Congestion" | "Accident" | "Violation";
  intensity: number;
  coordinates: Coordinates;
};

export type ReportRecord = {
  id: string;
  name: string;
  date: string;
  type: "Traffic" | "Enforcement" | "Accident" | "Emergency" | "System";
  status: "Generated" | "Archived" | "Scheduled";
  city: City;
  summary: string;
};

export type AdminUser = {
  id: string;
  name: string;
  role: Role;
  city: City | "National";
  status: "Online" | "Field Duty" | "Offline";
  clearance: string;
};

export type Insight = {
  label: string;
  value: string;
  detail: string;
};

export type TrendPoint = {
  label: string;
  value: number;
  predicted?: number;
};

export type DemoDataset = {
  citiesData: Record<City, CityData>;
  cameras: CameraStatus[];
  vehicleRegistry: VehicleRecord[];
  vehicleCountsByCity: Record<City, VehicleCounts>;
  violations: Violation[];
  challans: ChallanRecord[];
  accidents: AccidentReport[];
  emergencyEvents: EmergencyEvent[];
  intersections: Intersection[];
  hotspots: Hotspot[];
  reports: ReportRecord[];
  adminUsers: AdminUser[];
  insightsByCity: Record<City, Insight[]>;
  hourlySeries: Record<City, TrendPoint[]>;
  dailySeries: Record<City, TrendPoint[]>;
  weeklySeries: Record<City, TrendPoint[]>;
  monthlySeries: Record<City, TrendPoint[]>;
  notifications: Notification[];
  activityLogs: ActivityLog[];
  optimizationLogs: OptimizationLog[];
};

export const cityCoords: Record<City, Coordinates> = {
  Delhi: { lat: 28.6139, lng: 77.209 },
  Mumbai: { lat: 19.076, lng: 72.8777 },
  Bangalore: { lat: 12.9716, lng: 77.5946 },
  Lucknow: { lat: 26.8467, lng: 80.9462 },
  Meerut: { lat: 28.9845, lng: 77.7064 },
};

const cityZones: Record<City, string[]> = {
  Delhi: ["Central Secretariat", "Ring Road", "IGI Corridor", "Connaught Spine"],
  Mumbai: ["Bandra Link", "Marine Belt", "Andheri East", "Eastern Freeway"],
  Bangalore: ["Silk Board", "Outer Ring", "Electronic City", "MG Road"],
  Lucknow: ["Hazratganj", "Gomti Riverfront", "Shaheed Path", "Alambagh"],
  Meerut: ["Abu Lane", "Begum Bridge", "Delhi Road", "Hapur Bypass"],
};

const vehicleTypes = ["Sedan", "SUV", "Hatchback", "Motorcycle", "Bus", "Truck", "Auto"];
const colors = ["White", "Black", "Silver", "Blue", "Red", "Grey"];
const firstNames = ["Aarav", "Vivaan", "Aditya", "Ishita", "Ananya", "Sanya", "Rohit", "Meera", "Karan", "Priya"];
const lastNames = ["Sharma", "Verma", "Singh", "Gupta", "Yadav", "Mehta", "Nair", "Reddy", "Khan", "Joshi"];
const violationTypes = [
  { label: "Helmet Violation", amount: 1000, priority: "high" as const },
  { label: "Triple Riding", amount: 1500, priority: "critical" as const },
  { label: "Wrong Side Driving", amount: 5000, priority: "critical" as const },
  { label: "Red Light Jumping", amount: 2000, priority: "critical" as const },
  { label: "Seatbelt Violation", amount: 1000, priority: "high" as const },
  { label: "Illegal Parking", amount: 800, priority: "low" as const },
];

const hashSeed = (value: string) => {
  let h = 1779033703 ^ value.length;
  for (let i = 0; i < value.length; i += 1) {
    h = Math.imul(h ^ value.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return h >>> 0;
  };
};

const createRng = (seed: string) => {
  const next = hashSeed(seed);
  return () => next() / 4294967296;
};

const pick = <T,>(items: T[], rng: () => number) => items[Math.floor(rng() * items.length)];

const pad = (value: number, length: number) => String(value).padStart(length, "0");

const platePrefix: Record<City, string> = {
  Delhi: "DL",
  Mumbai: "MH",
  Bangalore: "KA",
  Lucknow: "UP",
  Meerut: "UP",
};

const makePlate = (city: City, index: number, rng: () => number) => {
  const series = String.fromCharCode(65 + Math.floor(rng() * 26)) + String.fromCharCode(65 + Math.floor(rng() * 26));
  return `${platePrefix[city]}-${pad((index % 70) + 1, 2)}-${series}-${pad(1000 + (index % 9000), 4)}`;
};

const svgDataUri = (title: string, accent: string, detail: string) => {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="700" viewBox="0 0 1200 700">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#101827"/>
          <stop offset="100%" stop-color="#182436"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="700" fill="url(#bg)"/>
      <rect x="80" y="120" width="1040" height="460" rx="32" fill="#0f172a" stroke="${accent}" stroke-width="4" opacity="0.92"/>
      <path d="M160 500 C280 390 410 370 560 430 S860 520 1040 300" fill="none" stroke="${accent}" stroke-width="18" opacity="0.25"/>
      <path d="M150 260 C310 340 420 360 560 300 S830 170 1030 220" fill="none" stroke="#ffffff" stroke-width="6" opacity="0.1"/>
      <circle cx="310" cy="355" r="18" fill="${accent}"/>
      <circle cx="610" cy="430" r="18" fill="${accent}"/>
      <circle cx="860" cy="360" r="18" fill="${accent}"/>
      <rect x="130" y="150" width="260" height="46" rx="12" fill="${accent}" opacity="0.95"/>
      <text x="160" y="182" fill="#ffffff" font-size="28" font-family="Arial" font-weight="700">${title}</text>
      <text x="160" y="220" fill="#9ca3af" font-size="20" font-family="Arial">${detail}</text>
      <text x="920" y="180" fill="#ffffff" font-size="22" font-family="Arial" font-weight="700">LIVE CCTV</text>
      <text x="920" y="210" fill="#9ca3af" font-size="18" font-family="Arial">AI detection overlay</text>
      <rect x="860" y="450" width="180" height="72" rx="18" fill="#020617" stroke="${accent}" opacity="0.95"/>
      <text x="890" y="490" fill="#ffffff" font-size="34" font-family="Arial" font-weight="700">ACTIVE</text>
      <text x="890" y="520" fill="#9ca3af" font-size="16" font-family="Arial">demo surveillance feed</text>
    </svg>
  `.trim();
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

const timestamp = (index: number) => {
  const hour = 6 + (index % 16);
  const minute = (index * 7) % 60;
  const suffix = hour >= 12 ? "PM" : "AM";
  const clock = hour > 12 ? hour - 12 : hour;
  return `${pad(clock === 0 ? 12 : clock, 2)}:${pad(minute, 2)} ${suffix}`;
};

const dateStamp = (offset: number) => `2026-06-${pad(8 - (offset % 7), 2)}`;

export const createDemoDataset = (): DemoDataset => {
  const rng = createRng("traffic-demo-2026");
  const cities = Object.keys(cityCoords) as City[];

  const cameras: CameraStatus[] = [];
  const vehicleRegistry: VehicleRecord[] = [];
  const vehicleCountsByCity = {} as Record<City, VehicleCounts>;
  const citiesData = {} as Record<City, CityData>;
  const insightsByCity = {} as Record<City, Insight[]>;
  const hourlySeries = {} as Record<City, TrendPoint[]>;
  const dailySeries = {} as Record<City, TrendPoint[]>;
  const weeklySeries = {} as Record<City, TrendPoint[]>;
  const monthlySeries = {} as Record<City, TrendPoint[]>;
  const intersections: Intersection[] = [];
  const hotspots: Hotspot[] = [];
  const notifications: Notification[] = [];
  const activityLogs: ActivityLog[] = [];
  const optimizationLogs: OptimizationLog[] = [];

  cities.forEach((city, cityIndex) => {
    const baseVehicles = 5200 + cityIndex * 650;
    const counts: VehicleCounts = {
      car: Math.floor(baseVehicles * 0.46),
      motorcycle: Math.floor(baseVehicles * 0.27),
      bus: Math.floor(baseVehicles * 0.06),
      truck: Math.floor(baseVehicles * 0.08),
      auto: Math.floor(baseVehicles * 0.09),
      emergency: Math.floor(baseVehicles * 0.04),
    };
    vehicleCountsByCity[city] = counts;

    citiesData[city] = {
      totalVehicles: baseVehicles,
      trafficDensity: 48 + cityIndex * 9,
      violations: 220 + cityIndex * 24,
      activeSignals: 82 + cityIndex * 14,
      peakTime: ["09:10 AM", "10:00 AM", "08:45 AM", "11:10 AM", "09:35 AM"][cityIndex],
      activeCameras: 11,
      challans: 520 + cityIndex * 64,
      congestionIndex: 55 + cityIndex * 7,
      avgSpeed: 23 - cityIndex + (city === "Lucknow" ? 3 : 0),
      incidents: 18 + cityIndex * 5,
    };

    insightsByCity[city] = [
      {
        label: "Most Congested Zone",
        value: cityZones[city][0],
        detail: `${58 + cityIndex * 6}% saturation during peak corridor movement`,
      },
      {
        label: "Highest Violation Zone",
        value: cityZones[city][1],
        detail: `${44 + cityIndex * 5} repeat helmet and signal-jump violations detected`,
      },
      {
        label: "Predicted Risk",
        value: `${18 + cityIndex * 3}%`,
        detail: "accident probability over the next 30 minutes",
      },
    ];

    hourlySeries[city] = ["06:00", "08:00", "10:00", "12:00", "14:00", "18:00", "21:00"].map((label, idx) => ({
      label,
      value: 600 + idx * 210 + cityIndex * 90 + Math.floor(rng() * 120),
      predicted: 560 + idx * 205 + cityIndex * 85 + Math.floor(rng() * 90),
    }));

    dailySeries[city] = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((label, idx) => ({
      label,
      value: 3800 + idx * 240 + cityIndex * 170 + Math.floor(rng() * 160),
    }));

    weeklySeries[city] = ["W1", "W2", "W3", "W4"].map((label, idx) => ({
      label,
      value: 25000 + idx * 1800 + cityIndex * 1200 + Math.floor(rng() * 600),
    }));

    monthlySeries[city] = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"].map((label, idx) => ({
      label,
      value: 92000 + idx * 3400 + cityIndex * 2600 + Math.floor(rng() * 1500),
    }));

    cityZones[city].forEach((zone, zoneIndex) => {
      intersections.push({
        id: `${city.slice(0, 3).toUpperCase()}-INT-${zoneIndex + 1}`,
        city,
        name: `${zone} Junction`,
        zone,
        density: 48 + zoneIndex * 11 + cityIndex * 4,
        avgSpeed: 19 + zoneIndex * 2,
        signalMode: zoneIndex % 3 === 0 ? "Adaptive" : zoneIndex % 3 === 1 ? "Priority" : "Manual",
      });

      hotspots.push({
        id: `${city.slice(0, 3).toUpperCase()}-HOT-${zoneIndex + 1}`,
        city,
        label: zone,
        category: (["Congestion", "Violation", "Accident"] as const)[zoneIndex % 3],
        intensity: 58 + zoneIndex * 9 + cityIndex * 4,
        coordinates: {
          lat: cityCoords[city].lat + (zoneIndex - 1.5) * 0.015,
          lng: cityCoords[city].lng + (zoneIndex - 1.5) * 0.012,
        },
      });
    });

    for (let index = 0; index < 11; index += 1) {
      const zone = cityZones[city][index % cityZones[city].length];
      cameras.push({
        id: `${city.slice(0, 3).toUpperCase()}-CAM-${pad(index + 1, 2)}`,
        name: `${zone} Camera ${index + 1}`,
        city,
        zone,
        status: index === 10 && cityIndex % 2 === 0 ? "offline" : "online",
        density: (["Low", "Medium", "High", "Critical"] as const)[(index + cityIndex) % 4],
        vehicles: 12 + ((index + cityIndex) % 8) * 5,
        lastUpdate: index === 10 && cityIndex % 2 === 0 ? "2m ago" : "Live",
        feedUrl: svgDataUri(`${city} Feed ${index + 1}`, cityIndex % 2 === 0 ? "#d32f2f" : "#1976d2", zone),
        location: zone,
        latencyMs: 9 + ((index + cityIndex) % 6) * 3,
        health: 88 + ((index + cityIndex) % 10),
        coordinates: {
          lat: cityCoords[city].lat + (index % 4) * 0.01 - 0.015,
          lng: cityCoords[city].lng + Math.floor(index / 4) * 0.01 - 0.01,
        },
      });
    }

    notifications.push({
      id: `${city}-notif-1`,
      type: cityIndex % 2 === 0 ? "error" : "warning",
      message: `${cityZones[city][0]} crossing operating above planned density threshold`,
      time: timestamp(cityIndex + 2),
      city,
    });

    activityLogs.push({
      id: `${city}-log-1`,
      message: `${city} node synchronized historical traffic and enforcement warehouse`,
      time: timestamp(cityIndex + 1),
      type: "system",
    });

    optimizationLogs.push({
      time: timestamp(cityIndex + 4),
      event: `${city} adaptive cycle raised green phase by ${8 + cityIndex}s at ${cityZones[city][0]}`,
    });
  });

  const cityEntries = Object.keys(citiesData) as City[];
  cityEntries.forEach((city) => {
    for (let i = 0; i < 1040; i += 1) {
      const owner = `${pick(firstNames, rng)} ${pick(lastNames, rng)}`;
      const plate = makePlate(city, i, rng);
      const type = pick(vehicleTypes, rng);
      vehicleRegistry.push({
        id: `${city.slice(0, 3).toUpperCase()}-VEH-${pad(i + 1, 4)}`,
        plate,
        owner,
        phone: `9${pad(100000000 + Math.floor(rng() * 899999999), 9)}`,
        email: `${owner.toLowerCase().replace(/\s+/g, ".")}@mail.demo`,
        city,
        type,
        color: pick(colors, rng),
        registrationYear: 2017 + (i % 9),
        blacklist: i % 97 === 0,
      });
    }
  });

  const violations: Violation[] = Array.from({ length: 260 }).map((_, index) => {
    const city = cityEntries[index % cityEntries.length];
    const type = violationTypes[index % violationTypes.length];
    const zone = cityZones[city][index % cityZones[city].length];
    const cameraId = cameras.filter((camera) => camera.city === city)[index % 11].id;
    return {
      id: `${city.slice(0, 3).toUpperCase()}-VIO-${pad(8000 + index, 4)}`,
      type: type.label,
      vehicle: vehicleRegistry[index * 3].plate,
      location: `${zone} Corridor`,
      time: timestamp(index),
      status: index % 5 === 0 ? "Pending Review" : index % 7 === 0 ? "Fine Pending" : "Fine Generated",
      priority: type.priority,
      city,
      img: svgDataUri(type.label, type.priority === "critical" ? "#d32f2f" : "#ed6c02", `${zone} evidence frame`),
      fineAmount: type.amount,
      cameraId,
      zone,
    };
  });

  const challans: ChallanRecord[] = Array.from({ length: 680 }).map((_, index) => {
    const city = cityEntries[index % cityEntries.length];
    const vehicle = vehicleRegistry[index * 5];
    const type = violationTypes[index % violationTypes.length];
    return {
      id: `CH-${dateStamp(index).replaceAll("-", "")}-${pad(index + 1, 4)}`,
      vehicle: vehicle.plate,
      owner: vehicle.owner,
      city,
      violationType: type.label,
      amount: type.amount,
      status: index % 6 === 0 ? "Disputed" : index % 4 === 0 ? "Paid" : "Pending",
      issuedAt: `${dateStamp(index)} ${timestamp(index)}`,
    };
  });

  const accidents: AccidentReport[] = Array.from({ length: 48 }).map((_, index) => {
    const city = cityEntries[index % cityEntries.length];
    const zone = cityZones[city][index % cityZones[city].length];
    const severity = (["Low", "Medium", "High", "Critical"] as const)[index % 4];
    return {
      id: `${city.slice(0, 3).toUpperCase()}-ACC-${pad(index + 1, 3)}`,
      city,
      location: `${zone} junction`,
      severity,
      status: index % 3 === 0 ? "Responding" : index % 3 === 1 ? "Contained" : "Cleared",
      time: `${dateStamp(index)} ${timestamp(index + 4)}`,
      img: svgDataUri(`${severity} accident`, severity === "Critical" ? "#d32f2f" : "#f59e0b", zone),
      vehiclesInvolved: 2 + (index % 4),
      responseEta: 3 + (index % 9),
    };
  });

  const emergencyEvents: EmergencyEvent[] = Array.from({ length: 32 }).map((_, index) => {
    const city = cityEntries[index % cityEntries.length];
    const zone = cityZones[city][index % cityZones[city].length];
    const type = (["Ambulance", "Police", "Fire Brigade"] as const)[index % 3];
    return {
      id: `${city.slice(0, 3).toUpperCase()}-EMG-${pad(index + 1, 3)}`,
      city,
      type,
      route: `${zone} -> ${cityZones[city][(index + 1) % cityZones[city].length]}`,
      location: zone,
      status: index % 3 === 0 ? "Dispatching" : index % 3 === 1 ? "In Transit" : "On Site",
      priority: index % 4 === 0 ? "Critical" : "High",
      eta: 2 + (index % 11),
    };
  });

  const reports: ReportRecord[] = Array.from({ length: 24 }).map((_, index) => {
    const city = cityEntries[index % cityEntries.length];
    const type = (["Traffic", "Enforcement", "Accident", "Emergency", "System"] as const)[index % 5];
    return {
      id: `REP-2026-${pad(index + 1, 3)}`,
      name: `${city} ${type} Intelligence Report`,
      date: dateStamp(index),
      type,
      status: index % 6 === 0 ? "Scheduled" : index % 5 === 0 ? "Archived" : "Generated",
      city,
      summary: `${type} report covering ${cityZones[city][index % cityZones[city].length]} and adjacent corridors.`,
    };
  });

  const adminUsers: AdminUser[] = [
    { id: "USR-001", name: "Aditi Sharma", role: "Super Admin", city: "National", status: "Online", clearance: "Level 5" },
    { id: "USR-002", name: "Rahul Verma", role: "City Admin", city: "Delhi", status: "Online", clearance: "Level 4" },
    { id: "USR-003", name: "Neha Singh", role: "Traffic Officer", city: "Mumbai", status: "Field Duty", clearance: "Level 3" },
    { id: "USR-004", name: "Karan Reddy", role: "Traffic Operator", city: "Bangalore", status: "Online", clearance: "Level 2" },
    { id: "USR-005", name: "Meera Nair", role: "Viewer", city: "Lucknow", status: "Online", clearance: "Level 1" },
    { id: "USR-006", name: "Harsh Gupta", role: "City Admin", city: "Meerut", status: "Offline", clearance: "Level 4" },
  ];

  violations.slice(0, 10).forEach((violation, index) => {
    activityLogs.push({
      id: `vio-log-${index}`,
      message: `${violation.type} recorded for ${violation.vehicle} at ${violation.location}`,
      time: violation.time,
      type: violation.priority === "critical" ? "alert" : "system",
    });
  });

  accidents.slice(0, 8).forEach((accident, index) => {
    notifications.push({
      id: `acc-notif-${index}`,
      type: accident.severity === "Critical" ? "error" : "warning",
      message: `${accident.severity} accident response active near ${accident.location}`,
      time: accident.time.split(" ")[1] + " " + accident.time.split(" ")[2],
      city: accident.city,
    });
  });

  return {
    citiesData,
    cameras,
    vehicleRegistry,
    vehicleCountsByCity,
    violations,
    challans,
    accidents,
    emergencyEvents,
    intersections,
    hotspots,
    reports,
    adminUsers,
    insightsByCity,
    hourlySeries,
    dailySeries,
    weeklySeries,
    monthlySeries,
    notifications: notifications.slice(0, 18),
    activityLogs: activityLogs.slice(0, 24),
    optimizationLogs: optimizationLogs.slice(0, 18),
  };
};
