'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Pool extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  Pool.init({
    name: DataTypes.STRING,
    idtournoi: DataTypes.INTEGER,
    idequipe: DataTypes.INTEGER,
    point: DataTypes.INTEGER,
    nbr:{
      type:DataTypes.INTEGER,
      defaultValue:0
    }
  }, {
    sequelize,
    modelName: 'Pool',
  });
  return Pool;
};