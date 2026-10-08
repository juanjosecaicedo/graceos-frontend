import Echo from "laravel-echo";
import Pusher from "pusher-js";

declare global {
  interface Window {
    Echo: Echo<'reverb'>;
    Pusher: typeof Pusher;
  }
}

let echoInstance: Echo<'reverb'> | null = null;

export const getEcho = (token?: string): Echo<'reverb'> | null => {
  if (typeof window === 'undefined') {
    return null; // Evita ejecución durante SSR
  }

  if (!echoInstance) {
    window.Pusher = Pusher;

    const host = process.env.NEXT_PUBLIC_REVERB_HOST || 'localhost';
    const port = Number(process.env.NEXT_PUBLIC_REVERB_PORT) || 8080;
    const isHttps = (process.env.NEXT_PUBLIC_REVERB_SCHEME ?? 'http') === 'https';

    echoInstance = new Echo({
      broadcaster: 'reverb',
      key: process.env.NEXT_PUBLIC_REVERB_APP_KEY,
      wsHost: host,
      wsPort: !isHttps ? port : 80,
      wssPort: isHttps ? port : 443,
      forceTLS: isHttps,
      enabledTransports: ['ws', 'wss'],
      // Endpoint de autorización para canales privados de Laravel
      authEndpoint: '/api/broadcasting/auth',
      auth: {
        headers: {
          Accept: 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      },
    });
  }

  return echoInstance;
};
