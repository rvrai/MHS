import type { LucideIcon } from 'lucide-react';
import {
  LayoutTemplate, Heading1, Type, Image as ImageIcon, MousePointerClick,
  Columns3, Sparkles, Quote, Images, Video, Megaphone, Mail, Minus,
  MoveVertical, CreditCard, HelpCircle, Cloud,
} from 'lucide-react';

/**
 * Page Builder — block registry (the "palette").
 * Each block is a section/component that can be dragged onto the canvas,
 * reordered, selected, and edited (content + design) — like WordPress/Shopify.
 */

export type BlockType =
  | 'hero' | 'heading' | 'text' | 'image' | 'button' | 'columns'
  | 'features' | 'testimonial' | 'gallery' | 'video' | 'cta' | 'newsletter'
  | 'divider' | 'spacer' | 'pricing' | 'faq' | 'logocloud';

export interface Block {
  id: string;
  type: BlockType;
  props: Record<string, any>;
}

export type BlockCategory = 'Layout' | 'Content' | 'Media' | 'Engagement';

export interface BlockDefinition {
  type: BlockType;
  label: string;
  description: string;
  category: BlockCategory;
  icon: LucideIcon;
  defaultProps: Record<string, any>;
}

let counter = 0;
export function uid(): string {
  counter += 1;
  return `blk-${Date.now().toString(36)}-${counter.toString(36)}`;
}

