"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function TeamPage() {
  const [teamMembers, setTeamMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Bot kapalıyken veya hata durumunda gösterilecek yedek (statik) ekip listesi
  const fallbackTeam = [
    {
      name: "LaikTsk",
      role: "Kurucu / Geliştirici",
      avatar: "https://github.com/shadcn.png",
      desc: "Proje Yöneticisi & Geliştirici"
    },
    {
      name: "Çevirmen Üye",
      role: "Çevirmen",
      avatar: "https://github.com/shadcn.png",
      desc: "Japonca / İngilizce Çevirmen"
    },
    {
      name: "Editör Üye",
      role: "Editör",
      avatar: "https://github.com/shadcn.png",
      desc: "Balon Temizleme & Typesetting"
    }
  ];

  useEffect(() => {
    fetch("/api/team")
      .then((res) => res.json())
      .then((data) => {
        // Eğer API'den geçerli ve dolu bir dizi gelirse onu kullan, gelmezse yedek listeyi kullan
        if (Array.isArray(data) && data.length > 0) {
          setTeamMembers(data);
        } else {
          setTeamMembers(fallbackTeam);
        }
        setLoading(false);
      })
      .catch(() => {
        // Hata durumunda (bot kapalıysa vb.) direkt yedek listeye geçiş yap
        setTeamMembers(fallbackTeam);
        setLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen bg-[#0b0f19] text-gray-100 flex flex-col font-sans">
      {/* Navbar */}
      <header className="sticky top-0 z-50 bg-[#0b0f19]/90 backdrop-blur-md border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="text-sm font-bold text-gray-400 hover:text-white transition flex items-center gap-2">
            ← Ana Sayfaya Dön
          </Link>
          <span className="text-xl font-black tracking-wider text-white">
            Fansub<span className="text-red-500">Künye</span>
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-6 py-12 flex-1 w-full">
        <div className="mb-10 text-center">
          <h1 className="text-3xl font-extrabold text-white tracking-tight mb-2">
            Bizim Kadro
          </h1>
          <p className="text-sm text-gray-400 max-w-lg mx-auto">
            Bu serilerin sizlere ulaşmasını sağlayan fedakar çeviri ve edit ekibimizle tanışın.
          </p>
        </div>

        {loading ? (
          <div className="text-center py-20 text-gray-500 text-sm animate-pulse">
            Ekip bilgileri yükleniyor...
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {teamMembers.map((member, index) => (
              <div key={index} className="bg-[#131825] border border-gray-800 p-6 rounded-3xl flex flex-col items-center text-center shadow-xl hover:border-red-500/50 transition">
                <img src={member.avatar} alt={member.name} className="w-20 h-20 rounded-2xl object-cover mb-4 border-2 border-red-500/30 shadow-md" />
                <h3 className="font-bold text-lg text-white mb-1">{member.name}</h3>
                <span className="text-xs bg-red-600/20 text-red-400 border border-red-500/30 px-3 py-1 rounded-full font-semibold mb-3">
                  {member.role}
                </span>
                <p className="text-xs text-gray-400">{member.desc}</p>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}