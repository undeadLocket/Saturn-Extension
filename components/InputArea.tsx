
import React, { useRef, useEffect, useState } from 'react';
import { ArrowUp, Zap, Globe, BrainCircuit, Paperclip, X, Image as ImageIcon, Video, Target } from 'lucide-react';
import { SearchMode, Attachment } from '../types';

interface InputAreaProps {
  onSend: (text: string, attachment?: Attachment) => void;
  disabled: boolean;
  mode: SearchMode;
  setMode: (mode: SearchMode) => void;
}

const InputArea: React.FC<InputAreaProps> = ({ onSend, disabled, mode, setMode }) => {
  const [input, setInput] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [attachment, setAttachment] = useState<Attachment | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 200) + 'px';
    }
  }, [input]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSend = () => {
    if ((input.trim() || attachment) && !disabled) {
      onSend(input.trim(), attachment || undefined);
      setInput('');
      setAttachment(null);
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => {
          const result = reader.result as string;
          const base64 = result.split(',')[1];
          setAttachment({
            file,
            preview: result,
            base64,
            mimeType: file.type
          });
        };
        reader.readAsDataURL(file);
      } else {
          alert("Only images are currently supported.");
      }
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const modes: { id: SearchMode; label: string; icon: React.ReactNode; }[] = [
    { id: 'fast', label: 'Fast', icon: <Zap className="w-3 h-3" /> },
    { id: 'normal', label: 'Web', icon: <Globe className="w-3 h-3" /> },
    { id: 'pro', label: 'Deep', icon: <BrainCircuit className="w-3 h-3" /> },
    { id: 'nobs', label: 'No BS', icon: <Target className="w-3 h-3" /> },
    { id: 'image', label: 'Image', icon: <ImageIcon className="w-3 h-3" /> },
    { id: 'video', label: 'Video', icon: <Video className="w-3 h-3" /> },
  ];

  const getPlaceholder = () => {
      if (mode === 'image') return "Describe an image to generate...";
      if (mode === 'video') return "Describe a video to generate (takes time)...";
      if (mode === 'nobs') return "Ask for a one-word answer...";
      return "Ask anything or type a URL...";
  }

  return (
    <div className="w-full mx-auto">
      <div className="relative group transition-all duration-500 ease-out">
        
        <div className={`absolute -inset-0.5 bg-gradient-to-r from-zen-accent via-purple-500 to-zen-accent rounded-[32px] opacity-0 transition-opacity duration-500 blur-xl ${isFocused ? 'opacity-20' : 'group-hover:opacity-10'}`} />

        <div className={`
            relative bg-zen-surface/95 backdrop-blur-2xl rounded-[32px] border border-zen-border flex flex-col transition-all duration-300
            ${isFocused ? 'border-zen-text/30 shadow-glow-lg translate-y-[-2px]' : 'shadow-deep hover:border-zen-border/80'}
        `}>
          
          {attachment && (
              <div className="mx-6 mt-6 relative w-fit group/preview animate-scale-in">
                  <img src={attachment.preview} alt="Preview" className="h-24 rounded-xl border border-zen-border shadow-lg" />
                  <button 
                    onClick={() => setAttachment(null)}
                    className="absolute -top-3 -right-3 bg-zen-surface text-zen-text rounded-full p-1.5 border border-zen-border hover:bg-zen-accent/20 hover:text-zen-accent transition-colors shadow-md"
                  >
                      <X className="w-3 h-3" />
                  </button>
              </div>
          )}

          <div className="flex items-end p-6 pl-10 pr-6">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              onKeyDown={handleKeyDown}
              placeholder={getPlaceholder()}
              disabled={disabled}
              rows={1}
              className="w-full bg-transparent border-0 focus:ring-0 text-zen-text placeholder-zen-muted/60 resize-none py-4 px-0 text-xl leading-relaxed max-h-[200px] overflow-y-auto disabled:opacity-50 caret-zen-accent font-medium"
              style={{ minHeight: '64px' }}
            />

            <button
              onClick={handleSend}
              disabled={(!input.trim() && !attachment) || disabled}
              className={`
                p-4 rounded-full mb-2 ml-8 transition-all duration-300 flex-shrink-0
                ${(input.trim() || attachment) && !disabled 
                  ? 'bg-zen-text text-zen-bg hover:bg-zen-accent hover:text-white shadow-[0_0_20px_rgba(0,0,0,0.2)] transform hover:scale-110 active:scale-90' 
                  : 'bg-zen-surface text-zen-muted cursor-not-allowed border border-zen-border'}
              `}
            >
              {disabled ? (
                <div className="w-6 h-6 animate-spin">
                   <svg viewBox="0 0 100 100" className="w-full h-full">
                      <circle cx="50" cy="50" r="20" fill="currentColor" />
                      <ellipse cx="50" cy="50" rx="40" ry="10" fill="none" stroke="currentColor" strokeWidth="8" transform="rotate(-15 50 50)" />
                   </svg>
                </div>
              ) : (
                <ArrowUp className="w-6 h-6" />
              )}
            </button>
          </div>

          <div className="flex items-center justify-between px-10 pb-6 pt-2 border-t border-zen-border/30 overflow-x-auto no-scrollbar">
             <div className="flex items-center gap-6 min-w-max">
                <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    onChange={handleFileSelect}
                    accept="image/png, image/jpeg, image/webp"
                />
                <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="p-2.5 rounded-full hover:bg-zen-bg/50 text-zen-muted hover:text-zen-text transition-colors"
                    title="Attach Image"
                    disabled={mode === 'image' || mode === 'video'}
                >
                    <Paperclip className="w-5 h-5" />
                </button>
                <div className="w-px h-5 bg-zen-border mx-1"></div>
                
                {modes.map((m) => (
                    <button
                    key={m.id}
                    onClick={() => setMode(m.id)}
                    className={`
                        flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold tracking-wide transition-all duration-200 uppercase
                        ${mode === m.id 
                        ? 'bg-zen-text text-zen-bg shadow-md transform scale-105' 
                        : 'text-zen-muted hover:text-zen-text hover:bg-zen-bg/50'}
                    `}
                    >
                    {m.icon}
                    <span>{m.label}</span>
                    </button>
                ))}
             </div>
          </div>

        </div>
      </div>
      
      <div className="text-center mt-8 text-[10px] text-zen-muted font-bold tracking-[0.3em] opacity-40 uppercase">
        Saturn AI • {mode} Mode
      </div>
    </div>
  );
};

export default InputArea;
