"use client";

import { Header } from "@/components/layout/header";
import { StatsBar } from "@/components/dashboard/stats-bar";
import { QuoteWidget } from "@/components/dashboard/quote-widget";
import { WeatherWidget } from "@/components/dashboard/weather-widget";
import { FinanceWidget } from "@/components/dashboard/finance-widget";
import { NewsWidget } from "@/components/dashboard/news-widget";
import { TasksWidget } from "@/components/dashboard/tasks-widget";
import { HabitsWidget } from "@/components/dashboard/habits-widget";
import { ProjectsWidget } from "@/components/dashboard/projects-widget";
import { NotesWidget } from "@/components/dashboard/notes-widget";
import { PomodoroWidget } from "@/components/dashboard/pomodoro-widget";
import { FactWidget } from "@/components/dashboard/fact-widget";
import { motion } from "framer-motion";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.4, ease: "easeOut" as const },
  }),
};

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-[var(--background)]">
      <Header />

      <main className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Motivasyonel Alıntı */}
        <motion.div
          initial="hidden"
          animate="visible"
          custom={0}
          variants={fadeUp}
        >
          <QuoteWidget />
        </motion.div>

        {/* İstatistik Özeti */}
        <motion.div
          initial="hidden"
          animate="visible"
          custom={1}
          variants={fadeUp}
        >
          <StatsBar />
        </motion.div>

        {/* Ana Grid - 3 Sütun */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Sol Sütun - Görevler + Alışkanlıklar */}
          <motion.div
            className="space-y-4"
            initial="hidden"
            animate="visible"
            custom={2}
            variants={fadeUp}
          >
            <TasksWidget />
            <HabitsWidget />
          </motion.div>

          {/* Orta Sütun - Canlı Haberler + Pomodoro */}
          <motion.div
            className="space-y-4"
            initial="hidden"
            animate="visible"
            custom={3}
            variants={fadeUp}
          >
            <NewsWidget />
            <PomodoroWidget />
          </motion.div>

          {/* Sağ Sütun - Hava Durumu + Finans */}
          <motion.div
            className="space-y-4"
            initial="hidden"
            animate="visible"
            custom={4}
            variants={fadeUp}
          >
            <WeatherWidget />
            <FinanceWidget />
          </motion.div>
        </div>

        {/* Biliyor muydun? */}
        <motion.div
          initial="hidden"
          animate="visible"
          custom={5}
          variants={fadeUp}
        >
          <FactWidget />
        </motion.div>

        {/* Alt Grid - Projeler + Notlar */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <motion.div
            initial="hidden"
            animate="visible"
            custom={6}
            variants={fadeUp}
          >
            <ProjectsWidget />
          </motion.div>
          <motion.div
            initial="hidden"
            animate="visible"
            custom={7}
            variants={fadeUp}
          >
            <NotesWidget />
          </motion.div>
        </div>

        {/* Footer */}
        <motion.footer
          className="text-center py-8 text-xs text-[var(--muted-foreground)] border-t border-[var(--border)]"
          initial="hidden"
          animate="visible"
          custom={8}
          variants={fadeUp}
        >
          <p className="font-medium">
            Command Center v2.0 — Hayatını düzene sok, dünyayı takip et.
          </p>
          <p className="mt-1 opacity-60">
            Canlı Veriler: Open-Meteo · CoinGecko · Frankfurter · HackerNews · SpaceflightNews · GitHub · Wikipedia
          </p>
        </motion.footer>
      </main>
    </div>
  );
}
