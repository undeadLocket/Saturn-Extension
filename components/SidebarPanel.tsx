
import React, { useState, useEffect } from 'react';
import { X, RefreshCw, Save, Trash2, GripVertical, Copy, Download, Clock, Plus, PenSquare, ChevronLeft, ExternalLink } from 'lucide-react';

interface SidebarPanelProps {
  isOpen: boolean;
  appId: string | null;
  onClose: () => void;
  isSidebarVisible: boolean;
}

interface Note {
    id: string;
    title: string;
    content: string;
    updatedAt: number;
}

const NotesWidget = () => {
    // Migration: Check if old string storage exists, convert to array if so
    const [notes, setNotes] = useState<Note[]>(() => {
        try {
            const raw = localStorage.getItem('saturn_sidebar_notes_v2');
            if (raw) return JSON.parse(raw);
            
            // Migrate v1
            const v1 = localStorage.getItem('saturn_sidebar_notes');
            if (v1) {
                return [{
                    id: 'default',
                    title: 'Note 1',
                    content: v1,
                    updatedAt: Date.now()
                }];
            }
            return [{ id: 'default', title: 'Note 1', content: '', updatedAt: Date.now() }];
        } catch { 
            return [{ id: 'default', title: 'Note 1', content: '', updatedAt: Date.now() }]; 
        }
    });

    const [activeNoteId, setActiveNoteId] = useState<string>(notes[0]?.id || 'default');

    useEffect(() => {
        localStorage.setItem('saturn_sidebar_notes_v2', JSON.stringify(notes));
    }, [notes]);

    const activeNote = notes.find(n => n.id === activeNoteId) || notes[0];

    const handleUpdateNote = (content: string) => {
        setNotes(prev => prev.map(n => n.id === activeNoteId ? { ...n, content, updatedAt: Date.now() } : n));
    };
    
    const handleUpdateTitle = (title: string) => {
        setNotes(prev => prev.map(n => n.id === activeNoteId ? { ...n, title, updatedAt: Date.now() } : n));
    };

    const handleCreateNote = () => {
        const newNote: Note = {
            id: `note-${Date.now()}`,
            title: `Note ${notes.length + 1}`,
            content: '',
            updatedAt: Date.now()
        };
        setNotes([...notes, newNote]);
        setActiveNoteId(newNote.id);
    };

    const handleDeleteNote = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (notes.length <= 1) {
            // Clear content instead of deleting last note
            setNotes([{ id: 'default', title: 'Note 1', content: '', updatedAt: Date.now() }]);
            setActiveNoteId('default');
            return;
        }
        const newNotes = notes.filter(n => n.id !== id);
        setNotes(newNotes);
        if (activeNoteId === id) setActiveNoteId(newNotes[0].id);
    };

    const handleDownload = () => {
        const blob = new Blob([activeNote.content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${activeNote.title.replace(/\s+/g, '-').toLowerCase()}.txt`;
        a.click();
    };

    const handleTimestamp = () => {
        const ts = `[${new Date().toLocaleTimeString()}] `;
        handleUpdateNote(activeNote.content + ts);
    };

    return (
        <div className="flex flex-col h-full bg-zen-bg">
            {/* Tabs */}
            <div className="flex items-center gap-1 p-2 bg-zen-surface border-b border-zen-border overflow-x-auto no-scrollbar">
                {notes.map(note => (
                    <div 
                        key={note.id} 
                        onClick={() => setActiveNoteId(note.id)} 
                        className={`group flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors border flex-shrink-0 relative ${activeNoteId === note.id ? 'bg-zen-accent text-white border-zen-accent shadow-sm' : 'bg-zen-bg text-zen-muted border-zen-border hover:text-zen-text hover:bg-zen-surface'}`}
                    >
                        <span className="truncate max-w-[80px]">{note.title || 'Untitled'}</span>
                        <button 
                            onClick={(e) => handleDeleteNote(note.id, e)} 
                            className={`p-0.5 rounded-full hover:bg-black/20 ${activeNoteId === note.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'} transition-opacity`}
                        >
                            <X className="w-3 h-3" />
                        </button>
                    </div>
                ))}
                <button 
                    onClick={handleCreateNote} 
                    className="p-1.5 rounded-lg bg-zen-surface border border-zen-border text-zen-muted hover:text-zen-text hover:border-zen-accent transition-colors flex-shrink-0"
                    title="Add New Note Tab"
                >
                    <Plus className="w-3 h-3" />
                </button>
            </div>

            {/* Editor */}
            <div className="flex-1 flex flex-col p-5 relative group">
                 <input 
                    className="bg-transparent font-bold text-lg mb-4 outline-none placeholder-zen-muted/50 text-zen-text border-b border-transparent focus:border-zen-border transition-colors w-full"
                    value={activeNote.title}
                    onChange={(e) => handleUpdateTitle(e.target.value)}
                    placeholder="Note Title"
                />
                
                <div className="flex-1 relative rounded-xl bg-zen-surface/30 border border-zen-border/50 focus-within:border-zen-accent/50 focus-within:bg-zen-surface/50 transition-all overflow-hidden flex flex-col">
                    <textarea 
                        className="flex-1 w-full h-full bg-transparent p-4 text-sm text-zen-text focus:outline-none resize-none font-mono leading-relaxed" 
                        placeholder="// Start typing..." 
                        value={activeNote.content} 
                        onChange={(e) => handleUpdateNote(e.target.value)} 
                    />
                     <div className="flex justify-between items-center bg-zen-bg/50 p-2 border-t border-zen-border/30 text-[10px] text-zen-muted font-bold uppercase tracking-wider">
                        <div className="flex gap-2">
                            <button onClick={handleTimestamp} className="hover:text-zen-text flex items-center gap-1 p-1 rounded hover:bg-zen-surface"><Clock className="w-3 h-3" /> TS</button>
                            <button onClick={() => navigator.clipboard.writeText(activeNote.content)} className="hover:text-zen-text flex items-center gap-1 p-1 rounded hover:bg-zen-surface"><Copy className="w-3 h-3" /> Copy</button>
                        </div>
                        <button onClick={handleDownload} className="hover:text-zen-text flex items-center gap-1 p-1 rounded hover:bg-zen-surface"><Download className="w-3 h-3" /> Save</button>
                    </div>
                </div>
            </div>
        </div>
    )
}

