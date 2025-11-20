
import React, { useState, useEffect } from 'react';
import { X, RefreshCw, Save, Trash2, GripVertical } from 'lucide-react';

interface SidebarPanelProps {
  isOpen: boolean;
  appId: string | null;
  onClose: () => void;
}

const NotesWidget = () => {
    const [note, setNote] = useState(() => localStorage.getItem('saturn_sidebar_notes') || '');
    useEffect(() => { localStorage.setItem('saturn_sidebar_notes', note); }, [note]);
    return (
        <div className="flex flex-col h-full bg-zen-bg p-5">
            <div className="flex-1 relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-br from-zen-accent/20 to-transparent rounded-xl blur opacity-50 group-hover:opacity-100 transition-opacity" />
                <textarea className="relative w-full h-full bg-zen-surface border border-zen-border rounded-xl p-4 text-sm text-zen-text focus:outline-none focus:border-zen-accent focus:ring-1 focus:ring-zen-accent/50 resize-none font-mono leading-relaxed shadow-inner" placeholder="// Scratchpad initialized..." value={note} onChange={(e) => setNote(e.target.value)} />
            </div>
            <div className="mt-3 flex justify-between items-center text-[10px] font-bold uppercase tracking-wider text-zen-muted">
                <span className="flex items-center gap-1"><Save className="w-3 h-3" /> Auto-saved</span>
                <button onClick={() => setNote('')} className="hover:text-red-400 transition-colors flex items-center gap-1"><Trash2 className="w-3 h-3" /> Clear</button>
            </div>
        </div>
    )
}

const CalculatorWidget = () => {
    const [display, setDisplay] = useState('0');
    const [expression, setExpression] = useState('');
    const handlePress = (val: string) => {
        if (val === 'C') { setDisplay('0'); setExpression(''); } 
        else if (val === '=') { try { const res = eval(expression + display); setDisplay(String(res)); setExpression(''); } catch { setDisplay('Error'); } } 
        else if (['+','-','*','/'].includes(val)) { setExpression(expression + display + val); setDisplay('0'); } 
        else { setDisplay(display === '0' ? val : display + val); }
    };
    const btnClass = "h-14 rounded-xl bg-zen-surface border border-zen-border hover:bg-zen-surface/80 hover:border-zen-accent/50 hover:text-zen-text text-zen-muted font-medium transition-all active:scale-95 shadow-sm text-lg";
    return (
        <div className="flex flex-col h-full bg-zen-bg p-6 justify-end pb-12">
             <div className="bg-zen-surface/50 rounded-2xl p-4 mb-6 border border-zen-border shadow-inner">
                 <div className="text-right mb-2 text-zen-muted text-xs font-mono min-h-[1.5em]">{expression}</div>
                 <div className="text-right text-4xl font-bold text-zen-text truncate font-mono tracking-tight">{display}</div>
             </div>
             <div className="grid grid-cols-4 gap-3">
                 {['7','8','9','/', '4','5','6','*', '1','2','3','-', 'C','0','=','+'].map(btn => (
                     <button key={btn} onClick={() => handlePress(btn)} className={`${btnClass} ${btn === '=' ? 'bg-zen-accent text-white border-zen-accent hover:bg-zen-accentHover' : ''}`}>{btn}</button>
                 ))}
             </div>
        </div>
    )
}

const SidebarPanel: React.FC<SidebarPanelProps> = ({ isOpen, appId, onClose }) => {
  const [key, setKey] = useState(0);
  const handleReload = () => setKey(prev => prev + 1);
  if (!appId) return null;

  let content;
  let title = '';
  let isNative = false;
  let widthClass = 'w-[420px]';

  switch (appId) {
      case 'notes':
          title = 'Scratchpad';
          isNative = true;
          content = <NotesWidget />;
          break;
      case 'calculator':
          title = 'Calculator';
          isNative = true;
          content = <CalculatorWidget />;
          break;
      case 'twitch':
          title = 'Twitch';
          widthClass = 'w-[480px]';
          const hostname = window.location.hostname === 'localhost' ? 'localhost' : window.location.hostname;
          content = (
            <iframe key={`twitch-${key}`} src={`https://player.twitch.tv/?channel=monstercat&parent=${hostname}&muted=false`} height="100%" width="100%" allowFullScreen className="bg-black"></iframe>
          );
          break;
      default: return null;
  }

  return (
    <div className={`fixed inset-y-0 left-16 ${widthClass} bg-zen-surface/95 backdrop-blur-2xl border-r border-zen-border shadow-deep z-40 transform transition-transform duration-500 cubic-bezier(0.16, 1, 0.3, 1) flex flex-col ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
       <div className="h-14 border-b border-zen-border flex items-center justify-between px-5 bg-zen-bg/50 flex-shrink-0 select-none">
          <span className="font-bold text-xs uppercase tracking-[0.2em] text-zen-text flex items-center gap-2"><GripVertical className="w-4 h-4 text-zen-muted" />{title}</span>
          <div className="flex items-center gap-1">
              {!isNative && (<button onClick={handleReload} className="p-2 hover:bg-zen-bg rounded-lg text-zen-muted hover:text-zen-text transition-colors" title="Reload"><RefreshCw className="w-3.5 h-3.5" /></button>)}
              <button onClick={onClose} className="p-2 hover:bg-red-500/10 hover:text-red-500 rounded-lg text-zen-muted transition-colors"><X className="w-4 h-4" /></button>
          </div>
       </div>
       <div className="flex-1 relative overflow-hidden bg-zen-bg">
           {isNative ? content : (<div className="w-full h-full p-0 bg-black">{content}</div>)}
       </div>
    </div>
  );
};

export default SidebarPanel;
