import React, { useState } from 'react';
import {
  Card,
  CardHeader,
  CardContent,
  CardActions,
  Avatar,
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
  Delete,
  BookmarkBorder,
  Link as LinkIcon,
} from '@mui/icons-material';
import { formatDistanceToNow } from 'date-fns';
import ImageGrid from './imageGrid';
import CommentSection from './commentSection';
import ReportModal from './reportModal';

const FeedCard = ({
  feed,
  currentUser,
  onToggleLike,
  onDeleteFeed,
  onAddComment,
  onDeleteComment,
}) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const [showComments, setShowComments] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);

  const isOwnFeed = feed.userId === currentUser.id;

  const handleMenuOpen = (event) => setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  const handleDelete = () => {
    onDeleteFeed(feed.id);
    handleMenuClose();
  };

  const handleReport = async () => {

    handleMenuClose();
    setReportModalOpen(true);

  };

  const handleReportSubmit = (reason, additionalInfo) => {
    console.log(`Feed ${feed.id} reported: ${reason}`, additionalInfo);
    // In real app, send to backend
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(`${window.location.origin}/feed/${feed.id}`);
    handleMenuClose();
  };

  const renderContent = () => {
    const textContent = feed.text && (
      <Typography
        variant="body1"
        sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', px: 2, pb: feed.images?.length > 0 ? 2 : 0 }}
      >
        {feed.text}
      </Typography>
    );

    const imageContent = feed.images?.length > 0 && (
      <Box sx={{ px: 0 }}>
        <ImageGrid images={feed.images} />
      </Box>
    );

    if (feed.textPosition === 'below') {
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
          action={
            <IconButton onClick={handleMenuOpen}>
              <MoreHoriz />
            </IconButton>
          }
          title={
            <Typography variant="subtitle1" fontWeight={600}>
              {feed.userName}
            </Typography>
          }
          subheader={
            <Typography variant="caption" color="text.secondary">
              {formatDistanceToNow(new Date(feed.createdAt), { addSuffix: true })}
            </Typography>
          }
          sx={{ pb: 1 }}
        />

        {/* Content */}
        <CardContent sx={{ pt: 0, px: 0, pb: 1 }}>{renderContent()}</CardContent>

        {/* Likes & Comments Count */}
        {(feed.likes > 0 || feed.comments.length > 0) && (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              px: 2,
              py: 1,
              borderTop: '1px solid #e0e0e0',
            }}
          >
            {feed.likes > 0 && (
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
                  99
                </Typography>
              </Box>
            )}
            {feed.comments.length > 0 && (
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ cursor: 'pointer', '&:hover': { textDecoration: 'underline' } }}
                onClick={() => setShowComments(!showComments)}
              >
                {feed.comments.length} comment{feed.comments.length !== 1 ? 's' : ''}
              </Typography>
            )}
          </Box>
        )}

        {/* Actions */}
        <CardActions sx={{ borderTop: '1px solid #e0e0e0', px: 1, py: 0.5 }}>
          <Button
            fullWidth
            startIcon={<ThumbUpOutlined />}
            onClick={() => onToggleLike(feed.id)}
            sx={{
              color: '#65676b',
              textTransform: 'none',
              fontWeight: 600,
              cursor: 'not-allowed',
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
              feedId={feed.id}
              comments={feed.comments}
              currentUser={currentUser}
              onAddComment={onAddComment}
              onDeleteComment={onDeleteComment}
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

          {(
            <MenuItem onClick={handleReport}>
              <ListItemIcon><Flag fontSize="small" color="error" /></ListItemIcon>
              <ListItemText sx={{ color: 'error.main' }}>Report post</ListItemText>
            </MenuItem>
          )}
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