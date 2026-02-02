
import React, { useState, useEffect, useMemo } from 'react';
import { WardrobeItem, Category } from '../types';
import { CATEGORIES_CONFIG, FLAT_CATEGORIES } from '../constants';
import { cleanImageBackground, getWeatherSuggestion } from '../services/geminiService';

interface WardrobeViewProps {
  items: WardrobeItem[];
  onAddItem: (item: Partial<WardrobeItem>) => void;
  onDeleteItem: (id: string) => void;
}

const WardrobeView: React.FC<WardrobeViewProps> = ({ items, onAddItem, onDeleteItem }) => {
  const [parentCategory, setParentCategory] = useState<string>('全部');
  const [subCategory, setSubCategory] = useState<string | null>(null);
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [isCleaning, setIsCleaning] = useState(false);
  const [weather, setWeather] = useState<{ temp: number; condition: string } | null>(null);
  const [suggestion, setSuggestion] = useState<string>('');
  const [isWeatherLoading, setIsWeatherLoading] = useState(true);

  const [newItem, setNewItem] = useState<{ name: string; category: Category; image: string; price: string }>({
    name: '',
    category: '短袖',
    image: '',
    price: ''
  });

  useEffect(() => {
    let isMounted = true;
    const fetchWeatherAndSuggestion = () => {
      setIsWeatherLoading(true);
  
      if (!navigator.geolocation) {
        setSuggestion("浏览器不支持地理位置。");
        setIsWeatherLoading(false);
        return;
      }
  
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          if (!isMounted) return;
          try {
            const { latitude, longitude } = position.coords;
            const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`);
            if (!res.ok) throw new Error('Weather API failed');
            const data = await res.json();
            const current = data.current_weather;
            
            setWeather({ temp: Math.round(current.temperature), condition: '当前户外' });
  
            const weatherDesc = `温度 ${current.temperature}°C`;
            const aiAdvice = await getWeatherSuggestion(weatherDesc);
            if (isMounted) setSuggestion(aiAdvice);
          } catch (error) {
            console.error("Failed to fetch weather or suggestion:", error);
            if (isMounted) setSuggestion("获取天气建议失败。");
          } finally {
            if (isMounted) setIsWeatherLoading(false);
          }
        },
        (error) => {
          if (!isMounted) return;
          console.error("Geolocation error:", error);
          let message = "无法获取位置，今日也要穿得美美的哦！";
          if (error.code === error.PERMISSION_DENIED) {
            message = "请允许访问位置以获取天气建议。";
          } else if (error.code === error.TIMEOUT) {
            message = "获取位置信息超时。";
          }
          setSuggestion(message);
          setIsWeatherLoading(false);
        },
        { timeout: 8000 } // 8-second timeout for geolocation
      );
    };
  
    fetchWeatherAndSuggestion();
  
    return () => {
      isMounted = false;
    };
  }, []);

  const filteredItems = useMemo(() => {
    if (parentCategory === '全部') return items;
    
    const config = CATEGORIES_CONFIG.find(c => c.label === parentCategory);
    if (!config) return items;

    if (subCategory) {
      return items.filter(item => item.category === subCategory);
    } else {
      // If no subcategory is selected, show all items under this parent
      const subValues = config.subs ? config.subs.map(s => s.value) : [config.label];
      return items.filter(item => subValues.includes(item.category));
    }
  }, [items, parentCategory, subCategory]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewItem(prev => ({ ...prev, image: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAiClean = async () => {
    if (!newItem.image || isCleaning) return;
    setIsCleaning(true);
    const cleaned = await cleanImageBackground(newItem.image);
    if (cleaned) {
      setNewItem(prev => ({ ...prev, image: cleaned }));
    }
    setIsCleaning(false);
  };

  const submitNewItem = () => {
    if (!newItem.image) return;
    onAddItem({
      name: newItem.name || `${newItem.category}-${Date.now()}`,
      category: newItem.category,
      imageUrl: newItem.image,
      price: parseFloat(newItem.price) || 0,
      wearCount: 0
    });
    setShowAddModal(false);
    setNewItem({ name: '', category: '短袖', image: '', price: '' });
    // Reset filters to show the newly added item
    setParentCategory('全部');
    setSubCategory(null);
  };

  const calculateCPW = (price?: number, wearCount?: number) => {
    if (!price || !wearCount || wearCount === 0) return price || 0;
    return (price / wearCount).toFixed(2);
  };

  const currentParentConfig = CATEGORIES_CONFIG.find(c => c.label === parentCategory);

  return (
    <div className="flex flex-col h-full space-y-8">
      {/* Weather Banner */}
      <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 overflow-hidden relative">
        <div className="relative z-10 flex items-center gap-6">
          <div className="flex flex-col">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">今日气候</span>
            <div className="flex items-baseline gap-1">
              <span className="text-5xl font-black text-slate-900 tracking-tighter">
                {isWeatherLoading ? '--' : `${weather?.temp ?? 'N/A'}°`}
              </span>
              <span className="text-sm font-bold text-slate-400">Cel.</span>
            </div>
          </div>
          <div className="w-px h-12 bg-slate-100 hidden md:block" />
          <div className="flex flex-col">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">穿搭建议</span>
            <p className="text-lg font-medium text-slate-800 leading-tight">
              {isWeatherLoading ? '正在获取灵感...' : suggestion}
            </p>
          </div>
        </div>

        <button 
          onClick={() => setShowAddModal(true)} 
          className="relative z-10 bg-slate-900 text-white px-8 py-4 rounded-2xl font-bold flex items-center gap-3 hover:bg-slate-800 transition-all shadow-xl shadow-slate-100"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" /></svg>
          <span>添加新单品</span>
        </button>

        <div className="absolute -right-10 -top-10 w-40 h-40 bg-slate-50 rounded-full blur-3xl opacity-50" />
      </div>

      {/* Navigation and Category Selection */}
      <div className="flex flex-col space-y-6">
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">分类检索</h2>
          <div className="flex gap-2 overflow-x-auto pb-2 hide-scrollbar">
            <button
              onClick={() => { setParentCategory('全部'); setSubCategory(null); }}
              className={`px-6 py-3 rounded-2xl whitespace-nowrap transition-all font-bold text-sm ${
                parentCategory === '全部' ? 'bg-slate-900 text-white shadow-lg' : 'bg-white text-slate-400 border border-slate-100'
              }`}
            >
              全部
            </button>
            {CATEGORIES_CONFIG.map(cat => (
              <button
                key={cat.label}
                onClick={() => { setParentCategory(cat.label); setSubCategory(null); }}
                className={`px-6 py-3 rounded-2xl flex items-center gap-2 whitespace-nowrap transition-all font-bold text-sm ${
                  parentCategory === cat.label ? 'bg-slate-900 text-white shadow-lg' : 'bg-white text-slate-400 border border-slate-100'
                }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Sub-category Row (only if parent has subs) */}
        {currentParentConfig?.subs && (
          <div className="flex gap-2 overflow-x-auto pb-2 hide-scrollbar animate-in slide-in-from-top-2 duration-300">
            <button
              onClick={() => setSubCategory(null)}
              className={`px-4 py-2 rounded-xl whitespace-nowrap transition-all font-bold text-xs ${
                subCategory === null ? 'bg-indigo-100 text-indigo-700' : 'bg-white text-slate-400 border border-slate-50'
              }`}
            >
              全部{currentParentConfig.label}
            </button>
            {currentParentConfig.subs.map(sub => (
              <button
                key={sub.value}
                onClick={() => setSubCategory(sub.value)}
                className={`px-4 py-2 rounded-xl whitespace-nowrap transition-all font-bold text-xs ${
                  subCategory === sub.value ? 'bg-indigo-100 text-indigo-700' : 'bg-white text-slate-400 border border-slate-50'
                }`}
              >
                {sub.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-8">
        {filteredItems.map(item => (
          <div key={item.id} className="group bg-white rounded-[2rem] overflow-hidden shadow-sm border border-slate-100 hover:shadow-xl transition-all duration-300 relative">
            <div className="aspect-[3/4] overflow-hidden bg-[#F8F9FF] flex items-center justify-center p-6">
              <img src={item.imageUrl} alt={item.name} className="w-full h-full object-contain mix-blend-multiply" />
            </div>
            <div className="p-5 bg-white">
              <div className="flex justify-between items-start mb-1">
                <p className="text-sm font-black text-slate-900 truncate flex-1 uppercase tracking-tight">{item.name}</p>
                <p className="text-[10px] font-black text-indigo-500 ml-2">¥{calculateCPW(item.price, item.wearCount)}</p>
              </div>
              <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                <span className="truncate max-w-[80px]">{item.category}</span>
                <span>Wear {item.wearCount}</span>
              </div>
            </div>
            <button 
              onClick={() => onDeleteItem(item.id)}
              className="absolute top-4 right-4 p-2 bg-white/80 backdrop-blur-sm rounded-full text-red-400 opacity-0 group-hover:opacity-100 transition-opacity border border-slate-100 shadow-md"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
            </button>
          </div>
        ))}
        {filteredItems.length === 0 && (
          <div className="col-span-full py-24 text-center text-slate-200 flex flex-col items-center">
            <div className="text-6xl mb-4 grayscale opacity-10">🧥</div>
            <p className="font-black text-slate-300 uppercase tracking-widest text-xs">衣橱空空如也</p>
          </div>
        )}
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[3rem] w-full max-w-2xl overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-300 flex flex-col max-h-[90vh]">
            <div className="flex flex-col md:flex-row h-auto md:h-full overflow-hidden">
              <div className="w-full md:w-5/12 bg-[#F8F9FF] flex flex-col items-center justify-center p-8 border-r border-slate-100">
                <div className="relative w-full aspect-[3/4] bg-white rounded-3xl border border-slate-200 overflow-hidden flex items-center justify-center group shadow-sm">
                  {newItem.image ? (
                    <>
                      <img src={newItem.image} className="w-full h-full object-contain" alt="Preview" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                         <button onClick={() => setNewItem({...newItem, image: ''})} className="p-3 bg-white rounded-full text-red-500 shadow-lg"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                      </div>
                    </>
                  ) : (
                    <div className="text-center p-6">
                      <div className="text-5xl mb-3 opacity-20">📸</div>
                      <p className="text-xs text-slate-400 font-black uppercase tracking-widest">Select Image</p>
                      <input type="file" accept="image/*" onChange={handleImageUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
                    </div>
                  )}
                </div>
                {newItem.image && (
                  <button 
                    onClick={handleAiClean}
                    disabled={isCleaning}
                    className="mt-6 w-full bg-slate-900 text-white text-xs py-4 rounded-2xl font-black uppercase tracking-widest flex items-center justify-center gap-2 disabled:opacity-50 transition-all shadow-xl shadow-slate-200"
                  >
                    {isCleaning ? <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" /> : '✨ AI Clean Up'}
                  </button>
                )}
              </div>

              <div className="flex-1 p-10 flex flex-col overflow-y-auto">
                <div className="flex justify-between items-center mb-8">
                  <h3 className="text-2xl font-black text-slate-900 tracking-tight">添加单品</h3>
                  <button onClick={() => setShowAddModal(false)} className="text-slate-300 hover:text-slate-900 transition-colors">
                    <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                </div>

                <div className="flex-1 space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Item Name</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Minimalist White Tee" 
                      className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:bg-white focus:border-indigo-500 transition-all text-sm font-bold"
                      value={newItem.name}
                      onChange={(e) => setNewItem({...newItem, name: e.target.value})}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Detailed Category</label>
                      <select 
                        className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:bg-white focus:border-indigo-500 transition-all text-sm font-bold appearance-none"
                        value={newItem.category}
                        onChange={(e) => setNewItem({...newItem, category: e.target.value as Category})}
                      >
                        {FLAT_CATEGORIES.map(cat => <option key={cat.value} value={cat.value}>{cat.label}</option>)}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Price (¥)</label>
                      <input 
                        type="number" 
                        placeholder="0" 
                        className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:bg-white focus:border-indigo-500 transition-all text-sm font-bold"
                        value={newItem.price}
                        onChange={(e) => setNewItem({...newItem, price: e.target.value})}
                      />
                    </div>
                  </div>
                </div>

                <button 
                  onClick={submitNewItem}
                  disabled={!newItem.image}
                  className="w-full bg-indigo-600 text-white py-5 rounded-2xl font-black uppercase tracking-[0.2em] shadow-2xl shadow-indigo-100 hover:bg-indigo-700 transition-all disabled:opacity-50 mt-4"
                >
                  Confirm & Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WardrobeView;