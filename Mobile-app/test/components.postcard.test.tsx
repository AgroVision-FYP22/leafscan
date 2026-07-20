import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import PostCard from '../components/forum/PostCard';
import { router } from 'expo-router';

// Mock router
jest.mock('expo-router', () => ({
  router: {
    push: jest.fn(),
  },
}));

// Mock getAuthorDetails to avoid network
jest.mock('../services/forum/post', () => ({
  getAuthorDetails: jest.fn().mockResolvedValue({ username: 'Alice', avatar_url: 'https://example.com/a.png' }),
}));

const samplePost = {
  _id: 'p1',
  author_id: 'u1',
  title: 'Leaf issue on tomato',
  content: 'Leaves have spots and turning yellow... Detailed content ...',
  image_urls: ['https://example.com/1.jpg'],
  plant_name: 'Tomato',
  tags: ['disease', 'help', 'urgent', 'blight'],
  upvote_count: 5,
  downvote_count: 1,
  comment_count: 3,
  created_at: new Date().toISOString(),
} as any;

describe('PostCard component', () => {
  it('renders post and triggers navigation on press', async () => {
    const { getByText, queryByText } = render(<PostCard post={samplePost} />);

    // Title and truncated content
    expect(getByText('Leaf issue on tomato')).toBeTruthy();
    // Tags
    expect(getByText('#disease')).toBeTruthy();
    expect(getByText('#help')).toBeTruthy();
    expect(getByText('#urgent')).toBeTruthy();
    // more tags indicator
    expect(getByText('+1 more')).toBeTruthy();

    // Wait for author info to render
    await waitFor(() => {
      expect(queryByText('Unknown User')).toBeNull();
    });

    // Tap main card
    fireEvent.press(getByText('Leaf issue on tomato'));
    expect(router.push).toHaveBeenCalledWith({ pathname: '/(forum)/post/[id]', params: { id: 'p1' } });
  });

  it('navigates to comments on comment button press', () => {
    const { getByText } = render(<PostCard post={samplePost} />);
    fireEvent.press(getByText(/comments$/));
    expect(router.push).toHaveBeenCalledWith({ pathname: '/(forum)/comments/[id]', params: { id: 'p1' } });
  });
});
