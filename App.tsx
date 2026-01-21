
import React, { useState, useEffect, useCallback } from 'react';
import Layout from './components/Layout';
import SummaryView from './components/SummaryView';
import Settings from './components/Settings';
import { AppTab, NewsSummary, Settings as SettingsType } from './types';
import { fetchDailySummary, fetchMonthlySummary } from './services/geminiService';

const STORAGE_KEY = 'executive_brief_archive';
const SETTINGS_KEY = 'executive_brief_settings';
const MONTHLY_KEY = 'executive_brief_monthly';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.DASHBOARD);
  const [summary, setSummary] = useState<NewsSummary | null>(null);
  const [monthlySummary, setMonthlySummary] = useState<NewsSummary | null>(null);
  const [archive, setArchive] = useState<NewsSummary[]>([]);
  const [selectedArchiveItem, setSelectedArchiveItem] = useState<NewsSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isMonthlyLoading, setIsMonthlyLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [settings, setSettings] = useState<SettingsType>(() => {
    const saved = localStorage.getItem(SETTINGS_KEY);
    return saved ? JSON.parse(saved) : {
      whatsappNumber: '+44 7700 900000',
      preferredTime: '07:30',
      categories: ['Politics', 'Technology', 'Finance', 'Emerging Markets']
    };
  });

  useEffect(() => {
    const savedArchive = localStorage.getItem(STORAGE_KEY);
    if (savedArchive) setArchive(JSON.parse(savedArchive));
    const savedMonthly = localStorage.getItem(MONTHLY_KEY);
    if (savedMonthly) setMonthlySummary(JSON.parse(savedMonthly));
  }, []);

  useEffect(() => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }, [settings]);

  const updateArchive = (newItem: NewsSummary) => {
    const existingArchive = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    const filteredArchive = existingArchive.filter((item: NewsSummary) => !(item.date === newItem.date && item.type === newItem.type));
    const updatedArchive = [newItem, ...filteredArchive].sort((a, b) => b.timestamp - a.timestamp);
    setArchive(updatedArchive);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedArchive));
  };

  const loadSummary = useCallback(async (forceRefresh = false) => {
    setIsLoading(true);
    setError(null);
    const todayStr = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    const existingArchive = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    const todayBrief = existingArchive.find((item: NewsSummary) => item.date === todayStr && item.type === 'daily');

    if (todayBrief && !forceRefresh) {
      setSummary(todayBrief);
      setIsLoading(false);
      return;
    }

    try {
      const data = await fetchDailySummary(settings.categories);
      const newSummary: NewsSummary = { ...data, timestamp: Date.now(), type: 'daily' };
      setSummary(newSummary);
      updateArchive(newSummary);
    } catch (err) {
      setError("Network synthesis failed. Intelligence pipeline interrupted.");
    } finally {
      setIsLoading(false);
    }
  }, [settings.categories]);

  const loadMonthlySummary = useCallback(async (forceRefresh = false) => {
    const currentMonth = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    if (monthlySummary?.date === currentMonth && !forceRefresh) return;

    setIsMonthlyLoading(true);
    try {
      const data = await fetchMonthlySummary(settings.categories);
      const newMonthly: NewsSummary = { ...data, timestamp: Date.now(), type: 'monthly' };
      setMonthlySummary(newMonthly);
      localStorage.setItem(MONTHLY_KEY, JSON.stringify(newMonthly));
      updateArchive(newMonthly);
    } catch (err) {
      console.error("Monthly fetch failed", err);
    } finally {
      setIsMonthlyLoading(false);
    }
  }, [settings.categories, monthlySummary?.date]);

  useEffect(() => { loadSummary(); }, [loadSummary]);
  useEffect(() => { if (activeTab === AppTab.MONTHLY) loadMonthlySummary(); }, [activeTab, loadMonthlySummary]);

  const handleShare = (targetSummary: NewsSummary | null) => {
    if (!targetSummary) return;
    const text = encodeURIComponent(`*NEWS: ${targetSummary.date}*\n\n` + targetSummary.content.replace(/#/g, '').replace(/\*/g, '').slice(0, 3000));
    window.open(`https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, '')}?text=${text}`, '_blank');
  };

  const renderContent = () => {
    if (activeTab === AppTab.SETTINGS) return <Settings settings={settings} onUpdate={setSettings} />;

    if (activeTab === AppTab.MONTHLY) {
      if (isMonthlyLoading) return (
        <div className="flex flex-col items-center justify-center py-40 animate-pulse">
          <div className="w-16 h-[1px] bg-zinc-800 mb-8"></div>
          <h2 className="text-sm font-black text-white uppercase tracking-[0.5em]">Synthesizing Outlook</h2>
        </div>
      );
      return (
        <div className="space-y-12">
          {monthlySummary && <SummaryView summary={monthlySummary} onShare={() => handleShare(monthlySummary)} title={`Outlook ${monthlySummary.date}`} />}
          <div className="flex justify-center">
            <button onClick={() => loadMonthlySummary(true)} className="text-[10px] font-black text-zinc-500 hover:text-white uppercase tracking-widest transition-colors"><i className="fas fa-sync mr-2"></i> Refresh Outlook</button>
          </div>
        </div>
      );
    }

    if (activeTab === AppTab.ARCHIVE) {
      if (selectedArchiveItem) return (
        <div className="space-y-12 animate-premium">
          <button onClick={() => setSelectedArchiveItem(null)} className="text-[10px] font-black text-zinc-500 hover:text-white uppercase tracking-widest transition-colors flex items-center gap-2 mb-8"><i className="fas fa-arrow-left"></i> Archive List</button>
          <SummaryView summary={selectedArchiveItem} onShare={() => handleShare(selectedArchiveItem)} title={selectedArchiveItem.type === 'monthly' ? `Outlook ${selectedArchiveItem.date}` : `News ${selectedArchiveItem.date}`} />
        </div>
      );
      return (
        <div className="space-y-12 animate-premium">
          <h2 className="text-4xl font-black text-white tracking-tighter">Archive</h2>
          {archive.length === 0 ? (
            <div className="glass rounded-premium py-32 text-center text-zinc-600 font-bold uppercase tracking-widest text-xs">Intelligence Log Empty</div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {archive.map((brief, idx) => (
                <button key={`${brief.timestamp}-${brief.type}`} onClick={() => setSelectedArchiveItem(brief)} className="glass p-8 rounded-premium flex justify-between items-center group transition-all hover:bg-white/5 border border-white/5 hover:border-white/20">
                  <div className="text-left">
                    <div className="flex items-center gap-3 mb-2">
                      <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${brief.type === 'monthly' ? 'bg-indigo-500/20 text-indigo-400' : 'bg-blue-500/20 text-blue-400'}`}>{brief.type === 'monthly' ? 'Outlook' : 'Daily'}</span>
                      <span className="text-[10px] font-bold text-zinc-600">{brief.date}</span>
                    </div>
                    <h3 className="text-xl font-bold text-white group-hover:text-blue-500 transition-colors">{brief.type === 'monthly' ? 'Strategic Outlook' : 'Executive Intelligence'}</h3>
                  </div>
                  <i className="fas fa-chevron-right text-zinc-700 group-hover:text-white group-hover:translate-x-1 transition-all"></i>
                </button>
              ))}
            </div>
          )}
        </div>
      );
    }

    if (isLoading) return (
      <div className="flex flex-col items-center justify-center py-40 animate-pulse">
        <div className="w-16 h-[1px] bg-zinc-800 mb-8"></div>
        <h2 className="text-sm font-black text-white uppercase tracking-[0.5em]">Compiling Summary</h2>
      </div>
    );

    if (error) return (
      <div className="glass rounded-premium p-16 text-center space-y-6 max-w-xl mx-auto border-red-500/10">
        <h2 className="text-2xl font-black text-white tracking-tighter">Pipeline Interrupted</h2>
        <p className="text-zinc-500 font-medium">{error}</p>
        <button onClick={() => loadSummary(true)} className="bg-white text-black h-14 px-12 rounded-premium font-black uppercase tracking-widest text-xs">Reconnect</button>
      </div>
    );

    return (
      <div className="space-y-12">
        {summary && <SummaryView summary={summary} onShare={() => handleShare(summary)} />}
        <div className="flex justify-center">
           <button onClick={() => loadSummary(true)} className="text-[10px] font-black text-zinc-500 hover:text-white uppercase tracking-widest transition-colors"><i className="fas fa-sync mr-2"></i> Sync Intelligence</button>
        </div>
      </div>
    );
  };

  return (
    <Layout activeTab={activeTab} onTabChange={(tab) => { setActiveTab(tab); if (tab === AppTab.ARCHIVE) setSelectedArchiveItem(null); }}>
      {renderContent()}
    </Layout>
  );
};

export default App;
