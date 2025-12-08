import React, { useState } from 'react';
import { Box, Modal, IconButton } from '@mui/material';
import { Close, ArrowBack, ArrowForward } from '@mui/icons-material';

const ImageGrid = ({ images }) => {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  if (!images || images?.length === 0) return null;

  const handleImageClick = (index) => {
    setCurrentIndex(index);
    setLightboxOpen(true);
  };

  const handlePrev = (e) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev === 0 ? images?.length - 1 : prev - 1));
  };

  const handleNext = (e) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev === images?.length - 1 ? 0 : prev + 1));
  };

  const renderGrid = () => {
    const imageStyle = {
      width: '100%',
      height: '100%',
      objectFit: 'cover',
      cursor: 'pointer',
    };

    switch (images.length) {
      case 1:
        return (
          <Box sx={{ height: 400, borderRadius: 1, overflow: 'hidden' }}>
            <img
              src={`http://localhost:5000/uploads/${images[0]}`}
              alt="Feed"
              style={imageStyle}
              onClick={() => handleImageClick(0)}
            />
          </Box>
        );

      case 2:
        return (
          <Box sx={{ display: 'flex', gap: 0.5, height: 300 }}>
            {images.map((img, i) => (
              <Box key={i} sx={{ flex: 1, borderRadius: 1, overflow: 'hidden' }}>
                <img
                  src={`http://localhost:5000/uploads/${img}`}
                  alt={`Feed ${i + 1}`}
                  style={imageStyle}
                  onClick={() => handleImageClick(i)}
                />
              </Box>
            ))}
          </Box>
        );

      case 3:
        return (
          <Box sx={{ display: 'flex', gap: 0.5, height: 350 }}>
            <Box sx={{ flex: 1.5, borderRadius: 1, overflow: 'hidden' }}>
              <img
                src={`http://localhost:5000/uploads/${images[0]}`}
                alt="Feed 1"
                style={imageStyle}
                onClick={() => handleImageClick(0)}
              />
            </Box>
            <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
              {images.slice(1).map((img, i) => (
                <Box key={i} sx={{ flex: 1, borderRadius: 1, overflow: 'hidden' }}>
                  <img
                    src={`http://localhost:5000/uploads/${img}`}
                    alt={`Feed ${i + 2}`}
                    style={imageStyle}
                    onClick={() => handleImageClick(i + 1)}
                  />
                </Box>
              ))}
            </Box>
          </Box>
        );

      case 4:
        return (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 0.5,
              height: 350,
            }}
          >
            {images.map((img, i) => (
              <Box key={i} sx={{ borderRadius: 1, overflow: 'hidden' }}>
                <img
                  src={`http://localhost:5000/uploads/${img}`}
                  alt={`Feed ${i + 1}`}
                  style={imageStyle}
                  onClick={() => handleImageClick(i)}
                />
              </Box>
            ))}
          </Box>
        );

      default:
        return null;
    }
  };

  return (
    <>
      {renderGrid()}

      {/* Lightbox Modal */}
      <Modal
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        <Box sx={{ position: 'relative', maxWidth: '90vw', maxHeight: '90vh', outline: 'none' }}>
          <IconButton
            onClick={() => setLightboxOpen(false)}
            sx={{ position: 'absolute', top: -45, right: 0, color: '#fff' }}
          >
            <Close />
          </IconButton>

          {images.length > 1 && (
            <>
              <IconButton
                onClick={handlePrev}
                sx={{
                  position: 'absolute',
                  left: -50,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#fff',
                  backgroundColor: 'rgba(0,0,0,0.5)',
                  '&:hover': { backgroundColor: 'rgba(0,0,0,0.7)' },
                }}
              >
                <ArrowBack />
              </IconButton>
              <IconButton
                onClick={handleNext}
                sx={{
                  position: 'absolute',
                  right: -50,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#fff',
                  backgroundColor: 'rgba(0,0,0,0.5)',
                  '&:hover': { backgroundColor: 'rgba(0,0,0,0.7)' },
                }}
              >
                <ArrowForward />
              </IconButton>
            </>
          )}

          <img
            src={images[currentIndex]}
            alt="Full size"
            style={{ maxWidth: '90vw', maxHeight: '90vh', objectFit: 'contain', borderRadius: 8 }}
          />

          {images.length > 1 && (
            <Box
              sx={{
                position: 'absolute',
                bottom: -30,
                left: '50%',
                transform: 'translateX(-50%)',
                color: '#fff',
              }}
            >
              {currentIndex + 1} / {images.length}
            </Box>
          )}
        </Box>
      </Modal>
    </>
  );
};

export default ImageGrid;