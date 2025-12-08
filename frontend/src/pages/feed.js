import React, { useState, useCallback, useEffect } from 'react';
import {
  Box,
  Container,
  Card,
  CardContent,
  Avatar,
  Typography,
  Button,
  Divider,
  Fab,
  Tooltip,
  CircularProgress,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { Add, PhotoLibrary, VideoCall, EmojiEmotions } from '@mui/icons-material';
import InfiniteScroll from 'react-infinite-scroll-component';
import { currentUser} from '../utils/dummyData';
import Header from '../components/header';
import FeedCard from '../components/feedCard';
import CreateFeedModal from '../components/createFeedModal';
import { useNavigate } from 'react-router-dom';

const Feed = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const [feeds, setFeeds] = useState([]);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  const token = localStorage.getItem('token');
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) {
      navigate('/');
    } else {
      getFeeds(1);
    }
  }, [token]);

  const getFeeds = async (pageNum = 1) => {
    console.log("Fetching feeds for page:", pageNum);

    try {
      if (pageNum === 1) {
        setInitialLoading(true);
      }

      const response = await fetch(`http://localhost:5000/api/feeds?page=${pageNum}&limit=10`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
      });

      const data = await response.json();
      console.log("API Response:", data);

      if (data?.success) {
        const newFeeds = data.data || data.feeds || [];

        if (pageNum === 1) {
          setFeeds(newFeeds);
        } else {
          setFeeds((prevFeeds) => [...prevFeeds, ...newFeeds]);
        }
        const hasMoreData = newFeeds.length > 0 && (data.hasMore !== false);
        setHasMore(hasMoreData);

        if (newFeeds.length === 0) {
          setHasMore(false);
        }
      } else {
        setHasMore(false);
      }
    } catch (error) {
      alert(error?.message || "Something went wrong. Please try again.");
      setHasMore(false);
    } finally {
      setInitialLoading(false);
    }
  };

  const handleCreateFeed = async (newFeed) => {
    console.log("newFeed", newFeed);
    setLoading(true);

    try {
      const formData = new FormData();
      if (newFeed.text) {
        formData.append('content', newFeed.text);
      }

      formData.append('textPosition', newFeed.textPosition || 'above');

      if (newFeed.images && newFeed.images.length > 0) {
        newFeed.images.forEach((image) => {
          formData.append('images', image);
        });
      }

      const response = await fetch("http://localhost:5000/api/feeds", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();
      console.log("data", data);

      if (data?.success) {
        setFeeds((prevFeeds) => [data.data, ...prevFeeds]);
        setCreateModalOpen(false);
        alert("Post created successfully.");
      } else {
        alert(data?.message || "Something went wrong. Please try again.");
      }
    } catch (error) {
      console.log(error);
      alert("Error creating feed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleReportAPi = async (id, reason, additionalInfo) => {
    try {
      const response = await fetch(`http://localhost:5000/api/feeds/${id}/report`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
         reason
        }),
      });

      const data = await response.json();
      console.log("data", data);
    }
    catch (error) {
      console.log(error);
    }
  }

  const handleToggleLike = useCallback((feedId) => {
    setFeeds((prevFeeds) =>
      prevFeeds.map((feed) =>
        feed.id === feedId
          ? {
            ...feed,
            isLiked: !feed.isLiked,
            likes: feed.isLiked ? feed.likes - 1 : feed.likes + 1,
          }
          : feed
      )
    );
  }, []);

  const handleAddComment = useCallback((feedId, newComment) => {
    const response = fetch(`http://localhost:5000/api/feeds/${feedId}/comments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify({
        content: newComment?.text
      }),
    });

    console.log("response", response);

    setFeeds((prevFeeds) =>
      prevFeeds.map((feed) =>
        feed.id === feedId
          ? { ...feed, comments: [...feed.comments, newComment] }
          : feed
      )
    );
  }, [token]);

  const loadMoreFeeds = useCallback(() => {
    const nextPage = page + 1;
    setPage(nextPage);
    getFeeds(nextPage);
  }, [page]);

  return (
    <Box sx={{ backgroundColor: '#f0f2f5', minHeight: '100vh' }}>
      <Header user={currentUser} />

      <Container maxWidth="md" sx={{ pt: { xs: 9, sm: 10 }, pb: 4, px: { xs: 1, sm: 2 } }}>
        {/* Create Post Card */}
        <Card sx={{ mb: 3, borderRadius: 3, boxShadow: '0 1px 2px rgba(0,0,0,0.1)' }}>
          <CardContent sx={{ pb: '12px !important' }}>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <Avatar src={currentUser.avatar} sx={{ width: 44, height: 44 }} />
              <Box
                onClick={() => setCreateModalOpen(true)}
                sx={{
                  flex: 1,
                  backgroundColor: '#f0f2f5',
                  borderRadius: '20px',
                  padding: '10px 16px',
                  cursor: 'pointer',
                  '&:hover': { backgroundColor: '#e4e6e9' },
                }}
              >
                <Typography variant="body1" color="text.secondary">
                  What's on your mind, {currentUser.name.split(' ')[0]}?
                </Typography>
              </Box>
            </Box>

            <Divider sx={{ my: 2 }} />

            <Box sx={{ display: 'flex', justifyContent: 'space-around' }}>
              <Button
                startIcon={<VideoCall sx={{ color: '#f3425f' }} />}
                sx={{
                  flex: 1,
                  color: '#65676b',
                  textTransform: 'none',
                  fontWeight: 600,
                  cursor: 'not-allowed',
                  borderRadius: 2,
                  '&:hover': { backgroundColor: '#f0f2f5' },
                }}
              >
                Live Video
              </Button>
              <Button
                startIcon={<PhotoLibrary sx={{ color: '#45bd62' }} />}
                onClick={() => setCreateModalOpen(true)}
                sx={{
                  flex: 1,
                  color: '#65676b',
                  textTransform: 'none',
                  fontWeight: 600,
                  borderRadius: 2,
                  '&:hover': { backgroundColor: '#f0f2f5' },
                }}
              >
                Photo/Video
              </Button>
              <Button
                startIcon={<EmojiEmotions sx={{ color: '#f7b928' }} />}
                sx={{
                  flex: 1,
                  color: '#65676b',
                  textTransform: 'none',
                  fontWeight: 600,
                  cursor: 'not-allowed',
                  borderRadius: 2,
                  display: { xs: 'none', sm: 'flex' },
                  '&:hover': { backgroundColor: '#f0f2f5' },
                }}
              >
                Feeling/Activity
              </Button>
            </Box>
          </CardContent>
        </Card>

        {/* Initial Loading State */}
        {initialLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
            <CircularProgress size={40} />
          </Box>
        ) : feeds.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 5 }}>
            <Typography variant="body1" color="text.secondary">
              No posts yet. Be the first to create one!
            </Typography>
          </Box>
        ) : (
          /* Feed List with Infinite Scroll */
          <InfiniteScroll
            dataLength={feeds.length}
            next={loadMoreFeeds}
            hasMore={hasMore}
            loader={
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
                <CircularProgress size={30} />
              </Box>
            }
            endMessage={
              <Box sx={{ textAlign: 'center', py: 3 }}>
                <Typography variant="body2" color="text.secondary">
                  You've seen all posts!
                </Typography>
              </Box>
            }
            style={{ overflow: 'visible' }}
          >
            {feeds.map((feed) => (
              feed?.reportCount < 3 &&
              <FeedCard
                key={feed.id || feed._id}
                feed={feed}
                currentUser={currentUser}
                onToggleLike={handleToggleLike}
                onAddComment={handleAddComment}
                handleReportAPi={handleReportAPi}
              />
            ))}
          </InfiniteScroll>
        )}
      </Container>

      {/* Floating Action Button for Mobile */}
      {isMobile && (
        <Tooltip title="Create Post">
          <Fab
            color="primary"
            onClick={() => setCreateModalOpen(true)}
            sx={{ position: 'fixed', bottom: 20, right: 20, zIndex: 1000 }}
          >
            <Add />
          </Fab>
        </Tooltip>
      )}

      {/* Create Feed Modal */}
      <CreateFeedModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        currentUser={currentUser}
        onCreateFeed={handleCreateFeed}
        loading={loading}
      />
    </Box>
  );
};

export default Feed;