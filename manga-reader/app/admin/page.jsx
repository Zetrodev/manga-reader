"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { db, storage } from "../../lib/firebase";
import { collection, getDocs, doc, updateDoc, arrayUnion, addDoc, deleteDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { useSession } from "next-auth/react";

export default function AdminPage() {
  const { data: session, status } = useSession();
  const [mangas, setMangas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedManga, setSelectedManga] = useState(null);
  
  // Form alanları
  const [chapterNumber, setChapterNumber] = useState("");
  const [imageFiles, setImageFiles] = useState([]); // Dosyalar
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  // Yeni manga & Düzenleme modu
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCoverImage, setNewCoverImage] = useState("");
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editTitleText, setEditTitleText] = useState("");

  useEffect(() => {
    if (session?.user?.isAdmin) {
      fetchMangas();
    } else if (status !== "loading") {
      setLoading(false);
    }
  }, [session, status]);

  async function fetchMangas() {
    try {
      const querySnapshot = await getDocs(collection(db, "mangas"));
      const list = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setMangas(list);
    } catch (error) {
      console.error("Mangalar yüklenirken hata:", error);
    } finally {
      setLoading(false);
    }
  }

  // Bölümleri Storage'a yükle ve URL'lerini al (Özel karakter/boşluk temizleme eklendi)
  const handleAddChapter = async (e) => {
    e.preventDefault();
    if (!selectedManga || !chapterNumber || imageFiles.length === 0) {
      setMessage("Lütfen bölüm numarası girin ve en az bir görsel seçin.");
      return;
    }

    setSubmitting(true);
    setMessage("Görseller Storage'a yükleniyor...");

    try {
      const pageUrls = [];
      for (let i = 0; i < imageFiles.length; i++) {
        const file = imageFiles[i];
        
        // Türkçe karakterleri ve boşlukları temizleyerek güvenli bir dosya adı yapıyoruz
        const safeFileName = file.name
          .toLowerCase()
          .replace(/ğ/g, "g")
          .replace(/ü/g, "u")
          .replace(/ş/g, "s")
          .replace(/ı/g, "i")
          .replace(/ö/g, "o")
          .replace(/ç/g, "c")
          .replace(/[^a-z0-9.]/g, "_");

        const uniqueName = `${Date.now()}_${i}_${safeFileName}`;
        const storageRef = ref(storage, `mangas/${selectedManga.id}/ch_${chapterNumber}/${uniqueName}`);
        
        const snapshot = await uploadBytes(storageRef, file);
        const downloadURL = await getDownloadURL(snapshot.ref);
        pageUrls.push(downloadURL);
      }

      setMessage("Veritabanına kaydediliyor...");
      const mangaRef = doc(db, "mangas", selectedManga.id);
      const newChapter = {
        chapterNumber: Number(chapterNumber),
        pages: pageUrls,
      };

      await updateDoc(mangaRef, {
        chapters: arrayUnion(newChapter)
      });

      setMessage("Bölüm ve görseller başarıyla eklendi!");
      setChapterNumber("");
      setImageFiles([]);
      
      // Listeyi ve seçili mangayı güncelle
      await fetchMangas();
      const querySnapshot = await getDocs(collection(db, "mangas"));
      const current = querySnapshot.docs.find(d => d.id === selectedManga.id);
      if (current) setSelectedManga({ id: current.id, ...current.data() });

    } catch (error) {
      console.error("Yükleme hatası:", error);
      setMessage("Görseller yüklenirken bir hata oluştu: " + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateManga = async (e) => {
    e.preventDefault();
    if (!newTitle || !newCoverImage) return;

    setSubmitting(true);
    try {
      await addDoc(collection(db, "mangas"), {
        title: newTitle,
        coverImage: newCoverImage,
        chapters: [],
        createdAt: new Date(),
      });
      setMessage("Manga başarıyla oluşturuldu!");
      setNewTitle("");
      setNewCoverImage("");
      setIsAddingNew(false);
      fetchMangas();
    } catch (error) {
      console.error("Manga oluşturulamadı:", error);
      setMessage("Hata oluştu.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteManga = async (mangaId) => {
    if (!confirm("Bu mangayı ve içindeki her şeyi silmek istediğine emin misin?")) return;
    try {
      await deleteDoc(doc(db, "mangas", mangaId));
      setMessage("Manga silindi.");
      setSelectedManga(null);
      fetchMangas();
    } catch (error) {
      console.error("Silme hatası:", error);
    }
  };

  const handleUpdateTitle = async () => {
    if (!editTitleText) return;
    try {
      const mangaRef = doc(db, "mangas", selectedManga.id);
      await updateDoc(mangaRef, { title: editTitleText });
      setSelectedManga({ ...selectedManga, title: editTitleText });
      setIsEditingTitle(false);
      setMessage("Manga ismi güncellendi.");
      fetchMangas();
    } catch (error) {
      console.error("Güncelleme hatası:", error);
    }
  };

  const handleDeleteChapter = async (targetChapterNum) => {
    if (!confirm(`Bölüm ${targetChapterNum} silinsin mi?`)) return;
    try {
      const updatedChapters = selectedManga.chapters.filter(ch => ch.chapterNumber !== targetChapterNum);
      const mangaRef = doc(db, "mangas", selectedManga.id);
      await updateDoc(mangaRef, { chapters: updatedChapters });
      
      setSelectedManga({ ...selectedManga, chapters: updatedChapters });
      setMessage("Bölüm başarıyla silindi.");
      fetchMangas();
    } catch (error) {
      console.error("Bölüm silinemedi:", error);
    }
  };

  // Oturum yükleniyorsa
  if (status === "loading") {
    return <div className="min-h-screen bg-[#07090e] text-gray-400 flex items-center justify-center font-sans">Yükleniyor...</div>;
  }

  // Eğer kullanıcı giriş yapmamışsa veya admin değilse içeriği gösterme
  if (!session || !session.user?.isAdmin) {
    return (
      <div className="min-h-screen bg-[#07090e] text-gray-100 flex flex-col items-center justify-center p-6 font-sans">
        <div className="bg-[#121824] border border-red-500/20 p-8 rounded-3xl text-center max-w-md shadow-2xl space-y-4">
          <h1 className="text-xl font-black text-red-500">Erişim Engellendi</h1>
          <p className="text-sm text-gray-400">Bu sayfayı görüntüleme yetkiniz bulunmamaktadır.</p>
          <Link href="/" className="inline-block bg-gray-800 hover:bg-gray-700 text-white px-5 py-2.5 rounded-2xl text-xs font-bold transition">
            Ana Sayfaya Dön
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#07090e] text-gray-100 flex flex-col font-sans selection:bg-red-600 selection:text-white">
      <header className="border-b border-gray-800/80 bg-[#07090e]/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link href="/" className="text-sm font-bold text-gray-400 hover:text-white transition flex items-center gap-2">
            ← Ana Sayfaya Dön
          </Link>
          <span className="font-extrabold text-red-500 text-sm tracking-wide">YÖNETİCİ PANELİ</span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-12 flex-1 w-full">
        {message && (
          <div className={`p-4 rounded-2xl text-sm mb-6 font-bold border ${message.includes("başarı") || message.includes("eklendi") ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-red-500/10 text-red-400 border-red-500/20"}`}>
            {message}
          </div>
        )}

        {!selectedManga ? (
          <div>
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-2xl font-black text-white">Manga Listesi</h1>
              <button 
                onClick={() => setIsAddingNew(!isAddingNew)}
                className="bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 rounded-2xl text-xs font-bold transition shadow-lg shadow-red-600/30"
              >
                {isAddingNew ? "Listeye Dön" : "+ Yeni Manga Ekle"}
              </button>
            </div>

            {isAddingNew && (
              <div className="bg-[#121824] p-8 rounded-3xl border border-gray-800/80 shadow-2xl mb-8">
                <h2 className="text-lg font-bold mb-6 text-white">Yeni Manga Kartı</h2>
                <form onSubmit={handleCreateManga} className="space-y-5">
                  <div>
                    <label className="block text-xs font-bold text-gray-400 mb-2 uppercase">Manga Adı</label>
                    <input type="text" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} required className="w-full bg-[#07090e] border border-gray-800 rounded-2xl px-4 py-3 text-sm text-gray-200 focus:outline-none focus:border-red-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 mb-2 uppercase">Kapak Resmi URL</label>
                    <input type="url" value={newCoverImage} onChange={(e) => setNewCoverImage(e.target.value)} required className="w-full bg-[#07090e] border border-gray-800 rounded-2xl px-4 py-3 text-sm text-gray-200 focus:outline-none focus:border-red-500" />
                  </div>
                  <button type="submit" disabled={submitting} className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-2xl text-sm transition">Kaydet</button>
                </form>
              </div>
            )}

            {loading ? <div className="text-center py-20 text-gray-500">Yükleniyor...</div> : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {mangas.map((manga) => (
                  <div key={manga.id} className="bg-[#121824] p-5 rounded-3xl border border-gray-800/80 flex items-center justify-between gap-4 shadow-xl">
                    <div className="flex items-center gap-4">
                      <img src={manga.coverImage} alt={manga.title} className="w-16 h-20 object-cover rounded-xl border border-gray-800" />
                      <div>
                        <h3 className="font-bold text-sm text-white mb-1">{manga.title}</h3>
                        <p className="text-xs text-gray-400">Bölüm: <span className="text-red-400 font-bold">{manga.chapters ? manga.chapters.length : 0}</span></p>
                      </div>
                    </div>
                    <button onClick={() => setSelectedManga(manga)} className="bg-gray-800 hover:bg-red-600 text-gray-200 hover:text-white px-4 py-2.5 rounded-xl text-xs font-bold transition">Yönet</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="bg-[#121824] p-8 md:p-10 rounded-3xl border border-gray-800/80 shadow-2xl space-y-8">
            <div className="flex justify-between items-center pb-6 border-b border-gray-800">
              <div>
                <span className="text-xs text-red-500 font-bold uppercase tracking-wider">Manga Yönetimi</span>
                {isEditingTitle ? (
                  <div className="flex gap-2 mt-2">
                    <input type="text" value={editTitleText} onChange={(e) => setEditTitleText(e.target.value)} className="bg-[#07090e] border border-gray-800 px-3 py-1.5 rounded-xl text-sm text-white" />
                    <button onClick={handleUpdateTitle} className="bg-emerald-600 text-white px-3 py-1.5 rounded-xl text-xs font-bold">Kaydet</button>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <h2 className="text-2xl font-black text-white">{selectedManga.title}</h2>
                    <button onClick={() => { setIsEditingTitle(true); setEditTitleText(selectedManga.title); }} className="text-xs text-gray-400 hover:text-white underline">Düzenle</button>
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleDeleteManga(selectedManga.id)} className="bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white px-3 py-2 rounded-xl text-xs font-bold transition border border-red-500/20">Mangayı Sil</button>
                <button onClick={() => { setSelectedManga(null); setImageFiles([]); }} className="bg-gray-800 text-gray-300 px-4 py-2 rounded-xl text-xs font-bold">← Geri</button>
              </div>
            </div>

            {/* Bölüm Ekleme Formu */}
            <form onSubmit={handleAddChapter} className="space-y-5 bg-[#07090e] p-6 rounded-2xl border border-gray-800">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Yeni Bölüm Yükle</h3>
              <div>
                <label className="block text-xs font-bold text-gray-400 mb-2">Bölüm Numarası</label>
                <input type="number" value={chapterNumber} onChange={(e) => setChapterNumber(e.target.value)} required className="w-full bg-[#121824] border border-gray-800 rounded-xl px-4 py-3 text-sm text-gray-200 focus:outline-none focus:border-red-500" placeholder="Örn: 1" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 mb-2">Manga Sayfaları (Bilgisayardan Çoklu Seçim)</label>
                <input type="file" multiple accept="image/*" onChange={(e) => setImageFiles(Array.from(e.target.files))} className="w-full bg-[#121824] border border-gray-800 rounded-xl p-3 text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-red-600 file:text-white cursor-pointer" />
              </div>
              {imageFiles.length > 0 && <p className="text-xs text-emerald-400 font-bold">{imageFiles.length} görsel seçildi.</p>}
              <button type="submit" disabled={submitting} className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3.5 rounded-xl text-sm transition shadow-lg shadow-red-600/30">
                {submitting ? "Storage'a Yükleniyor..." : "Bölümü Yayınla"}
              </button>
            </form>

            {/* Mevcut Bölümleri Listele ve Sil */}
            <div>
              <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">Mevcut Bölümler</h3>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {selectedManga.chapters && selectedManga.chapters.sort((a,b)=>a.chapterNumber-b.chapterNumber).map(ch => (
                  <div key={ch.chapterNumber} className="flex justify-between items-center bg-[#07090e] p-3 rounded-xl border border-gray-800">
                    <span className="text-xs font-bold text-gray-200">Bölüm {ch.chapterNumber} ({ch.pages.length} Sayfa)</span>
                    <button onClick={() => handleDeleteChapter(ch.chapterNumber)} className="text-xs text-red-500 hover:underline font-bold">Sil</button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}