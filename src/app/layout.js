import "./globals.css";
import ScrollToTop from "@/components/ui/ScrollToTop";
import NotifyHost from "@/components/ui/notify/NotifyHost";

export const metadata = {
  title: "صفحه اصلی - Get Coffee | فروشگاه اینترنتی قهوه ست",
  description: "Online coffee project with next.js v13",

  icons: {
    icon: "https://creazilla-store.fra1.digitaloceanspaces.com/cliparts/36190/coffee-logo-clipart-md.png",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="fa">
      <head>
        <link rel="preconnect" href="https://set-coffee.com" />
        <link
          rel="preload"
          href="/fonts/shabnam/Shabnam-Medium.woff"
          as="font"
          type="font/woff"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/shabnam/Shabnam-Bold.woff"
          as="font"
          type="font/woff"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        {children}
        <NotifyHost />
        <ScrollToTop />
      </body>
    </html>
  );
}
