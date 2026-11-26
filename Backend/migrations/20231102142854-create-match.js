'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Matches', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      id_equip1: {
        allowNull: true,
        type: Sequelize.INTEGER
      },
      id_equip2: {
        allowNull: true,
        type: Sequelize.INTEGER
      },
      score_equip1: {
        allowNull: true,
        type: Sequelize.INTEGER
      },
      score_equip2: {
        allowNull: true,
        type: Sequelize.INTEGER
      },
      point1:{
        default:0,
        type: Sequelize.INTEGER
      },
      point2:{
        default:0,
        type: Sequelize.INTEGER
      },
      arbitre:{
        allowNull: true,
        type: Sequelize.STRING
      },
      type:{
        allowNull: false,
        type: Sequelize.INTEGER
      },
      date: {
        allowNull: false,
        type: Sequelize.DATE
      },
      id_tournoi:{
        allowNull:false,
        type: Sequelize.INTEGER
      },
      next:{
        allowNull:true,
        type: Sequelize.INTEGER
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Matches');
  }
};