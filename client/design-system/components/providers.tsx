"use client"
import { ThemeProvider } from "@mui/material";
import { QueryClientProvider, QueryClient } from "@tanstack/react-query";
import { theme } from "../theme/theme";
import { useLocale } from "next-intl";

import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import rtlPlugin from "stylis-plugin-rtl";
import { prefixer } from "stylis";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

export const queryClient = new QueryClient({
   defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
})
// Official MUI App Router cache: collects SSR styles into <head> (rendering them inline
// caused hydration errors). Only the RTL cache mirrors CSS; LTR must not be flipped.
const rtlCacheOptions = { key: "muirtl", stylisPlugins: [prefixer, rtlPlugin] };
const ltrCacheOptions = { key: "muiltr", stylisPlugins: [prefixer] };

function Providers({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = useLocale()
  const pathname = usePathname();

  const dir = locale === "ar" ? "rtl" : "ltr"
  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, [pathname]);
  
  return (
    <QueryClientProvider client={queryClient}>
      <AppRouterCacheProvider key={dir} options={dir === "rtl" ? rtlCacheOptions : ltrCacheOptions}>
        <ThemeProvider theme={{ ...theme, direction: dir }}>
          <html
            dir={dir}
            lang={locale}

            className=''>

            {children}
          </html>
        </ThemeProvider>
      </AppRouterCacheProvider>
    </QueryClientProvider >
  )
}

export default Providers
