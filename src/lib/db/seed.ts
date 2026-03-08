import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import {
  projects,
  tasks,
  habits,
  habitLogs,
  notes,
  financeWatchlist,
} from "./schema";
import { format, subDays } from "date-fns";

async function seed() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });
  const db = drizzle(pool);

  console.log("Seeding database...");

  // ── Projects ─────────────────────────────────────────────────────────
  const [p1, p2, p3] = await db
    .insert(projects)
    .values([
      {
        name: "Command Center",
        description: "Kişisel dashboard web uygulaması",
        color: "#6366F1",
        icon: "command",
        progress: 75,
        status: "active",
        deadline: "2026-04-01",
      },
      {
        name: "Mobile App",
        description: "React Native mobil uygulama",
        color: "#EC4899",
        icon: "smartphone",
        progress: 30,
        status: "active",
        deadline: "2026-06-15",
      },
      {
        name: "Blog Sitesi",
        description: "Kişisel blog ve portföy",
        color: "#10B981",
        icon: "globe",
        progress: 90,
        status: "active",
      },
    ])
    .returning();

  console.log("✓ Projects seeded");

  // ── Tasks ────────────────────────────────────────────────────────────
  await db.insert(tasks).values([
    {
      projectId: p1.id,
      title: "Dashboard widget'larını tamamla",
      priority: "high",
      status: "in_progress",
      dueDate: format(new Date(), "yyyy-MM-dd"),
      order: 1,
    },
    {
      projectId: p1.id,
      title: "API rate limiting ekle",
      priority: "medium",
      status: "done",
      completedAt: new Date(),
      order: 2,
    },
    {
      projectId: p1.id,
      title: "Dark mode fine-tuning",
      priority: "low",
      status: "todo",
      order: 3,
    },
    {
      projectId: p2.id,
      title: "React Native proje kurulumu",
      priority: "high",
      status: "todo",
      dueDate: format(subDays(new Date(), -3), "yyyy-MM-dd"),
      order: 1,
    },
    {
      projectId: p2.id,
      title: "Navigation yapısını tasarla",
      priority: "medium",
      status: "todo",
      order: 2,
    },
    {
      title: "Haftalık rapor hazırla",
      priority: "urgent",
      status: "todo",
      dueDate: format(new Date(), "yyyy-MM-dd"),
      order: 0,
    },
    {
      title: "Kitap okuma listesini güncelle",
      priority: "low",
      status: "todo",
      order: 4,
    },
  ]);

  console.log("✓ Tasks seeded");

  // ── Habits ───────────────────────────────────────────────────────────
  const [h1, h2, h3, h4, h5] = await db
    .insert(habits)
    .values([
      {
        name: "30 dk egzersiz",
        icon: "dumbbell",
        color: "#EF4444",
        frequency: "daily",
      },
      {
        name: "Kitap okuma",
        icon: "book-open",
        color: "#3B82F6",
        frequency: "daily",
      },
      {
        name: "Meditasyon",
        icon: "brain",
        color: "#8B5CF6",
        frequency: "daily",
      },
      {
        name: "Su içme (8 bardak)",
        icon: "droplets",
        color: "#06B6D4",
        frequency: "daily",
        targetCount: 8,
      },
      {
        name: "Kod yazma",
        icon: "code",
        color: "#10B981",
        frequency: "daily",
      },
    ])
    .returning();

  // Seed last 7 days of habit logs
  const today = new Date();
  for (let i = 0; i < 7; i++) {
    const date = format(subDays(today, i), "yyyy-MM-dd");
    const habitIds = [h1.id, h2.id, h3.id, h4.id, h5.id];

    for (const habitId of habitIds) {
      // Random completion (70% chance)
      if (Math.random() > 0.3) {
        await db
          .insert(habitLogs)
          .values({
            habitId,
            date,
            count: habitId === h4.id ? Math.floor(Math.random() * 8) + 1 : 1,
          })
          .onConflictDoNothing();
      }
    }
  }

  console.log("✓ Habits and logs seeded");

  // ── Notes ────────────────────────────────────────────────────────────
  await db.insert(notes).values([
    {
      title: "Proje fikirleri",
      content:
        "1. AI destekli not alma uygulaması\n2. Spor takip uygulaması\n3. Yemek tarifi platformu",
      isPinned: true,
      color: "#FEF3C7",
      tags: ["fikirler", "projeler"],
    },
    {
      title: "Haftalık hedefler",
      content:
        "- Dashboard'u bitir\n- 3 bölüm kitap oku\n- 5 gün spor yap",
      isPinned: true,
      color: "#DBEAFE",
      tags: ["hedefler"],
    },
    {
      title: "Okunan kitaplar",
      content:
        "Atomic Habits - James Clear\nDeep Work - Cal Newport\nThe Pragmatic Programmer",
      color: "#F3E8FF",
      tags: ["kitaplar"],
    },
  ]);

  console.log("✓ Notes seeded");

  // ── Finance Watchlist ────────────────────────────────────────────────
  await db.insert(financeWatchlist).values([
    { symbol: "bitcoin", name: "Bitcoin", type: "crypto", order: 1 },
    { symbol: "ethereum", name: "Ethereum", type: "crypto", order: 2 },
    { symbol: "solana", name: "Solana", type: "crypto", order: 3 },
    { symbol: "TRY", name: "Türk Lirası", type: "forex", order: 1 },
    { symbol: "EUR", name: "Euro", type: "forex", order: 2 },
  ]);

  console.log("✓ Finance watchlist seeded");

  console.log("\n✅ Database seeded successfully!");
  await pool.end();
  process.exit(0);
}

seed().catch((error) => {
  console.error("❌ Seed error:", error);
  process.exit(1);
});
