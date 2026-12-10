import type { Metadata } from "next";
import { Inter, Instrument_Serif, Bebas_Neue } from "next/font/google";
import "./globals.css";
import NavigationWrapper from "@/components/NavigationWrapper";
import { SettingsProvider } from "@/components/SettingsProvider";
import { getSettings } from "@/app/actions/settings";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-instrument-serif",
  display: "swap",
});

const bebasNeue = Bebas_Neue({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-bebas-neue",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Amaya | Propiedades de Lujo",
  description: "Encuentra tu próximo hogar con la mejor experiencia inmobiliaria.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Fetched once per render on the server and shared through context
  const settings = await getSettings();

  return (
    <html lang="es" className={`${inter.variable} ${instrumentSerif.variable} ${bebasNeue.variable} overflow-x-clip`}>
      <body className="relative w-full overflow-x-clip bg-canvas font-sans text-ink antialiased">
        <div className="relative flex min-h-screen w-full flex-col overflow-x-clip">
          <SettingsProvider settings={settings}>
            <NavigationWrapper>{children}</NavigationWrapper>
          </SettingsProvider>
        </div>
      </body>
    </html>
  );
}
