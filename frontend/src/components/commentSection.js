import React, { useState } from 'react';
import {
  Box,
  Typography,
  Avatar,
  TextField,
  IconButton,
  Button,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import { Send, MoreHoriz, Delete, Flag } from '@mui/icons-material';
import { formatDistanceToNow } from 'date-fns';
import { v4 as uuidv4 } from 'uuid';

const CommentSection = ({ feedId, comments, currentUser, onAddComment, onDeleteComment }) => {
  const [commentText, setCommentText] = useState('');
  const [showAll, setShowAll] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedComment, setSelectedComment] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (commentText.trim()) {
      const newComment = {
        id: uuidv4(),
        userId: currentUser.id,
        userName: currentUser.name,
        userAvatar: currentUser.avatar,
        text: commentText.trim(),
        createdAt: new Date().toISOString(),
      };
      onAddComment(feedId, newComment);
      setCommentText('');
    }
  };

  const handleMenuOpen = (event, comment) => {
    setAnchorEl(event.currentTarget);
    setSelectedComment(comment);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedComment(null);
  };

  const handleDelete = () => {
    if (selectedComment) {
      onDeleteComment(feedId, selectedComment.id);
    }
    handleMenuClose();
  };

  const visibleComments = showAll ? comments : comments.slice(0, 2);

  return (
    <Box>
      {/* Comment Input */}
      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{ display: 'flex', gap: 1, alignItems: 'center', mb: 2 }}
      >
        <Avatar src={currentUser.avatar} sx={{ width: 32, height: 32 }} />
        <TextField
          fullWidth
          size="small"
          placeholder="Write a comment..."
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: '20px',
              backgroundColor: '#f0f2f5',
              '& fieldset': { border: 'none' },
            },
          }}
          InputProps={{
            endAdornment: (
              <IconButton
                type="submit"
                size="small"
                disabled={!commentText.trim()}
                sx={{ color: commentText.trim() ? '#1877f2' : '#bcc0c4' }}
              >
                <Send fontSize="small" />
              </IconButton>
            ),
          }}
        />
      </Box>

      {/* Comments List */}
      {visibleComments.map((comment) => (
        <Box key={comment.id} sx={{ display: 'flex', gap: 1, mb: 1.5 }}>
          <Box sx={{ flex: 1 }}>
            <Box
              sx={{
                backgroundColor: '#f0f2f5',
                borderRadius: '18px',
                padding: '8px 12px',
                display: 'inline-block',
              }}
            >
              <Typography variant="subtitle2" sx={{ fontWeight: 600, fontSize: '0.8125rem' }}>
                {comment.userName}
              </Typography>
              <Typography variant="body2">{comment.text}</Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 2, mt: 0.5, ml: 1 }}>
              <Typography variant="caption" sx={{ color: '#65676b' }}>
                {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
              </Typography>
            </Box>
          </Box>
          
        </Box>
      ))}

      {/* Show More */}
      {comments.length > 2 && (
        <Button
          size="small"
          onClick={() => setShowAll(!showAll)}
          sx={{ color: '#65676b', textTransform: 'none', fontWeight: 600 }}
        >
          {showAll ? 'Show less' : `View ${comments.length - 2} more comments`}
        </Button>
      )}

     
    </Box>
  );
};

export default CommentSection;