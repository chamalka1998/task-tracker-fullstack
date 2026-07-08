import { useState } from "react";
import { useEffect } from "react";
import { createContext } from "react";
import { io } from "socket.io-client";

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const storedToken = localStorage.getItem("token");

    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  // Initialize WebSockets when a user logs in
  useEffect(() => {
    if (user) {
      const socketUrl = import.meta.env.VITE_WS_URL || "http://localhost:5000";
      const newSocket = io(socketUrl);
      setSocket(newSocket);

      return () => newSocket.close();
    } else {
      if (socket) {
        socket.close();
        setSocket(null);
      }
    }
  }, [user]);

  const login = (userData, token) => {
    localStorage.setItem("user", JSON.stringify(userData));
    localStorage.setItem("token", token);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <AppContext.Provider value={{ user, login, logout, loading, socket }}>
      {!loading && children}
    </AppContext.Provider>
  );
};
