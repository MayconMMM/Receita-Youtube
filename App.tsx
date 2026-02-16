
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Plus, 
  RefreshCw, 
  Trash2, 
  Calendar, 
  BarChart3, 
  DollarSign, 
  X,
  Globe,
  PieChart as PieIcon,
  TrendingUp,
  Filter,
  ChevronDown,
  Settings as SettingsIcon,
  PlusCircle,
  History,
  ArrowRightLeft,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  Check,
  Edit2
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie,
  Legend
} from 'recharts';
import { Channel, RevenueEntry, DashboardStats } from './types';
import { fetchCurrentExchangeRate } from './services/exchangeRateService';

const STORAGE_CHANNELS_KEY = 'yt_revenue_channels_v2';
const STORAGE_ENTRIES_KEY = 'yt_revenue_entries_v2';
const STORAGE_THEME_KEY = 'yt_revenue_theme';

const COLOR_OPTIONS = [
  '#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16', '#22c55e', 
  '#10b981', '#14b8a6', '#06b6d4', '#0ea5e9', '#3b82f6', '#6366f1', 
  '#8b5cf6', '#a855f7', '#d946ef', '#ec4899', '#f43f5e', '#475569',
  '#94a3b8', '#78350f', '#1e3a8a', '#312e81', '#581c87', '#701a75'
];

const COUNTRIES = [
  { code: 'AF', name: 'Afeganistão' }, { code: 'ZA', name: 'África do Sul' }, { code: 'DE', name: 'Alemanha' },
  { code: 'AO', name: 'Angola' }, { code: 'SA', name: 'Arábia Saudita' }, { code: 'DZ', name: 'Argélia' },
  { code: 'AR', name: 'Argentina' }, { code: 'AU', name: 'Austrália' }, { code: 'AT', name: 'Áustria' },
  { code: 'BE', name: 'Bélgica' }, { code: 'BO', name: 'Bolívia' }, { code: 'BR', name: 'Brasil' },
  { code: 'CA', name: 'Canadá' }, { code: 'CL', name: 'Chile' }, { code: 'CN', name: 'China' },
  { code: 'CO', name: 'Colômbia' }, { code: 'KR', name: 'Coreia do Sul' }, { code: 'DK', name: 'Dinamarca' },
  { code: 'EG', name: 'Egito' }, { code: 'AE', name: 'Emirados Árabes Unidos' }, { code: 'EC', name: 'Equador' },
  { code: 'ES', name: 'Espanha' }, { code: 'US', name: 'Estados Unidos' }, { code: 'PH', name: 'Filipinas' },
  { code: 'FI', name: 'Finlândia' }, { code: 'FR', name: 'França' }, { code: 'GR', name: 'Grécia' },
  { code: 'HU', name: 'Hungria' }, { code: 'IN', name: 'Índia' }, { code: 'ID', name: 'Indonésia' },
  { code: 'IE', name: 'Irlanda' }, { code: 'IL', name: 'Israel' }, { code: 'IT', name: 'Itália' },
  { code: 'JP', name: 'Japão' }, { code: 'MX', name: 'México' }, { code: 'NO', name: 'Noruega' },
  { code: 'NZ', name: 'Nova Zelândia' }, { code: 'NL', name: 'Países Baixos' }, { code: 'PA', name: 'Panamá' },
  { code: 'PY', name: 'Paraguai' }, { code: 'PE', name: 'Peru' }, { code: 'PL', name: 'Polônia' },
  { code: 'PT', name: 'Portugal' }, { code: 'GB', name: 'Reino Unido' }, { code: 'CZ', name: 'República Tcheca' },
  { code: 'RO', name: 'Romênia' }, { code: 'RU', name: 'Rússia' }, { code: 'SE', name: 'Suécia' },
  { code: 'CH', name: 'Suíça' }, { code: 'TH', name: 'Tailândia' }, { code: 'TR', name: 'Turquia' },
  { code: 'UA', name: 'Ucrânia' }, { code: 'UY', name: 'Uruguai' }, { code: 'VE', name: 'Venezuela' }
];

