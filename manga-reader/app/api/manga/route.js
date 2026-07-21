import { NextResponse } from "next/server";
import { db } from "@/lib/firebase"; // Kendi firebase lib yoluna göre düzenleyebilirsin
import { collection, addDoc } from "firebase/firestore";

// Maksimum dosya boyutu veya timeout sorunlarını önlemek için Next.js config
export const maxDuration = 60; // 60 saniye timeout süresi

export async function POST(req) {
  try {
    const body = await req.json();
    const { title, coverImage, description } = body;

    if (!title) {
      return NextResponse.json({ error: "Manga başlığı zorunludur." }, { status: 400 });
    }

    // Firestore'a yeni manga kaydı ekleme
    const docRef = await addDoc(collection(db, "mangas"), {
      title,
      coverImage: coverImage || "",
      description: description || "",
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({ 
      success: true, 
      id: docRef.id, 
      message: "Manga başarıyla eklendi!" 
    });

  } catch (error) {
    console.error("API Manga Ekleme Hatası:", error);
    return NextResponse.json({ error: "Sunucu hatası: Manga eklenemedi." }, { status: 500 });
  }
}