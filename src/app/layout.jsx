import './globals.css'

export const metadata = {
  title: 'DSA Tracker',
  description: 'Track your Data Structures and Algorithms progress',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-gray-900 text-white min-h-screen">
        {children}
      </body>
    </html>
  )
}