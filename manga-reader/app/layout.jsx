import "./globals.css";
import ClientLayout from "./ClientLayout";

export const metadata = {
  title: "Manga Reader",
  description: "LaikTsk Manga Edit",
};

export default function RootLayout({ children }) {
  return (
    <html lang="tr">
      <body className="bg-[#0b0f19] text-gray-100 min-h-screen antialiased">
        <ClientLayout>
          {children}
        </ClientLayout>
      </body>
    </html>
  );
}