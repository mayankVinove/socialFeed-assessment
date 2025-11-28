import React, { useState, useCallback } from 'react';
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
import { currentUser, initialFeeds, generateMoreFeeds } from '../utils/dummyData';
import Header from '../components/header';
import FeedCard from '../components/feedCard';
import CreateFeedModal from '../components/createFeedModal';

const Feed = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // Local State - All feeds stored here
  const [feeds, setFeeds] = useState(initialFeeds);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // const handleCreateFeed = useCallback((newFeed) => {
  //   

  // }, []);

  const handleCreateFeed = async (newFeed) => {

    console.log("newFeed", newFeed)
    try {
      const response = await fetch("http://localhost:5000/api/feeds", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content: newFeed.text,
          images: newFeed.images,
          textPosition: 'above',
          userId: localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')).id : null,
          id: localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')).id : null

        }),
      });

      const data = await response.json();
      setFeeds((prevFeeds) => [newFeed, ...prevFeeds]);
      alert("Feed created successfully.")

    }
    catch (error) {
      console.log(error)
    }
  }

  // Delete feed
  const handleDeleteFeed = useCallback((feedId) => {
    setFeeds((prevFeeds) => prevFeeds.filter((feed) => feed.id !== feedId));
  }, []);

  // Toggle like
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

  // Add comment
  const handleAddComment = useCallback((feedId, newComment) => {

    const response = fetch("http://localhost:5000/api/feeds/1/comments", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        comment:'comment'
      }),
    });

    setFeeds((prevFeeds) =>
      prevFeeds.map((feed) =>
        feed.id === feedId
          ? { ...feed, comments: [...feed.comments, newComment] }
          : feed
      )
    );

  }, []);

  // Delete comment
  const handleDeleteComment = useCallback((feedId, commentId) => {
    setFeeds((prevFeeds) =>
      prevFeeds.map((feed) =>
        feed.id === feedId
          ? {
            ...feed,
            comments: feed.comments.filter((c) => c.id !== commentId),
          }
          : feed
      )
    );
  }, []);

  // Load more feeds for infinite scroll
  const loadMoreFeeds = useCallback(() => {
    setTimeout(() => {
      if (page >= 5) {
        setHasMore(false);
        return;
      }

      const moreFeeds = generateMoreFeeds(page);
      setFeeds((prevFeeds) => [...prevFeeds, ...moreFeeds]);
      setPage((prevPage) => prevPage + 1);
    }, 1000);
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

        {/* Feed List with Infinite Scroll */}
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
            <FeedCard
              key={feed.id}
              feed={feed}
              currentUser={currentUser}
              onToggleLike={handleToggleLike}
              onDeleteFeed={handleDeleteFeed}
              onAddComment={handleAddComment}
              onDeleteComment={handleDeleteComment}
            />
          ))}
        </InfiniteScroll>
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
      />
    </Box>
  );
};

export default Feed;