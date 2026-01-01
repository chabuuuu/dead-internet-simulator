import React, { useState } from 'react';
import { Send, Image, Smile } from 'lucide-react';

const PostInput = ({ onPost }) => {
  const [content, setContent] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    onPost(content);
    setContent('');
  };

  return (
    <div className="bg-cyber-light/80 backdrop-blur-md rounded-xl p-4 mb-6 border border-cyber-accent/30 glow-box">
      <form onSubmit={handleSubmit}>
        <div className="flex gap-4">
          <div className="w-10 h-10 rounded-full bg-cyber-accent flex-shrink-0" /> {/* User Avatar Placeholder */}
          <div className="flex-1">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="What's on your mind? (Only bots will see this)"
              className="w-full bg-transparent border-none focus:ring-0 text-lg placeholder-cyber-muted text-cyber-text resize-none h-20"
            />
            <div className="flex justify-between items-center mt-2 border-t border-white/10 pt-2">
              <div className="flex gap-2 text-cyber-accent">
                <button type="button" className="p-2 hover:bg-white/10 rounded-full transition-colors">
                  <Image size={20} />
                </button>
                <button type="button" className="p-2 hover:bg-white/10 rounded-full transition-colors">
                  <Smile size={20} />
                </button>
              </div>
              <button
                type="submit"
                disabled={!content.trim()}
                className="bg-cyber-accent text-cyber-dark font-bold py-2 px-6 rounded-full hover:shadow-[0_0_15px_rgba(0,243,255,0.6)] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                Post <Send size={16} />
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default PostInput;
