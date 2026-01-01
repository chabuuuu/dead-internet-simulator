import React, { createContext, useContext, useState, useEffect, useRef } from 'react';

const SimulationContext = createContext();

export const useSimulation = () => useContext(SimulationContext);

export const SimulationProvider = ({ children }) => {
  // 1. Settings State
  const [apiKeysInput, setApiKeysInput] = useState(() => localStorage.getItem('gemini_api_keys') || '');
  const [toxicityLevel, setToxicityLevel] = useState(() => {
    const saved = localStorage.getItem('toxicity_level');
    return saved ? parseInt(saved, 10) : 50;
  });

  // 2. Data State (Posts, Comments, Likes)
  const [posts, setPosts] = useState(() => {
    try {
      const saved = localStorage.getItem('simulation_posts');
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      console.error("Failed to load posts", e);
      return [];
    }
  });

  // Debounce Ref
  const saveTimeoutRef = useRef(null);

  // 3. Persistence Effects
  useEffect(() => {
    localStorage.setItem('gemini_api_keys', apiKeysInput);
  }, [apiKeysInput]);

  useEffect(() => {
    localStorage.setItem('toxicity_level', toxicityLevel.toString());
  }, [toxicityLevel]);

  // Debounced save for posts (handles rapid like/simulation updates)
  useEffect(() => {
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    
    saveTimeoutRef.current = setTimeout(() => {
      localStorage.setItem('simulation_posts', JSON.stringify(posts));
    }, 1000); // Save to disk at most once per second

    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, [posts]);


  // 4. Actions
  const updateApiKeys = (keys) => setApiKeysInput(keys);
  
  const getApiKeys = () => {
    return apiKeysInput.split('\n').map(k => k.trim()).filter(k => k.length > 0);
  };

  const updateToxicity = (level) => setToxicityLevel(level);

  const addPost = (content) => {
    const newPost = {
      id: Date.now(),
      content,
      timestamp: 'Just now',
      likes: 0,
      shares: 0,
      comments: []
    };
    setPosts(prev => [newPost, ...prev]);
  };

  const updatePost = (postId, updates) => {
    setPosts(prevPosts => prevPosts.map(post => 
      post.id === postId ? { ...post, ...updates } : post
    ));
  };

  const addCommentToPost = (postId, comment) => {
    setPosts(prevPosts => prevPosts.map(post => {
      if (post.id === postId) {
        return { ...post, comments: [comment, ...post.comments] };
      }
      return post;
    }));
  };

  const clearPosts = () => setPosts([]);

  return (
    <SimulationContext.Provider value={{ 
        apiKeysInput, updateApiKeys, getApiKeys, 
        toxicityLevel, updateToxicity,
        posts, addPost, updatePost, addCommentToPost, clearPosts
    }}>
      {children}
    </SimulationContext.Provider>
  );
};
