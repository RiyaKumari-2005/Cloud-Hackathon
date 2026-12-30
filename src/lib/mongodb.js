
import dns from "node:dns";
import { MongoClient } from "mongodb";

// Use public DNS resolvers for MongoDB SRV lookups
dns.setServers(["8.8.8.8", "1.1.1.1"]);
console.log("DNS servers:", dns.getServers());

const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error("MONGODB_URI is missing. Check your .env.local file.");
}

const options = {};

let client;
let clientPromise;

if (process.env.NODE_ENV === "development") {
  if (!global._mongoClientPromise) {
    client = new MongoClient(uri, options);
    global._mongoClientPromise = client.connect();
  }

  clientPromise = global._mongoClientPromise;
} else {
  client = new MongoClient(uri, options);
  clientPromise = client.connect();
}

export default clientPromise;
