export {};

declare global {
  interface Window {
    offlineMode?: boolean;
    start?: () => void;
    meleeLightApp?: import('../game/engine').MeleeLightApp;
    electronAPI?: {
      platform: string;
      version: string;
    };
  }
}
