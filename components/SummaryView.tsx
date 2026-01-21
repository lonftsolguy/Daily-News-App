
import React, { useState, useRef } from 'react';
import { NewsSummary } from '../types';
import { generateAudioBrief, decodeBase64, decodeAudioData } from '../services/geminiService';

interface SummaryViewProps {
  summary: NewsSummary;
  onShare: () => void;
  title?: string;
}

const SummaryView: React.FC<SummaryViewProps> = ({ summary, onShare, title }) => {
  const [isAudioLoading, setIsAudioLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);

  const handleListen = async () => {
    if (isPlaying) {
      sourceNodeRef.current?.stop();
      setIsPlaying(false);
      return;
    }

    setIsAudioLoading(true);
    try {
      const base64Audio = await generateAudioBrief(summary.content);
      
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }
      
      const ctx = audioContextRef.current;
      const audioBytes = decodeBase64(base64Audio);
      const audioBuffer = await decodeAudioData(audioBytes, ctx);

      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(ctx.destination);
      source.onended = () => setIsPlaying(false);
      
      sourceNodeRef.current = source;
      source.start();
      setIsPlaying(true);
    } catch (err) {
      console.error("Audio generation failed", err);
    } finally {
      setIsAudioLoading(false);
    }
  };

  const renderMarkdown = (text: string) => {
    return text.split('\n').map((line, i) => {
      const trimmed = line.trim();
      if (!trimmed) return <div key={i} className="h-6"></div>;
      
      // Clean bold markers for minimalist aesthetic
      const cleanLine = line.replace(/\*\*/g, '');

      if (line.startsWith('# ')) {
        return null; // Title handled in header
      }

      if (line.startsWith('## ')) {
        return (
          <h2 key={i} className="text-2xl font-black text-white mt-14 mb-8 tracking-tight flex items-center gap-4">
            <span className="w-10 h-[2px] bg-zinc-800"></span>
            {cleanLine.replace('## ', '')}
          </h2>
        );
      }

      if (line.startsWith('### ')) {
        return (
          <h3 key={i} className="text-lg font-black text-zinc-100 mt-8 mb-4 tracking-tight uppercase tracking-widest opacity-90">
            {cleanLine.replace('### ', '')}
          </h3>
        );
      }

      if (line.startsWith('* ') || line.startsWith('- ')) {
        const content = cleanLine.replace(/^[* -] /, '');
        return (
          <div key={i} className="flex gap-5 mb-5 group">
            <div className="mt-2.5 w-1.5 h-1.5 rounded-full bg-zinc-800 group-hover:bg-blue-500 transition-colors shrink-0"></div>
            <p className="flex-1 text-zinc-400 text-lg leading-relaxed">{content}</p>
          </div>
        );
      }

      return (
        <p key={i} className="mb-6 text-zinc-400 text-lg leading-relaxed font-medium">
          {cleanLine}
        </p>
      );
    });
  };

  return (
    <div className="animate-premium space-y-16">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row justify-between items-start gap-10">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
            <span className="text-[10px] font-black uppercase tracking-[0.5em] text-zinc-600">Intelligence Brief</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-white">
            {title || `News ${summary.date}`}
          </h1>
        </div>
        
        <div className="flex flex-wrap gap-4">
          <button 
            onClick={handleListen}
            disabled={isAudioLoading}
            className={`h-16 px-10 rounded-premium font-black transition-all flex items-center gap-4 active:scale-95 border ${
              isPlaying 
              ? 'bg-white text-black border-white' 
              : 'bg-transparent text-white border-white/10 hover:border-white/30'
            }`}
          >
            {isAudioLoading ? (
              <i className="fas fa-spinner fa-spin text-sm"></i>
            ) : isPlaying ? (
              <i className="fas fa-pause text-sm"></i>
            ) : (
              <i className="fas fa-volume-up text-zinc-500"></i>
            )}
            <span className="text-xs uppercase tracking-[0.2em]">{isAudioLoading ? 'Synthesizing' : isPlaying ? 'Playing' : 'Briefing'}</span>
          </button>

          <button 
            onClick={onShare}
            className="h-16 px-10 rounded-premium font-black bg-white text-black hover:bg-zinc-100 transition-all flex items-center gap-4 active:scale-95"
          >
            <i className="fab fa-whatsapp text-xl"></i>
            <span className="text-xs uppercase tracking-[0.2em]">Deploy</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
        {/* Content Column */}
        <div className="xl:col-span-8">
          <div className="glass rounded-premium p-10 md:p-16">
            <div className="prose prose-invert max-w-none">
              {renderMarkdown(summary.content)}
            </div>
          </div>
        </div>

        {/* Sidebar Column */}
        <div className="xl:col-span-4 space-y-10">
          {/* Sources Section */}
          <div className="glass rounded-premium p-10">
            <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-zinc-600 mb-8">Data Lineage</h3>
            <div className="space-y-4">
              {summary.sources.slice(0, 4).map((src, i) => (
                <a 
                  key={i} 
                  href={src.uri} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="block p-6 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-white/20 hover:bg-white/[0.04] transition-all group"
                >
                  <div className="flex justify-between items-start mb-2">
                    <p className="text-zinc-600 text-[9px] font-black uppercase tracking-widest group-hover:text-blue-500 transition-colors">Endpoint.0{i+1}</p>
                    <i className="fas fa-external-link-alt text-[9px] text-zinc-700 opacity-0 group-hover:opacity-100 transition-opacity"></i>
                  </div>
                  <p className="text-zinc-300 text-sm font-bold line-clamp-1">{src.title}</p>
                </a>
              ))}
              {summary.sources.length === 0 && (
                <p className="text-xs text-zinc-700 font-medium italic">Integrated from real-time global telemetry.</p>
              )}
            </div>
          </div>

          {/* Strategic Insight Card */}
          <div className="bg-zinc-100 rounded-premium p-10 text-black">
            <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-zinc-400 mb-5">Analytic Core</h3>
            <p className="text-xl font-black leading-tight mb-8">
              Synthesizing the {summary.type === 'monthly' ? 'macro trendline' : 'immediate pulse'} for decision support.
            </p>
            <div className="flex items-center gap-3">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-600"></div>
              <span className="text-[10px] font-black uppercase tracking-[0.2em]">Confidence Matrix: {summary.sentimentScore}%</span>
            </div>
          </div>

          {/* Integration Status */}
          <div className="glass rounded-premium p-10 flex items-center justify-between">
            <div className="space-y-1">
              <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-zinc-600">Channel Status</h3>
              <p className="text-sm font-bold text-zinc-300">WhatsApp Pipeline Live</p>
            </div>
            <div className="w-12 h-12 rounded-full bg-white/[0.05] border border-white/5 flex items-center justify-center">
              <i className="fab fa-whatsapp text-lg text-zinc-600"></i>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SummaryView;
