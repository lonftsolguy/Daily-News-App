
import React from 'react';
import { AppTab } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, onTabChange }) => {
  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#0a0a0a]">
      {/* Mobile Header */}
      <div className="md:hidden glass p-6 flex justify-between items-center sticky top-0 z-50">
        <h1 className="text-xl font-black tracking-tighter uppercase">News</h1>
        <button className="p-2 opacity-60"><i className="fas fa-ellipsis"></i></button>
      </div>

      {/* Sidebar Desktop */}
      <aside className="hidden md:flex flex-col w-72 bg-[#050505] border-r border-white/5 h-screen sticky top-0">
        <div className="p-10">
          <h1 className="text-3xl font-black tracking-tighter leading-none">
            NEWS<span className="text-blue-500">.</span>
          </h1>
          <p className="text-[10px] text-zinc-500 uppercase tracking-[0.3em] mt-3 font-bold">Executive Suite</p>
        </div>

        <nav className="flex-1 px-6 space-y-4">
          <button 
            onClick={() => onTabChange(AppTab.DASHBOARD)}
            className={`w-full flex items-center gap-4 px-6 py-4 rounded-premium transition-all duration-300 ${activeTab === AppTab.DASHBOARD ? 'bg-white text-black' : 'text-zinc-500 hover:text-white hover:bg-white/5'}`}
          >
            <i className="fas fa-newspaper text-lg"></i>
            <span className="font-bold text-sm">Today</span>
          </button>
          <button 
            onClick={() => onTabChange(AppTab.MONTHLY)}
            className={`w-full flex items-center gap-4 px-6 py-4 rounded-premium transition-all duration-300 ${activeTab === AppTab.MONTHLY ? 'bg-white text-black' : 'text-zinc-500 hover:text-white hover:bg-white/5'}`}
          >
            <i className="fas fa-compass text-lg"></i>
            <span className="font-bold text-sm">Outlook</span>
          </button>
          <button 
            onClick={() => onTabChange(AppTab.ARCHIVE)}
            className={`w-full flex items-center gap-4 px-6 py-4 rounded-premium transition-all duration-300 ${activeTab === AppTab.ARCHIVE ? 'bg-white text-black' : 'text-zinc-500 hover:text-white hover:bg-white/5'}`}
          >
            <i className="fas fa-archive text-lg"></i>
            <span className="font-bold text-sm">Archive</span>
          </button>
          <button 
            onClick={() => onTabChange(AppTab.SETTINGS)}
            className={`w-full flex items-center gap-4 px-6 py-4 rounded-premium transition-all duration-300 ${activeTab === AppTab.SETTINGS ? 'bg-white text-black' : 'text-zinc-500 hover:text-white hover:bg-white/5'}`}
          >
            <i className="fas fa-sliders text-lg"></i>
            <span className="font-bold text-sm">Settings</span>
          </button>
        </nav>

        <div className="p-8 border-t border-white/5">
          <div className="flex items-center gap-4 opacity-80 group cursor-pointer hover:opacity-100 transition-opacity">
            <div className="w-12 h-12 rounded-full bg-zinc-900 border border-white/10 flex items-center justify-center">
              <i className="fas fa-crown text-zinc-400"></i>
            </div>
            <div>
              <p className="text-sm font-bold">Executive</p>
              <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Premium</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-16 overflow-auto">
        <div className="max-w-5xl mx-auto">
          {children}
        </div>
      </main>

      {/* Mobile Nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 glass border-t border-white/5 flex justify-around p-4 z-50">
        {[
          { tab: AppTab.DASHBOARD, icon: 'fas fa-newspaper', label: 'Today' },
          { tab: AppTab.MONTHLY, icon: 'fas fa-compass', label: 'Month' },
          { tab: AppTab.ARCHIVE, icon: 'fas fa-archive', label: 'Archive' },
          { tab: AppTab.SETTINGS, icon: 'fas fa-sliders', label: 'Setup' }
        ].map(item => (
          <button 
            key={item.tab}
            onClick={() => onTabChange(item.tab)} 
            className={`flex flex-col items-center gap-1 ${activeTab === item.tab ? 'text-white' : 'text-zinc-600'}`}
          >
            <i className={item.icon}></i>
            <span className="text-[9px] font-black uppercase tracking-tighter">{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default Layout;
