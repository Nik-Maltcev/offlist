import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'Post Radar — вакансии между строк', description: 'Находите публикации LinkedIn о найме по любой профессии.' };
export default function Layout({children}: Readonly<{children: React.ReactNode}>) { return <html lang="ru"><body>{children}</body></html>; }
