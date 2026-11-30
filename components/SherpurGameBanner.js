// হোমপেজে "চিনো শেরপুর" গেমের ছোট কার্ড
export default function SherpurGameBanner() {
  return (
    <section className="px-4 pt-4">
      <a
        href="/chinosherpur-game"
        className="flex items-center gap-4 bg-white rounded-2xl border border-ink/10 p-4 shadow-sm hover:shadow-md transition-shadow"
      >
        <span className="text-4xl flex-shrink-0" aria-hidden="true">🎮</span>
        <span className="min-w-0 flex-1">
          <span className="block text-base font-bold text-green-dark">চিনো শেরপুর</span>
          <span className="block text-sm text-ink/60 mt-0.5 leading-snug">
            কুইজ খেলে শেরপুরের ইতিহাস ও ঐতিহ্য জানুন।
          </span>
        </span>
        <span className="text-green text-2xl flex-shrink-0" aria-hidden="true">›</span>
      </a>
    </section>
  );
}
