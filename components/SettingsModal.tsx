import React, { useState, useEffect } from 'react';
import { CloseIcon } from './icons';
import { AppSettings } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onSave: (newSettings: AppSettings) => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, settings, onSave }) => {
  const [localSettings, setLocalSettings] = useState<AppSettings>(settings);

  useEffect(() => {
    setLocalSettings(settings);
  }, [settings, isOpen]);

  const handleKeyChange = (provider: string, value: string) => {
    setLocalSettings(prev => ({
      ...prev,
      apiKeys: {
        ...prev.apiKeys,
        [provider]: value
      }
    }));
  };

  const handleProviderChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setLocalSettings(prev => ({
      ...prev,
      activeProviderId: e.target.value
    }));
  };

  const handleSave = () => {
    onSave(localSettings);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-[#252526] w-[500px] rounded-lg shadow-xl border border-[#454545] text-[#d4d4d4]">
        <div className="flex justify-between items-center p-4 border-b border-[#454545]">
          <h2 className="text-xl font-semibold">Settings</h2>
          <button onClick={onClose} className="hover:text-white"><CloseIcon className="w-5 h-5" /></button>
        </div>
        
        <div className="p-6 space-y-6">
          {/* Active Provider */}
          <div className="space-y-2">
            <label className="block text-sm font-medium">Active AI Provider</label>
            <select 
              value={localSettings.activeProviderId}
              onChange={handleProviderChange}
              className="w-full bg-[#3c3c3c] border border-[#3c3c3c] rounded p-2 text-white focus:outline-none focus:border-[#007fd4]"
            >
              <option value="gemini">Google Gemini 2.5</option>
              <option value="openai">OpenAI (GPT-4o)</option>
            </select>
          </div>

          <div className="border-t border-[#3c3c3c]"></div>

          {/* API Keys */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase text-[#888]">API Configuration</h3>
            
            <div className="space-y-2">
              <label className="block text-xs">Gemini API Key</label>
              <input 
                type="password"
                value={localSettings.apiKeys['gemini'] || ''}
                onChange={(e) => handleKeyChange('gemini', e.target.value)}
                placeholder="AIza..."
                className="w-full bg-[#3c3c3c] border border-[#3c3c3c] rounded p-2 text-white text-sm focus:outline-none focus:border-[#007fd4]"
              />
              <p className="text-xs text-[#888]">Required for Gemini 2.5 Flash models.</p>
            </div>

            <div className="space-y-2">
              <label className="block text-xs">OpenAI API Key</label>
              <input 
                type="password"
                value={localSettings.apiKeys['openai'] || ''}
                onChange={(e) => handleKeyChange('openai', e.target.value)}
                placeholder="sk-..."
                className="w-full bg-[#3c3c3c] border border-[#3c3c3c] rounded p-2 text-white text-sm focus:outline-none focus:border-[#007fd4]"
              />
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-[#454545] flex justify-end space-x-3">
          <button onClick={onClose} className="px-4 py-2 rounded text-white hover:bg-[#3c3c3c]">Cancel</button>
          <button onClick={handleSave} className="px-4 py-2 bg-[#007fd4] text-white rounded hover:bg-[#006bb3]">Save Settings</button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;