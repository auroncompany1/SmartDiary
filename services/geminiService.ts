
import { GoogleGenAI, Type } from "@google/genai";
import { Mood, Memory } from "../types";

export const analyzeMemory = async (audioBase64: string, mimeType: string): Promise<{ transcript: string, mood: Mood, ambient: string }> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: mimeType,
            data: audioBase64,
          },
        },
        {
          text: "GÖREV: Bu ses kaydını tam olarak duyduğun kelimelerle Türkçe olarak yazıya dök (transcript). \n\nKRİTİK KURAL: EĞER SES KAYDINDA ANLAMLI, ANLAŞILIR BİR İNSAN KONUŞMASI YOKSA (SADECE NEFES, RÜZGAR, TIKIRTI, ARKA PLAN GÜRÜLTÜSÜ VEYA TAMAMEN SESSİZLİK VARSA), transcript ALANINI MUTLAKA VE KESİNLİKLE BOŞ BİR STRING (\"\") OLARAK BIRAK. 'Ses anlaşılamadı', 'Konuşma yok', '...' gibi hiçbir açıklama veya sembol yazma, sadece boş bırak. \n\nArdından sesin tonundan duygusal durumu analiz et ve ambiyans önerisi yap. Yanıtı şu JSON formatında ver:\n{ \"transcript\": \"...\", \"mood\": \"Mutlu/Üzgün/Heyecanlı/Stresli/Huzurlu/Normal\", \"ambientSuggestion\": \"...\" }"
        }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          transcript: { type: Type.STRING },
          mood: { type: Type.STRING },
          ambientSuggestion: { type: Type.STRING }
        },
        required: ["transcript", "mood", "ambientSuggestion"]
      }
    }
  });

  try {
    const text = response.text || '{}';
    const data = JSON.parse(text);
    return {
      transcript: data.transcript ? data.transcript.trim() : "",
      mood: (Object.values(Mood).includes(data.mood as Mood) ? data.mood : Mood.NEUTRAL) as Mood,
      ambient: data.ambientSuggestion || "Hafif piyano tınıları"
    };
  } catch (e) {
    console.error("Analysis Parse Error:", e);
    return {
      transcript: "",
      mood: Mood.NEUTRAL,
      ambient: "Sessizlik"
    };
  }
};

export const generateWelcomeGreeting = async (memories: Memory[]): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  if (memories.length === 0) {
    return "Selam, ben senin zaman yolculuğu arkadaşın Arşivci. Bugün nasılsın? Geleceğe ne bırakmak istersin?";
  }

  const recentContext = memories.slice(0, 5).map(m => `[${new Date(m.timestamp).toLocaleDateString()}]: ${m.transcript}`).join('\n');

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Kullanıcının geçmiş anıları:\n${recentContext}\n\nKullanıcı uygulamayı yeni açtı. Onu çok samimi, sıcak ve bilgece bir dille karşıla. Geçmişte bahsettiği önemli bir konuya atıfta bulunarak "Bugün o nasıl gidiyor?" diye sor. Çok kısa ve öz olsun. Maksimum 2 cümle.`,
    config: {
      systemInstruction: "Sen samimi, hatırlatıcı ve duygusal bağı olan bir dostsun. 'Hoş geldin' diyerek başla."
    }
  });

  return response.text || "Tekrar hoş geldin! Seni görmek ne güzel. Bugün neler oldu?";
};
