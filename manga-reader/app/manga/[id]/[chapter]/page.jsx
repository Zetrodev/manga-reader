"use client";
import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function MangaReaderPage() {
  const params = useParams();
  const mangaId = params?.id;
  const chapterNum = Number(params?.chapter);

  const [manga, setManga] = useState(null);
  const [loading, setLoading] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);

  // Kaydırma yüzdesini hesapla (Progress Bar için)
  useEffect(() => {
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const currentScroll = window.scrollY;
      setScrollProgress((currentScroll / totalScroll) * 100);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    async function fetchMangaDetails() {
      if (!mangaId) return;
      try {
        const docRef = doc(db, "mangas", mangaId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const mangaData = { id: docSnap.id, ...docSnap.data() };
          setManga(mangaData);

          // Kullanıcının kaldığı yeri localStorage'a kaydet
          localStorage.setItem(`manga_progress_${mangaId}`, JSON.stringify({
            chapterNumber: chapterNum,
            title: mangaData.title
          }));
        }
      } catch (error) {
        console.error("Hata:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchMangaDetails();
  }, [mangaId, chapterNum]);

  if (loading) return <div className="min-h-screen bg-black text-white flex items-center justify-center">Yükleniyor...</div>;
  if (!manga) return <div className="min-h-screen bg-black text-white flex items-center justify-center">Manga bulunamadı.</div>;

  const sortedChapters = manga.chapters ? [...manga.chapters].sort((a, b) => a.chapterNumber - b.chapterNumber) : [];
  const currentIndex = sortedChapters.findIndex(ch => Number(ch.chapterNumber) === chapterNum);
  const currentChapter = sortedChapters[currentIndex];

  if (!currentChapter) return <div className="min-h-screen bg-black text-white flex items-center justify-center">Bölüm bulunamadı.</div>;

  const prevChapter = currentIndex > 0 ? sortedChapters[currentIndex - 1] : null;
  const nextChapter = currentIndex < sortedChapters.length - 1 ? sortedChapters[currentIndex + 1] : null;

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center font-sans">
      {/* Okuma İlerleme Çubuğu */}
      <div className="fixed top-0 left-0 h-1 bg-red-600 z-50 transition-all duration-100" style={{ width: `${scrollProgress}%` }}></div>

      {/* Üst Navigasyon Çubuğu */}
      <div className="w-full bg-[#07090e]/90 backdrop-blur-md border-b border-gray-800/80 py-4 px-6 md:px-10 flex justify-between items-center sticky top-0 z-40">
        <Link href={`/manga/${manga.id}`} className="text-xs md:text-sm bg-[#121824] border border-gray-800 px-4 py-2.5 rounded-xl hover:bg-gray-800 transition font-bold text-gray-300">
          ← Bölüm Listesi
        </Link>
        <span className="font-bold text-xs md:text-sm text-gray-200 truncate max-w-xs md:max-w-md">
          {manga.title} <span className="text-red-500 mx-1.5">•</span> Bölüm {currentChapter.chapterNumber}
        </span>
        <div className="flex gap-2">
          {prevChapter && (
            <Link href={`/manga/${manga.id}/${prevChapter.chapterNumber}`} className="bg-gray-800 hover:bg-gray-700 px-3 py-2 rounded-xl text-xs font-bold transition">← Önceki</Link>
          )}
          {nextChapter && (
            <Link href={`/manga/${manga.id}/${nextChapter.chapterNumber}`} className="bg-red-600 hover:bg-red-700 px-3 py-2 rounded-xl text-xs font-bold transition">Sonraki →</Link>
          )}
        </div>
      </div>

      {/* Manga Sayfaları */}
      <div className="flex flex-col items-center w-full max-w-3xl my-0 gap-0">
        {currentChapter.pages && currentChapter.pages.map((pageUrl, index) => (
          <img key={index} src={pageUrl} alt={`Sayfa ${index + 1}`} className="w-full h-auto block select-none shadow-2xl" loading="lazy" />
        ))}
      </div>

      {/* Alt Navigasyon ve Bölüm Değiştirme Butonları */}
      <div className="w-full py-12 bg-[#07090e] border-t border-gray-800/80 flex justify-center items-center gap-4 px-6">
        {prevChapter && (
          <Link href={`/manga/${manga.id}/${prevChapter.chapterNumber}`} className="bg-[#121824] hover:bg-gray-800 border border-gray-800 px-6 py-3.5 rounded-2xl font-bold text-sm transition">
            ← Önceki Bölüm
          </Link>
        )}
        <Link href={`/manga/${manga.id}`} className="bg-[#121824] hover:bg-gray-800 border border-gray-800 px-6 py-3.5 rounded-2xl font-bold text-sm transition">
          Bölüm Listesi
        </Link>
        {nextChapter && (
          <Link href={`/manga/${manga.id}/${nextChapter.chapterNumber}`} className="bg-red-600 hover:bg-red-700 px-6 py-3.5 rounded-2xl font-bold text-sm transition shadow-lg shadow-red-600/30">
            Sonraki Bölüm →
          </Link>
        )}
      </div>
    </div>
  );
}