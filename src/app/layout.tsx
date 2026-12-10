import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import NavigationWrapper from "@/components/NavigationWrapper";
import { SettingsProvider } from "@/components/SettingsProvider";
import { getSettings } from "@/app/actions/settings";

// Fonts are self-hosted (latin subset, woff2) so builds never depend on downloading them
// from Google Fonts. Licenses: src/app/fonts/licenses (SIL Open Font License 1.1).
//
// Typefaces taken from the brand banner: a classical serif like "JUAN MARTÍN AMAYA"
// for headings and a geometric sans like "INMOBILIARIA" for body text.
const jost = localFont({
  src: "./fonts/Jost-latin.woff2",
  weight: "100 900",
  variable: "--font-jost",
  display: "swap",
});

// Variable file; the declared range keeps only the sturdier weights, since
// Cormorant's light weights look fragile on screens (lighter requests resolve to 500).
const cormorant = localFont({
  src: "./fonts/CormorantGaramond-latin.woff2",
  weight: "500 600",
  variable: "--font-cormorant",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

const bebasNeue = localFont({
  src: "./fonts/BebasNeue-latin.woff2",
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
    <html lang="es" className={`${jost.variable} ${cormorant.variable} ${bebasNeue.variable} overflow-x-clip`}>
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