const CalculatorWidget = () => {
    const [display, setDisplay] = useState('0');
    const [expression, setExpression] = useState('');

    const handlePress = (val: string) => {
        if (val === 'C') { 
            setDisplay('0'); 
            setExpression(''); 
        } 
        else if (val === '=') { 
            try { 
                let cleanExpr = (expression + (display !== '0' ? display : ''))
                    .replace(/×/g, '*')
                    .replace(/÷/g, '/')
                    .replace(/π/g, 'Math.PI')
                    .replace(/e/g, 'Math.E')
                    .replace(/\^/g, '**')
                    .replace(/sin/g, 'Math.sin')
                    .replace(/cos/g, 'Math.cos')
                    .replace(/tan/g, 'Math.tan')
                    .replace(/sqrt/g, 'Math.sqrt')
                    .replace(/log/g, 'Math.log10')
                    .replace(/ln/g, 'Math.log');
                
                // eslint-disable-next-line no-eval
                const res = eval(cleanExpr); 
                const resultStr = Number.isInteger(res) ? String(res) : res.toFixed(8).replace(/\.?0+$/, '');
                setDisplay(resultStr); 
                setExpression(''); 
            } catch { 
                setDisplay('Error'); 
            } 
        } 
        else if (['+','-','×','÷', '^'].includes(val)) { 
            setExpression(expression + display + val); 
            setDisplay('0'); 
        } 
        else if (['(', ')'].includes(val)) {
            if (display === '0') {
                setExpression(expression + val);
            } else {
                setExpression(expression + display + val);
                setDisplay('0');
            }
        }
        else if (['sin','cos','tan','log','ln', 'sqrt'].includes(val)) {
            if (display === '0') {
                setExpression(expression + `${val}(`);
            } else {
                setExpression(expression + display + `*${val}(`);
                setDisplay('0');
            }
        }
        else if (val === 'π') {
            setDisplay(String(Math.PI));
        }
        else { 
            setDisplay(display === '0' ? val : display + val); 
        }
    };

    const btnClass = "h-12 rounded-lg bg-zen-surface border border-zen-border/50 hover:bg-zen-surface/80 hover:border-zen-accent/30 hover:text-zen-text text-zen-muted font-medium transition-all active:scale-95 shadow-sm text-sm";
    const opClass = "h-12 rounded-lg bg-zen-bg border border-zen-border text-zen-accent font-bold hover:bg-zen-accent hover:text-white transition-all";
    const sciClass = "h-12 rounded-lg bg-zen-surface/30 border border-zen-border/30 text-zen-muted text-xs font-bold hover:bg-zen-surface hover:text-zen-text transition-all";

    return (
        <div className="flex flex-col h-full bg-zen-bg p-6 justify-end pb-12">
             <div className="bg-zen-surface/50 rounded-2xl p-4 mb-6 border border-zen-border shadow-inner relative overflow-hidden min-h-[100px] flex flex-col justify-between">
                 <div className="text-right text-zen-muted text-xs font-mono break-all opacity-70 h-8 overflow-hidden">{expression}</div>
                 <div className="text-right text-3xl font-bold text-zen-text truncate font-mono tracking-tight">{display}</div>
                 <div className="absolute top-0 left-0 w-1 h-full bg-zen-accent shadow-[0_0_10px_var(--accent-color)]"></div>
             </div>
             
             <div className="grid grid-cols-4 gap-2.5">
                 {/* Row 1 */}
                 <button onClick={() => handlePress('C')} className="h-12 rounded-lg bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500/20 font-bold">AC</button>
                 <button onClick={() => setDisplay(display.slice(0, -1) || '0')} className={btnClass}>DEL</button>
                 <button onClick={() => handlePress('(')} className={sciClass}>({')'}</button>
                 <button onClick={() => handlePress(')')} className={sciClass}>{')'}</button>

                 {/* Row 2 */}
                 <button onClick={() => handlePress('sin')} className={sciClass}>sin</button>
                 <button onClick={() => handlePress('cos')} className={sciClass}>cos</button>
                 <button onClick={() => handlePress('tan')} className={sciClass}>tan</button>
                 <button onClick={() => handlePress('÷')} className={opClass}>÷</button>

                 {/* Row 3 */}
                 <button onClick={() => handlePress('ln')} className={sciClass}>ln</button>
                 <button onClick={() => handlePress('log')} className={sciClass}>log</button>
                 <button onClick={() => handlePress('^')} className={sciClass}>^</button>
                 <button onClick={() => handlePress('×')} className={opClass}>×</button>

                 {/* Row 4 */}
                 <button onClick={() => handlePress('7')} className={btnClass}>7</button>
                 <button onClick={() => handlePress('8')} className={btnClass}>8</button>
                 <button onClick={() => handlePress('9')} className={btnClass}>9</button>
                 <button onClick={() => handlePress('-')} className={opClass}>-</button>

                 {/* Row 5 */}
                 <button onClick={() => handlePress('4')} className={btnClass}>4</button>
                 <button onClick={() => handlePress('5')} className={btnClass}>5</button>
                 <button onClick={() => handlePress('6')} className={btnClass}>6</button>
                 <button onClick={() => handlePress('+')} className={opClass}>+</button>

                 {/* Row 6 */}
                 <button onClick={() => handlePress('1')} className={btnClass}>1</button>
                 <button onClick={() => handlePress('2')} className={btnClass}>2</button>
                 <button onClick={() => handlePress('3')} className={btnClass}>3</button>
                 <button onClick={() => handlePress('sqrt')} className={sciClass}>√</button>

                 {/* Row 7 */}
                 <button onClick={() => handlePress('0')} className="col-span-2 h-12 rounded-lg bg-zen-surface border border-zen-border text-zen-text font-bold hover:bg-zen-surface/80">0</button>
                 <button onClick={() => handlePress('.')} className={btnClass}>.</button>
                 <button onClick={() => handlePress('=')} className="h-12 rounded-lg bg-zen-accent text-white font-bold shadow-glow hover:bg-zen-accentHover">=</button>
             </div>
        </div>
    )
}

const SidebarPanel: React.FC<SidebarPanelProps> = ({ isOpen, appId, onClose, isSidebarVisible }) => {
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
            <iframe key={`twitch-${key}`} src={`https://player.twitch.tv/?channel=monstercat&parent=${hostname}&muted=false`} height="100%" width="100%" allowFullScreen className="bg-black border-0"></iframe>
          );
          break;
      case 'spotify':
          title = 'Spotify';
          widthClass = 'w-[400px]';
          // Using embed player as requested "pop out like calculator"
          content = (
              <iframe key={`spotify-${key}`} style={{borderRadius: 12}} src="https://open.spotify.com/embed/playlist/37i9dQZF1DXcBWIGoYBM5M?utm_source=generator&theme=0" width="100%" height="100%" frameBorder="0" allowFullScreen allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy" className="bg-black"></iframe>
          );
          break;
      case 'whatsapp':
          title = 'WhatsApp';
          widthClass = 'w-[480px]';
          // WhatsApp Web usually blocks iframes. Providing fallback UI if user requested pop-out.
          content = (
              <div className="w-full h-full bg-[#111b21] flex flex-col items-center justify-center p-6 text-center">
                  <iframe key={`whatsapp-${key}`} src="https://web.whatsapp.com" className="w-full h-full border-0 absolute inset-0 opacity-0 pointer-events-none" />
                  
                  <div className="relative z-10 flex flex-col items-center max-w-xs">
                      <div className="w-16 h-16 bg-[#25D366] rounded-full flex items-center justify-center mb-4 shadow-lg">
                          <svg viewBox="0 0 24 24" fill="white" className="w-8 h-8"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg>
                      </div>
                      <h3 className="text-white font-bold text-lg mb-2">WhatsApp Web</h3>
                      <p className="text-gray-400 text-sm mb-6">WhatsApp does not support embedding in this browser mode due to security restrictions.</p>
                      
                      <button onClick={() => window.open('https://web.whatsapp.com', '_blank')} className="bg-[#25D366] hover:bg-[#20b056] text-white font-bold py-2.5 px-6 rounded-full flex items-center gap-2 transition-colors">
                          Open in New Tab <ExternalLink className="w-4 h-4" />
                      </button>
                  </div>
              </div>
          );
          break;
      default: return null;
  }

  return (
    <div className={`fixed inset-y-0 ${isSidebarVisible ? 'left-16' : 'left-0'} ${widthClass} bg-zen-surface/95 backdrop-blur-2xl border-r border-zen-border shadow-deep z-40 transform transition-transform duration-500 cubic-bezier(0.16, 1, 0.3, 1) flex flex-col ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
       <div className="h-14 border-b border-zen-border flex items-center justify-between px-5 bg-zen-bg/50 flex-shrink-0 select-none">
          <span className="font-bold text-xs uppercase tracking-[0.2em] text-zen-text flex items-center gap-2"><GripVertical className="w-4 h-4 text-zen-muted" />{title}</span>
          <div className="flex items-center gap-1">
              {!isNative && (<button onClick={handleReload} className="p-2 hover:bg-zen-bg rounded-lg text-zen-muted hover:text-zen-text transition-colors" title="Reload"><RefreshCw className="w-3.5 h-3.5" /></button>)}
              <button onClick={onClose} className="p-2 hover:bg-red-500/10 hover:text-red-500 rounded-lg text-zen-muted transition-colors"><X className="w-4 h-4" /></button>
          </div>
       </div>
       <div className="flex-1 relative overflow-hidden bg-zen-bg">
           {isNative ? content : (<div className="w-full h-full p-0 bg-black flex flex-col">{content}</div>)}
       </div>
    </div>
  );
};

export default SidebarPanel;
