
import React, { useState, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import { Message, Role, DownloadItem } from '../types';
import { User, Globe, ExternalLink, Sparkles, Volume2, Download, FileText, Play, X, Youtube } from 'lucide-react';
// @ts-ignore
import { jsPDF } from 'jspdf';

interface MessageBubbleProps {
  message: Message;
  onDownload?: (item: DownloadItem) => void;
  onNavigate?: (url: string) => void;
}

const getYoutubeId = (url: string | undefined) => {
    if (!url) return null;
    const regExp = /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
    const match = url.match(regExp);
    return match ? match[1] : null;
};

const LinkRenderer = ({ href, children, onNavigate }: any) => {
    const youtubeId = getYoutubeId(href);
    const isYoutube = !!youtubeId;
    const handleClick = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (onNavigate) onNavigate(href); else window.open(href, '_blank');
    };
    return (
        <a href={href} target="_blank" rel="noopener noreferrer" onClick={handleClick} className={`inline-flex items-center gap-1 text-zen-accent hover:underline break-all ${isYoutube ? 'font-bold' : ''}`}>
            {children}
            {isYoutube ? <Youtube className="w-3 h-3 ml-1" /> : <ExternalLink className="w-3 h-3 opacity-50" />}
        </a>
    );
};

const MessageBubble: React.FC<MessageBubbleProps> = ({ message, onDownload, onNavigate }) => {
  const isUser = message.role === Role.USER;

  const handleSpeak = () => {
    if (!message.content) return;
    const utterance = new SpeechSynthesisUtterance(message.content);
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(v => v.name.includes('Google US English')) || voices[0];
    if (preferredVoice) utterance.voice = preferredVoice;
    window.speechSynthesis.speak(utterance);
  };

  const handleDownloadPdf = () => {
    if (!message.content) return;
    const doc = new jsPDF();
    const splitText = doc.splitTextToSize(message.content, 180);
    doc.text(splitText, 15, 15);
    const filename = `saturn-result-${Date.now()}.pdf`;
    doc.save(filename);
    if (onDownload) onDownload({ id: Date.now().toString(), filename, timestamp: Date.now(), type: 'pdf' });
  };

  const handleMediaDownload = (e: React.MouseEvent, uri: string, type: 'image' | 'video') => {
      e.preventDefault();
      const filename = `generated-${Date.now()}.${type === 'video' ? 'mp4' : 'jpg'}`;
      const link = document.createElement('a');
      link.href = uri;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      if (onDownload) onDownload({ id: Date.now().toString(), filename, timestamp: Date.now(), type, uri });
  }

  if (message.iframeUrl) return null;

  return (
    <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'} mb-10 animate-slide-up group`}>
      <div className={`flex gap-6 max-w-[85%] w-full ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        
        <div className={`
          w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 mt-1 transition-all duration-500 group-hover:scale-110 shadow-lg
          ${isUser ? 'glass-panel text-zen-text' : 'bg-zen-text text-zen-bg shadow-glow'}
        `}>
          {isUser ? <User className="w-5 h-5" /> : (
             <svg viewBox="0 0 100 100" className="w-6 h-6 animate-spin-slow">
                <circle cx="50" cy="50" r="20" fill="currentColor" />
                <ellipse cx="50" cy="50" rx="40" ry="10" fill="none" stroke="currentColor" strokeWidth="8" transform="rotate(-15 50 50)" />
             </svg>
          )}
        </div>

        <div className={`flex flex-col gap-3 min-w-0 flex-1 ${isUser ? 'items-end' : 'items-start'}`}>
          
          <div className="text-[10px] font-bold text-zen-muted/50 flex gap-2 items-center tracking-widest opacity-0 group-hover:opacity-100 transition-opacity duration-300 uppercase">
            <span>{isUser ? 'YOU' : 'SATURN AI'}</span>
          </div>

          {message.attachment && (
            <div className="mb-2 rounded-3xl overflow-hidden border border-zen-border shadow-2xl">
                <img src={message.attachment.preview} alt="Uploaded" className="max-w-md max-h-[400px] object-cover" />
            </div>
          )}

          {message.generatedMedia && (
             <div className="mb-6 rounded-3xl overflow-hidden border border-zen-border shadow-deep bg-black relative group/media w-full max-w-2xl">
                 {message.generatedMedia.type === 'image' ? (
                     <img src={message.generatedMedia.uri} alt="Generated" className="w-full h-auto max-h-[600px] object-contain" />
                 ) : (
                     <video src={message.generatedMedia.uri} controls className="w-full h-auto max-h-[600px]" autoPlay loop muted />
                 )}
                 <div className="absolute bottom-0 left-0 right-0 p-4 bg-black/60 backdrop-blur-md text-sm text-white flex justify-between items-center translate-y-full group-hover/media:translate-y-0 transition-transform duration-300">
                     <span className="uppercase tracking-widest font-bold flex items-center gap-2"><Sparkles className="w-4 h-4 text-zen-accent" /> Generated {message.generatedMedia.type}</span>
                     <button onClick={(e) => handleMediaDownload(e, message.generatedMedia!.uri, message.generatedMedia!.type)} className="hover:text-zen-accent flex items-center gap-1"><Download className="w-5 h-5" /></button>
                 </div>
             </div>
          )}

          {(message.content || (!isUser && !message.content && !message.attachment && !message.generatedMedia)) && (
            <div className={`
                rounded-3xl px-8 py-6 text-lg leading-8 shadow-lg relative group/bubble w-full border transition-all duration-300
                ${isUser 
                ? 'bg-zen-surface/80 backdrop-blur-md text-zen-text rounded-tr-sm border-zen-border hover:shadow-glow-lg' 
                : 'text-zen-text rounded-tl-sm border-transparent'}
            `}>
                {isUser ? (
                <p className="whitespace-pre-wrap font-medium">{message.content}</p>
                ) : (
                <div className={`markdown-content prose prose-neutral prose-lg max-w-none dark:prose-invert prose-a:text-zen-accent prose-a:no-underline hover:prose-a:underline prose-code:text-zen-accent prose-code:bg-zen-surface prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-pre:bg-zen-bg prose-pre:backdrop-blur-md prose-pre:border prose-pre:border-zen-border prose-pre:shadow-lg prose-headings:font-bold prose-strong:text-zen-text ${message.isStreaming ? 'opacity-90' : 'opacity-100'}`}>
                    {message.content ? (
                    <>
                        <ReactMarkdown components={{ a: (props) => <LinkRenderer {...props} onNavigate={onNavigate} /> }}>{message.content}</ReactMarkdown>
                        {message.isStreaming && <span className="inline-block w-2 h-5 bg-zen-accent ml-1 animate-pulse align-middle rounded-full shadow-[0_0_10px_var(--accent-color)]"></span>}
                    </>
                    ) : (
                    <div className="flex items-center gap-3 text-zen-muted italic">
                        <div className="w-2 h-2 bg-zen-accent rounded-full animate-pulse"></div>
                        <span className="text-xs font-medium tracking-wider">THINKING...</span>
                    </div>
                    )}
                </div>
                )}

                {!isUser && message.content && !message.isStreaming && (
                    <div className="absolute -bottom-10 left-0 flex gap-2 opacity-0 group-hover/bubble:opacity-100 transition-opacity duration-300">
                        <button onClick={handleSpeak} className="p-2 rounded-lg text-zen-muted hover:text-zen-text hover:bg-zen-surface transition-colors" title="Read Aloud"><Volume2 className="w-5 h-5" /></button>
                        <button onClick={handleDownloadPdf} className="p-2 rounded-lg text-zen-muted hover:text-zen-text hover:bg-zen-surface transition-colors" title="Export as PDF"><FileText className="w-5 h-5" /></button>
                    </div>
                )}
            </div>
          )}

          {!isUser && message.sources && message.sources.length > 0 && (
            <div className="mt-6 w-full animate-fade-in pt-2">
              <div className="flex items-center gap-2 text-xs font-bold text-zen-muted mb-4 uppercase tracking-widest pl-2">
                <Globe className="w-3.5 h-3.5 text-zen-accent" />
                Verified Sources
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {message.sources.map((source, idx) => {
                  const ytId = getYoutubeId(source.uri);
                  return (
                    <div key={idx} className="flex flex-col bg-zen-surface/40 border border-zen-border rounded-2xl transition-all duration-300 backdrop-blur-sm hover:bg-zen-surface hover:border-zen-accent/40 hover:shadow-lg group/source hover:-translate-y-0.5">
                        <a href={source.uri} target="_blank" rel="noopener noreferrer" onClick={(e) => { e.preventDefault(); if (onNavigate) onNavigate(source.uri); else window.open(source.uri, '_blank'); }} className="flex items-center gap-3 p-4 w-full">
                            <div className="w-8 h-8 rounded-xl flex-shrink-0 flex items-center justify-center text-xs font-bold border transition-colors bg-zen-bg text-zen-muted border-zen-border group-hover/source:border-zen-accent group-hover/source:text-zen-accent group-hover/source:bg-zen-accent/10">
                                {idx + 1}
                            </div>
                            <div className="flex-1 min-w-0 text-left">
                                <div className="text-sm font-semibold truncate text-zen-text group-hover/source:text-zen-accent transition-colors">{source.title || "Source"}</div>
                                <div className="text-[10px] text-zen-muted truncate flex items-center gap-1 opacity-70">
                                    {new URL(source.uri).hostname.replace('www.', '')}
                                    {ytId && <span className="bg-red-500 text-white px-1.5 rounded-[3px] text-[8px] uppercase tracking-wider font-bold ml-1">YouTube</span>}
                                </div>
                            </div>
                        </a>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
