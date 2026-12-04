import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Al Mulhim — verified projects to build',
    short_name: 'Al Mulhim',
    description:
      'A trilingual directory of 12,660 verified projects with the team, budget and build plan for an MVP.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#1b1e23',
    theme_color: '#1b1e23',
    lang: 'ar',
    dir: 'rtl',
    categories: ['education', 'productivity', 'business'],
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'any'
      }
    ]
  };
}
