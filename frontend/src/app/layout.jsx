import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { LayoutProvider } from "@/components/layout-provider.jsx";
import { ReduxProvider } from "@/lib/redux/provider";

export const metadata = {
  title: "LegalMate AI Assistant",
  description: "Your AI-powered legal assistant for Indian law.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body antialiased" suppressHydrationWarning>
        <ReduxProvider>
          <LayoutProvider>{children}</LayoutProvider>
          <Toaster />
        </ReduxProvider>
      </body>
    </html>
  );
}
