import React, { useState, useRef } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  Typography,
  IconButton,
  Avatar,
  ToggleButton,
  ToggleButtonGroup,
  ImageList,
  ImageListItem,
  ImageListItemBar,
  Tooltip,
  Alert,
} from '@mui/material';
import {
  Close,
  AddPhotoAlternate,
  Delete,
  VerticalAlignTop,
  VerticalAlignBottom,
} from '@mui/icons-material';
import { v4 as uuidv4 } from 'uuid';

const CreateFeedModal = ({ open, onClose, currentUser, onCreateFeed }) => {
  const fileInputRef = useRef(null);
  const [text, setText] = useState('');
  const [images, setImages] = useState([]);
  const [textPosition, setTextPosition] = useState('above');
  const [error, setError] = useState('');

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);

    if (images.length + files.length > 4) {
      setError('Maximum 4 images allowed');
      return;
    }

    files.forEach((file) => {
      if (!file.type.startsWith('image/')) {
        setError('Please select only image files');
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        setImages((prev) => [...prev, event.target.result]);
      };
      reader.readAsDataURL(file);
    });

    setError('');
    e.target.value = '';
  };

  const handleRemoveImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    if (!text.trim() && images.length === 0) {
      setError('Please add some text or images');
      return;
    }

    const newFeed = {
      id: uuidv4(),
      userId: currentUser.id,
      userName: localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')).fullName : 'N/A',
      userAvatar: currentUser.avatar,
      text: text.trim(),
      images: images,
      textPosition: textPosition,
      createdAt: new Date().toISOString(),
      likes: 0,
      isLiked: false,
      comments: [],
    };

    onCreateFeed(newFeed);
    handleClose();
  };

  const handleClose = () => {
    setText('');
    setImages([]);
    setTextPosition('above');
    setError('');
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{ sx: { borderRadius: 3 } }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid #e0e0e0',
          pb: 2,
        }}
      >
        <Typography variant="h6" fontWeight={600}>Create Post</Typography>
        <IconButton onClick={handleClose} size="small"><Close /></IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: 3 }}>
        {/* User Info */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
          <Avatar src={currentUser.avatar} sx={{ width: 48, height: 48 }} />
          <Box>
            <Typography variant="subtitle1" fontWeight={600}>{currentUser.name}</Typography>
            <Typography variant="caption" color="text.secondary">Posting to Feed</Typography>
          </Box>
        </Box>

        {/* Error */}
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        {/* Text Input */}
        <TextField
          fullWidth
          multiline
          rows={4}
          placeholder={`What's on your mind, ${currentUser.name.split(' ')[0]}?`}
          value={text}
          onChange={(e) => setText(e.target.value)}
          variant="standard"
          InputProps={{ disableUnderline: true, sx: { fontSize: '1.1rem' } }}
          sx={{ mb: 2 }}
        />

        

        {/* Image Preview */}
        {images.length > 0 && (
          <ImageList cols={images.length === 1 ? 1 : 2} gap={8} sx={{ maxHeight: 300, mb: 2 }}>
            {images.map((img, index) => (
              <ImageListItem key={index}>
                <img
                  src={img}
                  alt={`Upload ${index + 1}`}
                  style={{ height: images.length === 1 ? 250 : 140, objectFit: 'cover', borderRadius: 8 }}
                />
                <ImageListItemBar
                  sx={{
                    background: 'linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 100%)',
                    borderRadius: '0 0 8px 8px',
                  }}
                  actionIcon={
                    <Tooltip title="Remove">
                      <IconButton sx={{ color: 'white' }} onClick={() => handleRemoveImage(index)}>
                        <Delete />
                      </IconButton>
                    </Tooltip>
                  }
                />
              </ImageListItem>
            ))}
          </ImageList>
        )}

        {/* Add Photos */}
        <Box
          sx={{
            border: '1px solid #e0e0e0',
            borderRadius: 2,
            p: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Typography variant="body2" fontWeight={500}>Add to your post</Typography>
          <input
            type="file"
            accept="image/*"
            multiple
            hidden
            ref={fileInputRef}
            onChange={handleImageUpload}
          />
          <Tooltip title={images.length >= 4 ? 'Maximum 4 images' : 'Add Photos'}>
            <span>
              <IconButton
                onClick={() => fileInputRef.current?.click()}
                disabled={images.length >= 4}
                sx={{ color: images.length >= 4 ? '#bcc0c4' : '#45bd62' }}
              >
                <AddPhotoAlternate />
              </IconButton>
            </span>
          </Tooltip>
        </Box>

        <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block', textAlign: 'right' }}>
          {images.length}/4 images
        </Typography>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3 }}>
        <Button
          fullWidth
          variant="contained"
          size="large"
          onClick={handleSubmit}
          disabled={!text.trim() && images.length === 0}
          sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
        >
          Post
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CreateFeedModal;