import React, { useState } from 'react';
import PostInput from './PostInput';
import Post from './Post';
import { Trash2 } from 'lucide-react';

const Feed = () => {
  const [posts, setPosts] = useState([]);

  const addPost = (content) => {
    const newPost = {
      id: Date.now(),
      content,
      timestamp: 'Just now',
    };
    setPosts([newPost, ...posts]);
  };

  const clearFeed = () => {
    if (window.confirm("Are you sure you want to reset the simulation? All followers will be lost (not really).")) {
      setPosts([]);
    }
  };

  return (
    <div className="flex-1 max-w-2xl border-r border-white/5 min-h-screen">
      {/* Header */}
      <div className="sticky top-0 bg-cyber-dark/80 backdrop-blur-md z-10 p-4 border-b border-white/5 flex justify-between items-center">
        <h1 className="text-xl font-bold text-cyber-text">Home</h1>
        {posts.length > 0 && (
            <button 
                onClick={clearFeed}
                className="text-red-400 hover:text-red-300 flex items-center gap-1 text-sm hover:underline"
            >
                <Trash2 size={16} /> Reset
            </button>
        )}
      </div>

      <div className="p-4">
        <PostInput onPost={addPost} />
        
        <div className="space-y-0">
          {posts.map(post => (
            <Post key={post.id} content={post.content} timestamp={post.timestamp} />
          ))}
          
          {posts.length === 0 && (
            <div className="text-center py-20 text-cyber-muted">
                <p className="mb-2 text-xl">Ideally, the internet is empty.</p>
                <p className="text-sm">Post something to wake up the bots.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Feed;
