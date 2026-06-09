"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  type AccidentReport,
  type ActivityLog,
  type AdminUser,
  type CameraStatus,
  type ChallanRecord,
  type City,
  type CityData,
  type Coordinates,
  type DemoDataset,
  type EmergencyEvent,
  type Hotspot,
  type Insight,
  type Intersection,
  type Notification,
  type OptimizationLog,
  type ReportRecord,
  type Role,
  type VehicleCounts,
  type VehicleRecord,
  type Violation,
  cityCoords,
  createDemoDataset,
} from "@/lib/demo-data";

export type {
  AccidentReport,
  ActivityLog,
  AdminUser,
  CameraStatus,
  ChallanRecord,
  City,
  CityData,
  Coordinates,
  EmergencyEvent,
  Hotspot,
  Insight,
  Intersection,
  Notification,
  OptimizationLog,
  ReportRecord,
  Role,
  VehicleCounts,
  VehicleRecord,
  Violation,
};

const ALL_CITIES = Object.keys(cityCoords) as City[];
const CONTROL_ROLES: Role[] = ["Super Admin", "City Admin", "Traffic Officer"];
const ALL_ROLES: Role[] = ["Super Admin", "City Admin", "Traffic Officer", "Traffic Operator", "Viewer"];

type AppContextType = {
  currentCity: City;
  setCurrentCity: (city: City) => void;
  stats: CityData;
  citiesData: Record<City, CityData>;
  cityCoords: Record<City, Coordinates>;
  notifications: Notification[];
  addNotification: (type: Notification["type"], message: string, city?: City) => void;
  isEmergencyMode: boolean;
  toggleEmergencyMode: () => void;
  backendData: {
    vehicle_count: number;
    traffic_level: "LOW" | "MEDIUM" | "HIGH";
    counts: VehicleCounts;
    prediction: "LOW" | "MEDIUM" | "HIGH";
    optimization_logs: OptimizationLog[];
    wrong_side_detected: boolean;
    violations_history: Array<{ id: string; type: string; vehicle_no: string; location: string; time: string; screenshot?: string }>;
  } | null;
  violations: Violation[];
  challans: ChallanRecord[];
  accidents: AccidentReport[];
  emergencyEvents: EmergencyEvent[];
  activityLogs: ActivityLog[];
  cameras: CameraStatus[];
  intersections: Intersection[];
  hotspots: Hotspot[];
  reports: ReportRecord[];
  adminUsers: AdminUser[];
  vehicleRegistry: VehicleRecord[];
  aiInsights: Insight[];
  addActivityLog: (message: string, type?: ActivityLog["type"]) => void;
  toggleCamera: (id: string) => void;
  isDemoMode: boolean;
  setDemoMode: (mode: boolean) => void;
  role: Role;
  setRole: (role: Role) => void;
  availableRoles: Role[];
  canManageSignals: boolean;
  vehicleCounts: VehicleCounts;
  optimizationLogs: OptimizationLog[];
  prediction: "LOW" | "MEDIUM" | "HIGH";
  hourlySeries: Array<{ label: string; value: number; predicted?: number }>;
  dailySeries: Array<{ label: string; value: number; predicted?: number }>;
  weeklySeries: Array<{ label: string; value: number; predicted?: number }>;
  monthlySeries: Array<{ label: string; value: number; predicted?: number }>;
};

const AppContext = createContext<AppContextType | undefined>(undefined);

