
import React from 'react';
import { Mood } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  currentView: string;
  onNavigate: (view: any) => void;
  activeMood: Mood;
}

const moodThemes: Record<Mood, { bg: string, accent: string, text: string }> = {
  [Mood.HAPPY]: { bg: 'bg-[#FFFDE7]', accent: 'text-yellow-600', text: 'text-yellow-900' },
  [Mood.SAD]: { bg: 'bg-[#ECEFF1]', accent: 'text-blue-600', text: 'text-blue-900' },
  [Mood.EXCITED]: { bg: 'bg-[#FCE4EC]', accent: 'text-pink-600', text: 'text-pink-900' },
  [Mood.STRESSED]: { bg: 'bg-[#FFF3E0]', accent: 'text-orange-600', text: 'text-orange-900' },
  [Mood.PEACEFUL]: { bg: 'bg-[#E8F5E9]', accent: 'text-teal-600', text: 'text-teal-900' },
  [Mood.NEUTRAL]: { bg: 'bg-[#FDFBF7]', accent: 'text-amber-600', text: 'text-amber-900' },
};

const Layout: React.FC<LayoutProps> = ({ children, currentView, onNavigate, activeMood }) => {
  const theme = moodThemes[activeMood] || moodThemes[Mood.NEUTRAL];

  return (
    <div className={`min-h-screen flex flex-col pb-20 md:pb-0 md:pl-20 transition-colors duration-[1500ms] ease-in-out ${theme.bg}`}>
      {/* Mobile Header */}
      <header className="md:hidden glass fixed top-0 left-0 right-0 z-50 p-4 border-b">
        <h1 className={`serif text-xl font-bold text-center ${theme.text}`}>Zaman Kapsülü</h1>
      </header>

      {/* Main Content */}
      <main className="flex-1 mt-16 md:mt-0 p-4 md:p-8 max-w-6xl mx-auto w-full">
        {children}
      </main>

      {/* Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 md:top-0 md:bottom-0 md:w-20 glass border-t md:border-t-0 md:border-r z-50 flex md:flex-col items-center justify-around md:justify-center md:space-y-8 p-3">
        <NavButton 
          active={currentView === 'today'} 
          onClick={() => onNavigate('today')} 
          icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>}
          label="Kaydet"
          accentColor={theme.accent}
        />
        <NavButton 
          active={currentView === 'memories'} 
          onClick={() => onNavigate('memories')} 
          icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"></path></svg>}
          label="Anılar"
          accentColor={theme.accent}
        />
         <NavButton 
          active={currentView === 'analytics'} 
          onClick={() => onNavigate('analytics')} 
          icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>}
          label="Özet"
          accentColor={theme.accent}
        />
        <NavButton 
          active={currentView === 'chat'} 
          onClick={() => onNavigate('chat')} 
          icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"></path></svg>}
          label="Konuş"
          accentColor={theme.accent}
        />
        <NavButton 
          active={currentView === 'settings'} 
          onClick={() => onNavigate('settings')} 
          icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>}
          label="Ayarlar"
          accentColor={theme.accent}
        />
      </nav>
    </div>
  );
};

interface NavButtonProps {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  accentColor: string;
}

const NavButton: React.FC<NavButtonProps> = ({ active, onClick, icon, label, accentColor }) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center transition-all duration-500 ${active ? `${accentColor} scale-110 font-bold` : 'text-gray-400 hover:text-gray-600'}`}
  >
    {icon}
    <span className="text-[10px] mt-1 font-medium">{label}</span>
  </button>
);

export default Layout;
