const { defineModels } = require("./index-models");

let models = null;

const initModels = (sequelize) => {
  if (!models) {
    models = defineModels(sequelize);
  }
  return models;
};

module.exports = initModels;
