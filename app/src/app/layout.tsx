import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/AuthContext";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "E-Gate Pass System",
  description: "Digitise the entire gate pass lifecycle — from student request to mentor approval to gatekeeper verification.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} font-sans`}>
      <body className="antialiased min-h-screen flex flex-col bg-background text-foreground">
        <AuthProvider>
          <div className="relative flex min-h-screen flex-col flex-1">
            {children}
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
