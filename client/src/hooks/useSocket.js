import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';

const useSocket = () => {
  const { user } = useAuth();
  // useRef keeps the socket instance stable across re-renders
  // if we used useState, a new socket would be created every render
  const socketRef = useRef(null);

  useEffect(() => {
    // Only connect if user is logged in
    if (!user) return;

    // Connect to the Socket.IO server
    // Empty string means same host — proxied via Vite to localhost:5000
    socketRef.current = io(import.meta.env.VITE_API_URL || 'http://localhost:5000', {
      transports: ['websocket'],
    });

    const socket = socketRef.current;

    socket.on('connect', () => {
      console.log('Socket connected:', socket.id);
      // Immediately join the org room after connecting
      // This is what the server listens for in the 'join:org' handler
      socket.emit('join:org', user.org_id);
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    // Cleanup — disconnect when component unmounts or user logs out
    return () => {
      socket.disconnect();
    };
  }, [user]); // re-run if user changes (login/logout)

  return socketRef.current;
};

export default useSocket;