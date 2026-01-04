import React, { useState, useEffect, useMemo } from 'react';
import { FileIcon, SearchIcon, SettingsIcon, ChatIcon } from './components/icons';
import CodeEditor from './components/Editor';
import ChatSidebar from './components/ChatSidebar';
import SettingsModal from './components/SettingsModal';
import { FileNode, ChatMessage, AppSettings } from './types';
import { ProviderManager } from './services/ai/ProviderManager';

// Initial Mock Data
const INITIAL_FILES: FileNode[] = [
  {
    id: '1',
    name: 'App.tsx',
    language: 'typescript',
    isOpen: true,
    content: `import React from 'react';\n\nfunction App() {\n  return <div>Hello Nebula!</div>;\n}\n\nexport default App;`
  },
  {
    id: '2',
    name: 'utils.ts',
    language: 'typescript',
    isOpen: false,
    content: `export const add = (a: number, b: number) => a + b;\nexport const sub = (a: number, b: number) => a - b;`
  },
  {
    id: '3',
    name: 'style.css',
    language: 'css',
    isOpen: false,
    content: `body { background: #000; color: #fff; }`
  }
];

const DEFAULT_SETTINGS: AppSettings = {
  activeProviderId: 'gemini',
  apiKeys: {
    gemini: '',
    openai: ''
  }
};

