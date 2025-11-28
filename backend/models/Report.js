const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Report = sequelize.define('Report', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  feedId: {
    type: DataTypes.UUID,
    allowNull: false
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false
  },
  reason: DataTypes.STRING
}, {
  tableName: 'reports',
  timestamps: true,
  indexes: [
    { unique: true, fields: ['feedId', 'userId'] }
  ]
});

module.exports = Report;