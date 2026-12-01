import { Server } from 'socket.io';
import { startDemoSimulation, stopDemoSimulation } from './socketService.js';

let ioInstance: Server | null = null;

export const demoDataService = {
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