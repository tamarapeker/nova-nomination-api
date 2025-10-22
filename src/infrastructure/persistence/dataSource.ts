import "reflect-metadata";
import { DataSource, DataSourceOptions } from "typeorm";
import { config } from "dotenv";
import * as path from "path";

config();

const databaseName =
  process.env.NODE_ENV === "test"
    ? process.env.DB_NAME_TEST
    : process.env.DB_NAME;

export const dataSourceOptions: DataSourceOptions = {
  type: "postgres",
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 5432,
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: databaseName,
  synchronize:
    process.env.NODE_ENV === "development" || process.env.NODE_ENV === "test",
  logging: false,
  entities: [path.join(__dirname, "/typeorm/entities/**/*.entity{.ts,.js}")],
  migrations: [],
  subscribers: [],
};

const AppDataSource = new DataSource(dataSourceOptions);

export default AppDataSource;
