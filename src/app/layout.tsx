import { Geist, Geist_Mono } from "next/font/google"
import { Toaster } from "react-hot-toast";
import "./globals.css"
import { ThemeProvider } from "@/src/components/theme-provider"
import { cn } from "@/src/lib/utils";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Chatbot from "../components/chatbot";

const geist = Geist({ subsets: ['latin'], variable: '--font-sans' })

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("antialiased", fontMono.variable, "font-sans", geist.variable)}
    >
      <body>
        <ThemeProvider>
          <Navbar></Navbar>
          {children}
          <Toaster></Toaster>
          <Chatbot></Chatbot>
          <Footer></Footer>
        </ThemeProvider>
      </body>
    </html>
  )
}
