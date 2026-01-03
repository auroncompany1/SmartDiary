
import React, { useRef, useState } from 'react';
import { Memory, Mood } from '../types';

interface MemoryGalleryProps {
  memories: Memory[];
  onDelete: (id: string) => void;
}

const AMBIENT_SOUNDS: Record<Mood, string> = {
  [Mood.HAPPY]: 'https://assets.mixkit.co/music/preview/mixkit-sun-and-his-daughter-584.mp3',
  [Mood.SAD]: 'https://assets.mixkit.co/sfx/preview/mixkit-light-rain-loop-2393.mp3',
  [Mood.EXCITED]: 'https://assets.mixkit.co/music/preview/mixkit-tech-house-vibes-130.mp3',
  [Mood.STRESSED]: 'https://assets.mixkit.co/music/preview/mixkit-dreaming-big-31.mp3',
  [Mood.PEACEFUL]: 'https://assets.mixkit.co/music/preview/mixkit-serene-view-443.mp3',
  [Mood.NEUTRAL]: 'https://assets.mixkit.co/music/preview/mixkit-morning-coffee-481.mp3',
};

const MemoryGallery: React.FC<MemoryGalleryProps> = ({ memories, onDelete }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ambientRef = useRef<HTMLAudioElement | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const stopAll = () => {
    if (audioRef.current) audioRef.current.pause();
    if (ambientRef.current) ambientRef.current.pause();
    setPlayingId(null);
  };

  const playAudio = (memory: Memory) => {
    const id = memory.id;
    const url = memory.audioUrl;

    if (!url) {
      alert("Ses kaydı bulunamadı.");
      return;
    }

    if (playingId === id) {
      stopAll();
    } else {
      try {
        stopAll();
        if (audioRef.current) {
          audioRef.current.src = url;
          audioRef.current.volume = 1.0;
          audioRef.current.load();
        }
        if (ambientRef.current) {
          ambientRef.current.src = AMBIENT_SOUNDS[memory.mood] || AMBIENT_SOUNDS[Mood.NEUTRAL];
          ambientRef.current.volume = 0.04;
          ambientRef.current.loop = true;
          ambientRef.current.load();
        }
        audioRef.current?.play().then(() => setPlayingId(id)).catch(() => setPlayingId(null));
        ambientRef.current?.play();
      } catch (err) {
        setPlayingId(null);
      }
    }
  };

  const handleDeleteClick = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    
    if (confirmId === id) {
      // İkinci tıklama: Kesin sil
      console.log("Galeri: Silme onaylandı, App'e gönderiliyor ID:", id);
      if (playingId === id) stopAll();
      onDelete(id);
      setConfirmId(null);
    } else {
      // İlk tıklama: Onay sor
      setConfirmId(id);
      // 3 saniye sonra onayı otomatik iptal et (kullanıcı yanlışlıkla basarsa)
      setTimeout(() => setConfirmId(prev => prev === id ? null : prev), 3000);
    }
  };

  return (
    <div className="animate-fadeIn pb-10">
      <audio ref={audioRef} className="hidden" onEnded={stopAll} />
      <audio ref={ambientRef} className="hidden" />

      <div className="flex items-center justify-between mb-8">
        <h2 className="serif text-3xl font-bold text-amber-900">Senin Yolculuğun</h2>
      </div>

      {memories.length === 0 ? (
        <div className="text-center py-24 bg-white/40 backdrop-blur-sm rounded-[3rem] border-2 border-dashed border-amber-200">
          <p className="text-amber-900/40 font-bold text-lg">Burası şimdilik sessiz.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {memories.map((memory) => (
            <div key={memory.id} className="bg-white/80 backdrop-blur-sm p-8 rounded-[2.5rem] shadow-sm border border-amber-50 hover:shadow-2xl transition-all duration-700 group relative overflow-hidden">
              
              {/* Dinamik Silme Butonu */}
              <button 
                type="button"
                onClick={(e) => handleDeleteClick(e, memory.id)}
                className={`absolute top-4 right-4 z-[110] px-4 py-2 rounded-full transition-all duration-300 shadow-lg cursor-pointer flex items-center space-x-2 ${
                  confirmId === memory.id 
                  ? 'bg-red-600 text-white w-auto opacity-100 scale-105' 
                  : 'bg-white/80 text-gray-400 hover:text-red-500 opacity-60 hover:opacity-100'
                }`}
              >
                {confirmId === memory.id ? (
                  <>
                    <span className="text-[10px] font-black uppercase tracking-widest">EMİN MİSİN?</span>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                )}
              </button>

              <div className="flex justify-between items-start mb-6 pr-14">
                <div>
                  <h3 className="font-black text-amber-900 text-lg">{new Date(memory.timestamp).toLocaleDateString('tr-TR')}</h3>
                  <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">{new Date(memory.timestamp).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}</p>
                </div>
                <MoodBadge mood={memory.mood} />
              </div>
              
              <p className="text-gray-800 text-base mb-8 leading-relaxed italic font-medium">
                "{memory.transcript}"
              </p>

              <div className="flex items-center justify-between pt-6 border-t border-amber-50/50">
                <button 
                  onClick={() => playAudio(memory)}
                  className={`flex items-center space-x-3 px-5 py-2.5 rounded-2xl transition-all duration-500 ${playingId === memory.id ? 'bg-amber-600 text-white shadow-md' : 'bg-amber-50 text-amber-600 hover:bg-amber-100'}`}
                >
                  {playingId === memory.id ? (
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 002 0V8a1 1 0 00-1-1z" /></svg>
                  ) : (
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" /></svg>
                  )}
                  <span className="text-xs font-black uppercase tracking-widest">{playingId === memory.id ? 'DURDUR' : 'DİNLE'}</span>
                </button>
                <div className="text-right">
                   <span className="block text-[10px] text-amber-900/40 font-bold uppercase">Ambiyans</span>
                   <span className="text-[10px] text-amber-900/60 font-bold italic">{memory.ambientSoundSuggested}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const MoodBadge: React.FC<{ mood: Mood }> = ({ mood }) => {
  const colors: Record<Mood, string> = {
    [Mood.HAPPY]: 'bg-green-100 text-green-700',
    [Mood.SAD]: 'bg-blue-100 text-blue-700',
    [Mood.EXCITED]: 'bg-yellow-100 text-yellow-700',
    [Mood.STRESSED]: 'bg-red-100 text-red-700',
    [Mood.PEACEFUL]: 'bg-teal-100 text-teal-700',
    [Mood.NEUTRAL]: 'bg-gray-100 text-gray-700',
  };
  return <span className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase ${colors[mood]}`}>{mood}</span>;
};

export default MemoryGallery;
