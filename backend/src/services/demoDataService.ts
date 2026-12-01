import { Server } from 'socket.io';
import { startDemoSimulation, stopDemoSimulation } from './socketService.js';

let ioInstance: Server | null = null;

interface DemoDataService {
  start(io: Server): void;
  stop(): void;
  getIo(): Server | null;
  isRunning(): boolean;
}

export const demoDataService: DemoDataService = {
  start(io: Server) {
    ioInstance = io;
    startDemoSimulation(io);
  },

  stop() {
    stopDemoSimulation();
    ioInstance = null;
  },

  getIo() {
    return ioInstance;
  },

  isRunning() {
    return ioInstance !== null;
  },
};