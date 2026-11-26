'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Match extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  Match.init({
    id_equip1: {
      type:DataTypes.INTEGER,
      allowNull:true
    },
    id_equip2:{
      type:DataTypes.INTEGER,
      allowNull:true
    },
    score_equip1: {
      type:DataTypes.INTEGER,
      allowNull:true,
    },
    score_equip2: {
      type:DataTypes.INTEGER,
      allowNull:true
    },
    point1:DataTypes.INTEGER,
    point2:DataTypes.INTEGER,
    arbitre: DataTypes.STRING,
    type: DataTypes.INTEGER,
    date: DataTypes.DATE,
    id_tournoi:DataTypes.INTEGER,
    next:DataTypes.INTEGER,
  }, {
    sequelize,
    modelName: 'Match',
  });
  return Match;
};