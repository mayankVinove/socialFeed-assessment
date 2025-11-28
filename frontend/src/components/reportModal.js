import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  RadioGroup,
  FormControlLabel,
  Radio,
  TextField,
  Typography,
  Box,
  IconButton,
  Alert,
} from '@mui/material';
import { Close, Flag } from '@mui/icons-material';

const reportReasons = [
  { value: 'spam', label: 'Spam' },
  { value: 'harassment', label: 'Harassment or bullying' },
  { value: 'hate_speech', label: 'Hate speech' },
  { value: 'violence', label: 'Violence or dangerous content' },
  { value: 'false_info', label: 'False information' },
  { value: 'nudity', label: 'Nudity or sexual content' },
  { value: 'other', label: 'Other' },
];

const ReportModal = ({ open, onClose, onReport }) => {
  const [reason, setReason] = useState('');
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async () => {
    if (reason) {

      try {
        const response = await fetch("http://localhost:5000/api/feeds/1/report", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            feedId: 1,
            uderId: 1,
          }),
        });
  
        onReport(reason, additionalInfo);
        setSubmitted(true);
  
  
      } catch (error) {
        alert("Something went wrong. Please try again.");
      }
      setTimeout(() => {
        handleClose();
      }, 2000);
    }
  };

  const handleClose = () => {
    setReason('');
    setAdditionalInfo('');
    setSubmitted(false);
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
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Flag color="error" />
          <Typography variant="h6" fontWeight={600}>Report Post</Typography>
        </Box>
        <IconButton onClick={handleClose} size="small"><Close /></IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: 3 }}>
        {submitted ? (
          <Alert severity="success" sx={{ mt: 2 }}>
            Thank you for your report. We will review this content shortly.
          </Alert>
        ) : (
          <>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Please select a reason for reporting this post.
            </Typography>
            <RadioGroup value={reason} onChange={(e) => setReason(e.target.value)}>
              {reportReasons.map((option) => (
                <FormControlLabel
                  key={option.value}
                  value={option.value}
                  control={<Radio />}
                  label={option.label}
                  sx={{
                    '&:hover': { backgroundColor: '#f5f5f5', borderRadius: 1 },
                    py: 0.5,
                    px: 1,
                    mx: 0,
                  }}
                />
              ))}
            </RadioGroup>
            {reason === 'other' && (
              <TextField
                fullWidth
                multiline
                rows={3}
                placeholder="Please provide more details..."
                value={additionalInfo}
                onChange={(e) => setAdditionalInfo(e.target.value)}
                sx={{ mt: 2 }}
              />
            )}
          </>
        )}
      </DialogContent>

      {!submitted && (
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={handleClose} variant="outlined" sx={{ borderRadius: 2 }}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            color="error"
            disabled={!reason}
            sx={{ borderRadius: 2 }}
          >
            Submit Report
          </Button>
        </DialogActions>
      )}
    </Dialog>
  );
};

export default ReportModal;