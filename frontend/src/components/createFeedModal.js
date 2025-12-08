import React, { useState, useRef, useCallback } from 'react';
import Cropper from 'react-easy-crop';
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
  ImageList,
  ImageListItem,
  ImageListItemBar,
  Tooltip,
  Alert,
  Slider,
} from '@mui/material';
import {
  Close,
  AddPhotoAlternate,
  Delete,
  ZoomIn,
  ZoomOut,
} from '@mui/icons-material';
import { v4 as uuidv4 } from 'uuid';

// Image Cropper Dialog Component
const ImageCropDialog = ({ open, image, onComplete, onCancel }) => {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  const onCropComplete = useCallback((croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const createCroppedImage = async () => {
    try {
      const croppedImageData = await getCroppedImg(image, croppedAreaPixels);
      onComplete(croppedImageData);
    } catch (e) {
      console.error('Error cropping image:', e);
    }
  };

  return (
    <Dialog open={open} maxWidth="md" fullWidth>
      <DialogTitle 
        sx={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          borderBottom: '1px solid #e0e0e0',
          pb: 2
        }}
      >
        <Typography variant="h6" fontWeight={600}>Crop Image</Typography>
        <IconButton onClick={onCancel} size="small">
          <Close />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ height: 500, position: 'relative', p: 0, bgcolor: '#000' }}>
        <Cropper
          image={image}
          crop={crop}
          zoom={zoom}
          aspect={4 / 3}
          onCropChange={setCrop}
          onCropComplete={onCropComplete}
          onZoomChange={setZoom}
        />
      </DialogContent>
      <DialogActions sx={{ flexDirection: 'column', gap: 2, p: 3 }}>
        <Box sx={{ width: '100%', display: 'flex', alignItems: 'center', gap: 2 }}>
          <ZoomOut fontSize="small" />
          <Slider
            value={zoom}
            min={1}
            max={3}
            step={0.1}
            onChange={(e, zoom) => setZoom(zoom)}
            aria-label="Zoom"
          />
          <ZoomIn fontSize="small" />
        </Box>
        <Box sx={{ width: '100%', display: 'flex', gap: 2 }}>
          <Button 
            fullWidth 
            variant="outlined" 
            onClick={onCancel}
            sx={{ textTransform: 'none', borderRadius: 2 }}
          >
            Cancel
          </Button>
          <Button 
            fullWidth 
            variant="contained" 
            onClick={createCroppedImage}
            sx={{ textTransform: 'none', borderRadius: 2 }}
          >
            Apply Crop
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
};

// Helper function to create image element
const createImage = (url) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener('load', () => resolve(image));
    image.addEventListener('error', (error) => reject(error));
    image.setAttribute('crossOrigin', 'anonymous');
    image.src = url;
  });

// Helper function to crop the image - FIXED VERSION
const getCroppedImg = async (imageSrc, pixelCrop) => {
  const image = await createImage(imageSrc);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    pixelCrop.width,
    pixelCrop.height
  );

  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      // Create a File object from the Blob
      const file = new File([blob], `cropped-${Date.now()}.jpg`, { type: 'image/jpeg' });
      // Create URL for preview
      const previewUrl = URL.createObjectURL(blob);
      
      // Return both the File object (for upload) and preview URL (for display)
      resolve({ file, previewUrl });
    }, 'image/jpeg', 0.95);
  });
};

// Main CreateFeedModal Component
const CreateFeedModal = ({ open, onClose, currentUser, onCreateFeed, loading }) => {
  const fileInputRef = useRef(null);
  const [text, setText] = useState('');
  const [images, setImages] = useState([]); // Store File objects
  const [imagePreviews, setImagePreviews] = useState([]); // Store preview URLs
  const [textPosition, setTextPosition] = useState('above');
  const [error, setError] = useState('');
  
  // Cropping states
  const [cropDialogOpen, setCropDialogOpen] = useState(false);
  const [imageToCrop, setImageToCrop] = useState(null);
  const [pendingFiles, setPendingFiles] = useState([]);

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);

    if (images.length + files.length > 4) {
      setError('Maximum 4 images allowed');
      return;
    }

    // Validate file types
    const invalidFiles = files.filter(file => !file.type.startsWith('image/'));
    if (invalidFiles.length > 0) {
      setError('Please select only image files');
      return;
    }

    // Process first image for cropping
    if (files.length > 0) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageToCrop(reader.result);
        setCropDialogOpen(true);
      };
      reader.readAsDataURL(files[0]);
      
      // Store remaining files for later processing
      if (files.length > 1) {
        setPendingFiles(files.slice(1));
      }
    }

    setError('');
    e.target.value = '';
  };

  const handleCropComplete = (croppedImageData) => {
    // Add cropped File object to images array (for upload)
    setImages((prev) => [...prev, croppedImageData.file]);
    // Add preview URL to imagePreviews array (for display)
    setImagePreviews((prev) => [...prev, croppedImageData.previewUrl]);
    
    setCropDialogOpen(false);
    setImageToCrop(null);
    
    // Process next pending file if any
    if (pendingFiles.length > 0) {
      const nextFile = pendingFiles[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageToCrop(reader.result);
        setCropDialogOpen(true);
      };
      reader.readAsDataURL(nextFile);
      setPendingFiles(pendingFiles.slice(1));
    }
  };

  const handleCropCancel = () => {
    setCropDialogOpen(false);
    setImageToCrop(null);
    setPendingFiles([]);
  };

  const handleRemoveImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
    setImagePreviews((prev) => {
      // Revoke the object URL to free memory
      URL.revokeObjectURL(prev[index]);
      return prev.filter((_, i) => i !== index);
    });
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
      images: images, // Now contains actual File objects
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
    // Clean up object URLs
    imagePreviews.forEach(url => URL.revokeObjectURL(url));
    
    setText('');
    setImages([]);
    setImagePreviews([]);
    setTextPosition('above');
    setError('');
    setPendingFiles([]);
    onClose();
  };

  return (
    <>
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
              <Typography variant="subtitle1" fontWeight={600}>
                {localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')).fullName : 'N/A'}
              </Typography>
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
          {imagePreviews.length > 0 && (
            <ImageList cols={imagePreviews.length === 1 ? 1 : 2} gap={8} sx={{ maxHeight: 300, mb: 2 }}>
              {imagePreviews.map((img, index) => (
                <ImageListItem key={index}>
                  <img
                    src={img}
                    alt={`Upload ${index + 1}`}
                    style={{ height: imagePreviews.length === 1 ? 250 : 140, objectFit: 'cover', borderRadius: 8 }}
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
            {loading ? "Posting..." : "Post"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Image Crop Dialog */}
      <ImageCropDialog
        open={cropDialogOpen}
        image={imageToCrop}
        onComplete={handleCropComplete}
        onCancel={handleCropCancel}
      />
    </>
  );
};

export default CreateFeedModal;