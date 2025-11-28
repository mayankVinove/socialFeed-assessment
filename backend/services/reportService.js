const Report = require('../models/Report');
const Feed = require('../models/Feed');
const User = require('../models/User');
const { redis } = require('../config/db');

class ReportService {

  // ==================== REPORT FEED ====================
  async reportFeed(feedId, userId, reason) {
    // Check if feed exists
    const feed = await Feed.findByPk(feedId);

    if (!feed) {
      throw new Error('Feed not found');
    }

    // Can't report own post
    if (feed.userId === userId) {
      throw new Error('Cannot report your own post');
    }

    // Check if already reported
    const existing = await Report.findOne({
      where: { feedId, userId }
    });

    if (existing) {
      throw new Error('You have already reported this feed');
    }

    // Create report
    await Report.create({
      feedId,
      userId,
      reason: reason || 'No reason provided'
    });

    // Count total unique reports
    const reportCount = await Report.count({
      where: { feedId }
    });

    // Update feed
    feed.reportCount = reportCount;

    // Hide if 3+ unique reports
    if (reportCount >= 3 && !feed.isHidden) {
      feed.isHidden = true;
      console.log(`🚫 Feed ${feedId} hidden due to ${reportCount} reports`);
    }

    await feed.save();

    // Clear cache
    await this.clearFeedCache();

    return {
      message: reportCount >= 3
        ? 'Feed has been hidden due to multiple reports'
        : 'Report submitted successfully',
      reportCount,
      isHidden: feed.isHidden
    };
  }

  // ==================== GET REPORTS ====================
  async getReports(feedId) {
    return await Report.findAll({
      where: { feedId },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'username']
        }
      ],
      order: [['createdAt', 'DESC']]
    });
  }

  // ==================== CLEAR CACHE ====================
  async clearFeedCache() {
    try {
      const keys = await redis.keys('feeds:*');
      if (keys.length > 0) {
        await redis.del(keys);
        console.log('🗑️ Cache cleared (report update)');
      }
    } catch (error) {
      console.error('Cache clear error:', error);
    }
  }
}

module.exports = new ReportService();