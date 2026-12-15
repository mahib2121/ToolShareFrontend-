import type { Metadata } from "next";
import { Archivo, Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

// Display face: a sturdy grotesque with the feel of hardware catalogs.
const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["600", "700", "800"],
});

export const metadata: Metadata = {
  title: {
    default: "ToolShare",
    template: "%s | ToolShare",
  },
  description:
    "ToolShare is a community-powered platform for borrowing, lending, and sharing tools.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={cn("h-full", "antialiased", inter.variable, archivo.variable, "font-sans")}
    >
      <body className="flex min-h-full flex-col bg-[#F3EFE7] text-[#211F1C]">
        {children}
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}