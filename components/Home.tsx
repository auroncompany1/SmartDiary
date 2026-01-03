
import React, { useState, useRef, useEffect } from 'react';
import { Memory, Mood } from '../types';
import { analyzeMemory, generateWelcomeGreeting } from '../services/geminiService';

interface HomeProps {
  onSave: (memory: Memory) => void;
  memories: Memory[];
  activeMood: Mood;
}

const moodColors: Record<Mood, string> = {
  [Mood.HAPPY]: 'bg-yellow-500',
  [Mood.SAD]: 'bg-blue-500',
  [Mood.EXCITED]: 'bg-pink-500',
  [Mood.STRESSED]: 'bg-orange-500',
  [Mood.PEACEFUL]: 'bg-teal-500',
  [Mood.NEUTRAL]: 'bg-amber-600',
};

const Home: React.FC<HomeProps> = ({ onSave, memories, activeMood }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [timer, setTimer] = useState(0);
  const [capsuleMemory, setCapsuleMemory] = useState<Memory | null>(null);
  const [greeting, setGreeting] = useState<string>("Hazırlanıyorum...");
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const initGreeting = async () => {
      try {
        const msg = await generateWelcomeGreeting(memories);
        setGreeting(msg);
      } catch (err) {
        setGreeting("Hoş geldin! Bugün gelecekten gelen hangi sesi saklamak istersin?");
      }
    };
    initGreeting();

    if (memories.length > 0) {
      const now = Date.now();
      const oldMemories = memories.filter(m => (now - m.timestamp) > (1000 * 60 * 60 * 24));
      if (oldMemories.length > 0) {
        const randomIdx = Math.floor(Math.random() * oldMemories.length);
        setCapsuleMemory(oldMemories[randomIdx]);
      }
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [memories.length]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];
      setTimer(0);

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = async () => {
        setIsProcessing(true);
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64Data = (reader.result as string).split(',')[1];
          try {
            const analysis = await analyzeMemory(base64Data, 'audio/webm');
            
            // Konuşma kontrolü: transcript tamamen boşsa veya sadece gürültü içeriyorsa kaydetme
            const cleanTranscript = analysis.transcript ? analysis.transcript.trim() : "";
            
            // Sadece anlamlı ve yeterli uzunlukta bir metin varsa kaydet
            if (cleanTranscript.length > 0 && cleanTranscript !== "...") {
              const newMemory: Memory = {
                id: Date.now().toString(),
                timestamp: Date.now(),
                transcript: cleanTranscript,
                mood: analysis.mood,
                moodConfidence: 0.9,
                ambientSoundSuggested: analysis.ambient,
                audioUrl: reader.result as string 
              };
              onSave(newMemory);
            } else {
              // Sessizlik veya konuşma yoksa hiçbir şey yapmadan konsola bilgi basıyoruz
              console.log("Ses kaydında anlamlı bir konuşma bulunamadı. Kayıt oluşturulmadı.");
            }
          } catch (error) {
            console.error("Analiz hatası:", error);
          } finally {
            setIsProcessing(false);
          }
        };
      };

      mediaRecorder.start();
      setIsRecording(true);
      timerRef.current = window.setInterval(() => setTimer(p => p + 1), 1000) as unknown as number;
    } catch (err) {
      alert("Mikrofon izni gerekli.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(t => t.stop());
      setIsRecording(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  };

  const currentThemeColor = moodColors[activeMood] || moodColors[Mood.NEUTRAL];

  return (
    <div className="space-y-10 animate-fadeIn max-w-2xl mx-auto">
      {capsuleMemory && !isRecording && !isProcessing && (
        <div className="relative animate-fadeIn">
          <div className="absolute -inset-1 bg-gradient-to-r from-amber-400 via-pink-500 to-amber-500 rounded-[2rem] blur opacity-25 animate-pulse"></div>
          <div className="relative p-6 glass rounded-[2rem] border-amber-200 shadow-2xl flex items-center space-x-4 border-2">
            <div className="bg-amber-100 p-3 rounded-full text-amber-600 shrink-0">
              <svg className="w-6 h-6 animate-spin-slow" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            </div>
            <div className="flex-1">
              <p className="text-[10px] font-black uppercase tracking-widest text-amber-500 mb-1">Unutulmuş Bir Hatıra</p>
              <h3 className="serif font-bold text-gray-900 leading-tight">
                Hatırladın mı? {new Date(capsuleMemory.timestamp).toLocaleDateString('tr-TR')} tarihindeki sen...
              </h3>
              <p className="text-sm text-gray-600 italic mt-1 line-clamp-2">"{capsuleMemory.transcript}"</p>
            </div>
            <button onClick={() => setCapsuleMemory(null)} className="text-gray-400 hover:text-gray-600 transition-colors p-2">
               <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
          </div>
        </div>
      )}

      <section className="text-center pt-2">
        <p className="serif text-2xl text-amber-900 font-medium px-6 leading-relaxed italic">
          "{greeting}"
        </p>
      </section>

      <div className="flex flex-col items-center justify-center space-y-8 py-10">
        <div className={`relative transition-all duration-500 ${isRecording ? 'scale-110' : 'scale-100'}`}>
          {isRecording && <div className={`absolute inset-0 ${currentThemeColor} rounded-full animate-ping opacity-20`}></div>}
          <button
            onClick={isRecording ? stopRecording : startRecording}
            disabled={isProcessing}
            className={`w-48 h-48 rounded-full flex items-center justify-center shadow-2xl transition-all duration-700 relative z-10 ${
              isRecording ? 'bg-red-500' : isProcessing ? 'bg-gray-200' : `${currentThemeColor}`
            } text-white`}
          >
            {isProcessing ? (
              <div className="flex flex-col items-center">
                <div className="animate-spin h-10 w-10 border-4 border-white border-t-transparent rounded-full mb-2"></div>
                <span className="text-[10px] font-black tracking-widest">İŞLENİYOR...</span>
              </div>
            ) : isRecording ? (
              <div className="text-center">
                <div className="w-4 h-4 bg-white rounded-sm mx-auto mb-2 animate-pulse"></div>
                <span className="text-4xl font-bold font-mono">{timer}s</span>
                <p className="text-[10px] font-black mt-2 tracking-widest uppercase">DURDURMAK İÇİN DOKUN</p>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <svg className="w-20 h-20 mb-1" fill="currentColor" viewBox="0 0 20 20"><path d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4z"></path><path d="M5 9a1 1 0 00-2 0v1a7 7 0 006 6.93V19a1 1 0 102 0v-2.07A7 7 0 0017 10V9a1 1 0 10-2 0v1a5 5 0 01-10 0V9z"></path></svg>
                <span className="text-[10px] font-black tracking-widest uppercase">GÜNÜ KAYDET</span>
              </div>
            )}
          </button>
        </div>
        <p className="text-amber-800 font-bold text-center max-w-xs transition-opacity duration-300">
          {isRecording ? "Seni dinliyorum, dök içini..." : isProcessing ? "Anını ebedileştiriyorum..." : "Sessizliği bir hatıraya dönüştür."}
        </p>
      </div>
    </div>
  );
};

export default Home;
