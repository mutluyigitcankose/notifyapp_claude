import { z } from "zod";

const quoteSchema = z.object({
  content: z.string(),
  author: z.string(),
  tags: z.array(z.string()).optional(),
});

export interface Quote {
  content: string;
  author: string;
  tags: string[];
}

// Türkçe motivasyon sözleri
const turkishQuotes: Quote[] = [
  {
    content:
      "Bir işi ya hiç yapma, ya da en iyi şekilde yap.",
    author: "Mustafa Kemal Atatürk",
    tags: ["motivasyon"],
  },
  {
    content: "Hayatta en hakiki mürşit ilimdir.",
    author: "Mustafa Kemal Atatürk",
    tags: ["bilgelik"],
  },
  {
    content:
      "Zorluklarla karşılaşmak, başarının ön koşuludur.",
    author: "Mevlana",
    tags: ["motivasyon"],
  },
  {
    content: "Dün geçti, yarın henüz gelmedi. Sadece bugün var, hadi başlayalım.",
    author: "Yunus Emre",
    tags: ["bilgelik"],
  },
  {
    content:
      "Başarı, her gün tekrarlanan küçük çabaların toplamıdır.",
    author: "Robert Collier",
    tags: ["motivasyon"],
  },
  {
    content:
      "Disiplin, motivasyonun bittiği yerde başlayan güçtür.",
    author: "Jim Rohn",
    tags: ["disiplin"],
  },
  {
    content:
      "Büyük işler yapmak için tek yol, yaptığınız işi sevmektir.",
    author: "Steve Jobs",
    tags: ["motivasyon"],
  },
  {
    content:
      "Zorlukların ortasında fırsatlar yatar.",
    author: "Albert Einstein",
    tags: ["bilgelik"],
  },
  {
    content:
      "Başarısızlık, başarıya giden yolda atılan en önemli adımdır.",
    author: "Winston Churchill",
    tags: ["azim"],
  },
  {
    content: "Bir ağaç dikmenin en iyi zamanı yirmi yıl önceydi. İkinci en iyi zaman ise şimdi.",
    author: "Çin Atasözü",
    tags: ["bilgelik"],
  },
  {
    content: "Küçük adımlar, büyük yolculukların başlangıcıdır.",
    author: "Lao Tzu",
    tags: ["bilgelik"],
  },
  {
    content: "Kendine olan inancını kaybetme, çünkü her şey oradan başlar.",
    author: "Konfüçyüs",
    tags: ["motivasyon"],
  },
  {
    content: "Her sabah iki seçeneğin var: uyumaya devam et ve hayal gör, ya da uyan ve hayallerini gerçekleştir.",
    author: "Anonim",
    tags: ["motivasyon"],
  },
  {
    content: "Düşmekten korkma, kalkmamaktan kork.",
    author: "Türk Atasözü",
    tags: ["azim"],
  },
  {
    content: "Plansız hedef, sadece bir dilektir.",
    author: "Antoine de Saint-Exupéry",
    tags: ["planlama"],
  },
  {
    content: "Bugün yaptığın şeyler, yarının senini inşa eder.",
    author: "Anonim",
    tags: ["motivasyon"],
  },
];

export async function fetchDailyQuote(): Promise<Quote> {
  try {
    const response = await fetch(
      "https://api.quotable.io/random?maxLength=150",
      {
        signal: AbortSignal.timeout(5000),
        next: { revalidate: 86400 },
      }
    );

    if (!response.ok) {
      throw new Error(`Quotable API error: ${response.status}`);
    }

    const raw = await response.json();
    const validated = quoteSchema.parse(raw);

    return {
      content: validated.content,
      author: validated.author,
      tags: validated.tags || [],
    };
  } catch {
    // Günün saatine göre belirleyici bir alıntı seç (her gün aynı sözü göster)
    const today = new Date();
    const dayIndex =
      (today.getFullYear() * 366 +
        today.getMonth() * 31 +
        today.getDate()) %
      turkishQuotes.length;
    return turkishQuotes[dayIndex];
  }
}
