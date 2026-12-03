import '@fontsource-variable/inter'
import './globals.css'
import { themeScript } from '@/lib/themeScript'
import StoreProvider from '@/store/StoreProvider'
import Shell from '@/components/Shell'

export const metadata = {
  title: { default: 'Shop | Lumen Market', template: '%s | Lumen Market' },
  description: 'Lumen Market: an accessible, responsive storefront with product filters, cart and checkout.',
  icons: { icon: '/favicon.svg' },
}

export const viewport = {
  themeColor: '#0f766e',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript('store:theme') }} />
      </head>
      <body>
        <StoreProvider>
          <Shell>{children}</Shell>
        </StoreProvider>
      </body>
    </html>
  )
}
