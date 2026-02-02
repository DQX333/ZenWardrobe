
import React from 'react';

export interface CategoryDef {
  label: string;
  icon: string;
  subs?: { label: string; value: string }[];
}

export const CATEGORIES_CONFIG: CategoryDef[] = [
  { 
    label: '上装', 
    icon: '👕',
    subs: [
      { label: '短袖', value: '短袖' },
      { label: '长袖', value: '长袖' },
      { label: '背心', value: '背心' },
      { label: '外套', value: '外套' }
    ]
  },
  { 
    label: '下装', 
    icon: '👖',
    subs: [
      { label: '短裤', value: '短裤' },
      { label: '长裤', value: '长裤' },
      { label: '半裙', value: '半裙' }
    ]
  },
  { label: '连衣裙', icon: '👗' },
  { 
    label: '羽毛球服', 
    icon: '🏸',
    subs: [
      { label: '上装', value: '羽毛球服/上装' },
      { label: '下装', value: '羽毛球服/下装' }
    ]
  },
  { label: '配饰', icon: '🧣' },
];

// Flat list for select inputs
export const FLAT_CATEGORIES = CATEGORIES_CONFIG.flatMap(c => 
  c.subs ? c.subs.map(s => ({ label: `${c.label} - ${s.label}`, value: s.value })) : [{ label: c.label, value: c.label }]
);

export const APP_THEME = {
  primary: '#0F172A',
  accent: '#6366F1',
  background: '#F8FAFC'
};
