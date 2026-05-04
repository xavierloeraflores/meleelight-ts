import { MeleeLightApp } from '@/game/engine';

function bootstrap(): void {
  const app = new MeleeLightApp();
  window.meleeLightApp = app;
  window.start = () => app.start();
  app.start();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
} else {
  bootstrap();
}
