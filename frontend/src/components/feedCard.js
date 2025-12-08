import React, { useState } from 'react';
import {
  Card,
  CardHeader,
  CardContent,
  CardActions,
  IconButton,
  Typography,
  Box,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Button,
  Collapse,
} from '@mui/material';
import {
  MoreHoriz,
  ThumbUp,
  ThumbUpOutlined,
  ChatBubbleOutline,
  Share,
  Flag,
} from '@mui/icons-material';
import { formatDistanceToNow } from 'date-fns';
import ImageGrid from './imageGrid';
import CommentSection from './commentSection';
import ReportModal from './reportModal';

const FeedCard = ({
  feed,
  currentUser,
  onToggleLike,
  onAddComment,
  handleReportAPi
}) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const [showComments, setShowComments] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  let user = localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : null

  // Safety checks
  if (!feed) return null;

  const isOwnFeed = feed?.postedBy?.id === user?.id;
  const comments = feed?.comments || [];
  const likes = feed?.likes || 0;
  const images = feed?.images || [];

  const handleMenuOpen = (event) => setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  const handleReport = async () => {
    handleMenuClose();
    setReportModalOpen(true);
  };

  const handleReportSubmit = (reason, additionalInfo) => {
    console.log(`Feed ${feed?.id} reported: ${reason}`, additionalInfo);

    handleReportAPi(feed?.id, reason, additionalInfo);
  };

  const renderContent = () => {
    const textContent = feed?.content && (
      <Typography
        variant="body1"
        sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', px: 2, pb: images.length > 0 ? 2 : 0 }}
      >
        {feed?.content}
      </Typography>
    );

    const imageContent = images.length > 0 && (
      <Box sx={{ px: 6 }}>
        <ImageGrid images={images} />
      </Box>
    );

    if (feed?.textPosition === 'below') {
      return (
        <>
          {imageContent}
          {textContent && <Box sx={{ pt: 2 }}>{textContent}</Box>}
        </>
      );
    }

    return (
      <>
        {textContent}
        {imageContent}
      </>
    );
  };

  return (
    <>
      <Card sx={{ mb: 2, borderRadius: 3, boxShadow: '0 1px 2px rgba(0,0,0,0.1)' }}>
        {/* Header */}
        <CardHeader
          action={!isOwnFeed &&
            <IconButton onClick={handleMenuOpen}>
              <MoreHoriz />
            </IconButton>
          }
          title={
            <Typography variant="subtitle1" fontWeight={600}>
              {feed?.postedBy?.fullName || feed?.user?.fullName || 'Unknown User'}
            </Typography>
          }
          subheader={
            <Typography variant="caption" color="text.secondary">
              {feed?.createdAt 
                ? formatDistanceToNow(new Date(feed.createdAt), { addSuffix: true })
                : 'Unknown time'
              }
            </Typography>
          }
          sx={{ pb: 1 }}
        />

        {/* Content */}
        <CardContent sx={{ pt: 0, px: 0, pb: 1 }}>{renderContent()}</CardContent>

        {/* Likes & Comments Count */}
        {(likes > 0 || comments.length > 0) && (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              px: 2,
              py: 1,
              borderTop: '1px solid #e0e0e0',
            }}
          >
            {likes > 0 && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <Box
                  sx={{
                    width: 18,
                    height: 18,
                    borderRadius: '50%',
                    background: 'linear-gradient(45deg, #1877f2, #42b72a)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <ThumbUp sx={{ fontSize: 10, color: '#fff' }} />
                </Box>
                <Typography variant="body2" color="text.secondary">
                  {likes}
                </Typography>
              </Box>
            )}
            {comments.length > 0 && (
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ cursor: 'pointer', '&:hover': { textDecoration: 'underline' } }}
                onClick={() => setShowComments(!showComments)}
              >
                {comments.length} comment{comments.length !== 1 ? 's' : ''}
              </Typography>
            )}
          </Box>
        )}

        <CardActions sx={{ borderTop: '1px solid #e0e0e0', px: 1, py: 0.5 }}>
          <Button
            fullWidth
            startIcon={feed?.isLiked ? <ThumbUp /> : <ThumbUpOutlined />}
            onClick={() => onToggleLike(feed?.id)}
            sx={{
              color: feed?.isLiked ? '#1877f2' : '#65676b',
              textTransform: 'none',
              fontWeight: 600,
              py: 1,
              '&:hover': { backgroundColor: '#f0f2f5' },
            }}
          >
            Like
          </Button>
          <Button
            fullWidth
            startIcon={<ChatBubbleOutline />}
            onClick={() => setShowComments(!showComments)}
            sx={{
              color: '#65676b',
              textTransform: 'none',
              fontWeight: 600,
              py: 1,
              '&:hover': { backgroundColor: '#f0f2f5' },
            }}
          >
            Comment
          </Button>
          <Button
            fullWidth
            startIcon={<Share />}
            sx={{
              color: '#65676b',
              textTransform: 'none',
              fontWeight: 600,
              cursor: 'not-allowed',
              py: 1,
              '&:hover': { backgroundColor: '#f0f2f5' },
            }}
          >
            Share
          </Button>
        </CardActions>

        {/* Comments */}
        <Collapse in={showComments}>
          <Box sx={{ px: 2, pb: 2 }}>
            <Divider sx={{ mb: 2 }} />
            <CommentSection
              feedId={feed?.id}
              comments={comments}
              currentUser={user}
              onAddComment={onAddComment}
            />
          </Box>
        </Collapse>

        {/* Menu */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
          PaperProps={{ sx: { borderRadius: 2, minWidth: 200, mt: 1 } }}
        >
          <MenuItem onClick={handleReport}>
            <ListItemIcon><Flag fontSize="small" color="error" /></ListItemIcon>
            <ListItemText sx={{ color: 'error.main' }}>Report post</ListItemText>
          </MenuItem>
        </Menu>
      </Card>

      {/* Report Modal */}
      <ReportModal
        open={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        onReport={handleReportSubmit}
      />
    </>
  );
};

export default FeedCard;