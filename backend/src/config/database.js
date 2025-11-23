const { Sequelize } = require("sequelize");
require("dotenv").config();

// Connection without DB (used only to create database)
const setupSequelize = new Sequelize(
  "",
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: "mysql",
    logging: false,
  }
);

const createDatabase = async () => {
  try {
    // Create DB if missing
    await setupSequelize.query(
      `CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME}\`;`
    );
    console.log("Database available");

    // Connect to actual DB
    const sequelize = new Sequelize(
      process.env.DB_NAME,
      process.env.DB_USER,
      process.env.DB_PASS,
      {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        dialect: "mysql",
        logging: process.env.NODE_ENV === "development" ? console.log : false,
      }
    );

    await sequelize.authenticate();
    console.log("DB connection successful");

    return sequelize;
  } catch (error) {
    console.error("Database initialization failed:", error.message);
    throw error;
  }
};

module.exports = createDatabase;
