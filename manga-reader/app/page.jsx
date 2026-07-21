"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { db } from "../lib/firebase";
import { collection, getDocs } from "firebase/firestore";
import { signIn, signOut, useSession } from "next-auth/react";

export default function Home() {
  const { data: session } = useSession();
  const [mangas, setMangas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchMangas() {
      try {
        const querySnapshot = await getDocs(collection(db, "mangas"));
        setMangas(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (error) {
        console.error("Mangalar yüklenirken hata:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchMangas();
  }, []);

  return (
    <div className="min-h-screen bg-[#0b0f19] text-gray-100 flex flex-col font-sans">
      {/* Navbar */}
      <header className="sticky top-0 z-50 bg-[#0b0f19]/90 backdrop-blur-md border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-red-600 to-rose-500 flex items-center justify-center font-bold text-white shadow-lg shadow-red-600/30 group-hover:scale-105 transition">
              M
            </div>
            <span className="text-xl font-black tracking-wider text-white">
              Manga<span className="text-red-500">Reader</span>
            </span>
          </Link>

          {/* Orta Menü / Linkler */}
          <nav className="hidden md:flex items-center gap-6">
            <Link href="/" className="text-xs font-semibold text-gray-300 hover:text-white transition">
              Ana Sayfa
            </Link>
            <Link href="/ekip" className="text-xs font-semibold text-gray-300 hover:text-red-400 transition">
              Ekibimiz
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            {!session ? (
              <button 
                onClick={() => signIn("discord")} 
                className="bg-[#5865F2] hover:bg-[#4752C4] text-white px-4 py-2 rounded-xl text-sm font-semibold transition shadow-md shadow-[#5865F2]/20"
              >
                Discord ile Giriş Yap
              </button>
            ) : (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 bg-[#131825] border border-gray-800 px-3 py-1.5 rounded-xl">
                  {session?.user?.image && (
                    <img src={session.user.image} alt="Avatar" className="w-5 h-5 rounded-full" />
                  )}
                  <span className="text-xs text-gray-300 font-medium">
                    {session?.user?.name || "Kullanıcı"}
                  </span>
                </div>

                {/* Sadece admin yetkisi olan kullanıcılar bu butonu görebilir */}
                {session?.user?.isAdmin && (
                  <Link 
                    href="/admin" 
                    className="bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white border border-red-500/30 px-3.5 py-1.5 rounded-xl text-xs font-bold transition"
                  >
                    Admin Paneli
                  </Link>
                )}

                <button 
                  onClick={() => signOut()} 
                  className="bg-[#131825] hover:bg-gray-800 text-gray-400 hover:text-white px-3 py-1.5 rounded-xl text-xs border border-gray-800 transition"
                >
                  Çıkış
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-10 flex-1 w-full">
        <div className="mb-10 bg-gradient-to-r from-red-600/10 via-[#131825]/40 to-transparent p-8 rounded-3xl border border-gray-800">
          <h1 className="text-3xl font-extrabold text-white tracking-tight mb-2">
            LaikTsk Manga Editleme Yardımcı Sitesi
          </h1>
          <p className="text-sm text-gray-400 max-w-xl">
            LaikTsk tarafından editlediği mangaları kontrol edebilmek için yapılmıştır.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="bg-[#131825]/40 rounded-2xl h-72 animate-pulse border border-gray-800"></div>
            ))}
          </div>
        ) : mangas.length === 0 ? (
          <div className="text-center py-24 bg-[#131825]/30 rounded-3xl border border-dashed border-gray-800">
            <p className="text-gray-300 font-medium">Henüz manga eklenmemiş.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {mangas.map((manga) => (
              <Link 
                key={manga.id} 
                href={`/manga/${manga.id}`} 
                className="group bg-[#131825] rounded-2xl overflow-hidden border border-gray-800 hover:border-red-500/50 transition-all flex flex-col shadow-xl hover:-translate-y-1.5"
              >
                <div className="w-full h-72 bg-[#090d16] overflow-hidden">
                  <img 
                    src={manga?.coverImage || manga?.image || "https://github.com/shadcn.png"} 
                    alt={manga?.title || manga?.name || "Manga"} 
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500" 
                  />
                </div>
                <div className="p-3.5 flex items-center bg-[#131825]">
                  <h2 className="font-semibold text-sm text-gray-200 group-hover:text-red-400 transition truncate">
                    {manga?.title || manga?.name || "İsimsiz Manga"}
                  </h2>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}