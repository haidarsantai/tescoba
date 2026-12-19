import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AgrilincProvider } from "@/context/AgrilincContext";
import { AuthProvider } from "@/context/AuthContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AgriBotWidget } from "@/components/AgriBotWidget";

const inter = Inter({ variable: "--font-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "AGRILINC — Agricultural Residue Marketplace",
  description: "Connecting farmers and industries through verified agricultural residue supply.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <AuthProvider>
          <AgrilincProvider>
            <Navbar />
            <main>{children}</main>
            <Footer />
            <AgriBotWidget />
          </AgrilincProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
