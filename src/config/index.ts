import dotenv from "dotenv";
import path from "path";

dotenv.config({
  path: path.resolve(process.cwd(), ".env"),
});

const config = {
  port: process.env.PORT || "5000",
  node_env: process.env.NODE_ENV,
  db_url: process.env.DATABASE_URL,
  access_token: process.env.JWT_SECRET,
  access_token_expires_in: process.env.JWT_EXPIRES_IN || "7d",
};

export default config;
