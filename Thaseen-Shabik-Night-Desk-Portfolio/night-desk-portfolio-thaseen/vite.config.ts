import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { profile, site, about, skills, experience } from './src/data.ts'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

const base = site.url.replace(/\/+$/, '')

// structured data (schema.org Person) that Google, Bing and AI search engines read
const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  '@id': base + '/#person',
  name: profile.name,
  alternateName: site.aliases,
  url: base + '/',
  image: {
    '@type': 'ImageObject',
    '@id': base + '/#face',
    url: base + '/images/profile.png',
    contentUrl: base + '/images/profile.png',
    width: 800,
    height: 800,
    caption: profile.name + ' (' + site.aliases.slice(0, 2).join(', ') + ')',
  },
  thumbnailUrl: base + '/images/profile.png',
  jobTitle: profile.role,
  description: site.description,
  email: 'mailto:' + profile.links.email,
  address: { '@type': 'PostalAddress', addressLocality: 'Dindigul', addressRegion: 'Tamil Nadu', addressCountry: 'IN' },
  alumniOf: { '@type': 'EducationalOrganization', name: experience[1].company },
  worksFor: { '@type': 'Organization', name: experience[0].company },
  knowsAbout: skills.flatMap((g) => g.items),
  sameAs: [profile.links.github, profile.links.linkedin, 'https://thaseenshabik.in'],
}
const profilePage = {
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  '@id': base + '/#profilepage',
  url: base + '/',
  name: site.title,
  description: site.description,
  inLanguage: 'en',
  dateModified: '2026-12-17T22:00:00+05:30',
  mainEntity: { '@id': base + '/#person' },
  primaryImageOfPage: { '@id': base + '/#face' },
}
const website = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': base + '/#website',
  url: base + '/',
  name: profile.name + ' · Portfolio',
  alternateName: site.aliases,
  inLanguage: 'en',
  author: { '@id': base + '/#person' },
}

// plain text inside #root: read by crawlers and AI search that do not run JavaScript
// (React replaces it as soon as the page loads)
const fallback = `
<main style="font-family:system-ui,sans-serif;max-width:720px;margin:48px auto;padding:0 20px;color:#e8ecf5;background:#04060d">
  <img src="/images/profile.png" alt="${esc(profile.name)} (${site.aliases.slice(0, 2).map(esc).join(', ')}) face photo" width="160" height="160" style="float:right;border-radius:50%;margin:0 0 12px 16px">
  <h1>${esc(profile.name)} (${site.aliases.slice(0, 2).map(esc).join(', ')})</h1>
  <p>${esc(profile.role)} · ${esc(profile.location)}, India</p>
  <p>${esc(about.paragraphs.join(' '))}</p>
  <h2>Experience</h2>
  <p>${esc(experience[0].role)}, ${esc(experience[0].company)}, ${esc(experience[0].period)}.</p>
  <h2>Education</h2>
  <p>${esc(experience[1].role)}, ${esc(experience[1].company)}, ${esc(experience[1].period)}.</p>
  <h2>Skills</h2>
  <ul>${skills.map((g) => `<li>${esc(g.group)}: ${esc(g.items.join(', '))}</li>`).join('')}</ul>
  <p>Also searched as: ${site.aliases.map(esc).join(', ')}.</p>
  <p><a href="${esc(profile.links.linkedin)}">LinkedIn</a> · <a href="${esc(profile.links.github)}">GitHub</a> · <a href="${base}/resume.pdf">Résumé (PDF)</a></p>
</main>`

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      // fills the %SITE_*% placeholders in index.html from src/data.ts
      name: 'site-meta',
      transformIndexHtml: (html) =>
        html
          .replaceAll('%SITE_TITLE%', esc(site.title))
          .replaceAll('%SITE_DESCRIPTION%', esc(site.description))
          .replaceAll('%SITE_URL%', esc(base))
          .replaceAll('%SITE_KEYWORDS%', esc(site.keywords.join(', ')))
          .replaceAll('%SITE_IMAGE%', esc(site.image))
          .replaceAll('%SITE_IMAGE_ALT%', esc(site.imageAlt))
          .replaceAll('%AUTHOR%', esc(profile.name))
          .replaceAll('%JSONLD%', JSON.stringify([person, profilePage, website]).replace(/</g, '\\u003c'))
          .replace('<div id="root"></div>', `<div id="root">${fallback}</div>`),
    },
  ],
})