const App: React.FC = () => {
  // --- State ---
  const [files, setFiles] = useState<FileNode[]>(INITIAL_FILES);
  const [activeFileId, setActiveFileId] = useState<string>('1');
  const [sidebarView, setSidebarView] = useState<'files' | 'search' | 'chat'>('files');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('nebula_settings');
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
  });

  // Chat State
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);

  // --- Derived ---
  const activeFile = useMemo(() => files.find(f => f.id === activeFileId) || null, [files, activeFileId]);
  
  // Initialize AI Provider Manager
  const providerManager = useMemo(() => {
    return new ProviderManager(settings.apiKeys, settings.activeProviderId);
  }, [settings]);

  // --- Handlers ---

  const handleFileClick = (id: string) => {
    setActiveFileId(id);
    setFiles(prev => prev.map(f => f.id === id ? { ...f, isOpen: true } : f));
  };

  const handleCodeChange = (newContent: string) => {
    setFiles(prev => prev.map(f => f.id === activeFileId ? { ...f, content: newContent } : f));
  };

  const saveSettings = (newSettings: AppSettings) => {
    setSettings(newSettings);
    localStorage.setItem('nebula_settings', JSON.stringify(newSettings));
  };

  const handleChat = async (input: string, includeContext: boolean) => {
    const provider = providerManager.getActiveProvider();
    
    // Add User Message
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: Date.now()
    };
    
    setMessages(prev => [...prev, userMsg]);
    setIsStreaming(true);
    setSidebarView('chat'); // Force open chat

    // Placeholder for assistant message
    const assistantMsgId = (Date.now() + 1).toString();
    setMessages(prev => [...prev, {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      timestamp: Date.now()
    }]);

    try {
      const context = (includeContext && activeFile) ? activeFile.content : undefined;
      const history = messages.map(m => ({ role: m.role, content: m.content }));
      
      const stream = await provider.chat(history, input, context);

      let fullText = "";
      
      for await (const chunk of stream) {
        fullText += chunk;
        setMessages(prev => prev.map(m => 
          m.id === assistantMsgId ? { ...m, content: fullText } : m
        ));
      }
    } catch (error: any) {
      setMessages(prev => prev.map(m => 
        m.id === assistantMsgId ? { ...m, content: `Error: ${error.message}. Please check your API Settings.` } : m
      ));
    } finally {
      setIsStreaming(false);
    }
  };

  const handleContextMenuAction = async (action: string, selectedText: string) => {
    const provider = providerManager.getActiveProvider();
    let instruction = "";
    
    switch(action) {
      case 'explain':
        // Direct to chat for explanation
        setSidebarView('chat');
        handleChat(`Explain this code:\n\`\`\`\n${selectedText}\n\`\`\``, false);
        return;
      case 'refactor':
        instruction = "Refactor this code to be cleaner and more efficient.";
        break;
      case 'fix':
        instruction = "Fix any bugs or potential issues in this code.";
        break;
      default: return;
    }

    // For inline edit actions (Refactor/Fix)
    // In a real app, this would show a Diff View. 
    // Here we will just dump the result into chat for safety, or we could replace.
    // Let's use Chat for output to avoid destroying user code unexpectedly.
    setSidebarView('chat');
    handleChat(`${instruction}\n\nCode:\n\`\`\`\n${selectedText}\n\`\`\``, false);
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-[#1e1e1e] text-[#cccccc]">
      {/* Settings Modal */}
      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSave={saveSettings}
      />

      {/* Top Bar */}
      <div className="h-8 bg-[#333333] flex items-center px-4 text-xs select-none">
        <span className="font-bold mr-4">Nebula Code</span>
        <span className="opacity-50">File &gt; {activeFile?.name || '...'}</span>
        <div className="flex-1"></div>
        <span className="text-[#007fd4] mr-2">
            Using: {providerManager.getActiveProvider().name}
        </span>
      </div>

      {/* Main Layout */}
      <div className="flex flex-1 overflow-hidden">
        
        {/* Activity Bar (Left Narrow) */}
        <div className="w-12 bg-[#333333] flex flex-col items-center py-2 border-r border-[#252526]">
          <button 
            onClick={() => setSidebarView('files')}
            className={`p-3 mb-2 rounded hover:bg-[#454545] ${sidebarView === 'files' ? 'border-l-2 border-white' : 'opacity-50'}`}
          >
            <FileIcon />
          </button>
          <button 
             onClick={() => setSidebarView('search')}
             className={`p-3 mb-2 rounded hover:bg-[#454545] ${sidebarView === 'search' ? 'border-l-2 border-white' : 'opacity-50'}`}
          >
            <SearchIcon />
          </button>
          <button 
             onClick={() => setSidebarView('chat')}
             className={`p-3 mb-2 rounded hover:bg-[#454545] ${sidebarView === 'chat' ? 'border-l-2 border-white' : 'opacity-50'}`}
          >
            <ChatIcon />
          </button>
          
          <div className="flex-1"></div>
          
          <button 
             onClick={() => setIsSettingsOpen(true)}
             className="p-3 mb-2 rounded hover:bg-[#454545] opacity-50 hover:opacity-100"
          >
            <SettingsIcon />
          </button>
        </div>

        {/* Primary Sidebar */}
        <div className="w-64 bg-[#252526] flex flex-col border-r border-[#333] transition-all duration-300" style={{ display: sidebarView === 'files' ? 'flex' : 'none'}}>
           <div className="p-3 text-xs font-bold uppercase tracking-wider text-[#bbb]">Explorer</div>
           <div className="flex-1 overflow-y-auto">
             {files.map(file => (
               <div 
                key={file.id}
                onClick={() => handleFileClick(file.id)}
                className={`px-4 py-1 cursor-pointer flex items-center text-sm ${activeFileId === file.id ? 'bg-[#37373d] text-white' : 'hover:bg-[#2a2d2e]'}`}
               >
                 <span className="mr-2 opacity-70">TS</span> {file.name}
               </div>
             ))}
           </div>
        </div>

        {/* Chat Sidebar (Toggled via Activity Bar) */}
        {sidebarView === 'chat' && (
           <div className="w-80 bg-[#252526] border-r border-[#333]">
              <ChatSidebar 
                messages={messages} 
                onSendMessage={handleChat}
                isStreaming={isStreaming}
                activeFile={activeFile}
                activeProviderName={providerManager.getActiveProvider().name}
              />
           </div>
        )}

        {/* Editor Area */}
        <div className="flex-1 flex flex-col bg-[#1e1e1e]">
          {/* Tabs */}
          <div className="flex bg-[#252526] overflow-x-auto h-9">
            {files.filter(f => f.isOpen).map(file => (
               <div 
                 key={file.id}
                 onClick={() => handleFileClick(file.id)}
                 className={`
                    px-3 py-2 text-sm border-r border-[#333] cursor-pointer min-w-[120px] flex items-center justify-between
                    ${activeFileId === file.id ? 'bg-[#1e1e1e] text-white border-t-2 border-t-[#007fd4]' : 'text-[#969696] hover:bg-[#2d2d2d]'}
                 `}
               >
                 <span>{file.name}</span>
                 {activeFileId === file.id && <span className="ml-2 text-xs opacity-50 hover:opacity-100">×</span>}
               </div>
            ))}
          </div>
          
          {/* Monaco */}
          <div className="flex-1 relative">
            <CodeEditor 
              activeFile={activeFile} 
              onChange={handleCodeChange}
              onContextMenuAction={handleContextMenuAction}
            />
          </div>
        </div>
      </div>
      
      {/* Status Bar */}
      <div className="h-6 bg-[#007fd4] text-white flex items-center px-3 text-xs justify-between">
         <div className="flex gap-4">
            <span>main*</span>
            <span>0 errors</span>
         </div>
         <div className="flex gap-4">
            <span>Ln 1, Col 1</span>
            <span>UTF-8</span>
            <span>TypeScript React</span>
            <span className="font-bold">{providerManager.getActiveProvider().id.toUpperCase()}</span>
         </div>
      </div>
    </div>
  );
};

export default App;