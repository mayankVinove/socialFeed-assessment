const Feed = require('../models/Feed');
const User = require('../models/User');
const Comment = require('../models/Comment');
const { redis } = require('../config/db');
const { logError } = require('../utils/logger');

class FeedService {

  // ==================== CREATE FEED ====================
  async createFeed(userId, content, images, textPosition) {
    try {
      const feed = await Feed.create({
        userId,
        content,
        images,
        textPosition
      });

      // Fetch with user info
      const feedWithUser = await Feed.findByPk(feed.id, {
        include: [
          {
            model: User,
            as: 'user',
            attributes: ['id', 'username', 'avatar', 'fullName']
          }
        ]
      });

      await this.clearFeedCache();
      return feedWithUser;
    } catch (error) {
      await logError(error);
      throw error;
    }
  }

  // ==================== GET ALL FEEDS (with comments included) ====================
  async getFeeds(page = 1, limit = 10) {
    try {
      const cacheKey = `feeds:page:${page}:limit:${limit}`;

      // Try Redis cache first
      const cachedData = await redis.get(cacheKey);
      if (cachedData) {
        console.log('✅ Cache HIT');
        return { ...JSON.parse(cachedData), cached: true };
      }

      console.log('❌ Cache MISS');

      const offset = (page - 1) * limit;

      const { rows, count } = await Feed.findAndCountAll({
        where: { isHidden: false },
        include: [
          {
            model: User,
            as: 'user',
            attributes: ['id', 'username', 'avatar', 'fullName']
          },
          {
            model: Comment,
            as: 'comments',
            separate: true,
            limit: 5, // First 5 comments only in list view
            order: [['createdAt', 'DESC']],
            include: [
              {
                model: User,
                as: 'user',
                attributes: ['id', 'username', 'avatar']
              }
            ]
          }
        ],
        order: [['createdAt', 'DESC']],
        limit,
        offset
      });

      // Add comment count to each feed
      const feedsWithCount = await Promise.all(
        rows.map(async (feed) => {
          const commentCount = await Comment.count({
            where: { feedId: feed.id }
          });
          const feedData = feed.toJSON();
          feedData.commentCount = commentCount;
          return feedData;
        })
      );

      const result = {
        feeds: feedsWithCount,
        total: count,
        page,
        totalPages: Math.ceil(count / limit)
      };

      // Cache for 5 minutes
      await redis.setex(cacheKey, 300, JSON.stringify(result));

      return { ...result, cached: false };
    } catch (error) {
      await logError(error);
      throw error;
    }
  }

  // ==================== GET SINGLE FEED (with ALL comments) ====================
  async getFeedById(id) {
    try {
      const feed = await Feed.findByPk(id, {
        include: [
          {
            model: User,
            as: 'user',
            attributes: ['id', 'username', 'avatar', 'fullName']
          },
          {
            model: Comment,
            as: 'comments',
            separate: true,
            order: [['createdAt', 'ASC']], // Oldest first
            include: [
              {
                model: User,
                as: 'user',
                attributes: ['id', 'username', 'avatar']
              }
            ]
          }
        ]
      });

      if (!feed) return null;

      const feedData = feed.toJSON();
      feedData.commentCount = feedData.comments.length;

      return feedData;
    } catch (error) {
      await logError(error);
      throw error;
    }
  }

  // ==================== DELETE FEED ====================
  async deleteFeed(id, userId) {
    try {
      const feed = await Feed.findByPk(id);

      if (!feed) throw new Error('Feed not found');
      if (feed.userId !== userId) throw new Error('Unauthorized');

      await feed.destroy();
      await this.clearFeedCache();
    } catch (error) {
      await logError(error);
      throw error;
    }
  }

  // ==================== CLEAR CACHE ====================
  async clearFeedCache() {
    try {
      const keys = await redis.keys('feeds:*');
      if (keys.length > 0) {
        await redis.del(keys);
        console.log(`🗑️ Cleared ${keys.length} cache keys`);
      }
    } catch (error) {
      console.error('Cache clear error:', error);
    }
  }
}

module.exports = new FeedService();