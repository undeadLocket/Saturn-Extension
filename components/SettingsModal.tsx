
import React, { useRef, useState } from 'react';
import { X, Shield, Globe, PaintBucket, Droplet, Sun, Upload, Image as ImageIcon, Smartphone, Box, Rocket, Sparkles, Download, FileText, Video, Puzzle, Trash2, Plus, User, Link, Monitor } from 'lucide-react';
import { Theme, DownloadItem, UserProfile, Extension, CustomShortcut } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme: Theme;
  setTheme: (t: Theme) => void;
  isIncognito: boolean;
  toggleIncognito: () => void;
  customBackdrop: string | null;
  setCustomBackdrop: (url: string | null) => void;
  enabledSidebarApps: string[];
  toggleSidebarApp: (appId: string) => void;

  // New Data Props
  currentUser: UserProfile;
  users: UserProfile[];
  onSwitchUser: (id: string) => void;
  onAddUser: (name: string) => void;
  downloads: DownloadItem[];
  availableExtensions: Extension[];
  onToggleExtension: (id: string) => void;
  onCreateExtension: (ext: Extension) => void;
  onDeleteExtension: (id: string) => void;
  
  // Shortcuts
  onAddCustomShortcut: (s: CustomShortcut) => void;
  onDeleteCustomShortcut: (id: string) => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ 
  isOpen, onClose, theme, setTheme, isIncognito, toggleIncognito,
  customBackdrop, setCustomBackdrop, enabledSidebarApps, toggleSidebarApp,
  currentUser, users, onSwitchUser, onAddUser, downloads, availableExtensions,
  onToggleExtension, onCreateExtension, onDeleteExtension,
  onAddCustomShortcut, onDeleteCustomShortcut
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState<'general' | 'extensions' | 'downloads' | 'user'>('general');
  
  // State for creating extension
  const [isCreatingExt, setIsCreatingExt] = useState(false);
  const [newExtName, setNewExtName] = useState('');
  const [newExtIcon, setNewExtIcon] = useState('🧩');
  const [newExtDesc, setNewExtDesc] = useState('');
  const [newExtInstruct, setNewExtInstruct] = useState('');

  // State for adding user
  const [newUserName, setNewUserName] = useState('');
  const [isAddingUser, setIsAddingUser] = useState(false);

  // State for adding shortcut
  const [newShortcutLabel, setNewShortcutLabel] = useState('');
  const [newShortcutUrl, setNewShortcutUrl] = useState('');
  const [newShortcutEmoji, setNewShortcutEmoji] = useState('🔗');
  const [isAddingShortcut, setIsAddingShortcut] = useState(false);

  if (!isOpen) return null;

  const handleBackdropUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCustomBackdrop(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreateExtensionSubmit = () => {
      if (newExtName.trim() && newExtInstruct.trim()) {
          const newExt: Extension = {
              id: `ext-${Date.now()}`,
              name: newExtName.trim(),
              icon: newExtIcon.trim() || '🧩',
              description: newExtDesc.trim() || 'Custom extension',
              instruction: newExtInstruct.trim()
          };
          onCreateExtension(newExt);
          setNewExtName(''); setNewExtIcon('🧩'); setNewExtDesc(''); setNewExtInstruct('');
          setIsCreatingExt(false);
      }
  };

  const handleAddUserSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if(newUserName.trim()) {
          onAddUser(newUserName.trim());
          setNewUserName('');
          setIsAddingUser(false);
      }
  };

  const handleAddShortcutSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if(newShortcutLabel.trim() && newShortcutUrl.trim()) {
          let url = newShortcutUrl.trim();
          if (!url.startsWith('http')) url = 'https://' + url;
          
          const shortcut: CustomShortcut = {
              id: `sc-${Date.now()}`,
              label: newShortcutLabel.trim(),
              url: url,
              emoji: newShortcutEmoji || '🔗'
          };
          onAddCustomShortcut(shortcut);
          setNewShortcutLabel(''); setNewShortcutUrl('');
          setIsAddingShortcut(false);
      }
  };

  const sidebarAppsList = [
      { id: 'notes', label: 'Notes' },
      { id: 'calculator', label: 'Calculator' },
      { id: 'spotify', label: 'Spotify' },
      { id: 'twitch', label: 'Twitch' },
      { id: 'whatsapp', label: 'WhatsApp' },
      { id: 'reddit', label: 'Reddit' },
      { id: 'x', label: 'X' },
      { id: 'youtube', label: 'YouTube' },
  ];

  const getDownloadIcon = (type: string) => {
      switch(type) {
          case 'image': return <ImageIcon className="w-4 h-4 text-purple-400" />;
          case 'video': return <Video className="w-4 h-4 text-pink-400" />;
          default: return <FileText className="w-4 h-4 text-blue-400" />;
      }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-zen-bg w-full max-w-4xl h-[80vh] rounded-3xl border border-zen-border shadow-deep flex overflow-hidden scale-100 animate-scale-in">
        
        {/* Sidebar */}
        <div className="w-64 border-r border-zen-border bg-zen-surface/30 flex flex-col p-4">
            <div className="text-2xl font-bold text-zen-text mb-8 px-2 flex items-center gap-2">
                <Rocket className="w-6 h-6 text-zen-accent" />
                Saturn
            </div>
            <nav className="flex-1 space-y-1">
                {[
                    { id: 'general', label: 'General', icon: <Box className="w-4 h-4"/> },
                    { id: 'extensions', label: 'Extensions', icon: <Puzzle className="w-4 h-4"/> },
                    { id: 'downloads', label: 'Downloads', icon: <Download className="w-4 h-4"/> },
                    { id: 'user', label: 'Profile', icon: <User className="w-4 h-4"/> }
                ].map(tab => (
                    <button 
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${activeTab === tab.id ? 'bg-zen-accent text-white shadow-lg' : 'text-zen-muted hover:text-zen-text hover:bg-zen-surface'}`}
                    >
                        {tab.icon}
                        {tab.label}
                    </button>
                ))}
            </nav>
            <div className="mt-auto pt-4 border-t border-zen-border/30">
                <div className="flex items-center gap-3 px-2 py-2">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white ${currentUser.avatarColor}`}>
                        {currentUser.name.substring(0, 2).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-zen-text truncate">{currentUser.name}</div>
                        <div className="text-[10px] text-zen-muted">Active Session</div>
                    </div>
                </div>
            </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-w-0">
            <div className="flex items-center justify-between p-6 border-b border-zen-border">
                <h2 className="text-xl font-bold text-zen-text capitalize">{activeTab} Settings</h2>
                <button onClick={onClose} className="p-2 hover:bg-zen-surface rounded-full text-zen-muted hover:text-zen-text transition-colors">
                    <X className="w-5 h-5" />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8">
                
                {/* TAB: GENERAL */}
                {activeTab === 'general' && (
                    <div className="space-y-10 max-w-2xl">
                        {/* Theme Section */}
                        <div>
                            <h3 className="text-xs font-bold text-zen-muted uppercase tracking-widest mb-5 pl-1">Visuals</h3>
                            <div className="p-5 rounded-2xl bg-zen-surface border border-zen-border/50 shadow-sm">
                                <div className="flex justify-between items-center mb-4">
                                    <div className="flex items-center gap-4">
                                        <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400"><PaintBucket className="w-5 h-5" /></div>
                                        <div>
                                            <div className="text-sm font-bold text-zen-text">Interface Theme</div>
                                            <div className="text-xs text-zen-muted">Customize your workspace</div>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex gap-3 flex-wrap">
                                    {[
                                        { id: 'red', color: 'bg-red-600' }, { id: 'blue', color: 'bg-blue-600' },
                                        { id: 'charcoal-cosmic', color: 'bg-orange-500' }, { id: 'galaxy', color: 'bg-fuchsia-600' },
                                        { id: 'blackbox', color: 'bg-black' }, { id: 'glass', color: 'bg-cyan-500' },
                                        { id: 'light', color: 'bg-gray-100', border: 'border-gray-300' }
                                    ].map(t => (
                                        <button 
                                            key={t.id}
                                            onClick={() => setTheme(t.id as Theme)}
                                            className={`w-10 h-10 rounded-full border-2 transition-all shadow-lg ${t.color} ${t.border || 'border-transparent'} ${theme === t.id ? 'scale-110 border-white' : 'opacity-60 hover:opacity-100'}`}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Sidebar Apps */}
                        <div>
                            <h3 className="text-xs font-bold text-zen-muted uppercase tracking-widest mb-5 pl-1">Sidebar Apps & Links</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                                {sidebarAppsList.map(app => {
                                    const isEnabled = enabledSidebarApps.includes(app.id);
                                    return (
                                        <div key={app.id} className="flex items-center justify-between p-4 rounded-2xl bg-zen-surface border border-zen-border/50 hover:border-zen-border transition-colors">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2.5 rounded-lg bg-zen-bg text-zen-text border border-zen-border/50"><Smartphone className="w-4 h-4" /></div>
                                                <span className="text-sm font-bold text-zen-text">{app.label}</span>
                                            </div>
                                            <button onClick={() => toggleSidebarApp(app.id)} className={`w-11 h-6 rounded-full p-0.5 transition-colors relative ${isEnabled ? 'bg-zen-accent' : 'bg-zen-border'}`}>
                                                <div className={`w-5 h-5 bg-white rounded-full shadow-md transition-transform ${isEnabled ? 'translate-x-5' : 'translate-x-0'}`} />
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Custom Shortcuts */}
                             <div className="bg-zen-surface border border-zen-border/50 rounded-2xl p-5">
                                 <div className="flex items-center justify-between mb-4">
                                     <div className="flex items-center gap-3">
                                         <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400"><Link className="w-4 h-4" /></div>
                                         <span className="text-sm font-bold text-zen-text">Custom Shortcuts</span>
                                     </div>
                                     <button onClick={() => setIsAddingShortcut(!isAddingShortcut)} className="text-xs font-bold text-zen-accent hover:underline flex items-center gap-1"><Plus className="w-3 h-3"/> Add</button>
                                 </div>
                                 
                                 {isAddingShortcut && (
                                     <form onSubmit={handleAddShortcutSubmit} className="mb-4 flex gap-2 items-center bg-zen-bg/50 p-2 rounded-xl border border-zen-border">
                                         <input className="w-10 bg-transparent border-b border-zen-border text-center outline-none" placeholder="🔗" value={newShortcutEmoji} onChange={e => setNewShortcutEmoji(e.target.value)} maxLength={2} />
                                         <input className="flex-1 bg-transparent border-b border-zen-border px-2 py-1 outline-none text-sm" placeholder="Name (e.g. GitHub)" value={newShortcutLabel} onChange={e => setNewShortcutLabel(e.target.value)} autoFocus />
                                         <input className="flex-[2] bg-transparent border-b border-zen-border px-2 py-1 outline-none text-sm" placeholder="URL (e.g. github.com)" value={newShortcutUrl} onChange={e => setNewShortcutUrl(e.target.value)} />
                                         <button type="submit" className="p-1.5 bg-zen-accent text-white rounded-lg"><Plus className="w-4 h-4" /></button>
                                     </form>
                                 )}

                                 <div className="space-y-2">
                                     {currentUser.customShortcuts?.map(sc => (
                                         <div key={sc.id} className="flex items-center justify-between p-3 bg-zen-bg/30 rounded-xl group">
                                             <div className="flex items-center gap-3">
                                                 <span className="text-lg">{sc.emoji}</span>
                                                 <div>
                                                     <div className="text-sm font-bold">{sc.label}</div>
                                                     <div className="text-[10px] text-zen-muted">{sc.url}</div>
                                                 </div>
                                             </div>
                                             <button onClick={() => onDeleteCustomShortcut(sc.id)} className="text-zen-muted hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 className="w-4 h-4" /></button>
                                         </div>
                                     ))}
                                     {(!currentUser.customShortcuts || currentUser.customShortcuts.length === 0) && !isAddingShortcut && (
                                         <div className="text-center text-xs text-zen-muted py-2 italic">No custom shortcuts added.</div>
                                     )}
                                 </div>
                             </div>
                        </div>

                         {/* Privacy */}
                         <div>
                            <h3 className="text-xs font-bold text-zen-muted uppercase tracking-widest mb-5 pl-1">Privacy</h3>
                            <div className="flex items-center justify-between p-5 rounded-2xl bg-zen-surface border border-zen-border/50 shadow-sm">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 rounded-xl bg-zinc-500/10 text-zinc-400"><Shield className="w-5 h-5" /></div>
                                    <div>
                                        <div className="text-sm font-bold text-zen-text">Incognito Mode</div>
                                        <div className="text-xs text-zen-muted">Disable history tracking</div>
                                    </div>
                                </div>
                                <button onClick={toggleIncognito} className={`w-11 h-6 rounded-full p-0.5 transition-colors relative ${isIncognito ? 'bg-zen-text' : 'bg-zen-border'}`}>
                                    <div className={`w-5 h-5 bg-zen-bg rounded-full shadow-md transition-transform ${isIncognito ? 'translate-x-5' : 'translate-x-0'}`} />
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB: EXTENSIONS */}
                {activeTab === 'extensions' && (
                    <div className="max-w-3xl">
                        {isCreatingExt ? (
                             <div className="p-6 bg-zen-surface/50 rounded-2xl border border-zen-border space-y-4">
                                <div className="flex justify-between items-center mb-2">
                                    <h3 className="text-lg font-bold">Create Custom Persona</h3>
                                    <button onClick={() => setIsCreatingExt(false)}><X className="w-5 h-5 text-zen-muted hover:text-zen-text"/></button>
                                </div>
                                <div className="flex gap-3">
                                    <input className="w-16 bg-zen-bg border border-zen-border rounded-xl text-center text-2xl py-3 focus:border-zen-accent outline-none" placeholder="🧩" maxLength={2} value={newExtIcon} onChange={e => setNewExtIcon(e.target.value)} />
                                    <input className="flex-1 bg-zen-bg border border-zen-border rounded-xl px-4 py-3 focus:border-zen-accent outline-none text-zen-text" placeholder="Extension Name" value={newExtName} onChange={e => setNewExtName(e.target.value)} autoFocus />
                                </div>
                                <input className="w-full bg-zen-bg border border-zen-border rounded-xl px-4 py-3 focus:border-zen-accent outline-none text-zen-text text-sm" placeholder="Short Description" value={newExtDesc} onChange={e => setNewExtDesc(e.target.value)} />
                                <textarea className="w-full h-32 bg-zen-bg border border-zen-border rounded-xl px-4 py-3 focus:border-zen-accent outline-none text-zen-text text-sm resize-none" placeholder="System instructions (e.g. 'You are a pirate...')" value={newExtInstruct} onChange={e => setNewExtInstruct(e.target.value)} />
                                <button onClick={handleCreateExtensionSubmit} disabled={!newExtName || !newExtInstruct} className="w-full bg-zen-text text-zen-bg font-bold py-3 rounded-xl hover:opacity-90 disabled:opacity-50 transition-all">Install Extension</button>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <button onClick={() => setIsCreatingExt(true)} className="w-full py-4 border-2 border-dashed border-zen-border hover:border-zen-accent hover:bg-zen-surface rounded-2xl flex flex-col items-center justify-center gap-2 text-zen-muted hover:text-zen-text transition-all group">
                                    <Plus className="w-8 h-8 group-hover:scale-110 transition-transform" />
                                    <span className="font-bold text-sm">Create / Import Extension</span>
                                </button>

                                {availableExtensions.map(ext => {
                                    const isEnabled = currentUser.enabledExtensions?.includes(ext.id);
                                    return (
                                        <div key={ext.id} className="flex items-center gap-4 p-4 bg-zen-surface/40 border border-zen-border/50 rounded-2xl hover:border-zen-accent/50 transition-colors group">
                                            <div className="w-12 h-12 rounded-xl bg-zen-bg border border-zen-border flex items-center justify-center text-2xl shadow-sm">{ext.icon}</div>
                                            <div className="flex-1 min-w-0">
                                                <div className="text-base font-bold text-zen-text">{ext.name}</div>
                                                <div className="text-xs text-zen-muted truncate">{ext.description}</div>
                                            </div>
                                            <button onClick={() => onDeleteExtension(ext.id)} className="p-2 text-zen-muted hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 className="w-4 h-4" /></button>
                                            <button onClick={() => onToggleExtension(ext.id)} className={`w-11 h-6 rounded-full p-0.5 transition-colors relative ${isEnabled ? 'bg-zen-accent' : 'bg-zen-border'}`}>
                                                <div className={`w-5 h-5 bg-white rounded-full shadow-md transition-transform ${isEnabled ? 'translate-x-5' : 'translate-x-0'}`} />
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}

                {/* TAB: DOWNLOADS */}
                {activeTab === 'downloads' && (
                    <div className="max-w-3xl">
                         {downloads.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-20 text-zen-muted opacity-50">
                                <Download className="w-12 h-12 mb-4" />
                                <span>No downloads yet</span>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {downloads.map(item => (
                                    <div key={item.id} className="flex items-center gap-4 p-4 bg-zen-surface/40 border border-zen-border/50 rounded-2xl">
                                        <div className="p-3 rounded-xl bg-zen-bg border border-zen-border/50 shadow-sm">
                                            {getDownloadIcon(item.type)}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-sm font-bold text-zen-text truncate">{item.filename}</div>
                                            <div className="text-xs text-zen-muted">{new Date(item.timestamp).toLocaleString()}</div>
                                        </div>
                                        {item.uri && (
                                             <a href={item.uri} download={item.filename} className="px-3 py-1.5 rounded-lg bg-zen-bg border border-zen-border text-xs font-bold hover:bg-zen-accent hover:text-white hover:border-transparent transition-colors">
                                                 Download
                                             </a>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* TAB: USERS */}
                {activeTab === 'user' && (
                    <div className="max-w-2xl space-y-6">
                        <div className="flex items-center gap-4 p-6 bg-zen-surface rounded-2xl border border-zen-border">
                            <div className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold text-white shadow-lg ${currentUser.avatarColor}`}>
                                {currentUser.name.substring(0, 2).toUpperCase()}
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-zen-text">{currentUser.name}</h3>
                                <p className="text-zen-muted text-sm">Local Profile</p>
                            </div>
                        </div>

                        <div>
                            <h3 className="text-xs font-bold text-zen-muted uppercase tracking-widest mb-4 pl-1">Switch Profile</h3>
                            <div className="grid grid-cols-1 gap-3">
                                {users.map(user => (
                                    <button 
                                        key={user.id}
                                        onClick={() => onSwitchUser(user.id)}
                                        className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${currentUser.id === user.id ? 'bg-zen-accent/10 border-zen-accent shadow-md' : 'bg-zen-surface/30 border-zen-border/50 hover:bg-zen-surface'}`}
                                    >
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white ${user.avatarColor}`}>
                                            {user.name.substring(0, 1)}
                                        </div>
                                        <div className="text-left">
                                            <div className="font-bold text-sm text-zen-text">{user.name}</div>
                                            {currentUser.id === user.id && <div className="text-[10px] text-zen-accent font-bold uppercase tracking-wider">Active</div>}
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="border-t border-zen-border/50 pt-6">
                            {isAddingUser ? (
                                <form onSubmit={handleAddUserSubmit} className="flex gap-3 animate-fade-in">
                                    <input 
                                        autoFocus
                                        className="flex-1 bg-zen-bg border border-zen-border rounded-xl px-4 py-3 outline-none focus:border-zen-accent text-zen-text"
                                        placeholder="New profile name..."
                                        value={newUserName}
                                        onChange={e => setNewUserName(e.target.value)}
                                    />
                                    <button type="submit" className="px-6 rounded-xl bg-zen-text text-zen-bg font-bold hover:opacity-90 transition-opacity">Create</button>
                                    <button type="button" onClick={() => setIsAddingUser(false)} className="px-4 rounded-xl bg-zen-surface border border-zen-border hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/50 transition-colors"><X className="w-5 h-5" /></button>
                                </form>
                            ) : (
                                <button onClick={() => setIsAddingUser(true)} className="w-full py-3 rounded-xl border border-dashed border-zen-border hover:border-zen-accent hover:bg-zen-surface text-zen-muted hover:text-zen-text transition-colors font-medium flex items-center justify-center gap-2">
                                    <Plus className="w-4 h-4" /> Add New Profile
                                </button>
                            )}
                        </div>
                    </div>
                )}

            </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
