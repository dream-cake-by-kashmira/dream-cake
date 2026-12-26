import mongoose from 'mongoose';
import { getServerEnv } from './env';

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose | null> | null;
}

const globalForMongo = globalThis as typeof globalThis & {
  __dreamCakeMongoCache?: MongooseCache;
};

const cache: MongooseCache = globalForMongo.__dreamCakeMongoCache ?? {
  conn: null,
  promise: null,
};

globalForMongo.__dreamCakeMongoCache = cache;

export async function connectDatabase(): Promise<boolean> {
  if (cache.conn && mongoose.connection.readyState === 1) {
    return true;
  }

  const { mongodbUri } = getServerEnv();
  if (!mongodbUri) {
    return false;
  }

  if (!cache.promise) {
    cache.promise = mongoose
      .connect(mongodbUri, {
        serverSelectionTimeoutMS: 8000,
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

  const connected = await cache.promise;
  return Boolean(connected && mongoose.connection.readyState === 1);
}
