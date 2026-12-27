import mongoose from 'mongoose';
import { getServerEnv } from './env';

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose | null> | null;
}

const SERVER_SELECTION_TIMEOUT_MS = 8_000;

const globalForMongo = globalThis as typeof globalThis & {
  __dreamCakeMongoCache?: MongooseCache;
};

const cache: MongooseCache = globalForMongo.__dreamCakeMongoCache ?? {
  conn: null,
  promise: null,
};

globalForMongo.__dreamCakeMongoCache = cache;

function getConnectionReadyState(): number {
  return mongoose.connection.readyState;
}

function waitForConnectionChange(): Promise<boolean> {
  const connection = mongoose.connection;

  return new Promise((resolve) => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const cleanup = () => {
      if (timer) clearTimeout(timer);
      connection.removeListener('connected', handleConnected);
      connection.removeListener('disconnected', handleDisconnected);
      connection.removeListener('error', handleDisconnected);
    };
    const finish = (connected: boolean) => {
      cleanup();
      resolve(connected);
    };
    const handleConnected = () => finish(true);
    const handleDisconnected = () => finish(false);

    connection.once('connected', handleConnected);
    connection.once('disconnected', handleDisconnected);
    connection.once('error', handleDisconnected);
    timer = setTimeout(
      () => finish(getConnectionReadyState() === 1),
      SERVER_SELECTION_TIMEOUT_MS
    );

    if (getConnectionReadyState() === 1) {
      finish(true);
    } else if (getConnectionReadyState() === 0) {
      finish(false);
    }
  });
}

export async function connectDatabase(): Promise<boolean> {
  const { mongodbUri } = getServerEnv();
  if (!mongodbUri) {
    return false;
  }

  if (getConnectionReadyState() === 1) {
    cache.conn = mongoose;
    return true;
  }

  if (getConnectionReadyState() === 2 || getConnectionReadyState() === 3) {
    const connected = await waitForConnectionChange();
    if (connected && getConnectionReadyState() === 1) {
      cache.conn = mongoose;
      return true;
    }
    if (getConnectionReadyState() !== 0) {
      return false;
    }
  }

  if (!cache.promise) {
    cache.promise = mongoose
      .connect(mongodbUri, {
        serverSelectionTimeoutMS: SERVER_SELECTION_TIMEOUT_MS,
      })
      .then((instance) => {
        cache.conn = instance;
        return instance;
      })
      .catch((error) => {
        cache.promise = null;
        cache.conn = null;
        console.error(
          '[db] MongoDB connection error:',
          error instanceof Error ? error.message : 'Unknown error'
        );
        return null;
      });
  }

  const connectionPromise = cache.promise;
  try {
    const connected = await connectionPromise;
    return Boolean(connected && getConnectionReadyState() === 1);
  } finally {
    if (cache.promise === connectionPromise) {
      cache.promise = null;
    }
  }
}
