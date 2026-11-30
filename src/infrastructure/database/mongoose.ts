import mongoose, { type Connection } from "mongoose";

const connectionCache = new Map<string, Promise<Connection>>();

export const connectToDatabase = (
	uri: string | undefined,
	connectionName: "read" | "admin",
): Promise<Connection> => {
	if (!uri) {
		throw new Error(`Falta la variable MONGODB_${connectionName.toUpperCase()}_URI`);
	}

	const cachedConnection = connectionCache.get(connectionName);
	if (cachedConnection) return cachedConnection;

	const connectionPromise = mongoose
		.createConnection(uri, {
			autoIndex: false,
			maxPoolSize: 5,
			minPoolSize: 0,
			serverSelectionTimeoutMS: 10_000,
		})
		.asPromise()
		.catch((error: unknown) => {
			connectionCache.delete(connectionName);
			throw error;
		});

	connectionCache.set(connectionName, connectionPromise);
	return connectionPromise;
};

export const getReadDatabaseConnection = () =>
	connectToDatabase(import.meta.env.MONGODB_READ_URI, "read");
