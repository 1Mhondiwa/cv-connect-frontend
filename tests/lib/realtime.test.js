import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { closeSocket, getSocket, holdOpen } from '../../src/lib/realtime';

vi.unmock('../../src/lib/realtime');
vi.mock('socket.io-client', () => ({ io: () => ({ connect: vi.fn(), disconnect: vi.fn() }) }));

const minutes = (count) => vi.advanceTimersByTime(count * 60_000);
const touch = () => document.dispatchEvent(new Event('pointermove'));

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  closeSocket();
  vi.useRealTimers();
});

it('rests when nobody touches the page, and returns at the next touch', () => {
  const socket = getSocket();
  minutes(9);
  touch();
  minutes(9);
  expect(socket.disconnect).not.toHaveBeenCalled();
  minutes(1);
  expect(socket.disconnect).toHaveBeenCalledTimes(1);
  touch();
  touch();
  expect(socket.connect).toHaveBeenCalledTimes(1);
});

it('stays open during a call', () => {
  const socket = getSocket();
  const letGo = holdOpen();
  minutes(60);
  expect(socket.disconnect).not.toHaveBeenCalled();
  letGo();
  minutes(10);
  expect(socket.disconnect).toHaveBeenCalledTimes(1);
});
