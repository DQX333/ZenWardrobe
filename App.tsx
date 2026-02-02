
import React, { useState, useEffect } from 'react';
import { ViewMode, WardrobeItem, Outfit, WearRecord } from './types';
import WardrobeView from './components/WardrobeView';
import OutfitDesigner from './components/OutfitDesigner';
import SavedLooks from './components/SavedLooks';

const App: React.FC = () => {
  const [view, setView] = useState<ViewMode>(ViewMode.WARDROBE);
  const [wardrobe, setWardrobe] = useState<WardrobeItem[]>([]);
  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [wearHistory, setWearHistory] = useState<WearRecord[]>([]);

  // Load from LocalStorage
  useEffect(() => {
    const savedWardrobe = localStorage.getItem('zen_wardrobe');
    const savedOutfits = localStorage.getItem('zen_outfits');
    const savedHistory = localStorage.getItem('zen_wear_history');
    if (savedWardrobe) setWardrobe(JSON.parse(savedWardrobe));
    if (savedOutfits) setOutfits(JSON.parse(savedOutfits));
    if (savedHistory) setWearHistory(JSON.parse(savedHistory));
  }, []);

  // Save to LocalStorage
  useEffect(() => {
    localStorage.setItem('zen_wardrobe', JSON.stringify(wardrobe));
  }, [wardrobe]);

  useEffect(() => {
    localStorage.setItem('zen_outfits', JSON.stringify(outfits));
  }, [outfits]);

  useEffect(() => {
    localStorage.setItem('zen_wear_history', JSON.stringify(wearHistory));
  }, [wearHistory]);

  const handleAddItem = (item: Partial<WardrobeItem>) => {
    const newItem: WardrobeItem = {
      id: Math.random().toString(36).substr(2, 9),
      name: item.name || '未命名',
      category: item.category || '短袖',
      imageUrl: item.imageUrl || 'https://picsum.photos/400/600',
      price: item.price || 0,
      wearCount: 0,
      dateAdded: Date.now()
    };
    setWardrobe(prev => [newItem, ...prev]);
  };

  const handleDeleteItem = (id: string) => {
    setWardrobe(prev => prev.filter(item => item.id !== id));
  };

  const handleSaveOutfit = (outfit: Partial<Outfit>) => {
    const newOutfit: Outfit = {
      id: Math.random().toString(36).substr(2, 9),
      name: outfit.name || '未命名搭配',
      items: outfit.items || [],
      dateCreated: Date.now()
    };
    setOutfits(prev => [newOutfit, ...prev]);
    setView(ViewMode.LOOKBOOK);
  };

  const handleDeleteOutfit = (id: string) => {
    setOutfits(prev => prev.filter(o => o.id !== id));
    setWearHistory(prev => prev.filter(h => h.outfitId !== id));
  };

  const handleRecordWear = (outfitId: string, itemIds: string[]) => {
    // Increment wear count for items
    setWardrobe(prev => prev.map(item => {
      if (itemIds.includes(item.id)) {
        return { ...item, wearCount: item.wearCount + 1 };
      }
      return item;
    }));

    // Add to history
    const newRecord: WearRecord = {
      id: Math.random().toString(36).substr(2, 9),
      date: Date.now(),
      outfitId: outfitId
    };
    setWearHistory(prev => [...prev, newRecord]);
    
    alert("今日穿着已记录！单品 CPW 已更新。");
  };

  return (
    <div className="min-h-screen bg-[#FDFDFF] flex flex-col font-sans selection:bg-indigo-100 selection:text-indigo-900">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-xl border-b border-slate-100 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-slate-900 rounded-2xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-slate-200">Z</div>
            <h1 className="text-xl font-black text-slate-900 tracking-tight">ZenWardrobe</h1>
          </div>
          
          <nav className="hidden md:flex items-center gap-2">
            {[
              { id: ViewMode.WARDROBE, label: '衣橱管理' },
              { id: ViewMode.DESIGNER, label: '灵感搭配' },
              { id: ViewMode.LOOKBOOK, label: '搭配日志' }
            ].map(navItem => (
              <button 
                key={navItem.id}
                onClick={() => setView(navItem.id)}
                className={`px-5 py-2 rounded-2xl text-sm font-bold transition-all ${
                  view === navItem.id 
                    ? 'bg-slate-900 text-white shadow-md' 
                    : 'text-slate-400 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                {navItem.label}
              </button>
            ))}
          </nav>

          <div className="w-10 h-10 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center overflow-hidden">
             <div className="w-6 h-6 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-full blur-[2px] opacity-50"></div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto px-6 py-10 w-full animate-in fade-in slide-in-from-bottom-2 duration-500">
        {view === ViewMode.WARDROBE && (
          <WardrobeView 
            items={wardrobe} 
            onAddItem={handleAddItem} 
            onDeleteItem={handleDeleteItem} 
          />
        )}
        {view === ViewMode.DESIGNER && (
          <OutfitDesigner 
            wardrobe={wardrobe} 
            onSaveOutfit={handleSaveOutfit} 
          />
        )}
        {view === ViewMode.LOOKBOOK && (
          <SavedLooks 
            outfits={outfits} 
            wardrobe={wardrobe}
            wearHistory={wearHistory}
            onDelete={handleDeleteOutfit}
            onRecordWear={handleRecordWear}
          />
        )}
      </main>

      {/* Mobile Navigation */}
      <div className="md:hidden fixed bottom-6 left-6 right-6 bg-slate-900/95 backdrop-blur-xl rounded-[2rem] px-8 py-4 flex justify-between items-center z-50 shadow-2xl shadow-slate-300">
        <button onClick={() => setView(ViewMode.WARDROBE)} className={`flex flex-col items-center gap-1.5 transition-all ${view === ViewMode.WARDROBE ? 'text-white scale-110' : 'text-slate-500'}`}>
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
        </button>
        <button onClick={() => setView(ViewMode.DESIGNER)} className={`flex flex-col items-center gap-1.5 transition-all ${view === ViewMode.DESIGNER ? 'text-white scale-110' : 'text-slate-500'}`}>
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" /></svg>
        </button>
        <button onClick={() => setView(ViewMode.LOOKBOOK)} className={`flex flex-col items-center gap-1.5 transition-all ${view === ViewMode.LOOKBOOK ? 'text-white scale-110' : 'text-slate-500'}`}>
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" /></svg>
        </button>
      </div>
    </div>
  );
};

export default App;
