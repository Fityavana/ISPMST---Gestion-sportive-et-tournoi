'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Tournoi extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  Tournoi.init({
    name: DataTypes.STRING,
    type: DataTypes.STRING,
    nbr_pool: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'Tournoi',
  });
  return Tournoi;
};