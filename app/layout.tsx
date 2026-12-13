import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { getSiteUrl } from "@/lib/site";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Nikhil Sahu | Software Developer & Full Stack Engineer | NIT Agartala",
  description: "Nikhil Sahu is an engineering student at NIT Agartala with software development internship experience at NIC, full-stack projects, and strong algorithmic problem-solving skills.",
  openGraph: {
    title: "Nikhil Sahu · Software Developer",
    description: "Software developer, full-stack builder, and problem solver at NIT Agartala.",
    type: "website",
    images: ["/og-card.svg"],
  },
  twitter: { card: "summary_large_image", title: "Nikhil Sahu · Software Developer", images: ["/og-card.svg"] },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><body><ThemeProvider>{children}</ThemeProvider></body></html>;
}