const makeId = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 9)}`;

const nowTime = () =>
  new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

const shiftDensityLabel = (density: number): CameraStatus["density"] => {
  if (density >= 80) return "Critical";
  if (density >= 65) return "High";
  if (density >= 45) return "Medium";
  return "Low";
};

const nextPrediction = (density: number): "LOW" | "MEDIUM" | "HIGH" => {
  if (density >= 75) return "HIGH";
  if (density >= 55) return "MEDIUM";
  return "LOW";
};

export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const datasetRef = useRef<DemoDataset | null>(null);
  if (!datasetRef.current) {
    datasetRef.current = createDemoDataset();
  }

  const dataset = datasetRef.current;

  const [currentCity, setCurrentCity] = useState<City>("Delhi");
  const [citiesData, setCitiesData] = useState<Record<City, CityData>>(dataset.citiesData);
  const [notifications, setNotifications] = useState<Notification[]>(dataset.notifications);
  const [isEmergencyMode, setIsEmergencyMode] = useState(false);
  const [backendData, setBackendData] = useState<AppContextType["backendData"]>(null);
  const [violations, setViolations] = useState<Violation[]>(dataset.violations);
  const [challans, setChallans] = useState<ChallanRecord[]>(dataset.challans);
  const [accidents, setAccidents] = useState<AccidentReport[]>(dataset.accidents);
  const [emergencyEvents, setEmergencyEvents] = useState<EmergencyEvent[]>(dataset.emergencyEvents);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(dataset.activityLogs);
  const [cameras, setCameras] = useState<CameraStatus[]>(dataset.cameras);
  const [isDemoMode, setDemoMode] = useState(true);
  const [role, setRole] = useState<Role>("City Admin");
  const [optimizationLogs, setOptimizationLogs] = useState<OptimizationLog[]>(dataset.optimizationLogs);
  const [prediction, setPrediction] = useState<"LOW" | "MEDIUM" | "HIGH">("MEDIUM");

  const canManageSignals = CONTROL_ROLES.includes(role);

  const addActivityLog = useCallback((message: string, type: ActivityLog["type"] = "system") => {
    setActivityLogs((prev) => [
      {
        id: makeId("log"),
        message,
        time: nowTime(),
        type,
      },
      ...prev,
    ].slice(0, 50));
  }, []);

  const addNotification = useCallback(
    (type: Notification["type"], message: string, city: City = currentCity) => {
      setNotifications((prev) => [
        {
          id: makeId("notif"),
          type,
          message,
          time: nowTime(),
          city,
        },
        ...prev,
      ].slice(0, 20));
      addActivityLog(`Notification dispatched: ${message}`, type === "error" ? "alert" : "system");
    },
    [addActivityLog, currentCity]
  );

  const toggleCamera = useCallback(
    (id: string) => {
      let updatedName = id;
      let changedTo = "online";
      setCameras((prev) =>
        prev.map((cam) => {
          if (cam.id !== id) return cam;
          updatedName = cam.name;
          changedTo = cam.status === "online" ? "offline" : "online";
          return {
            ...cam,
            status: changedTo as CameraStatus["status"],
            lastUpdate: changedTo === "online" ? "Live" : "1m ago",
          };
        })
      );
      addActivityLog(`Camera node ${updatedName} switched ${changedTo.toUpperCase()}`, "admin");
    },
    [addActivityLog]
  );

  const toggleEmergencyMode = useCallback(() => {
    if (!CONTROL_ROLES.includes(role)) {
      addNotification("error", "Permission denied: emergency override requires command-level access.");
      return;
    }

    setIsEmergencyMode((prev) => {
      const next = !prev;
      if (next) {
        addNotification("error", `Emergency corridor priority enabled across ${currentCity}.`, currentCity);
        addActivityLog(`Emergency protocol activated by ${role} in ${currentCity}`, "alert");
      } else {
        addNotification("success", `Emergency corridor priority disabled in ${currentCity}.`, currentCity);
        addActivityLog(`Emergency protocol cleared in ${currentCity}`, "system");
      }
      return next;
    });
  }, [addActivityLog, addNotification, currentCity, role]);

  const stats = citiesData[currentCity];
  const aiInsights = dataset.insightsByCity[currentCity];
  const intersections = useMemo(() => dataset.intersections.filter((item) => item.city === currentCity), [dataset.intersections, currentCity]);
  const hotspots = useMemo(() => dataset.hotspots.filter((item) => item.city === currentCity), [dataset.hotspots, currentCity]);
  const vehicleCounts = dataset.vehicleCountsByCity[currentCity];
  const hourlySeries = dataset.hourlySeries[currentCity];
  const dailySeries = dataset.dailySeries[currentCity];
  const weeklySeries = dataset.weeklySeries[currentCity];
  const monthlySeries = dataset.monthlySeries[currentCity];

  useEffect(() => {
    setPrediction(nextPrediction(citiesData[currentCity].trafficDensity));
  }, [citiesData, currentCity]);

  useEffect(() => {
    const wsUrl = process.env.NEXT_PUBLIC_AI_BACKEND_WS_URL || "ws://localhost:8000/ws";
    let socket: WebSocket | null = null;

    try {
      socket = new WebSocket(wsUrl);
      socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (!data) return;
          setBackendData({
            vehicle_count: data.vehicle_count ?? stats.totalVehicles,
            traffic_level: data.traffic_level ?? prediction,
            counts: data.counts ?? vehicleCounts,
            prediction: data.prediction ?? prediction,
            optimization_logs: data.optimization_logs ?? optimizationLogs,
            wrong_side_detected: Boolean(data.wrong_side_detected),
            violations_history: data.violations_history ?? [],
          });
        } catch {
          setBackendData(null);
        }
      };
      socket.onerror = () => {
        setBackendData(null);
      };
    } catch {
      setBackendData(null);
    }

    return () => {
      socket?.close();
    };
  }, [currentCity, optimizationLogs, prediction, stats.totalVehicles, vehicleCounts]);

  useEffect(() => {
    if (!isDemoMode) return undefined;

    const protocolMessages = [
      "adaptive cycle recalibrated bus-priority lane",
      "incident response ETA improved after signal reprioritization",
      "plate verification cache refreshed for peak corridor",
      "camera analytics batch synced with command archive",
      "congestion wave dampened through corridor balancing",
    ];

    const interval = setInterval(() => {
      const cityIndex = ALL_CITIES.indexOf(currentCity);

      setCitiesData((prev) => {
        const next = { ...prev };
        ALL_CITIES.forEach((city, index) => {
          const baseline = dataset.citiesData[city];
          const drift = city === currentCity ? 2 + (index % 3) : 1;
          const densityDelta = city === currentCity ? (Math.random() > 0.5 ? drift : -drift) : (Math.random() > 0.7 ? 1 : -1);
          const nextDensity = Math.min(95, Math.max(28, prev[city].trafficDensity + densityDelta));
          next[city] = {
            ...prev[city],
            trafficDensity: nextDensity,
            congestionIndex: Math.min(98, Math.max(34, prev[city].congestionIndex + densityDelta)),
            totalVehicles: Math.max(baseline.totalVehicles - 400, prev[city].totalVehicles + Math.floor((Math.random() - 0.4) * 80)),
            avgSpeed: Math.max(14, Math.min(34, prev[city].avgSpeed + (Math.random() > 0.6 ? -1 : 1))),
          };
        });
        return next;
      });

      setCameras((prev) =>
        prev.map((camera, index) => {
          if (camera.status === "offline") return camera;
          const densityBase = citiesData[camera.city].trafficDensity + ((index % 5) - 2) * 4;
          const vehicles = Math.max(6, Math.min(48, camera.vehicles + Math.floor((Math.random() - 0.45) * 6)));
          return {
            ...camera,
            vehicles,
            density: shiftDensityLabel(densityBase),
            latencyMs: Math.max(8, Math.min(29, camera.latencyMs + Math.floor((Math.random() - 0.5) * 4))),
            health: Math.max(81, Math.min(99, camera.health + Math.floor((Math.random() - 0.5) * 3))),
            lastUpdate: "Live",
          };
        })
      );

      setOptimizationLogs((prev) => [
        {
          time: nowTime(),
          event: `${currentCity} ${protocolMessages[Math.floor(Math.random() * protocolMessages.length)]}`,
        },
        ...prev,
      ].slice(0, 18));

      const livePrediction = nextPrediction(citiesData[currentCity].trafficDensity + (isEmergencyMode ? 8 : 0));
      setPrediction(livePrediction);

      setBackendData({
        vehicle_count: citiesData[currentCity].totalVehicles,
        traffic_level: livePrediction,
        counts: vehicleCounts,
        prediction: livePrediction,
        optimization_logs: optimizationLogs,
        wrong_side_detected: false,
        violations_history: violations.slice(0, 5).map((violation) => ({
          id: violation.id,
          type: violation.type,
          vehicle_no: violation.vehicle,
          location: violation.location,
          time: violation.time,
          screenshot: violation.img,
        })),
      });

      if (Math.random() > 0.68) {
        const zone = dataset.insightsByCity[currentCity][1]?.value || currentCity;
        const typeIndex = Math.floor(Math.random() * 6);
        const newViolation: Violation = {
          id: `${currentCity.slice(0, 3).toUpperCase()}-LIVE-${Date.now().toString().slice(-5)}`,
          type: ["Wrong Side Driving", "Red Light Jumping", "Helmet Violation", "Triple Riding", "Seatbelt Violation", "Illegal Parking"][typeIndex],
          vehicle: dataset.vehicleRegistry[Math.floor(Math.random() * dataset.vehicleRegistry.length)].plate,
          location: `${zone} corridor`,
          time: nowTime(),
          status: "Fine Generated",
          priority: typeIndex < 2 ? "critical" : typeIndex < 4 ? "high" : "low",
          city: currentCity,
          img: dataset.violations[typeIndex].img,
          fineAmount: [5000, 2000, 1000, 1500, 1000, 800][typeIndex],
          cameraId: dataset.cameras.find((camera) => camera.city === currentCity)?.id || "LIVE-CAM",
          zone,
        };

        setViolations((prev) => [newViolation, ...prev].slice(0, 320));
        setChallans((prev) => [
          {
            id: `CH-20260608-${Date.now().toString().slice(-4)}`,
            vehicle: newViolation.vehicle,
            owner: dataset.vehicleRegistry.find((item) => item.plate === newViolation.vehicle)?.owner || "Unknown Owner",
            city: currentCity,
            violationType: newViolation.type,
            amount: newViolation.fineAmount,
            status: "Pending" as const,
            issuedAt: `2026-06-08 ${newViolation.time}`,
          },
          ...prev,
        ].slice(0, 720));

        addNotification(
          newViolation.priority === "critical" ? "error" : "warning",
          `${newViolation.type} detected near ${newViolation.location}`,
          currentCity
        );

        setCitiesData((prev) => ({
          ...prev,
          [currentCity]: {
            ...prev[currentCity],
            violations: prev[currentCity].violations + 1,
            challans: prev[currentCity].challans + 1,
          },
        }));
      }

      if (Math.random() > 0.84) {
        const emergency = dataset.emergencyEvents[Math.floor(Math.random() * dataset.emergencyEvents.length)];
        addNotification("warning", `${emergency.type} route priority active on ${emergency.route}`, emergency.city);
      }

      if (Math.random() > 0.9) {
        const accident = dataset.accidents[Math.floor(Math.random() * dataset.accidents.length)];
        setAccidents((prev) => [
          {
            ...accident,
            id: `${accident.city.slice(0, 3).toUpperCase()}-ACC-LIVE-${Date.now().toString().slice(-4)}`,
            time: `2026-06-08 ${nowTime()}`,
            status: "Responding" as const,
          },
          ...prev,
        ].slice(0, 60));
        addNotification("error", `Accident escalation: ${accident.location} requiring rapid response.`, accident.city);
      }

      if (cityIndex >= 0) {
        addActivityLog(
          `${currentCity} command loop synchronized ${12 + cityIndex} intersections with updated AI timing plan`,
          "system"
        );
      }
    }, 3500);

    return () => clearInterval(interval);
  }, [
    addActivityLog,
    addNotification,
    citiesData,
    currentCity,
    dataset,
    isDemoMode,
    isEmergencyMode,
    optimizationLogs,
    vehicleCounts,
    violations,
  ]);

  const value = useMemo<AppContextType>(
    () => ({
      currentCity,
      setCurrentCity,
      stats,
      citiesData,
      cityCoords,
      notifications,
      addNotification,
      isEmergencyMode,
      toggleEmergencyMode,
      backendData,
      violations,
      challans,
      accidents,
      emergencyEvents,
      activityLogs,
      cameras,
      intersections,
      hotspots,
      reports: dataset.reports,
      adminUsers: dataset.adminUsers,
      vehicleRegistry: dataset.vehicleRegistry,
      aiInsights,
      addActivityLog,
      toggleCamera,
      isDemoMode,
      setDemoMode,
      role,
      setRole,
      availableRoles: ALL_ROLES,
      canManageSignals,
      vehicleCounts,
      optimizationLogs,
      prediction,
      hourlySeries,
      dailySeries,
      weeklySeries,
      monthlySeries,
    }),
    [
      currentCity,
      stats,
      citiesData,
      notifications,
      addNotification,
      isEmergencyMode,
      toggleEmergencyMode,
      backendData,
      violations,
      challans,
      accidents,
      emergencyEvents,
      activityLogs,
      cameras,
      intersections,
      hotspots,
      dataset.reports,
      dataset.adminUsers,
      dataset.vehicleRegistry,
      aiInsights,
      addActivityLog,
      toggleCamera,
      isDemoMode,
      role,
      canManageSignals,
      vehicleCounts,
      optimizationLogs,
      prediction,
      hourlySeries,
      dailySeries,
      weeklySeries,
      monthlySeries,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppContext must be used within AppProvider");
  }
  return context;
};
