/**
 * Centralized static site data.
 *
 * This is the single source of truth for the public "website" surface:
 * brand name, description (used for meta description + Open Graph), contact
 * details, and the list of public sections (used to generate the sitemap and
 * to compute per-section page titles).
 *
 * It intentionally contains NO user data and is safe to share client-side.
 */

export interface SiteSection {
  /** Absolute URL path, e.g. "/privacy" */
  path: string;
  /** Short, human-readable section name */
  title: string;
  /** One-sentence description used for meta/sitemap */
  description: string;
}

export interface SiteData {
  /** Product/brand name */
  name: string;
  /** Full legal entity name used in legal documents */
  legalName: string;
  /** Short tagline */
  tagline: string;
  /** Primary meta description (150-160 chars for SEO) */
  description: string;
  /** Canonical public origin */
  url: string;
  /** Public contact details */
  contactEmail: string;
  contactPhone: string;
  /** Public sections (drives sitemap.xml + per-section titles) */
  sections: SiteSection[];
}

export const siteData: SiteData = {
  name: 'MHS',
  legalName: 'MHS Medical Hospital System (White-Label Hospital ERP)',
  tagline: 'Your health, at your fingertips',
  description:
    'MHS is a secure white-label hospital ERP and patient portal for appointments, reports, bills, family health records and referrals — accessible online and offline.',
  url: 'https://mhs.example.com',
  contactEmail: 'support@mhs.example.com',
  contactPhone: '+91 00000 00000',
  sections: [
    { path: '/', title: 'Home', description: 'Patient portal home and contact.' },
    { path: '/appointments', title: 'Appointments', description: 'Book and manage hospital appointments.' },
    { path: '/reports', title: 'Reports', description: 'View and download medical reports.' },
    { path: '/bills', title: 'Bills', description: 'View bills and payment history.' },
    { path: '/family', title: 'Family', description: 'Link and manage family members.' },
    { path: '/facilities', title: 'Facilities', description: 'Browse hospital facilities.' },
    { path: '/history', title: 'Medical History', description: 'Review medical history and prescriptions.' },
    { path: '/referrals', title: 'Referrals', description: 'Refer friends and family.' },
    { path: '/contact', title: 'Contact Us', description: 'Send a message to the hospital.' },
    { path: '/privacy', title: 'Privacy Policy', description: 'How we collect, use and protect your data.' },
    { path: '/terms', title: 'Terms of Service', description: 'Terms governing use of the MHS platform.' },
    { path: '/refunds', title: 'Refund Policy', description: 'Our refund and cancellation policy.' },
    { path: '/cookies', title: 'Cookie Policy', description: 'How we use cookies and similar technologies.' },
  ],
};

/** Meta description string for <meta name="description"> and Open Graph. */
export const metaDescription = siteData.description;
