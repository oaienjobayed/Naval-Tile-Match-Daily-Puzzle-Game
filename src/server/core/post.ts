import { reddit } from '@devvit/web/server';

export const createPost = async () => {
  return await reddit.submitCustomPost({
    title: 'Naval Tile Match: Daily Puzzle',
  });
};
