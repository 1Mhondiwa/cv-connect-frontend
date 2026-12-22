import { io } from 'socket.io-client';
import { API_BASE_URL } from './api';
import { getToken } from './session';

// An open connection keeps the server running, so a tab that nobody has touched
// for a while lets go of it. The next touch connects again and catches up.
const REST_AFTER = 10 * 60_000;
const SIGNS_OF_LIFE = ['pointermove', 'pointerdown', 'keydown', 'visibilitychange'];

let socket = null;
let restTimer = null;
let isResting = false;
let holds = 0;

const rest = () => {
  if (!socket || holds > 0) return;
  isResting = true;
  socket.disconnect();
};

const stayAwake = () => {
  clearTimeout(restTimer);
  restTimer = setTimeout(rest, REST_AFTER);
  if (!isResting) return;
  isResting = false;
  socket.connect();
};

// One live connection for the whole app, signed in with the same token as the API.
export const getSocket = () => {
  if (!socket) {
    socket = io(API_BASE_URL, {
      // Read on every attempt, so a reconnect uses the current sign-in
      auth: (send) => send({ token: getToken() }),
      // Long polling needs every request to reach the same server, and there can be several
      transports: ['websocket'],
    });
    SIGNS_OF_LIFE.forEach((event) => document.addEventListener(event, stayAwake));
    stayAwake();
  }
  return socket;
};

export const closeSocket = () => {
  SIGNS_OF_LIFE.forEach((event) => document.removeEventListener(event, stayAwake));
  clearTimeout(restTimer);
  isResting = false;
  socket?.disconnect();
  socket = null;
};

// Keeps the connection open while nobody touches the page, as in a video call.
// Returns a function that lets it rest again.
export const holdOpen = () => {
  holds += 1;
  return () => {
    holds -= 1;
    if (socket) stayAwake();
  };
};

// Listens until the returned function is called. `connect` also runs when the
// connection opens, which is the moment to catch up on anything missed before it.
export const onLive = (handlers) => {
  const live = getSocket();
  Object.entries(handlers).forEach(([event, handler]) => live.on(event, handler));
  return () => Object.entries(handlers).forEach(([event, handler]) => live.off(event, handler));
};
