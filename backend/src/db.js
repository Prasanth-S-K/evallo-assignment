const createDatabase = require("./config/database");
const initModels = require("./models");
const { createSeedData } = require("../seeders/seedData");

const initDB = async () => {
  try {
    const sequelize = await createDatabase();

    // Initialize models
    const models = initModels(sequelize);
    console.log("---------------Models initialized.---------------");

    // Sync schema
    await sequelize.sync({ force: false, alter: false });
    console.log("---------------Database synchronized.---------------");

    // Seed only if needed
    await createSeedData(models);

    return { sequelize, models };
  } catch (error) {
    console.error(
      "---------------Database initialization failed:",
      error.message
    );
    throw error;
  }
};

module.exports = { initDB };