const App: React.FC = () => {
  const [channels, setChannels] = useState<Channel[]>(() => {
    const saved = localStorage.getItem(STORAGE_CHANNELS_KEY);
    return saved ? JSON.parse(saved) : [];
  });
  const [entries, setEntries] = useState<RevenueEntry[]>(() => {
    const saved = localStorage.getItem(STORAGE_ENTRIES_KEY);
    return saved ? JSON.parse(saved) : [];
  });
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem(STORAGE_THEME_KEY);
    return (saved as 'dark' | 'light') || 'dark';
  });
  
  const [currentRate, setCurrentRate] = useState<number>(5.2178);
  const [manualRateInput, setManualRateInput] = useState<string>('5.2178');
  const [isRefreshingRate, setIsRefreshingRate] = useState(false);
  
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAddChannelOpen, setIsAddChannelOpen] = useState(false);
  const [isEntryModalOpen, setIsEntryModalOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  const [viewType, setViewType] = useState<'Diário' | 'Semanal' | 'Mensal'>('Diário');
  const [filterDate, setFilterDate] = useState(new Date().toISOString().split('T')[0]);

  const [entryDate, setEntryDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedChannelId, setSelectedChannelId] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedChannel = useMemo(() => 
    channels.find(c => c.id === selectedChannelId), 
    [channels, selectedChannelId]
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_CHANNELS_KEY, JSON.stringify(channels));
  }, [channels]);

  useEffect(() => {
    localStorage.setItem(STORAGE_ENTRIES_KEY, JSON.stringify(entries));
  }, [entries]);

  useEffect(() => {
    refreshRate();
  }, []);

  const refreshRate = async () => {
    setIsRefreshingRate(true);
    const rate = await fetchCurrentExchangeRate();
    setCurrentRate(rate);
    setManualRateInput(rate.toString());
    setIsRefreshingRate(false);
  };

  const handleNavigateDate = (direction: 'prev' | 'next') => {
    const d = new Date(filterDate);
    if (viewType === 'Diário') {
      d.setDate(d.getDate() + (direction === 'prev' ? -1 : 1));
    } else if (viewType === 'Semanal') {
      d.setDate(d.getDate() + (direction === 'prev' ? -7 : 7));
    } else {
      d.setMonth(d.getMonth() + (direction === 'prev' ? -1 : 1));
    }
    setFilterDate(d.toISOString().split('T')[0]);
  };

  const stats = useMemo<DashboardStats>(() => {
    const todayStr = filterDate;
    const filterD = new Date(filterDate);
    const currentMonth = filterD.getMonth();
    const currentYear = filterD.getFullYear();

    let totalUsdMonthly = 0;
    let totalBrlMonthly = 0;
    let totalUsdToday = 0;
    let totalBrlToday = 0;

    entries.forEach(entry => {
      const entryDateObj = new Date(entry.date);
      const isSelectedDay = entry.date === todayStr;
      const isThisMonth = entryDateObj.getMonth() === currentMonth && entryDateObj.getFullYear() === currentYear;

      if (isThisMonth) {
        totalUsdMonthly += entry.amountUsd;
        totalBrlMonthly += (entry.amountUsd * entry.exchangeRate);
      }
      if (isSelectedDay) {
        totalUsdToday += entry.amountUsd;
        totalBrlToday += (entry.amountUsd * entry.exchangeRate);
      }
    });

    return { totalUsdMonthly, totalBrlMonthly, totalUsdToday, totalBrlToday, currentRate };
  }, [entries, currentRate, filterDate]);

  const trendData = useMemo(() => {
    if (entries.length === 0) return [];
    
    const filterD = new Date(filterDate);
    
    const getPeriodData = (dates: string[]) => {
      return dates.map(date => {
        const periodEntries = entries.filter(e => e.date === date);
        const dataPoint: any = { label: date.split('-').slice(2).join('/') };
        
        channels.forEach(channel => {
          const channelAmount = periodEntries
            .filter(e => e.channelId === channel.id)
            .reduce((sum, e) => sum + (e.amountUsd * e.exchangeRate), 0);
          dataPoint[channel.name] = channelAmount;
        });
        
        return dataPoint;
      });
    };

    if (viewType === 'Diário') {
      const days = Array.from({ length: 7 }).map((_, i) => {
        const d = new Date(filterD);
        d.setDate(d.getDate() - (6 - i));
        return d.toISOString().split('T')[0];
      });
      return getPeriodData(days);
    }

    if (viewType === 'Semanal') {
      return Array.from({ length: 8 }).map((_, i) => {
        const end = new Date(filterD);
        end.setDate(end.getDate() - ((7 - i) * 7));
        const start = new Date(end);
        start.setDate(start.getDate() - 6);
        
        const periodEntries = entries.filter(e => {
          const d = new Date(e.date);
          return d >= start && d <= end;
        });

        const dataPoint: any = { label: `${start.getDate()}/${start.getMonth()+1}` };
        channels.forEach(channel => {
          const channelAmount = periodEntries
            .filter(e => e.channelId === channel.id)
            .reduce((sum, e) => sum + (e.amountUsd * e.exchangeRate), 0);
          dataPoint[channel.name] = channelAmount;
        });

        return dataPoint;
      });
    }

    const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    const currentYear = filterD.getFullYear();
    return months.map((m, i) => {
      const periodEntries = entries.filter(e => {
        const d = new Date(e.date);
        return d.getMonth() === i && d.getFullYear() === currentYear;
      });

      const dataPoint: any = { label: m };
      channels.forEach(channel => {
        const channelAmount = periodEntries
          .filter(e => e.channelId === channel.id)
          .reduce((sum, e) => sum + (e.amountUsd * e.exchangeRate), 0);
        dataPoint[channel.name] = channelAmount;
      });

      return dataPoint;
    });
  }, [entries, viewType, filterDate, channels]);

  const breakdownData = useMemo(() => {
    const filterD = new Date(filterDate);
    const currentEntries = entries.filter(e => {
      const d = new Date(e.date);
      return d.getMonth() === filterD.getMonth() && d.getFullYear() === filterD.getFullYear();
    });

    return channels.map(channel => {
      const amount = currentEntries
        .filter(e => e.channelId === channel.id)
        .reduce((sum, e) => sum + (e.amountUsd * e.exchangeRate), 0);
      return { 
        id: channel.id,
        name: channel.name, 
        value: amount, 
        color: channel.color, 
        country: channel.country,
        imageUrl: channel.imageUrl 
      };
    });
  }, [entries, filterDate, channels]);

  const addChannel = (data: { name: string, country: string, countryCode: string, imageUrl: string, color: string }) => {
    const newChannel: Channel = {
      id: crypto.randomUUID(),
      name: data.name.trim(),
      country: data.country,
      imageUrl: data.imageUrl.trim() || undefined,
      color: data.color
    };
    setChannels([...channels, newChannel]);
    setIsAddChannelOpen(false);
  };

  const saveEntry = () => {
    if (!selectedChannelId || !amountInput) return;
    
    if (editingEntryId) {
      setEntries(entries.map(e => e.id === editingEntryId ? {
        ...e,
        channelId: selectedChannelId,
        amountUsd: parseFloat(amountInput),
        date: entryDate
      } : e));
    } else {
      const newEntry: RevenueEntry = {
        id: crypto.randomUUID(),
        channelId: selectedChannelId,
        amountUsd: parseFloat(amountInput),
        date: entryDate,
        exchangeRate: currentRate
      };
      setEntries([...entries, newEntry]);
    }
    
    setAmountInput('');
    setEditingEntryId(null);
    setIsEntryModalOpen(false);
  };

  const deleteEntry = (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este lançamento?')) {
      setEntries(entries.filter(e => e.id !== id));
    }
  };

  const startEditEntry = (entry: RevenueEntry) => {
    setEditingEntryId(entry.id);
    setSelectedChannelId(entry.channelId);
    setAmountInput(entry.amountUsd.toString());
    setEntryDate(entry.date);
    setIsEntryModalOpen(true);
  };

  const getCountryCode = (countryName: string) => {
    return COUNTRIES.find(c => c.name === countryName)?.code || 'UN';
  };

  const currentPeriodTotalBrl = useMemo(() => {
      const filterD = new Date(filterDate);
      const periodEntries = entries.filter(e => {
        if (viewType === 'Diário') return e.date === filterDate;
        if (viewType === 'Semanal') {
          const end = new Date(filterD);
          const start = new Date(end);
          start.setDate(start.getDate() - 6);
          const d = new Date(e.date);
          return d >= start && d <= end;
        }
        const d = new Date(e.date);
        return d.getMonth() === filterD.getMonth() && d.getFullYear() === filterD.getFullYear();
      });
      return periodEntries.reduce((acc, curr) => acc + (curr.amountUsd * curr.exchangeRate), 0);
  }, [entries, filterDate, viewType]);

  const currentPeriodTotalUsd = useMemo(() => {
      return currentPeriodTotalBrl / currentRate;
  }, [currentPeriodTotalBrl, currentRate]);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  const colors = {
    bg: theme === 'dark' ? 'bg-[#090e16]' : 'bg-slate-200/70',
    card: theme === 'dark' ? 'bg-[#111827] border-slate-800 shadow-none' : 'bg-white border-slate-300 shadow-xl shadow-slate-900/10',
    inner: theme === 'dark' ? 'bg-[#0d1117]' : 'bg-slate-100 border-slate-200 shadow-inner',
    text: theme === 'dark' ? 'text-slate-100' : 'text-slate-900',
    textMuted: theme === 'dark' ? 'text-slate-500' : 'text-slate-600',
    border: theme === 'dark' ? 'border-slate-800' : 'border-slate-300',
    input: theme === 'dark' ? 'bg-[#0d1117] text-white' : 'bg-white text-slate-900 border-slate-400',
  };

  return (
    <div className={`h-screen ${colors.bg} ${colors.text} flex flex-col p-4 md:p-6 overflow-hidden transition-all duration-300 selection:bg-[#10b981] selection:text-black`}>
      
      {/* HEADER */}
      <nav className="flex items-center justify-between gap-6 mb-6 max-w-[1600px] w-full mx-auto flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-tr from-[#10b981] to-[#22c55e] rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <BarChart3 size={24} className="text-black" />
          </div>
          <div>
            <h1 className={`text-xl font-black leading-none tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>YT REVENUE</h1>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">Gestão de Canais</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={toggleTheme}
            className={`p-2.5 rounded-xl border transition-all ${theme === 'dark' ? 'bg-[#111827] border-slate-800 text-slate-400 hover:text-white' : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50 hover:border-slate-500'}`}
          >
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          <button 
            onClick={() => { setEditingEntryId(null); setAmountInput(''); setIsEntryModalOpen(true); }}
            className="flex items-center gap-2 bg-[#10b981] text-black px-5 py-2.5 rounded-xl font-black text-xs hover:brightness-110 active:scale-95 transition-all shadow-md shadow-emerald-500/10"
          >
            <PlusCircle size={18} /> LANÇAR RECEITA
          </button>

          <button 
            onClick={() => setIsHistoryOpen(true)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl border font-black text-xs transition-all ${theme === 'dark' ? 'bg-[#111827] border-slate-800 text-slate-400 hover:text-white' : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'}`}
          >
            <History size={18} /> HISTÓRICO
          </button>

          <div className={`flex items-center gap-2 px-3 py-2 rounded-xl border ${colors.card}`}>
            <button onClick={() => handleNavigateDate('prev')} className="p-1 hover:text-[#10b981] text-slate-500 transition-colors">
              <ChevronLeft size={18} />
            </button>
            <div className="flex flex-col items-center min-w-[100px]">
               <input 
                type="date" 
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className={`bg-transparent border-none outline-none text-[11px] font-black uppercase tracking-wider cursor-pointer text-center ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}
              />
            </div>
            <button onClick={() => handleNavigateDate('next')} className="p-1 hover:text-[#10b981] text-slate-500 transition-colors">
              <ChevronRight size={18} />
            </button>
          </div>

          <div className={`flex p-1 rounded-xl border ${colors.card}`}>
            {(['Diário', 'Semanal', 'Mensal'] as const).map(type => (
              <button
                key={type}
                onClick={() => setViewType(type)}
                className={`px-5 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
                  viewType === type ? 'bg-[#10b981] text-black' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          <button 
            onClick={() => setIsSettingsOpen(true)}
            className={`p-3 rounded-xl border transition-all ${theme === 'dark' ? 'bg-[#111827] border-slate-800 text-slate-400 hover:text-white' : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50 hover:border-slate-500'}`}
            title="Configurações de Canais"
          >
            <SettingsIcon size={20} />
          </button>
        </div>
      </nav>

      <div className="flex-1 max-w-[1600px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 overflow-hidden min-h-0">
        
        {/* SIDEBAR */}
        <div className="lg:col-span-3 flex flex-col gap-6 min-h-0 overflow-y-auto pr-1 custom-scrollbar">
          
          <div className={`border-2 rounded-3xl p-6 shadow-2xl relative overflow-hidden flex-shrink-0 group ${theme === 'dark' ? 'bg-[#111827] border-[#10b981]/20' : 'bg-white border-[#10b981]/60 shadow-emerald-500/10'}`}>
             <div className="absolute -top-4 -right-4 p-4 opacity-[0.05] pointer-events-none group-hover:scale-110 transition-transform duration-500">
               <DollarSign size={120} className="text-[#10b981]" />
             </div>
             <p className="text-xs uppercase font-black text-[#10b981] tracking-[0.2em] mb-2 flex items-center gap-2">
               <Calendar size={14} /> Período Selecionado
             </p>
             <h4 className={`text-4xl font-black flex items-baseline gap-1 tracking-tighter ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
               <span className="text-xl text-slate-400 font-bold">$</span>
               {currentPeriodTotalUsd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
             </h4>
             <div className={`mt-4 pt-4 border-t ${colors.border}`}>
                <p className="text-xl font-black text-emerald-600 dark:text-emerald-500">R$ {currentPeriodTotalBrl.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
             </div>
          </div>
          
          <div className={`border rounded-2xl p-5 flex-shrink-0 ${colors.card}`}>
             <p className="text-[10px] uppercase font-black text-slate-500 tracking-widest mb-2">Total do Mês (Calendário)</p>
             <h4 className={`text-2xl font-black flex items-baseline gap-1 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
               <span className="text-base text-slate-400">$</span>
               {stats.totalUsdMonthly.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
             </h4>
             <p className="text-sm text-slate-500 font-bold mt-1">≈ R$ {stats.totalBrlMonthly.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          </div>

          <div className={`border rounded-2xl p-5 flex-shrink-0 ${colors.inner}`}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                <ArrowRightLeft size={14} /> Câmbio Comercial
              </h3>
              <button onClick={refreshRate} className={`p-2 rounded-lg border transition-all ${theme === 'dark' ? 'bg-[#111827] border-slate-800 hover:bg-slate-800' : 'bg-white border-slate-300 hover:bg-slate-200'}`}>
                <RefreshCw size={14} className={isRefreshingRate ? 'animate-spin text-[#10b981]' : 'text-slate-500'} />
              </button>
            </div>
            <div className="flex items-center justify-between mb-4">
               <div>
                 <p className="text-[10px] text-slate-600 font-bold uppercase mb-0.5">USD para BRL</p>
                 <p className={`text-2xl font-black ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>R$ {currentRate.toFixed(4)}</p>
               </div>
               <img src="https://flagcdn.com/w40/br.png" className="w-8 rounded shadow-sm border border-slate-300/30" alt="BRL" />
            </div>
            <div className="relative">
              <input 
                type="text" 
                value={manualRateInput}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  if (!isNaN(val)) setCurrentRate(val);
                  setManualRateInput(e.target.value);
                }}
                className={`w-full border rounded-xl px-4 py-2.5 text-xs outline-none font-black transition-all ${colors.input} focus:border-[#10b981] focus:ring-4 focus:ring-[#10b981]/5`}
                placeholder="Ajuste manual..."
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] font-bold text-slate-400 pointer-events-none uppercase">Câmbio</div>
            </div>
          </div>

          <div className={`border rounded-2xl p-5 flex-1 min-h-0 flex flex-col overflow-hidden ${colors.card}`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                <PieIcon size={14} /> Detalhamento por Ativo
              </h3>
              <span className={`text-[8px] px-2 py-0.5 rounded border font-bold ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-slate-200 border-slate-400'}`}>BRL</span>
            </div>
            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-2.5">
              {breakdownData.map((d, i) => (
                <div key={i} className={`flex items-center justify-between p-3 rounded-xl border transition-all group ${theme === 'dark' ? 'bg-[#0d1117] border-slate-800/40 hover:border-[#10b981]/30' : 'bg-slate-100 border-slate-200 hover:border-[#10b981]/40 hover:bg-white shadow-sm'}`}>
                  <div className="flex items-center gap-3 truncate flex-1">
                    <div className="relative flex-shrink-0">
                      <img 
                        src={d.imageUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(d.name)}&background=${d.color.replace('#','')}&color=fff`} 
                        className={`w-9 h-9 rounded-lg object-cover border-2 ${theme === 'dark' ? 'border-slate-800' : 'border-white'}`} 
                        alt={d.name} 
                      />
                      <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-slate-900 shadow-sm" style={{backgroundColor: d.color}}></div>
                    </div>
                    <div className="flex flex-col truncate">
                      <div className="flex items-center gap-1.5">
                        <span className={`text-[12px] font-black truncate ${theme === 'dark' ? 'text-slate-100' : 'text-slate-900'}`}>{d.name}</span>
                      </div>
                      <div className="flex items-center gap-1 mt-0.5">
                        <img 
                          src={`https://flagcdn.com/w20/${getCountryCode(d.country).toLowerCase()}.png`} 
                          className="w-3.5 rounded shadow-sm border border-slate-400/20" 
                          alt={d.country} 
                        />
                        <span className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter">{d.country}</span>
                      </div>
                    </div>
                  </div>
                  <span className="text-[11px] font-black text-emerald-600 dark:text-emerald-500 whitespace-nowrap ml-2">R$ {d.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                </div>
              ))}
              {breakdownData.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center opacity-30 py-8">
                  <BarChart3 size={32} className={theme === 'dark' ? '' : 'text-slate-400'} />
                  <p className="text-[10px] font-black uppercase tracking-widest mt-2 text-center px-4">Cadastre canais e lance receitas para ver o detalhamento</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ÁREA CENTRAL */}
        <div className="lg:col-span-9 flex flex-col gap-6 min-h-0">
          
          <div className={`border rounded-3xl p-6 flex flex-col shadow-2xl flex-[2] min-h-0 ${colors.card}`}>
            <div className="flex items-center justify-between mb-6 flex-shrink-0 pb-4 border-b border-slate-400/10">
              <div>
                <h2 className={`text-base font-black flex items-center gap-3 uppercase tracking-wider ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                  <TrendingUp size={20} className="text-[#10b981]" /> Evolução Financeira
                </h2>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Acúmulo consolidado em Real (Visão {viewType})</p>
              </div>
              <div className="flex gap-2">
                 <div className={`text-[9px] font-black px-4 py-1.5 rounded-full border uppercase tracking-widest shadow-sm ${theme === 'dark' ? 'bg-[#0d1117] border-slate-800 text-slate-500' : 'bg-slate-100 border-slate-300 text-slate-600'}`}>{viewType}</div>
              </div>
            </div>

            <div className={`flex-1 min-h-0 rounded-2xl p-4 transition-all ${theme === 'dark' ? 'bg-[#0d1117]/20' : 'bg-slate-50 border border-slate-200'}`}>
              {trendData.length > 0 && trendData.some(d => Object.keys(d).some(key => key !== 'label' && d[key] > 0)) ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="4 4" vertical={false} stroke={theme === 'dark' ? '#1e293b' : '#cbd5e1'} opacity={0.6} />
                    <XAxis 
                      dataKey="label" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{fill: theme === 'dark' ? '#94a3b8' : '#475569', fontSize: 11, fontWeight: '800'}} 
                      dy={10} 
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{fill: theme === 'dark' ? '#94a3b8' : '#475569', fontSize: 10, fontWeight: '800'}} 
                      tickFormatter={(v) => `R$ ${v.toLocaleString('pt-BR', { notation: 'compact' })}`} 
                    />
                    <Tooltip 
                      contentStyle={{backgroundColor: theme === 'dark' ? '#0f172a' : '#fff', border: `1px solid ${theme === 'dark' ? '#1e293b' : '#94a3b8'}`, borderRadius: '12px', fontSize: '12px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2)'}}
                      itemStyle={{fontWeight: 'bold', padding: '2px 0'}}
                      labelStyle={{color: '#64748b', marginBottom: '8px', textTransform: 'uppercase', fontSize: '10px', fontWeight: '900', borderBottom: '1px solid #e2e8f0', paddingBottom: '4px'}}
                      formatter={(v: number, name: string) => [`R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, name]}
                    />
                    {channels.map(channel => (
                      <Area 
                        key={channel.id}
                        type="monotone" 
                        dataKey={channel.name} 
                        stackId="1"
                        stroke={channel.color} 
                        fill={channel.color}
                        fillOpacity={theme === 'dark' ? 0.45 : 0.75} 
                        animationDuration={1500}
                      />
                    ))}
                    <Legend 
                      verticalAlign="top" 
                      align="right" 
                      height={36} 
                      iconSize={12} 
                      wrapperStyle={{ fontSize: '11px', fontWeight: '900', color: theme === 'dark' ? '#fff' : '#1e293b', paddingBottom: '20px' }} 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex flex-col items-center justify-center opacity-30">
                  <History size={64} className={`mb-3 ${theme === 'dark' ? '' : 'text-slate-400'}`} />
                  <p className="text-sm font-black uppercase tracking-[0.4em] text-center max-w-xs">Nenhum dado financeiro para exibir neste período</p>
                </div>
              )}
            </div>
          </div>

          {/* Gráfico de Participação */}
          <div className={`border rounded-3xl p-6 flex flex-col shadow-xl flex-1 min-h-0 ${colors.card}`}>
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-400/10">
              <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                <PieIcon size={16} className="text-[#10b981]" /> Participação no Faturamento (Mês)
              </h3>
            </div>
            <div className="flex-1 min-h-0 relative">
              {breakdownData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={breakdownData}
                      innerRadius="68%"
                      outerRadius="88%"
                      paddingAngle={8}
                      dataKey="value"
                      animationDuration={1200}
                    >
                      {breakdownData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} stroke={theme === 'dark' ? '#111827' : '#fff'} strokeWidth={4} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{backgroundColor: theme === 'dark' ? '#0f172a' : '#fff', border: `1px solid ${theme === 'dark' ? '#1e293b' : '#94a3b8'}`, borderRadius: '8px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'}}
                      itemStyle={{color: theme === 'dark' ? '#fff' : '#1e293b', fontWeight: 'bold'}}
                      formatter={(v: number) => `R$ ${v.toLocaleString('pt-BR')}`} 
                    />
                    <Legend 
                      verticalAlign="middle" 
                      align="right" 
                      layout="vertical" 
                      iconSize={12} 
                      wrapperStyle={{ fontSize: '12px', fontWeight: '900', paddingLeft: '30px', color: theme === 'dark' ? '#f8fafc' : '#334155' }} 
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-slate-500/40 text-xs font-black uppercase tracking-[0.2em] text-center">Lance receitas mensais para visualizar a participação</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* MODAL LANÇAMENTO (EDITAR/CRIAR) */}
      {isEntryModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-300">
           <div className={`border w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in duration-300 ${colors.card}`}>
             <div className={`p-6 border-b flex justify-between items-center ${colors.border} ${theme === 'dark' ? 'bg-[#161b22]/40' : 'bg-slate-50'}`}>
               <h2 className={`text-base font-black flex items-center gap-3 uppercase tracking-wider ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                 {editingEntryId ? <Edit2 size={20} className="text-[#10b981]" /> : <PlusCircle size={20} className="text-[#10b981]" />}
                 {editingEntryId ? 'Editar Lançamento' : 'Lançar Receita'}
               </h2>
               <button onClick={() => { setIsEntryModalOpen(false); setEditingEntryId(null); }} className={`p-2 rounded-xl text-slate-500 transition-all ${theme === 'dark' ? 'hover:bg-slate-800' : 'hover:bg-slate-200'}`}>
                 <X size={20} />
               </button>
             </div>
             <div className="p-8 space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Data Competência</label>
                    <input 
                      type="date"
                      value={entryDate}
                      onChange={(e) => setEntryDate(e.target.value)}
                      className={`w-full border-2 rounded-xl px-4 py-3 text-xs font-black outline-none appearance-none transition-all focus:border-[#10b981] ${colors.input}`}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Câmbio Base</label>
                    <div className={`w-full border-2 rounded-xl px-4 py-3 flex items-center justify-between border-dashed ${theme === 'dark' ? 'bg-[#0d1117] border-slate-700' : 'bg-slate-200/50 border-slate-300'}`}>
                       <span className="font-black text-[#10b981] text-xs">R$ {currentRate.toFixed(4)}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Canal do YouTube</label>
                  <div className="relative" ref={dropdownRef}>
                    <button
                      type="button"
                      onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                      className={`w-full border-2 rounded-xl px-4 py-4 text-xs font-black outline-none flex items-center justify-between shadow-sm group transition-all focus:border-[#10b981] ${colors.input}`}
                    >
                      {selectedChannel ? (
                        <div className="flex items-center gap-3">
                          <img src={selectedChannel.imageUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(selectedChannel.name)}&background=${selectedChannel.color.replace('#','')}&color=fff`} className="w-9 h-9 rounded-lg object-cover shadow-sm border border-slate-400/20" alt="" />
                          <div className="flex items-center gap-2">
                            <span className="font-black text-sm uppercase tracking-tight">{selectedChannel.name}</span>
                            <img src={`https://flagcdn.com/w20/${getCountryCode(selectedChannel.country).toLowerCase()}.png`} className="w-4 rounded-sm shadow-sm" alt={selectedChannel.country} />
                          </div>
                        </div>
                      ) : <span className="text-slate-400 font-bold italic">Selecione o ativo...</span>}
                      <ChevronDown size={18} className={`text-slate-400 transition-transform duration-300 ${isDropdownOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {isDropdownOpen && (
                      <div className={`absolute top-full left-0 right-0 z-[70] mt-2 border-2 rounded-2xl shadow-2xl overflow-hidden animate-in slide-in-from-top-4 ${colors.card}`}>
                        <div className="max-h-[220px] overflow-y-auto custom-scrollbar p-2 space-y-1">
                          {channels.map(c => (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => { setSelectedChannelId(c.id); setIsDropdownOpen(false); }}
                              className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all text-left ${selectedChannelId === c.id ? 'bg-[#10b981]/10 border border-[#10b981]/30' : theme === 'dark' ? 'hover:bg-slate-800' : 'hover:bg-slate-100 border border-transparent hover:border-slate-300'}`}
                            >
                              <img src={c.imageUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(c.name)}&background=${c.color.replace('#','')}&color=fff`} className="w-9 h-9 rounded-lg border border-transparent shadow-sm" alt="" />
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <p className={`text-xs font-black uppercase tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{c.name}</p>
                                  <img src={`https://flagcdn.com/w20/${getCountryCode(c.country).toLowerCase()}.png`} className="w-3.5 rounded-sm shadow-sm" alt={c.country} />
                                </div>
                                <p className="text-[9px] text-slate-500 uppercase font-black tracking-widest">{c.country}</p>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Faturamento Estimado (USD)</label>
                  <div className="relative group">
                    <div className="absolute left-5 top-1/2 -translate-y-1/2 text-[#10b981] font-black text-2xl group-focus-within:scale-110 transition-transform">$</div>
                    <input 
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={amountInput}
                      onChange={(e) => setAmountInput(e.target.value)}
                      className={`w-full border-2 rounded-xl pl-12 pr-6 py-6 text-4xl font-black focus:border-[#10b981] outline-none placeholder:text-slate-400 tracking-tighter transition-all ${colors.input}`}
                    />
                  </div>
                </div>

                <button 
                  onClick={saveEntry}
                  disabled={!selectedChannelId || !amountInput}
                  className="w-full bg-[#10b981] text-black font-black py-6 rounded-2xl text-sm hover:brightness-110 active:scale-95 transition-all shadow-2xl shadow-emerald-500/30 disabled:opacity-20 disabled:grayscale"
                >
                  {editingEntryId ? 'ATUALIZAR LANÇAMENTO' : 'SALVAR NO HISTÓRICO'}
                </button>
             </div>
           </div>
        </div>
      )}

      {/* MODAL HISTÓRICO */}
      {isHistoryOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-in fade-in duration-300">
          <div className={`border-2 w-full max-w-2xl rounded-[2.5rem] shadow-2xl flex flex-col max-h-[85vh] overflow-hidden animate-in zoom-in ${colors.card}`}>
            <div className={`p-8 border-b-2 flex justify-between items-center ${colors.border} ${theme === 'dark' ? 'bg-[#161b22]/40' : 'bg-slate-50'}`}>
               <h2 className={`text-lg font-black flex items-center gap-3 uppercase tracking-wider ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                 <History size={22} className="text-[#10b981]" /> Histórico de Lançamentos
               </h2>
               <button onClick={() => setIsHistoryOpen(false)} className={`p-3 rounded-xl text-slate-500 transition-all ${theme === 'dark' ? 'bg-slate-800/50 hover:bg-slate-800' : 'bg-slate-200 hover:bg-slate-300'}`}>
                 <X size={22} />
               </button>
            </div>

            <div className="flex-1 p-8 overflow-y-auto custom-scrollbar">
              {entries.length > 0 ? (
                <div className="space-y-3">
                  {[...entries].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(entry => {
                    const channel = channels.find(c => c.id === entry.channelId);
                    return (
                      <div key={entry.id} className={`p-4 rounded-2xl border flex items-center justify-between group transition-all ${theme === 'dark' ? 'bg-[#0d1117] border-slate-800 hover:border-slate-700' : 'bg-white border-slate-200 hover:border-slate-300 shadow-sm'}`}>
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center overflow-hidden border border-slate-700">
                            {channel?.imageUrl ? <img src={channel.imageUrl} className="w-full h-full object-cover" alt="" /> : <BarChart3 size={20} className="text-slate-500" />}
                          </div>
                          <div>
                            <p className="text-xs font-black uppercase tracking-tight">{channel?.name || 'Canal Excluído'}</p>
                            <p className="text-[10px] text-slate-500 font-bold">{new Date(entry.date).toLocaleDateString('pt-BR')}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-6">
                          <div className="text-right">
                            <p className="text-sm font-black text-[#10b981]">$ {entry.amountUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
                            <p className="text-[10px] text-slate-500 font-bold">R$ {(entry.amountUsd * entry.exchangeRate).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                          </div>
                          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => { setIsHistoryOpen(false); startEditEntry(entry); }} className="p-2 rounded-lg bg-slate-800/50 text-slate-400 hover:text-white hover:bg-slate-700">
                              <Edit2 size={16} />
                            </button>
                            <button onClick={() => deleteEntry(entry.id)} className="p-2 rounded-lg bg-red-950/20 text-red-500/60 hover:text-red-500 hover:bg-red-500/10">
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center opacity-30 py-20">
                  <History size={64} className="mb-4" />
                  <p className="text-sm font-black uppercase tracking-widest">Nenhum lançamento encontrado</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SETTINGS MODAL */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-in fade-in duration-300">
          <div className={`border-2 w-full max-w-xl rounded-[2.5rem] shadow-2xl flex flex-col max-h-[85vh] overflow-hidden animate-in zoom-in ${colors.card}`}>
            <div className={`p-8 border-b-2 flex justify-between items-center ${colors.border} ${theme === 'dark' ? 'bg-[#161b22]/40' : 'bg-slate-50'}`}>
               <h2 className={`text-lg font-black flex items-center gap-3 uppercase tracking-wider ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                 <SettingsIcon size={22} className="text-[#10b981]" /> Gestão de Ativos
               </h2>
               <button onClick={() => setIsSettingsOpen(false)} className={`p-3 rounded-xl text-slate-500 transition-all ${theme === 'dark' ? 'bg-slate-800/50 hover:bg-slate-800' : 'bg-slate-200 hover:bg-slate-300'}`}>
                 <X size={22} />
               </button>
            </div>

            <div className="flex-1 p-8 overflow-y-auto custom-scrollbar space-y-8">
              <div className="flex justify-between items-center">
                <div className="space-y-0.5">
                   <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-[#10b981]">Canais Ativos</h3>
                   <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{channels.length} canais cadastrados</p>
                </div>
                <button 
                  onClick={() => setIsAddChannelOpen(true)}
                  className={`px-6 py-3 rounded-xl text-[10px] font-black transition-all shadow-xl active:scale-95 uppercase tracking-widest ${theme === 'dark' ? 'bg-white text-black hover:bg-[#10b981]' : 'bg-slate-900 text-white hover:bg-[#10b981] hover:text-black'}`}
                >
                  <Plus size={16} className="inline mr-1" /> NOVO CANAL
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {channels.map(channel => (
                  <div key={channel.id} className={`p-5 rounded-2xl flex items-center justify-between group border-2 transition-all ${theme === 'dark' ? 'bg-[#0d1117] border-slate-800 hover:border-slate-700' : 'bg-white border-slate-200 hover:border-slate-400 shadow-sm'}`}>
                    <div className="flex items-center gap-5">
                      <div className="relative">
                         <img src={channel.imageUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(channel.name)}&background=${channel.color.replace('#','')}&color=fff`} className="w-14 h-14 rounded-xl object-cover border-2 border-white dark:border-slate-900 shadow-lg" alt="" />
                         <div className="absolute -bottom-1.5 -right-1.5 w-5 h-5 rounded-full border-2 border-white dark:border-slate-900 shadow-sm" style={{backgroundColor: channel.color}}></div>
                      </div>
                      <div className="space-y-1">
                        <p className={`font-black text-base tracking-tight uppercase ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{channel.name}</p>
                        <div className="flex items-center gap-2">
                           <img src={`https://flagcdn.com/w20/${getCountryCode(channel.country).toLowerCase()}.png`} className="w-4 rounded shadow-sm border border-slate-400/20" alt="" />
                           <p className="text-[10px] text-slate-500 uppercase font-black tracking-[0.1em]">{channel.country}</p>
                        </div>
                      </div>
                    </div>
                    <button 
                      onClick={() => setChannels(channels.filter(c => c.id !== channel.id))} 
                      className={`p-4 rounded-xl transition-all sm:opacity-0 group-hover:opacity-100 ${theme === 'dark' ? 'bg-red-950/20 text-red-500/40 hover:text-red-500 hover:bg-red-500/10' : 'bg-red-50 text-red-400 hover:text-red-700 hover:bg-red-200/50'}`}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ADD CHANNEL MODAL */}
      {isAddChannelOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-md p-4 animate-in slide-in-from-bottom-8 duration-500">
          <div className="bg-white text-slate-900 w-full max-w-md rounded-[2.5rem] overflow-hidden shadow-2xl animate-in zoom-in border-4 border-slate-100">
            <div className="p-10">
              <div className="flex justify-between items-center mb-10">
                <h2 className="text-3xl font-black tracking-tighter uppercase leading-none">Novo Ativo</h2>
                <button onClick={() => setIsAddChannelOpen(false)} className="p-3 hover:bg-slate-100 rounded-xl text-slate-400 transition-colors">
                  <X size={28} />
                </button>
              </div>

              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const countryCode = formData.get('country') as string;
                const countryObj = COUNTRIES.find(c => c.code === countryCode);
                addChannel({
                  name: formData.get('name') as string,
                  country: countryObj?.name || 'Brasil',
                  countryCode: countryCode,
                  imageUrl: formData.get('imageUrl') as string,
                  color: formData.get('color') as string,
                });
              }} className="space-y-6">
                <div className="space-y-2">
                   <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest ml-1">Nome Identificador</label>
                   <input name="name" required placeholder="Ex: Canal Principal" className="w-full bg-slate-100 border-2 border-transparent rounded-2xl px-6 py-4 font-black text-base outline-none shadow-inner focus:border-[#10b981] focus:bg-white transition-all" />
                </div>
                
                <div className="space-y-2">
                  <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest ml-1">Região / Idioma</label>
                  <select name="country" required className="w-full bg-slate-100 border-2 border-transparent rounded-2xl px-6 py-4 font-black text-base outline-none appearance-none cursor-pointer shadow-inner focus:border-[#10b981] focus:bg-white transition-all">
                    {COUNTRIES.map(c => <option key={c.code} value={c.code}>{c.name}</option>)}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest ml-1">URL da Imagem (Avatar)</label>
                  <input name="imageUrl" placeholder="http://..." className="w-full bg-slate-100 border-2 border-transparent rounded-2xl px-6 py-4 font-black text-base outline-none shadow-inner focus:border-[#10b981] focus:bg-white transition-all" />
                </div>

                <div className="space-y-3">
                  <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest ml-1">Cor Identificadora (24 opções)</label>
                  <div className="grid grid-cols-6 gap-2.5 p-4 bg-slate-100 rounded-2xl shadow-inner border-2 border-slate-200/50 max-h-[160px] overflow-y-auto custom-scrollbar">
                    {COLOR_OPTIONS.map(c => (
                      <label key={c} className="cursor-pointer relative flex items-center justify-center">
                        <input type="radio" name="color" value={c} defaultChecked={c === COLOR_OPTIONS[0]} className="hidden peer" />
                        <div 
                          className="w-10 h-10 rounded-xl transition-all shadow-md active:scale-90 peer-checked:ring-4 peer-checked:ring-slate-900 peer-checked:scale-105 flex items-center justify-center" 
                          style={{backgroundColor: c}}
                        >
                          <Check className="text-white opacity-0 peer-checked:opacity-100 transition-opacity" size={18} strokeWidth={4} />
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                <button type="submit" className="w-full bg-black text-white py-6 rounded-2xl font-black text-base hover:bg-[#10b981] hover:text-black transition-all uppercase tracking-widest shadow-2xl shadow-slate-300">
                  FINALIZAR CADASTRO
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: ${theme === 'dark' ? '#1e293b' : '#94a3b8'};
          border-radius: 10px;
        }
        input[type="date"]::-webkit-calendar-picker-indicator {
          background-color: #10b981;
          padding: 6px;
          cursor: pointer;
          border-radius: 8px;
          height: 20px;
          width: 20px;
          filter: ${theme === 'light' ? 'none' : 'invert(1)'};
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }
        input[type="number"]::-webkit-inner-spin-button,
        input[type="number"]::-webkit-outer-spin-button {
          -webkit-appearance: none;
          margin: 0;
        }
      `}</style>
    </div>
  );
};

export default App;
