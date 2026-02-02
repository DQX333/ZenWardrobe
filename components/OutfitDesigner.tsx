
import React, { useState, useMemo } from 'react';
import { WardrobeItem, Outfit, Category } from '../types';
import { CATEGORIES_CONFIG } from '../constants';
import { suggestOutfit } from '../services/geminiService';

interface OutfitDesignerProps {
  wardrobe: WardrobeItem[];
  onSaveOutfit: (outfit: Partial<Outfit>) => void;
}

const OutfitDesigner: React.FC<OutfitDesignerProps> = ({ wardrobe, onSaveOutfit }) => {
  const [selectedItems, setSelectedItems] = useState<WardrobeItem[]>([]);
  const [activeParentTab, setActiveParentTab] = useState<string>('全部');
  const [activeSubTab, setActiveSubTab] = useState<string | null>(null);
  
  const [aiAnalysis, setAiAnalysis] = useState<{ critique: string; score: number } | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const toggleItem = (item: WardrobeItem) => {
    setSelectedItems(prev => {
      const exists = prev.find(i => i.id === item.id);
      if (exists) return prev.filter(i => i.id !== item.id);
      return [...prev, item];
    });
    setAiAnalysis(null);
  };

  const handleAiAdvice = async () => {
    if (selectedItems.length < 2) return;
    setIsAnalyzing(true);
    const result = await suggestOutfit(selectedItems.map(i => i.name));
    setAiAnalysis(result);
    setIsAnalyzing(false);
  };

  const handleSave = () => {
    if (selectedItems.length === 0) return;
    const name = prompt("给这套搭配起个名字吧？", "今日穿搭 " + new Date().toLocaleDateString());
    if (name) {
      onSaveOutfit({
        name,
        items: selectedItems.map(i => i.id)
      });
      setSelectedItems([]);
      setAiAnalysis(null);
    }
  };

  const currentParentConfig = CATEGORIES_CONFIG.find(c => c.label === activeParentTab);

  const filteredWardrobe = useMemo(() => {
    if (activeParentTab === '全部') return wardrobe;
    
    if (activeSubTab) {
      return wardrobe.filter(item => item.category === activeSubTab);
    } else {
      const config = CATEGORIES_CONFIG.find(c => c.label === activeParentTab);
      const subValues = config?.subs ? config.subs.map(s => s.value) : [config?.label];
      return wardrobe.filter(item => subValues.includes(item.category as any));
    }
  }, [wardrobe, activeParentTab, activeSubTab]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-[calc(100vh-160px)]">
      {/* Design Canvas */}
      <div className="lg:col-span-7 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col overflow-hidden relative">
        <div className="p-6 border-b border-slate-50 flex justify-between items-center bg-[#FDFDFF]">
          <h3 className="font-black text-slate-900 uppercase tracking-widest text-sm">灵感画布</h3>
          <div className="flex gap-3">
            <button 
              onClick={() => setSelectedItems([])}
              className="text-xs font-bold text-slate-400 hover:text-slate-900 transition-colors uppercase tracking-widest"
            >
              Clear
            </button>
            <button 
              onClick={handleSave}
              disabled={selectedItems.length === 0}
              className="bg-slate-900 text-white text-[10px] font-black uppercase tracking-[0.2em] px-6 py-2 rounded-full hover:bg-slate-800 disabled:opacity-20 shadow-xl shadow-slate-100"
            >
              Save Outfit
            </button>
          </div>
        </div>

        <div className="flex-1 p-8 grid grid-cols-2 md:grid-cols-3 gap-6 overflow-y-auto content-start">
          {selectedItems.map(item => (
            <div key={item.id} className="relative group aspect-[3/4] bg-[#F8F9FF] rounded-[2rem] overflow-hidden border border-slate-50 shadow-sm hover:scale-[1.02] transition-all duration-300">
              <img src={item.imageUrl} className="w-full h-full object-contain mix-blend-multiply p-4" alt={item.name} />
              <button 
                onClick={() => toggleItem(item)}
                className="absolute top-3 right-3 p-2 bg-white rounded-full shadow-lg text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
          ))}
          {selectedItems.length === 0 && (
            <div className="col-span-full h-full flex flex-col items-center justify-center text-slate-200 gap-4 pt-10">
              <div className="text-7xl opacity-10 grayscale">👗</div>
              <p className="text-xs font-black uppercase tracking-[0.3em] text-slate-300">Pick from Wardrobe</p>
            </div>
          )}
        </div>

        {/* AI Insight Box */}
        {selectedItems.length >= 2 && (
          <div className="absolute bottom-6 left-6 right-6 bg-white/95 backdrop-blur-md border border-slate-100 rounded-3xl p-5 shadow-2xl animate-in fade-in slide-in-from-bottom-4">
            {aiAnalysis ? (
              <div className="flex gap-5 items-start">
                <div className="bg-slate-900 text-white rounded-2xl w-14 h-14 flex items-center justify-center font-black text-xl flex-shrink-0 shadow-lg shadow-slate-200">
                  {aiAnalysis.score}
                </div>
                <div className="flex-1">
                  <h4 className="font-black text-slate-900 text-[10px] uppercase tracking-widest mb-1">AI 穿搭评论</h4>
                  <p className="text-xs text-slate-600 leading-relaxed font-medium">{aiAnalysis.critique}</p>
                </div>
                <button onClick={() => setAiAnalysis(null)} className="text-slate-300 hover:text-slate-900">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
            ) : (
              <button 
                onClick={handleAiAdvice}
                disabled={isAnalyzing}
                className="w-full flex items-center justify-center gap-3 text-slate-900 font-black text-xs uppercase tracking-widest hover:text-indigo-600 transition-all"
              >
                {isAnalyzing ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-indigo-600 border-t-transparent" />
                ) : (
                  <>✨ <span>让 AI 点评这套搭配</span></>
                )}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Item Picker */}
      <div className="lg:col-span-5 flex flex-col gap-6">
        <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col h-full overflow-hidden">
          <div className="p-4 border-b border-slate-50 bg-[#FDFDFF] space-y-3">
             {/* Parent Tabs */}
            <div className="flex gap-2 overflow-x-auto hide-scrollbar">
              <button 
                onClick={() => { setActiveParentTab('全部'); setActiveSubTab(null); }}
                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all ${activeParentTab === '全部' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-50'}`}
              >
                All
              </button>
              {CATEGORIES_CONFIG.map(cat => (
                <button 
                  key={cat.label}
                  onClick={() => { setActiveParentTab(cat.label); setActiveSubTab(null); }}
                  className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all flex items-center gap-1.5 ${activeParentTab === cat.label ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-50'}`}
                >
                  <span>{cat.icon}</span>
                  <span>{cat.label}</span>
                </button>
              ))}
            </div>

            {/* Sub Tabs */}
            {currentParentConfig?.subs && (
              <div className="flex gap-2 overflow-x-auto hide-scrollbar animate-in fade-in slide-in-from-top-1">
                <button 
                  onClick={() => setActiveSubTab(null)}
                  className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider whitespace-nowrap transition-all ${activeSubTab === null ? 'bg-indigo-100 text-indigo-700' : 'text-slate-300'}`}
                >
                  All {activeParentTab}
                </button>
                {currentParentConfig.subs.map(sub => (
                  <button 
                    key={sub.value}
                    onClick={() => setActiveSubTab(sub.value)}
                    className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider whitespace-nowrap transition-all ${activeSubTab === sub.value ? 'bg-indigo-100 text-indigo-700' : 'text-slate-300'}`}
                  >
                    {sub.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-6 grid grid-cols-3 gap-4">
            {filteredWardrobe.map(item => {
              const isSelected = selectedItems.find(i => i.id === item.id);
              return (
                <div 
                  key={item.id} 
                  onClick={() => toggleItem(item)}
                  className={`relative aspect-[3/4] rounded-2xl overflow-hidden cursor-pointer border-2 transition-all duration-300 ${isSelected ? 'border-indigo-600 scale-[0.95] shadow-xl shadow-indigo-50' : 'border-transparent bg-[#F8F9FF] hover:border-slate-200'}`}
                >
                  <img src={item.imageUrl} className="w-full h-full object-contain mix-blend-multiply p-2" alt={item.name} />
                  {isSelected && (
                    <div className="absolute inset-0 bg-indigo-600/10 flex items-center justify-center">
                      <div className="bg-indigo-600 text-white rounded-full p-1 shadow-lg">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" /></svg>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            {filteredWardrobe.length === 0 && (
              <div className="col-span-full py-16 text-center text-slate-200 flex flex-col items-center">
                <div className="text-4xl mb-2 opacity-10">🧺</div>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-300">Nothing Here</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OutfitDesigner;
