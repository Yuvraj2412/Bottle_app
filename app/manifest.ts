import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Bottle — Catch a Story, Set It Free',
    short_name: 'Bottle',
    description: 'Anonymous message-in-a-bottle ocean & free weekly Indie Music and Short Film Fest.',
    start_url: '/',
    display: 'standalone',
    background_color: '#08182C',
    theme_color: '#3A8F85',
    icons: [
      {
        src: '/images/bottle-logo.png',
        sizes: '512x512',
        type: 'image/png',
      },
      {
        src: '/favicon.ico',
        sizes: 'any',
        type: 'image/x-icon',
      },
    ],
  }
}
