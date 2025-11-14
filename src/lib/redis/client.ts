import { Redis, RedisOptions } from "ioredis";

interface RedisConfig {
  host: string;
  port: number;
  password?: string;
  username?: string;
  tls?: any;
  db?: number;
}

class RedisClient {
  private static instance: Redis | null = null;
  private static connectionPromise: Promise<Redis> | null = null;

  private static getConfigFromEnv(): RedisConfig {
    const url = process.env.REDIS_URL;

    if (url) {
      try {
        const u = new URL(url);
        return {
          host: u.hostname,
          port: Number(u.port || 6379),
          password: u.password || undefined,
          username: u.username || undefined,
          tls: u.protocol === "rediss:" ? {} : undefined,
          db: Number(u.pathname.slice(1) || 0),
        };
      } catch (err) {
        console.error("[Redis] Error al parsear REDIS_URL:", err);
        throw new Error("REDIS_URL inválida");
      }
    }

    // Fallback con variables individuales
    const host = process.env.REDIS_HOST;
    const port = process.env.REDIS_PORT;

    if (!host && !port) {
      throw new Error("No se encontraron variables de configuración de Redis (REDIS_URL o REDIS_HOST/REDIS_PORT)");
    }

    return {
      host: host || "127.0.0.1",
      port: Number(port || 6379),
      password: process.env.REDIS_PASSWORD,
      username: process.env.REDIS_USERNAME,
      db: Number(process.env.REDIS_DB || 0),
    };
  }

  static async getConnection(): Promise<Redis> {
    // Si ya existe una conexión, retornarla
    if (this.instance?.status === "ready") {
      return this.instance;
    }

    // Si hay una conexión en progreso, esperar a que termine
    if (this.connectionPromise) {
      return this.connectionPromise;
    }

    // Crear nueva conexión
    this.connectionPromise = this.createConnection();

    try {
      this.instance = await this.connectionPromise;
      return this.instance;
    } finally {
      this.connectionPromise = null;
    }
  }

  private static async createConnection(): Promise<Redis> {
    const config = this.getConfigFromEnv();

    const options: RedisOptions = {
      host: config.host,
      port: config.port,
      password: config.password,
      username: config.username,
      tls: config.tls,
      db: config.db,
      retryStrategy: (times: number) => {
        const delay = Math.min(times * 50, 2000);
        console.warn(`[Redis] Reintentando conexión (intento ${times})...`);
        return delay;
      },
      reconnectOnError: (err: Error) => {
        const targetError = "READONLY";
        if (err.message.includes(targetError)) {
          console.error("[Redis] Error READONLY detectado, reconectando...");
          return true;
        }
        return false;
      },
      maxRetriesPerRequest: 3,
      enableReadyCheck: true,
      lazyConnect: true,
    };

    const redis = new Redis(options);

    // Event listeners
    redis.on("connect", () => {
      console.log(`[Redis] Conectando a ${config.host}:${config.port}...`);
    });

    redis.on("ready", () => {
      console.log(`✅ [Redis] Conexión establecida exitosamente`);
    });

    redis.on("error", (err) => {
      console.error(`❌ [Redis] Error de conexión:`, err.message);
    });

    redis.on("close", () => {
      console.warn(`⚠️ [Redis] Conexión cerrada`);
    });

    redis.on("reconnecting", () => {
      console.log(`🔄 [Redis] Reconectando...`);
    });

    // Conectar explícitamente
    await redis.connect();

    return redis;
  }

  static async disconnect(): Promise<void> {
    if (this.instance) {
      await this.instance.quit();
      this.instance = null;
      console.log("[Redis] Desconectado correctamente");
    }
  }

  static async ping(): Promise<boolean> {
    try {
      const redis = await this.getConnection();
      const result = await redis.ping();
      return result === "PONG";
    } catch (err) {
      console.error("[Redis] Ping falló:", err);
      return false;
    }
  }

  static getConnectionOptions(): RedisOptions {
    const config = this.getConfigFromEnv();
    return {
      host: config.host,
      port: config.port,
      password: config.password,
      username: config.username,
      tls: config.tls,
      db: config.db,
      maxRetriesPerRequest: null, // Para BullMQ
    };
  }
}

export default RedisClient;