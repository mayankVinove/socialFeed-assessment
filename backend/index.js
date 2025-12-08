const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { sequelize, connectMongo } = require('./config/db');
const routes = require('./routes');
const errorHandler = require('./middleware/errorHandler');

// Import models to set up associations
const User = require('./models/User');
const Feed = require('./models/Feed');
const Comment = require('./models/Comment');
const Report = require('./models/Report');

// User has many Feeds (One user can create many posts)
User.hasMany(Feed, {
  foreignKey: 'userId',
  as: 'feeds',
  onDelete: 'CASCADE'
});
Feed.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user'
});

// Feed has many Comments (One post can have many comments)
Feed.hasMany(Comment, {
  foreignKey: 'feedId',
  as: 'comments',
  onDelete: 'CASCADE'
});
Comment.belongsTo(Feed, {
  foreignKey: 'feedId',
  as: 'feed'
});

// User has many Comments (One user can make many comments)
User.hasMany(Comment, {
  foreignKey: 'userId',
  as: 'comments',
  onDelete: 'CASCADE'
});
Comment.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user'
});

// Feed has many Reports (One post can have many reports)
Feed.hasMany(Report, {
  foreignKey: 'feedId',
  as: 'reports',
  onDelete: 'CASCADE'
});
Report.belongsTo(Feed, {
  foreignKey: 'feedId',
  as: 'feed'
});

// User has many Reports (One user can report many posts)
User.hasMany(Report, {
  foreignKey: 'userId',
  as: 'reports',
  onDelete: 'CASCADE'
});
Report.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user'
});

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));  // Increase JSON limit
app.use(express.urlencoded({ extended: true, limit: '50mb' }));  // Increase URL-encoded limit
app.use('/uploads', express.static('uploads'));

// Routes
app.use('/api', routes);

// Error handler
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await sequelize.authenticate();
    
    // Sync models (use { force: true } to reset DB, to sink database)
    await sequelize.sync({ alter: true });

    // Connect to MongoDB
    await connectMongo();

    // Start server
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Server startup error:', error);
    process.exit(1);
  }
};

startServer();