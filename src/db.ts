import "dotenv/config";
import pg from "pg";

export const pool = new pg.Pool({
  host: process.env.PG_HOST || "localhost",
  port: Number(process.env.PG_PORT || 5432),
  user: process.env.PG_USER || "postgres",
  password: process.env.PG_PASSWORD || "postgres",
  database: process.env.PG_DATABASE || "ecommerce",
  max: 10,
  idleTimeoutMillis: 60000,
});
