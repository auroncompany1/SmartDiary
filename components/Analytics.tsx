
import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Memory, Mood } from '../types';

interface AnalyticsProps {
  memories: Memory[];
}

const Analytics: React.FC<AnalyticsProps> = ({ memories }) => {
  const moodCounts = useMemo(() => {
    return memories.reduce((acc, memory) => {
      acc[memory.mood] = (acc[memory.mood] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  }, [memories]);

  const moodData = useMemo(() => {
    return Object.entries(moodCounts).map(([name, value]) => ({ name, value }));
  }, [moodCounts]);
  
  const COLORS: Record<string, string> = {
    [Mood.HAPPY]: '#4ade80',
    [Mood.SAD]: '#60a5fa',
    [Mood.EXCITED]: '#facc15',
    [Mood.STRESSED]: '#f87171',
    [Mood.PEACEFUL]: '#2dd4bf',
    [Mood.NEUTRAL]: '#94a3b8',
  };

  const isLocked = memories.length < 10;

  // Duygu Derinliği Hesaplaması: 
  // 1. Duygu çeşitliliği (kaç farklı duygu yaşanmış)
  // 2. Duygu yoğunluğu (Normal dışı duyguların oranı)
  const emotionDepth = useMemo(() => {
    if (memories.length === 0) return "-";
    
    const uniqueMoodsCount = new Set(memories.map(m => m.mood)).size;
    const totalMoodTypes = 6; // HAPPY, SAD, EXCITED, STRESSED, PEACEFUL, NEUTRAL
    
    const nonNeutralCount = memories.filter(m => m.mood !== Mood.NEUTRAL).length;
    const intensityScore = (nonNeutralCount / memories.length);
    const diversityScore = (uniqueMoodsCount / totalMoodTypes);
    
    // %70 yoğunluk, %30 çeşitlilik ağırlığı ile derinlik puanı
    const score = Math.round(((intensityScore * 0.7) + (diversityScore * 0.3)) * 100);
    // En az %5 gösterelim ki çok düşük kalmasın, maksimum %100
    const finalScore = Math.min(100, Math.max(5, score + 10));
    return `%${finalScore}`;
  }, [memories]);

  return (
    <div className="animate-fadeIn space-y-10">
      <div className="flex items-center justify-between">
        <h2 className="serif text-3xl font-bold text-amber-900">Yılın Özeti</h2>
        <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${isLocked ? 'bg-amber-100 text-amber-600' : 'bg-green-100 text-green-600'}`}>
          {isLocked ? `${memories.length}/10 ANILAR` : 'ÖZET HAZIR'}
        </span>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-amber-50">
          <h3 className="font-bold text-amber-900 mb-6 uppercase tracking-widest text-xs">Duygu Spektrumun</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              {memories.length > 0 ? (
                <PieChart>
                  <Pie 
                    data={moodData} 
                    cx="50%" 
                    cy="50%" 
                    innerRadius={60} 
                    outerRadius={80} 
                    paddingAngle={5} 
                    dataKey="value"
                  >
                    {moodData.map((entry, index) => (
                      <Cell key={index} fill={COLORS[entry.name] || '#eee'} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                  />
                </PieChart>
              ) : (
                <div className="h-full flex items-center justify-center text-gray-300 italic text-sm">Henüz veri yok...</div>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        <div className={`relative p-8 rounded-[2.5rem] overflow-hidden flex flex-col justify-between transition-all duration-700 shadow-xl ${isLocked ? 'bg-gray-100 border-2 border-dashed border-gray-200' : 'bg-gradient-to-br from-amber-500 to-amber-700 text-white'}`}>
          <div className={isLocked ? 'opacity-40' : ''}>
            <div className="flex items-center space-x-2 mb-3">
              <h3 className={`serif text-2xl font-bold ${isLocked ? 'text-gray-500' : 'text-white'}`}>Hatıra Filmi</h3>
              {isLocked && <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>}
            </div>
            <p className={`text-sm leading-relaxed ${isLocked ? 'text-gray-500' : 'text-amber-100'}`}>
              {isLocked 
                ? "Duygusal bir yıl sonu videosu için en az 10 farklı anı kaydetmen gerekiyor. Yapay zeka bu anları senin için eşsiz bir hikayeye dönüştürecek." 
                : "Tebrikler! Yeterli anıya ulaştın. Yapay zeka senin en özel anlarını, ruh haline uygun müziklerle birleştirdi."}
            </p>
          </div>

          <div className="mt-8">
            <button 
              disabled={isLocked}
              className={`w-full py-4 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center space-x-2 transition-all duration-300 ${
                isLocked 
                ? 'bg-white text-gray-400 cursor-not-allowed border border-gray-200' 
                : 'bg-white text-amber-700 hover:bg-amber-50 shadow-2xl active:scale-95'
              }`}
            >
              {isLocked ? (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                  <span>{10 - memories.length} Anı Daha Lazım</span>
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" /></svg>
                  <span>Filmi İzle</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Toplam Kayıt" value={memories.length.toString()} />
        <StatCard label="Haftalık Ortalama" value={(memories.length / 1 || 0).toFixed(1)} />
        <StatCard label="Duygu Derinliği" value={emotionDepth} />
        <StatCard label="Zaman Kapsülü" value={memories.length > 0 ? "Aktif" : "Beklemede"} />
      </div>
    </div>
  );
};

const StatCard: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="bg-white p-6 rounded-3xl border border-amber-50 shadow-sm transition-transform hover:-translate-y-1">
    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{label}</p>
    <p className="text-2xl font-bold text-amber-900">{value}</p>
  </div>
);

export default Analytics;
