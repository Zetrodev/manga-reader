"use client";
import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function MangaDetailPage() {
  const params = useParams();
  const mangaId = params?.id;

  const [manga, setManga] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchMangaDetails() {
      if (!mangaId) return;
      try {
        const docRef = doc(db, "mangas", mangaId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setManga({ id: docSnap.id, ...docSnap.data() });
        }
      } catch (error) {
        console.error("Manga detayları çekilirken hata:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchMangaDetails();
  }, [mangaId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#07090e] text-gray-100 flex items-center justify-center font-sans">
        <div className="flex items-center gap-3">
          <span className="w-3 h-3 rounded-full bg-red-600 animate-ping"></span>
          <span className="font-semibold tracking-wide">Yükleniyor...</span>
        </div>
      </div>
    );
  }

  if (!manga) {
    return (
      <div className="min-h-screen bg-[#07090e] text-gray-100 flex flex-col items-center justify-center p-8 font-sans">
        <div className="bg-[#121824] p-8 rounded-3xl border border-gray-800 text-center max-w-md w-full shadow-2xl">
          <h1 className="text-2xl font-bold text-red-500 mb-2">Manga Bulunamadı!</h1>
          <p className="text-sm text-gray-400 mb-6">Aradığınız içerik silinmiş veya taşınmış olabilir.</p>
          <Link href="/" className="inline-block bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-2xl font-bold text-sm transition shadow-lg shadow-red-600/30">
            Ana Sayfaya Dön
          </Link>
        </div>
      </div>
    );
  }

  const sortedChapters = manga.chapters ? [...manga.chapters].sort((a, b) => a.chapterNumber - b.chapterNumber) : [];

  return (
    <div className="min-h-screen bg-[#07090e] text-gray-100 p-6 md:p-10 max-w-5xl mx-auto font-sans selection:bg-red-600 selection:text-white">
      <Link href="/" className="inline-flex items-center gap-2 mb-8 bg-[#121824] border border-gray-800/80 px-4 py-2.5 rounded-2xl text-sm font-bold hover:border-gray-700 hover:bg-gray-800/50 transition text-gray-300">
        ← Ana Sayfaya Dön
      </Link>
      
      <div className="flex flex-col md:flex-row gap-8 bg-[#121824] p-8 md:p-10 rounded-3xl border border-gray-800/80 shadow-2xl mb-10">
        <img src={manga.coverImage} alt={manga.title} className="w-full md:w-56 h-80 object-cover rounded-2xl shadow-xl border border-gray-800" />
        <div className="flex flex-col justify-center">
          <h1 className="text-3xl md:text-4xl font-black text-white mb-3 tracking-tight">{manga.title}</h1>
          <p className="text-gray-400 text-sm mb-6 leading-relaxed">Aşağıdaki listeden okumak istediğiniz bölümü seçerek hemen okumaya başlayabilirsiniz.</p>
          <div className="inline-flex items-center gap-2 bg-[#07090e] border border-gray-800 px-4 py-2.5 rounded-2xl w-fit text-sm text-gray-300 font-bold">
            Toplam Bölüm: <span className="text-white">{sortedChapters.length}</span>
          </div>
        </div>
      </div>

      <h2 className="text-xl font-black mb-5 text-red-500 tracking-wide uppercase">Bölüm Listesi</h2>
      {sortedChapters.length === 0 ? (
        <div className="text-gray-400 bg-[#121824]/40 p-8 rounded-3xl border border-dashed border-gray-800 text-center text-sm font-medium">
          Bu mangaya henüz bölüm eklenmemiş.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {sortedChapters.map((ch) => (
            <Link 
              key={ch.chapterNumber} 
              href={`/manga/${manga.id}/${ch.chapterNumber}`}
              className="bg-[#121824] hover:bg-gray-800 border border-gray-800/80 hover:border-red-500/50 p-4 rounded-2xl text-center font-bold text-sm transition shadow-lg hover:-translate-y-1 text-gray-200"
            >
              Bölüm {ch.chapterNumber}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}