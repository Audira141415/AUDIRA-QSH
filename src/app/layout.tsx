import type { Metadata, Viewport } from "next";
import { Amiri, Plus_Jakarta_Sans, Scheherazade_New } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/AppShell";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const scheherazade = Scheherazade_New({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-arabic",
  display: "swap",
});

const amiri = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-amiri",
  display: "swap",
});

export const metadata: Metadata = {
  title: "AUDIRA QSH — Al-Qur'an, Makna & Jadwal Sholat",
  description:
    "Aplikasi membaca Al-Qur'an, terjemahan & tafsir Kemenag RI, audio murottal, jadwal sholat akurat, kompas kiblat, dzikir harian, dan tasbih digital.",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-192.svg", type: "image/svg+xml" },
    ],
    apple: "/icons/icon-192.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#1B5E4B",
};

const THEME_INIT_SCRIPT = `
try {
  var raw = localStorage.getItem('audira-qsh-settings');
  if (raw) {
    var parsed = JSON.parse(raw);
    var t = parsed && parsed.state && parsed.state.theme;
    if (t === 'parchment' || t === 'sepia' || t === 'dark') {
      document.documentElement.setAttribute('data-theme', t);
    }
  }
} catch (e) {}
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      data-theme="parchment"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${scheherazade.variable} ${amiri.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
