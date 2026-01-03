
import React, { useState, useEffect } from 'react';
import { Mood, Memory } from './types';
import Layout from './components/Layout';
import Home from './components/Home';
import MemoryGallery from './components/MemoryGallery';
import Analytics from './components/Analytics';
import ArchivistChat from './components/ArchivistChat';
import Settings from './components/Settings';

type View = 'today' | 'memories' | 'analytics' | 'chat' | 'settings';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('today');
  const [memories, setMemories] = useState<Memory[]>([]);
  const [activeMood, setActiveMood] = useState<Mood>(Mood.NEUTRAL);
  const [selectedVoice, setSelectedVoice] = useState<string>('Kore');

  useEffect(() => {
    const savedMemories = localStorage.getItem('time_capsule_memories');
    if (savedMemories) {
      try {
        const parsed = JSON.parse(savedMemories);
        setMemories(parsed);
      } catch (e) {
        console.error("LocalStorage yükleme hatası:", e);
      }
    }

    const savedVoice = localStorage.getItem('time_capsule_voice');
    if (savedVoice) setSelectedVoice(savedVoice);
  }, []);

  useEffect(() => {
    localStorage.setItem('time_capsule_memories', JSON.stringify(memories));
    
    if (memories.length > 0) {
      setActiveMood(memories[0].mood);
    } else {
      setActiveMood(Mood.NEUTRAL);
    }
  }, [memories]);

  const addMemory = (newMemory: Memory) => {
    setMemories(prev => [newMemory, ...prev]);
  };

  const deleteMemory = (id: string) => {
    console.log("Uygulama: Silme tetiklendi. Hedef ID:", id);
    setMemories(prev => {
      // String zorlaması yaparak karşılaştırma hatasını önlüyoruz
      const filtered = prev.filter(m => String(m.id) !== String(id));
      console.log("Uygulama: Yeni liste uzunluğu:", filtered.length);
      return filtered;
    });
  };

  const changeVoice = (voice: string) => {
    setSelectedVoice(voice);
    localStorage.setItem('time_capsule_voice', voice);
  };

  const renderView = () => {
    switch (currentView) {
      case 'today': return <Home onSave={addMemory} memories={memories} activeMood={activeMood} />;
      case 'memories': return <MemoryGallery memories={memories} onDelete={deleteMemory} />;
      case 'analytics': return <Analytics memories={memories} />;
      case 'chat': return <ArchivistChat memories={memories} selectedVoice={selectedVoice} />;
      case 'settings': return <Settings selectedVoice={selectedVoice} onVoiceChange={changeVoice} />;
      default: return <Home onSave={addMemory} memories={memories} activeMood={activeMood} />;
    }
  };

  return (
    <Layout currentView={currentView} onNavigate={setCurrentView} activeMood={activeMood}>
      {renderView()}
    </Layout>
  );
};

export default App;
