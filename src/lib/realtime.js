import { io } from 'socket.io-client';
import { API_BASE_URL } from './api';
import { getToken } from './session';

let socket = null;

// One live connection for the whole app, signed in with the same token as the API.
export const getSocket = () => {
  if (!socket) {
    socket = io(API_BASE_URL, {
      // Read on every attempt, so a reconnect uses the current sign-in
      auth: (send) => send({ token: getToken() }),
      transports: ['websocket', 'polling'],
    });
  }
  return socket;
};

export const closeSocket = () => {
  socket?.disconnect();
  socket = null;
};

// Listens until the returned function is called. `connect` also runs when the
// connection opens, which is the moment to catch up on anything missed before it.
export const onLive = (handlers) => {
  const live = getSocket();
  Object.entries(handlers).forEach(([event, handler]) => live.on(event, handler));
  return () => Object.entries(handlers).forEach(([event, handler]) => live.off(event, handler));
};
