import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, FileNode } from '../types';
import { SparklesIcon, CloseIcon } from './icons';

interface ChatSidebarProps {
  messages: ChatMessage[];
  onSendMessage: (msg: string, includeContext: boolean) => void;
  isStreaming: boolean;
  activeFile: FileNode | null;
  activeProviderName: string;
}

const ChatSidebar: React.FC<ChatSidebarProps> = ({ 
  messages, 
  onSendMessage, 
  isStreaming, 
  activeFile,
  activeProviderName
}) => {
  const [input, setInput] = useState('');
  const [includeContext, setIncludeContext] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isStreaming]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isStreaming) return;
    onSendMessage(input, includeContext);
    setInput('');
  };

  return (
    <div className="flex flex-col h-full bg-[#252526] border-l border-[#333]">
      <div className="p-3 border-b border-[#333] flex justify-between items-center">
        <div className="flex items-center gap-2">
          <SparklesIcon className="w-4 h-4 text-yellow-500" />
          <span className="text-xs font-bold uppercase tracking-wider text-[#bbb]">
            AI Chat ({activeProviderName})
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-[#666] mt-10 text-sm">
            <p>Ask anything about your code.</p>
            <p className="mt-2 text-xs">Provider: {activeProviderName}</p>
          </div>
        )}
        
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div 
              className={`max-w-[90%] rounded px-3 py-2 text-sm leading-relaxed whitespace-pre-wrap ${
                msg.role === 'user' 
                  ? 'bg-[#007fd4] text-white' 
                  : 'bg-[#3c3c3c] text-[#d4d4d4]'
              }`}
            >
              {msg.content}
            </div>
            <span className="text-[10px] text-[#555] mt-1 capitalize">{msg.role}</span>
          </div>
        ))}
        {isStreaming && (
            <div className="flex items-start">
                <div className="bg-[#3c3c3c] text-[#d4d4d4] rounded px-3 py-2 text-sm">
                    <span className="animate-pulse">Thinking...</span>
                </div>
            </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="p-3 border-t border-[#333] bg-[#252526]">
        {activeFile && (
          <div className="flex items-center mb-2">
            <input 
              type="checkbox" 
              id="ctx" 
              checked={includeContext}
              onChange={(e) => setIncludeContext(e.target.checked)}
              className="mr-2"
            />
            <label htmlFor="ctx" className="text-xs text-[#888] truncate max-w-[200px]">
              Include context: {activeFile.name}
            </label>
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="relative">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            placeholder="Ask AI..."
            className="w-full bg-[#3c3c3c] text-white text-sm rounded p-2 pr-10 resize-none focus:outline-none focus:border-[#007fd4] border border-[#3c3c3c]"
            rows={3}
          />
          <button 
            type="submit"
            disabled={isStreaming || !input.trim()}
            className="absolute bottom-2 right-2 p-1 text-[#ccc] hover:text-white disabled:opacity-50"
          >
            <SparklesIcon className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatSidebar;