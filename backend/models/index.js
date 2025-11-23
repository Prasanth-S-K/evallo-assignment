// backend/models/index.js

const { Sequelize, DataTypes } = require("sequelize");
const config = require("../config/config.json")[
  process.env.NODE_ENV || "development"
];

const sequelize = new Sequelize(
  config.database,
  config.username,
  config.password,
  {
    host: config.host,
    dialect: config.dialect,
    logging: false,
  }
);

// Import models explicitly
const defineModels = require("./index-models");
const models = defineModels(sequelize);

// Attach Sequelize instance
models.sequelize = sequelize;
models.Sequelize = Sequelize;

module.exports = models;
