
import React, { useState, useMemo } from 'react';
import { Outfit, WardrobeItem, WearRecord } from '../types';

interface SavedLooksProps {
  outfits: Outfit[];
  wardrobe: WardrobeItem[];
  wearHistory: WearRecord[];
  onDelete: (id: string) => void;
  onRecordWear: (outfitId: string, itemIds: string[]) => void;
}

const SavedLooks: React.FC<SavedLooksProps> = ({ outfits, wardrobe, wearHistory, onDelete, onRecordWear }) => {
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('calendar');
  const [selectedOutfit, setSelectedOutfit] = useState<Outfit | null>(null);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const getItemsForOutfit = (ids: string[]) => {
    return ids.map(id => wardrobe.find(w => w.id === id)).filter(Boolean) as WardrobeItem[];
  };

  // Calendar logic
  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    const days = [];
    // Padding for previous month
    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }
    // Days of current month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    return days;
  }, [currentMonth]);

  const getWearForDay = (date: Date) => {
    return wearHistory.filter(record => {
      const d = new Date(record.date);
      return d.getDate() === date.getDate() && 
             d.getMonth() === date.getMonth() && 
             d.getFullYear() === date.getFullYear();
    });
  };

  const changeMonth = (offset: number) => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + offset, 1));
  };

  return (
    <div className="space-y-8 pb-20">
      {/* Header & Toggle */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">搭配日志</h2>
          <p className="text-sm text-slate-400 font-medium mt-1">记录你的每日时尚足迹</p>
        </div>
        
        <div className="bg-slate-100 p-1.5 rounded-2xl flex gap-1 shadow-inner">
          <button 
            onClick={() => setViewMode('calendar')}
            className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${viewMode === 'calendar' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'}`}
          >
            日历视图
          </button>
          <button 
            onClick={() => setViewMode('list')}
            className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${viewMode === 'list' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'}`}
          >
            搭配库
          </button>
        </div>
      </div>

      {viewMode === 'calendar' ? (
        <div className="bg-white rounded-[3rem] border border-slate-100 shadow-xl overflow-hidden animate-in fade-in zoom-in duration-500">
          {/* Calendar Navigation */}
          <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-[#FDFDFF]">
            <h3 className="text-xl font-black text-slate-900">
              {currentMonth.getFullYear()}年 {currentMonth.getMonth() + 1}月
            </h3>
            <div className="flex gap-4">
              <button onClick={() => changeMonth(-1)} className="p-3 hover:bg-slate-100 rounded-2xl transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" /></svg>
              </button>
              <button onClick={() => changeMonth(1)} className="p-3 hover:bg-slate-100 rounded-2xl transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" /></svg>
              </button>
            </div>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 border-collapse">
            {['日', '一', '二', '三', '四', '五', '六'].map(day => (
              <div key={day} className="p-4 text-center text-[10px] font-black text-slate-300 uppercase tracking-widest border-b border-slate-50">
                {day}
              </div>
            ))}
            {calendarDays.map((date, idx) => {
              const wears = date ? getWearForDay(date) : [];
              return (
                <div key={idx} className={`min-h-[120px] p-2 border-r border-b border-slate-50 group hover:bg-slate-50 transition-colors ${!date ? 'bg-slate-50/30' : ''}`}>
                  {date && (
                    <>
                      <span className={`text-xs font-bold ${date.toDateString() === new Date().toDateString() ? 'bg-slate-900 text-white w-6 h-6 flex items-center justify-center rounded-full' : 'text-slate-400'}`}>
                        {date.getDate()}
                      </span>
                      <div className="mt-2 space-y-1">
                        {wears.map(wear => {
                          const outfit = outfits.find(o => o.id === wear.outfitId);
                          if (!outfit) return null;
                          const firstItem = wardrobe.find(w => w.id === outfit.items[0]);
                          return (
                            <button 
                              key={wear.id}
                              onClick={() => setSelectedOutfit(outfit)}
                              className="w-full aspect-square rounded-lg overflow-hidden border border-slate-100 shadow-sm hover:scale-105 transition-transform bg-white"
                            >
                              {firstItem && <img src={firstItem.imageUrl} className="w-full h-full object-contain mix-blend-multiply p-1" />}
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* List View */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {outfits.map(outfit => {
            const items = getItemsForOutfit(outfit.items);
            return (
              <div key={outfit.id} className="group bg-white rounded-[2.5rem] overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col">
                <div 
                  className="aspect-[4/3] bg-slate-50 p-6 flex items-center justify-center cursor-pointer overflow-hidden relative"
                  onClick={() => setSelectedOutfit(outfit)}
                >
                  <div className="grid grid-cols-2 gap-2 w-full h-full">
                    {items.slice(0, 4).map((item, i) => (
                      <div key={item.id} className={`bg-white rounded-xl border border-slate-100 overflow-hidden flex items-center justify-center p-2 ${items.length === 1 ? 'col-span-2 row-span-2' : ''}`}>
                        <img src={item.imageUrl} className="w-full h-full object-contain mix-blend-multiply" />
                      </div>
                    ))}
                  </div>
                  <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/5 transition-colors" />
                </div>
                
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h4 className="font-black text-slate-900 text-lg tracking-tight">{outfit.name}</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{items.length} 件单品</p>
                    </div>
                    <button 
                      onClick={() => onDelete(outfit.id)}
                      className="text-slate-200 hover:text-red-400 p-2 transition-colors"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                  <button 
                    onClick={() => onRecordWear(outfit.id, outfit.items)}
                    className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-slate-100 hover:bg-slate-800 transition-all active:scale-95"
                  >
                    记录今日穿着
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Outfit Detail Modal */}
      {selectedOutfit && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xl z-[100] flex items-center justify-center p-4 md:p-10">
          <div className="bg-white rounded-[3.5rem] w-full max-w-5xl h-full max-h-[90vh] overflow-hidden shadow-2xl flex flex-col md:flex-row relative animate-in fade-in zoom-in duration-300">
            <button 
              onClick={() => setSelectedOutfit(null)}
              className="absolute top-8 right-8 z-10 p-3 bg-white/50 backdrop-blur-md rounded-full text-slate-900 shadow-lg hover:bg-white transition-all"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>

            {/* Left: Large Visuals */}
            <div className="w-full md:w-3/5 bg-[#F8F9FF] p-10 flex flex-col gap-6 overflow-y-auto hide-scrollbar">
              <div className="grid grid-cols-2 gap-6">
                {getItemsForOutfit(selectedOutfit.items).map(item => (
                  <div key={item.id} className="aspect-[3/4] bg-white rounded-[2.5rem] shadow-sm border border-slate-100 flex items-center justify-center p-8 group relative">
                    <img src={item.imageUrl} className="w-full h-full object-contain mix-blend-multiply" />
                    <div className="absolute bottom-6 left-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="bg-slate-900/90 backdrop-blur-md text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest">
                        {item.name} · ¥{item.price}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Info & Actions */}
            <div className="w-full md:w-2/5 p-12 flex flex-col bg-white">
              <div className="mb-12">
                <span className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.3em] mb-3 block">搭配详情</span>
                <h3 className="text-4xl font-black text-slate-900 tracking-tighter mb-4">{selectedOutfit.name}</h3>
                <div className="flex items-center gap-3 text-slate-400">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                  <span className="text-sm font-bold">{new Date(selectedOutfit.dateCreated).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
              </div>

              <div className="flex-1 space-y-10">
                <div className="bg-slate-50 p-8 rounded-[2rem] border border-slate-100">
                  <div className="flex justify-between items-baseline mb-2">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">穿搭成本</span>
                    <span className="text-2xl font-black text-slate-900">¥{getItemsForOutfit(selectedOutfit.items).reduce((acc, i) => acc + (i.price || 0), 0)}</span>
                  </div>
                  <p className="text-[10px] text-slate-400 font-medium">包含该套搭配中所有单品的购入总额</p>
                </div>

                <div className="space-y-4">
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest">穿着纪录</h4>
                  <div className="flex flex-wrap gap-2">
                    {wearHistory.filter(h => h.outfitId === selectedOutfit.id).length > 0 ? (
                      wearHistory.filter(h => h.outfitId === selectedOutfit.id).map(h => (
                        <div key={h.id} className="px-4 py-2 bg-indigo-50 text-indigo-600 rounded-xl text-[10px] font-bold">
                          {new Date(h.date).toLocaleDateString()}
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-slate-300 italic">暂无穿着纪录</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-12 flex gap-4">
                <button 
                  onClick={() => { onRecordWear(selectedOutfit.id, selectedOutfit.items); setSelectedOutfit(null); }}
                  className="flex-1 bg-slate-900 text-white py-5 rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-2xl shadow-slate-200 hover:bg-slate-800 transition-all active:scale-95"
                >
                  记录今日穿着
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SavedLooks;
