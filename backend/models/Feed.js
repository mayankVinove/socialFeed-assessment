const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Feed = sequelize.define('Feed', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {         // 👈 Add this
      model: 'users',
      key: 'id'
    }
  },
  content: DataTypes.TEXT,
  images: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    defaultValue: []
  },
  textPosition: {
    type: DataTypes.ENUM('above', 'below'),
    defaultValue: 'above'
  },
  reportCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  isHidden: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  tableName: 'feeds',
  timestamps: true
});

module.exports = Feed;