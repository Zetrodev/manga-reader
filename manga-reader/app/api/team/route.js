import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function GET() {
  try {
    const filePath = path.join(process.cwd(), "public", "team.json");
    
    if (fs.existsSync(filePath)) {
      const fileData = fs.readFileSync(filePath, "utf-8");
      const teamData = JSON.parse(fileData);
      return NextResponse.json(teamData);
    }

    return NextResponse.json([
      { name: "LaikTsk", role: "Kurucu / Geliştirici", avatar: "https://github.com/shadcn.png", desc: "Proje Yöneticisi & Geliştirici", priority: 1 }
    ]);
  } catch (error) {
    return NextResponse.json({ error: "Ekip verileri okunamadı." }, { status: 500 });
  }
}