import { Client, GatewayIntentBits, Events, EmbedBuilder } from "discord.js";
import fs from "fs";
import path from "path";
import dotenv from "dotenv";

dotenv.config();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
  ],
});
// Doğru olan:
const TOKEN = process.env.DISCORD_BOT_TOKEN;
const GUILD_ID = process.env.DISCORD_GUILD_ID;
const ANNOUNCE_CHANNEL_ID = process.env.DISCORD_ANNOUNCE_CHANNEL_ID; // Duyurunun atılacağı kanal ID'si

// Detaylı Duyuru Gönderme Fonksiyonu
async function sendDetailedAnnouncement(mangaData, chapterData = null) {
  try {
    const guild = await client.guilds.fetch(GUILD_ID).catch(() => null);
    if (!guild) return;

    const channel = await guild.channels.fetch(ANNOUNCE_CHANNEL_ID).catch(() => null);
    if (!channel) {
      console.log("[Bot] Duyuru kanalı bulunamadı! Lütfen DISCORD_ANNOUNCE_CHANNEL_ID değerini kontrol et.");
      return;
    }

    const isChapter = !!chapterData;

    // Discord Embed (Gelişmiş Kart Tasarımı)
    const embed = new EmbedBuilder()
      .setColor(0xff0000) // Kırmızı tema
      .setTitle(isChapter ? `📖 Yeni Bölüm Çıktı: ${mangaData.title}` : `🚀 Yeni Seri Eklendi: ${mangaData.title}`)
      .setDescription(
        isChapter 
          ? `**${mangaData.title}** serisinin **${chapterData.chapterNumber}. Bölüm**ü sitemizde yayına girdi. Keyifli okumalar dileriz!` 
          : `Ekibimiz yeni bir serinin çevirisine başladı: **${mangaData.title}**!`
      )
      .addFields(
        { name: "🏷️ Seri Adı", value: mangaData.title || "Bilinmiyor", inline: true },
        isChapter 
          ? { name: "📄 Yayınlanan Bölüm", value: `${chapterData.chapterNumber}. Bölüm`, inline: true }
          : { name: "✍️ Hazırlayan Ekip", value: "LaikTsk Ekibi", inline: true },
        { 
          name: "🌐 Okumak İçin", 
          value: `[Hemen Okumaya Başla](http://localhost:3000/manga/${mangaData.id})`, 
          inline: false 
        }
      )
      .setThumbnail(mangaData.coverImage || "https://github.com/shadcn.png")
      .setImage(mangaData.coverImage || null)
      .setFooter({ 
        text: "LaikTsk Manga Reader Bot Sistemi", 
        iconURL: client.user.displayAvatarURL() 
      })
      .setTimestamp();

    // Mesajı kanala gönder (@everyone etiketli)
    await channel.send({
      content: "@everyone Yeni bir gelişme var, göz atmayı unutmayın! 🔔",
      embeds: [embed],
    });

    console.log("[Bot] Detaylı duyuru başarıyla kanala gönderildi.");
  } catch (error) {
    console.error("[Bot] Duyuru gönderilirken hata oluştu:", error);
  }
}

client.once(Events.ClientReady, async (c) => {
  console.log(`[Bot] ${c.user.tag} olarak giriş yapıldı! Bot üzerinden duyuru sistemi aktif.`);
});


client.login(TOKEN);