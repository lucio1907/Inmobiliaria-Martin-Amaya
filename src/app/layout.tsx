import type { Metadata } from "next";
import { Jost, Cormorant_Garamond, Bebas_Neue } from "next/font/google";
import "./globals.css";
import NavigationWrapper from "@/components/NavigationWrapper";
import { SettingsProvider } from "@/components/SettingsProvider";
import { getSettings } from "@/app/actions/settings";

// Typefaces taken from the brand banner: a classical serif like "JUAN MARTÍN AMAYA"
// for headings and a geometric sans like "INMOBILIARIA" for body text.
const jost = Jost({
  subsets: ["latin"],
  variable: "--font-jost",
  display: "swap",
});

// Only the sturdier weights: Cormorant's light weights look fragile on screens.
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-cormorant",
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
