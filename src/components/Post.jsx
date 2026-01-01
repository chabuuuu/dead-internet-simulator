import React, { useState, useEffect, useRef } from 'react';
import { Heart, MessageCircle, Share2, MoreHorizontal } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getRandomPersona, generateComment } from '../utils/personas';
import { generateBotResponse } from '../services/gemini';
import { useSimulation } from '../context/SimulationContext';

const Post = ({ post }) => {
  const { getApiKeys, toxicityLevel, updatePost, addCommentToPost } = useSimulation();
  const { id, content, timestamp, likes, comments, shares } = post;
  
  // Hybrid State: Local likes for smooth 60fps animation, global sync for persistence
  const [localLikes, setLocalLikes] = useState(likes);
  const likesRef = useRef(likes);

  // Sync prop to local if it changes from outside (e.g. reload or other tabs in theory)
  useEffect(() => {
     likesRef.current = likes; // Update ref to avoid reverting during race conditions
     setLocalLikes(likes);
  }, [likes]);

  const syncToContext = () => {
      // Only sync if local value is ahead of prop (simulated growth)
      if (likesRef.current > post.likes) {
          updatePost(id, { likes: likesRef.current });
      }
  };

  useEffect(() => {
    // 1. Visual Fast Updates (Local State)
    const likeInterval = setInterval(() => {
      setLocalLikes(prev => {
        let next;
        if (prev > 1500) next = prev + Math.floor(Math.random() * 2);
        else next = prev + Math.floor(Math.random() * 15);
        
        likesRef.current = next;
        return next;
      });
    }, 200);
    
    // 2. Sync to Global Store (Slower - every 2s) to avoid unnecesary re-renders/writes
    const syncInterval = setInterval(syncToContext, 2000);

    // 3. Shares Simulation
    const shareInterval = setInterval(() => {
        if (Math.random() > 0.7) {
            updatePost(id, { shares: (post.shares || 0) + 1 });
        }
    }, 1000);

    return () => {
      clearInterval(likeInterval);
      clearInterval(syncInterval);
      clearInterval(shareInterval);
      syncToContext(); // Final sync
    };
  }, []); 

  // 4. Comments Generation
  useEffect(() => {
    // Only generate comments if none exist (fresh post)
    // This prevents re-generation on page reload since comments are persisted
    if (comments && comments.length > 0) return;

    const numComments = Math.floor(Math.random() * 8) + 3;
    const commentTimeouts = [];

    const generateAsyncComment = async (delay) => {
        const timeout = setTimeout(async () => {
            const persona = getRandomPersona();
            let text;
            
            const keys = getApiKeys();
            if (keys.length > 0) {
                const response = await generateBotResponse(keys, content, persona, toxicityLevel);
                text = response.text;
            } else {
                text = generateComment(persona);
            }

            const newComment = {
                id: Date.now() + Math.random(),
                persona,
                text,
                timestamp: 'Just now'
            };
            
            addCommentToPost(id, newComment);

        }, delay);
        commentTimeouts.push(timeout);
    }

    for (let i = 0; i < numComments; i++) {
       const delay = Math.random() * 8000 + 2000; 
       generateAsyncComment(delay);
    }
    
    return () => commentTimeouts.forEach(clearTimeout);
  }, []); // Run once on mount

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-cyber-light/40 backdrop-blur-sm border-b border-white/5 p-4 hover:bg-white/5 transition-colors"
    >
      <div className="flex gap-4">
        <div className="w-10 h-10 rounded-full bg-cyber-accent flex-shrink-0" />
        
        <div className="flex-1">
          {/* Header */}
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-2">
              <span className="font-bold text-cyber-text hover:underline cursor-pointer">Me</span>
              <span className="text-cyber-muted text-sm">@the_only_human</span>
              <span className="text-cyber-muted text-sm">·</span>
              <span className="text-cyber-muted text-sm">{timestamp}</span>
            </div>
            <button className="text-cyber-muted hover:text-cyber-accent">
              <MoreHorizontal size={20} />
            </button>
          </div>

          {/* Content */}
          <div className="mt-2 text-cyber-text text-lg whitespace-pre-wrap">
            {content}
          </div>

          {/* Actions */}
          <div className="flex justify-between mt-4 text-cyber-muted max-w-md">
            <button className="flex items-center gap-2 group hover:text-blue-400 transition-colors">
              <div className="p-2 rounded-full group-hover:bg-blue-400/10">
                <MessageCircle size={18} />
              </div>
              <span className="text-sm">{comments ? comments.length : 0}</span>
            </button>
            <button className="flex items-center gap-2 group hover:text-green-400 transition-colors">
              <div className="p-2 rounded-full group-hover:bg-green-400/10">
                <Share2 size={18} />
              </div>
              <span className="text-sm">{shares}</span>
            </button>
            <button className="flex items-center gap-2 group hover:text-pink-500 transition-colors">
              <div className="p-2 rounded-full group-hover:bg-pink-500/10">
                <Heart size={18} className={localLikes > 0 ? "fill-pink-500 text-pink-500" : ""} />
              </div>
              <span className="text-sm min-w-[3ch]">{localLikes}</span>
            </button>
          </div>

          {/* Comments Section */}
          <div className="mt-4 space-y-3">
            <AnimatePresence>
                {comments && comments.map((comment) => (
                    <motion.div
                        key={comment.id}
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="flex gap-3 pt-2"
                    >
                        <div className={`w-8 h-8 rounded-full ${comment.persona.avatarColor} flex-shrink-0`} />
                        <div className="bg-white/5 rounded-2xl px-4 py-2 flex-1">
                            <div className="flex items-center gap-2">
                                <span className="font-bold text-sm text-cyber-text">{comment.persona.name}</span>
                                <span className="text-xs text-cyber-muted">{comment.persona.handle}</span>
                            </div>
                            <p className="text-sm text-cyber-text/90">{comment.text}</p>
                        </div>
                    </motion.div>
                ))}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Post;
