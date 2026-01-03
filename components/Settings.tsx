
import React from 'react';

interface SettingsProps {
  selectedVoice: string;
  onVoiceChange: (voice: string) => void;
}

const VOICES = [
  { id: 'Kore', name: 'Kore', desc: 'Sıcak & Samimi', icon: '🍵' },
  { id: 'Zephyr', name: 'Zephyr', desc: 'Modern & Dinamik', icon: '🌬️' },
  { id: 'Puck', name: 'Puck', desc: 'Genç & Enerjik', icon: '⚡' },
  { id: 'Charon', name: 'Charon', desc: 'Bilge & Derin', icon: '📜' },
  { id: 'Fenrir', name: 'Fenrir', desc: 'Güçlü & Net', icon: '🐺' },
];

const Settings: React.FC<SettingsProps> = ({ selectedVoice, onVoiceChange }) => {
  const supportEmail = "auroncompany1@gmail.com";

  return (
    <div className="animate-fadeIn space-y-10 max-w-2xl mx-auto pb-10">
      <div className="text-left space-y-2">
        <h2 className="serif text-4xl font-bold text-amber-900">Ayarlar</h2>
        <p className="text-gray-500">Uygulama deneyimini kişiselleştir.</p>
      </div>

      {/* Voice Selection Section */}
      <section className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-amber-50">
        <div className="flex items-center space-x-3 mb-6">
          <div className="bg-amber-100 p-2 rounded-xl text-amber-600">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"></path></svg>
          </div>
          <h3 className="font-bold text-amber-900 text-lg">Arşivci'nin Sesi</h3>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {VOICES.map((voice) => (
            <button
              key={voice.id}
              onClick={() => onVoiceChange(voice.id)}
              className={`flex items-center p-4 rounded-2xl border-2 transition-all duration-300 text-left ${
                selectedVoice === voice.id 
                ? 'border-amber-500 bg-amber-50 shadow-md' 
                : 'border-transparent bg-gray-50 hover:bg-gray-100'
              }`}
            >
              <span className="text-2xl mr-4">{voice.icon}</span>
              <div>
                <p className={`font-black text-sm uppercase tracking-tighter ${selectedVoice === voice.id ? 'text-amber-700' : 'text-gray-600'}`}>{voice.name}</p>
                <p className="text-[10px] text-gray-400 font-bold">{voice.desc}</p>
              </div>
              {selectedVoice === voice.id && (
                <div className="ml-auto bg-amber-500 text-white p-1 rounded-full">
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"></path></svg>
                </div>
              )}
            </button>
          ))}
        </div>
      </section>

      {/* Support Section */}
      <section className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-amber-50">
        <div className="flex items-center space-x-3 mb-6">
          <div className="bg-blue-100 p-2 rounded-xl text-blue-600">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
          </div>
          <h3 className="font-bold text-amber-900 text-lg">Destek ve İletişim</h3>
        </div>
        
        <div className="bg-gray-50 p-6 rounded-2xl flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
          <div className="text-center md:text-left">
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">E-posta Adresimiz</p>
            <p className="text-amber-900 font-bold">{supportEmail}</p>
          </div>
          <a 
            href={`mailto:${supportEmail}`}
            className="px-8 py-3 bg-amber-600 text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-amber-700 transition-all shadow-lg active:scale-95"
          >
            E-posta Gönder
          </a>
        </div>
        <p className="mt-4 text-center text-[10px] text-gray-400 font-bold uppercase tracking-tight italic">
          Geri bildirimlerin bizim için çok değerli.
        </p>
      </section>

      <div className="text-center text-[10px] font-black text-amber-900/20 uppercase tracking-[0.2em]">
        Zaman Kapsülü v2.0 • Auron Company
      </div>
    </div>
  );
};

export default Settings;
