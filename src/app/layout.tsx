import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "תרגול מיומנויות שיח",
  description: "פלטפורמה לתרגול מיומנויות תקשורת טיפולית לסטודנטים לעבודה סוציאלית",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="he" dir="rtl" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
