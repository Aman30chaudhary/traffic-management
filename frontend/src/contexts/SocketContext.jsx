import { createContext, useContext, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import toast from "react-hot-toast";
import { useAuth } from "./AuthContext";

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const { user } = useAuth();
  const socketRef = useRef(null);
  const [connected, setConnected] = useState(false);
  const [recentViolations, setRecentViolations] = useState([]);

  useEffect(() => {
    if (!user) return;

    const token = localStorage.getItem("token");
    const socket = io(import.meta.env.VITE_SOCKET_URL || "", {
      auth: { token },
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionDelay: 2000,
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      setConnected(true);
    });

    socket.on("disconnect", () => {
      setConnected(false);
    });

    socket.on("new_violation", (data) => {
      setRecentViolations(prev => [data, ...prev].slice(0, 50));

      const label = data.violation_type?.replace(/_/g, " ") || "Violation";
      toast.error(
        `🚨 ${label} — ${data.vehicle_number} @ ${data.location || "Unknown"}`,
        { duration: 6000, id: data.challan?.challanNumber }
      );
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [user]);

  const joinCamera = (cameraId) => socketRef.current?.emit("join_camera", cameraId);
  const leaveCamera = (cameraId) => socketRef.current?.emit("leave_camera", cameraId);

  return (
    <SocketContext.Provider value={{ socket: socketRef.current, connected, recentViolations, joinCamera, leaveCamera }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const ctx = useContext(SocketContext);
  if (!ctx) throw new Error("useSocket must be used within SocketProvider");
  return ctx;
};
