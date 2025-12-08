// services/feedService.js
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
        content: content || null,
        images: images || [],
        textPosition: textPosition || 'above'
      });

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

  // ==================== GET ALL FEEDS ====================
  async getFeeds(page = 1, limit = 10) {
    try {
      const cacheKey = `feeds:page:${page}:limit:${limit}`;

      const cachedData = await redis.get(cacheKey);
      if (cachedData) {
        console.log('✅ Cache HIT');
        return { ...JSON.parse(cachedData), cached: true };
      }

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
            include: [
              {
                model: User,
                as: 'user',
                attributes: ['id', 'username', 'avatar', 'fullName']
              }
            ],
            order: [[['createdAt', 'ASC']],
            [{ model: Comment, as: 'comments' }, 'createdAt', 'ASC']]
          }
        ],
        order: [['createdAt', 'DESC']],
        limit,
        offset
      });


      const feeds = rows.map(feed => {
        const feedData = feed.toJSON();

        const formattedComments = (feedData.comments || []).map(comment => ({
          id: comment.id,
          content: comment.content,
          text: comment.content, 
          feedId: comment.feedId,
          userId: comment.userId,
          createdAt: comment.createdAt,
          updatedAt: comment.updatedAt,
          user: comment.user,
          userName: comment.user?.fullName || comment.user?.username || 'Unknown User',
          userAvatar: comment.user?.avatar || null
        }));
        return {
          id: feedData.id,
          content: feedData.content,
          images: feedData.images,
          textPosition: feedData.textPosition,
          reportCount: feedData.reportCount,
          isHidden: feedData.isHidden,
          createdAt: feedData.createdAt,
          updatedAt: feedData.updatedAt,
          postedBy: feedData.user,
          comments: formattedComments || [],
          commentCount: feedData.comments ? feedData.comments.length : 0
        };
      });

      const result = {
        feeds,
        total: count,
        page,
        totalPages: Math.ceil(count / limit)
      };

      await redis.setex(cacheKey, 300, JSON.stringify(result));

      return { ...result, cached: false };
    } catch (error) {
      await logError(error);
      throw error;
    }
  }

  // ==================== GET SINGLE FEED ====================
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
            include: [
              {
                model: User,
                as: 'user',
                attributes: ['id', 'username', 'avatar']
              }
            ],
            order: [['createdAt', 'ASC']]
          }
        ]
      });

      if (!feed) return null;

      const feedData = feed.toJSON();
      return {
        id: feedData.id,
        content: feedData.content,
        images: feedData.images,
        textPosition: feedData.textPosition,
        reportCount: feedData.reportCount,
        isHidden: feedData.isHidden,
        createdAt: feedData.createdAt,
        updatedAt: feedData.updatedAt,
        postedBy: feedData.user,
        comments: feedData.comments || [],
        commentCount: feedData.comments ? feedData.comments.length : 0
      };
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