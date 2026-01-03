
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { Memory } from '../types';

interface ArchivistChatProps {
  memories: Memory[];
  selectedVoice: string;
}

const ArchivistChat: React.FC<ArchivistChatProps> = ({ memories, selectedVoice }) => {
  const [isActive, setIsActive] = useState(false);
  const [status, setStatus] = useState('Dertleşmek için butona dokun');
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef(0);
  const sessionRef = useRef<any>(null);
  const sourcesRef = useRef(new Set<AudioBufferSourceNode>());
  const inputAudioContextRef = useRef<AudioContext | null>(null);

  // Temizlik: Bileşen kapandığında sesi ve oturumu tamamen kapat
  useEffect(() => {
    return () => {
      stopSession();
    };
  }, []);

  const decode = (base64: string) => {
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
    return bytes;
  };

  const decodeAudioData = async (data: Uint8Array, ctx: AudioContext, sampleRate: number): Promise<AudioBuffer> => {
    const dataInt16 = new Int16Array(data.buffer);
    const buffer = ctx.createBuffer(1, dataInt16.length, sampleRate);
    const channelData = buffer.getChannelData(0);
    for (let i = 0; i < dataInt16.length; i++) channelData[i] = dataInt16[i] / 32768.0;
    return buffer;
  };

  const createBlob = (data: Float32Array): { data: string; mimeType: string } => {
    const int16 = new Int16Array(data.length);
    for (let i = 0; i < data.length; i++) int16[i] = data[i] * 32768;
    let binary = '';
    const bytes = new Uint8Array(int16.buffer);
    for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
    return { data: btoa(binary), mimeType: 'audio/pcm;rate=16000' };
  };

  const startSession = async () => {
    try {
      if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }
      
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

      const memorySummary = memories.length > 0 
        ? memories.map(m => `[${new Date(m.timestamp).toLocaleDateString()}]: ${m.transcript}`).join('\n')
        : "Henüz hiç kayıtlı anı yok, kullanıcı yeni başladı.";

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
          onopen: () => {
            setStatus('Seni dinliyorum dostum, anlat bakalım...');
            setIsActive(true);
            const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
            inputAudioContextRef.current = inputCtx;
            const source = inputCtx.createMediaStreamSource(stream);
            const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              sessionPromise.then(s => {
                if (s) s.sendRealtimeInput({ media: createBlob(inputData) });
              });
            };
            
            source.connect(scriptProcessor);
            scriptProcessor.connect(inputCtx.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            // Kesilme kontrolü (interrupted)
            if (message.serverContent?.interrupted) {
              stopAllAudio();
            }

            const audioBase64 = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (audioBase64 && audioContextRef.current && audioContextRef.current.state !== 'closed') {
              const ctx = audioContextRef.current;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              
              const audioBuffer = await decodeAudioData(decode(audioBase64), ctx, 24000);
              const source = ctx.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(ctx.destination);
              
              source.onended = () => {
                sourcesRef.current.delete(source);
                if (sourcesRef.current.size === 0 && isActive) setStatus('Seni dinliyorum...');
              };

              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              sourcesRef.current.add(source);
            }
          },
          onclose: () => { 
            stopSession();
          },
          onerror: (e) => { 
            console.error("Live API Error:", e);
            setStatus('Sinyal karıştı, bir hata oldu.'); 
            stopSession();
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: selectedVoice } } },
          systemInstruction: `Sen bu uygulamanın ruhu olan "Arşivci" asistanısın. 
          Kullanıcının gerçek geçmişi: ${memorySummary}
          
          ÇOK ÖNEMLİ KURALLAR:
          1. Kullanıcının sesinden, kullandığı kelimelerden ve tavrından yaşını tahmin et ve konuşma dilini ona göre ayarla.
          2. Kesinlikle robotik olma. Samimi, bilge ama modern bir dost gibi davran.
          3. Kullanıcı üzgünse onu güldürmek için zekice espriler yap.
          4. Kullanıcının yaş grubuna göre espriler seç.
          5. Kullanıcının sadece sesini duyduğunu unutma, ses tonundaki duyguyu yakala.`
        }
      });

      sessionRef.current = await sessionPromise;
    } catch (err) {
      alert("Seni duyabilmem için mikrofona ihtiyacım var.");
    }
  };

  const stopAllAudio = () => {
    sourcesRef.current.forEach(source => {
      try {
        source.stop();
      } catch (e) {
        // Zaten durmuş olabilir
      }
    });
    sourcesRef.current.clear();
    nextStartTimeRef.current = 0;
  };

  const stopSession = () => {
    // 1. Tüm çalan sesleri anında durdur
    stopAllAudio();

    // 2. Mikrofon girişini durdur
    if (inputAudioContextRef.current) {
      inputAudioContextRef.current.close();
      inputAudioContextRef.current = null;
    }

    // 3. Oturumu kapat
    if (sessionRef.current) {
      try {
        sessionRef.current.close();
      } catch (e) {}
      sessionRef.current = null;
    }

    // 4. UI durumunu güncelle
    setIsActive(false);
    setStatus('Hadi sonra yine görüşürüz!');
  };

  return (
    <div className="h-full flex flex-col items-center justify-center space-y-8 animate-fadeIn py-10">
      <div className="text-center space-y-4 px-4">
        <h2 className="serif text-4xl font-bold text-amber-900">Gerçek Bir Dostla Konuş</h2>
        <p className="text-gray-500 max-w-sm mx-auto">Sesinle dök içini. Seni anlayan, güldüren ve ferahlatan bir Arşivci burada.</p>
      </div>

      <div className="relative">
        <div className={`absolute inset-0 bg-amber-400 rounded-full blur-3xl opacity-20 transition-all duration-1000 ${isActive ? 'scale-150 animate-pulse' : 'scale-0'}`}></div>
        
        <button 
          onClick={isActive ? stopSession : startSession}
          className={`relative w-48 h-48 rounded-full flex flex-col items-center justify-center shadow-2xl transition-all duration-500 z-10 ${isActive ? 'bg-red-500 scale-110' : 'bg-amber-600 hover:scale-105'}`}
        >
          {isActive ? (
            <svg className="w-16 h-16 text-white mb-2" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 001 1h4a1 1 0 001-1V8a1 1 0 00-1-1H8z" clipRule="evenodd"></path></svg>
          ) : (
            <svg className="w-16 h-16 text-white mb-2" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4z"></path><path d="M5 9a1 1 0 00-2 0v1a7 7 0 006 6.93V19a1 1 0 102 0v-2.07A7 7 0 0017 10V9a1 1 0 10-2 0v1a5 5 0 01-10 0V9z"></path></svg>
          )}
          <span className="text-white text-xs font-black uppercase tracking-widest">{isActive ? 'SOHBETİ BİTİR' : 'CANLI SOHBET'}</span>
        </button>
      </div>

      <div className="text-center px-6">
        <p className={`font-semibold transition-all text-lg min-h-[1.75rem] ${isActive ? 'text-amber-800 animate-pulse' : 'text-gray-400'}`}>
          {status}
        </p>
      </div>
    </div>
  );
};

export default ArchivistChat;