export const BLOCK_DEFINITIONS: BlockDefinition[] = [
  {
    type: 'hero', label: 'Hero', description: 'Full-width banner with headline and CTA',
    category: 'Layout', icon: LayoutTemplate,
    defaultProps: {
      eyebrow: 'WELCOME', headline: 'Build something beautiful',
      subheadline: 'Drag, drop and customize blocks to design a stunning page in minutes.',
      button1Text: 'Get started', button1Link: '#',
      button2Text: 'Learn more', button2Link: '#',
      background: 'linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)',
      textColor: '#ffffff', align: 'center', paddingY: 96,
    },
  },
  {
    type: 'heading', label: 'Heading', description: 'Section heading',
    category: 'Content', icon: Heading1,
    defaultProps: {
      text: 'A clear section heading', level: 'h2', color: '#111827',
      align: 'center', fontSize: 32,
    },
  },
  {
    type: 'text', label: 'Text', description: 'Paragraph / rich text',
    category: 'Content', icon: Type,
    defaultProps: {
      content: 'Write a paragraph that explains your product or service. Keep it clear, concise and friendly.',
      color: '#4b5563', align: 'left', fontSize: 16,
    },
  },
  {
    type: 'image', label: 'Image', description: 'Single image',
    category: 'Media', icon: ImageIcon,
    defaultProps: {
      src: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=1200&q=80',
      alt: 'Beautiful imagery', caption: '', borderRadius: 12, align: 'center', maxWidth: 800,
    },
  },
  {
    type: 'button', label: 'Button', description: 'Call-to-action button',
    category: 'Content', icon: MousePointerClick,
    defaultProps: {
      label: 'Click here', link: '#', variant: 'solid', color: '#2563eb',
      textColor: '#ffffff', align: 'center', size: 'medium',
    },
  },
  {
    type: 'columns', label: 'Columns', description: 'Multi-column content row',
    category: 'Layout', icon: Columns3,
    defaultProps: {
      count: 3,
      columns: [
        { icon: '🚀', title: 'Fast', text: 'Blazing performance out of the box.' },
        { icon: '🎨', title: 'Beautiful', text: 'Designed to look great on any device.' },
        { icon: '🔒', title: 'Secure', text: 'Enterprise-grade security built in.' },
      ],
      align: 'center',
    },
  },
  {
    type: 'features', label: 'Features', description: 'Feature cards grid',
    category: 'Engagement', icon: Sparkles,
    defaultProps: {
      title: 'Why choose us', subtitle: 'Everything you need, in one place.',
      features: [
        { icon: '⚡', title: 'Instant setup', text: 'Go live in minutes, not weeks.' },
        { icon: '📈', title: 'Real-time analytics', text: 'Understand your visitors.' },
        { icon: '🤝', title: '24/7 support', text: 'We are always here to help.' },
      ],
      align: 'center',
    },
  },
  {
    type: 'testimonial', label: 'Testimonial', description: 'Customer quote',
    category: 'Engagement', icon: Quote,
    defaultProps: {
      quote: 'This product transformed the way we work. Absolutely love it!',
      author: 'Jane Doe', role: 'CEO, Acme Inc.', avatar: '',
      background: '#f9fafb', align: 'center',
    },
  },
  {
    type: 'gallery', label: 'Gallery', description: 'Image grid',
    category: 'Media', icon: Images,
    defaultProps: {
      images: [
        'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80',
        'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=600&q=80',
        'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=600&q=80',
      ],
      columns: 3, gap: 12,
    },
  },
  {
    type: 'video', label: 'Video', description: 'Embedded video',
    category: 'Media', icon: Video,
    defaultProps: {
      url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      aspectRatio: '16:9', align: 'center', maxWidth: 800,
    },
  },
  {
    type: 'cta', label: 'CTA Banner', description: 'Gradient call-to-action banner',
    category: 'Engagement', icon: Megaphone,
    defaultProps: {
      headline: 'Ready to get started?', subheadline: 'Join thousands of happy customers today.',
      buttonText: 'Get started', buttonLink: '#',
      background: 'linear-gradient(135deg, #0ea5e9 0%, #2563eb 100%)',
      textColor: '#ffffff', align: 'center', paddingY: 72,
    },
  },
  {
    type: 'newsletter', label: 'Newsletter', description: 'Email capture form',
    category: 'Engagement', icon: Mail,
    defaultProps: {
      headline: 'Stay in the loop', subtext: 'Subscribe to get product updates and tips.',
      placeholder: 'you@example.com', buttonText: 'Subscribe', align: 'center',
    },
  },
  {
    type: 'divider', label: 'Divider', description: 'Horizontal rule',
    category: 'Layout', icon: Minus,
    defaultProps: { color: '#e5e7eb', thickness: 1, width: '80%' },
  },
  {
    type: 'spacer', label: 'Spacer', description: 'Vertical space',
    category: 'Layout', icon: MoveVertical,
    defaultProps: { height: 48 },
  },
  {
    type: 'pricing', label: 'Pricing', description: 'Pricing plans table',
    category: 'Engagement', icon: CreditCard,
    defaultProps: {
      title: 'Simple pricing', subtitle: 'Choose the plan that fits you.',
      plans: [
        { name: 'Basic', price: '$9', period: '/mo', features: ['1 project', 'Community support'], cta: 'Start free', featured: false },
        { name: 'Pro', price: '$29', period: '/mo', features: ['Unlimited projects', 'Priority support', 'Analytics'], cta: 'Get Pro', featured: true },
        { name: 'Enterprise', price: '$99', period: '/mo', features: ['Everything in Pro', 'SLA', 'Dedicated manager'], cta: 'Contact us', featured: false },
      ],
      align: 'center',
    },
  },
  {
    type: 'faq', label: 'FAQ', description: 'Frequently asked questions',
    category: 'Content', icon: HelpCircle,
    defaultProps: {
      title: 'Frequently asked questions',
      items: [
        { q: 'How does it work?', a: 'Simply drag blocks onto the canvas and customize them.' },
        { q: 'Can I change my plan later?', a: 'Yes, upgrade or downgrade at any time.' },
        { q: 'Is there a free trial?', a: 'Every plan starts with a 14-day free trial.' },
      ],
      align: 'center',
    },
  },
  {
    type: 'logocloud', label: 'Logo Cloud', description: 'Row of brand logos',
    category: 'Engagement', icon: Cloud,
    defaultProps: {
      heading: 'Trusted by leading teams',
      logos: [
        { name: 'Acme', emoji: '🏢' },
        { name: 'Globex', emoji: '🌐' },
        { name: 'Initech', emoji: '💼' },
        { name: 'Umbrella', emoji: '☂️' },
        { name: 'Hooli', emoji: '🚀' },
      ],
      align: 'center',
    },
  },
];

export const BLOCK_BY_TYPE: Record<BlockType, BlockDefinition> = BLOCK_DEFINITIONS.reduce(
  (acc, def) => {
    acc[def.type] = def;
    return acc;
  },
  {} as Record<BlockType, BlockDefinition>
);

export function createBlock(type: BlockType): Block {
  return { id: uid(), type, props: { ...BLOCK_BY_TYPE[type].defaultProps } };
}

export const BLOCK_CATEGORIES: BlockCategory[] = ['Layout', 'Content', 'Media', 'Engagement'];
