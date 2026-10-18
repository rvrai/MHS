import { Block } from './blocks';

/**
 * BlockRenderer — renders a single block as a live, richly-styled section.
 * All styling is inline so the same output can be exported as standalone HTML.
 */

const CONTAINER: React.CSSProperties = { maxWidth: 1080, margin: '0 auto', padding: '0 24px' };

function alignValue(align: string): React.CSSProperties['justifyContent'] {
  if (align === 'center') return 'center';
  if (align === 'right') return 'flex-end';
  return 'flex-start';
}

function buttonStyle(p: Record<string, any>): React.CSSProperties {
  const size = { small: '10px 18px', medium: '14px 26px', large: '18px 34px' }[p.size || 'medium'] || '14px 26px';
  return {
    display: 'inline-block', padding: size, borderRadius: 999, fontWeight: 700,
    fontSize: 15, textDecoration: 'none', cursor: 'pointer',
    background: p.variant === 'outline' ? 'transparent' : p.color || '#2563eb',
    color: p.variant === 'outline' ? p.color || '#2563eb' : p.textColor || '#ffffff',
    border: p.variant === 'outline' ? `2px solid ${p.color || '#2563eb'}` : 'none',
  };
}

export function BlockRenderer({ block }: { block: Block }) {
  const p = block.props;

  switch (block.type) {
    case 'hero':
      return (
        <section style={{ background: p.background, color: p.textColor, textAlign: p.align, padding: `${p.paddingY}px 24px` }}>
          <div style={CONTAINER}>
            {p.eyebrow && <div style={{ letterSpacing: 3, fontSize: 13, fontWeight: 700, opacity: 0.9, marginBottom: 14 }}>{p.eyebrow}</div>}
            <h1 style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.08, margin: 0 }}>{p.headline}</h1>
            <p style={{ fontSize: 19, lineHeight: 1.6, marginTop: 16, opacity: 0.92, maxWidth: 640, marginLeft: p.align === 'center' ? 'auto' : 0, marginRight: p.align === 'center' ? 'auto' : 0 }}>{p.subheadline}</p>
            {(p.button1Text || p.button2Text) && (
              <div style={{ marginTop: 30, display: 'flex', gap: 14, justifyContent: alignValue(p.align), flexWrap: 'wrap' }}>
                {p.button1Text && <a href={p.button1Link} style={{ background: '#ffffff', color: '#111827', padding: '14px 30px', borderRadius: 999, fontWeight: 700, textDecoration: 'none' }}>{p.button1Text}</a>}
                {p.button2Text && <a href={p.button2Link} style={{ border: '2px solid rgba(255,255,255,0.75)', color: '#ffffff', padding: '14px 30px', borderRadius: 999, fontWeight: 700, textDecoration: 'none' }}>{p.button2Text}</a>}
              </div>
            )}
          </div>
        </section>
      );

    case 'heading': {
      const Tag = (p.level || 'h2') as any;
      return (
        <section style={{ padding: '28px 24px' }}>
          <Tag style={{ fontSize: p.fontSize, color: p.color, textAlign: p.align, margin: 0, fontWeight: 800 }}>{p.text}</Tag>
        </section>
      );
    }

    case 'text':
      return (
        <section style={{ padding: '16px 24px' }}>
          <p style={{ fontSize: p.fontSize, color: p.color, textAlign: p.align, lineHeight: 1.7, maxWidth: 760, margin: '0 auto' }}>{p.content}</p>
        </section>
      );

    case 'image':
      return (
        <section style={{ padding: '16px 24px', textAlign: p.align }}>
          <img src={p.src} alt={p.alt || ''} style={{ maxWidth: p.maxWidth, width: '100%', borderRadius: p.borderRadius, display: 'block', margin: '0 auto' }} />
          {p.caption && <p style={{ fontSize: 13, color: '#6b7280', marginTop: 8 }}>{p.caption}</p>}
        </section>
      );

    case 'button':
      return (
        <section style={{ padding: '16px 24px', display: 'flex', justifyContent: alignValue(p.align) }}>
          <a href={p.link} style={buttonStyle(p)}>{p.label}</a>
        </section>
      );

    case 'columns':
      return (
        <section style={{ padding: '40px 24px' }}>
          <div style={{ ...CONTAINER, display: 'grid', gridTemplateColumns: `repeat(${p.count || 3}, 1fr)`, gap: 32, textAlign: p.align }}>
            {(p.columns || []).map((col: any, i: number) => (
              <div key={i}>
                <div style={{ fontSize: 40 }}>{col.icon}</div>
                <h3 style={{ fontSize: 20, fontWeight: 700, color: '#111827', margin: '12px 0 6px' }}>{col.title}</h3>
                <p style={{ color: '#6b7280', lineHeight: 1.6, margin: 0 }}>{col.text}</p>
              </div>
            ))}
          </div>
        </section>
      );

    case 'features':
      return (
        <section style={{ padding: '60px 24px', background: '#f9fafb' }}>
          <div style={CONTAINER}>
            <h2 style={{ textAlign: p.align, fontSize: 32, fontWeight: 800, color: '#111827', margin: 0 }}>{p.title}</h2>
            {p.subtitle && <p style={{ textAlign: p.align, color: '#6b7280', marginTop: 8, fontSize: 17 }}>{p.subtitle}</p>}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24, marginTop: 40 }}>
              {(p.features || []).map((f: any, i: number) => (
                <div key={i} style={{ background: '#ffffff', padding: 28, borderRadius: 16, boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
                  <div style={{ fontSize: 34 }}>{f.icon}</div>
                  <h3 style={{ fontSize: 18, fontWeight: 700, color: '#111827', margin: '14px 0 6px' }}>{f.title}</h3>
                  <p style={{ color: '#6b7280', lineHeight: 1.6, margin: 0 }}>{f.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case 'testimonial':
      return (
        <section style={{ padding: '60px 24px', background: p.background, textAlign: p.align }}>
          <div style={CONTAINER}>
            <div style={{ fontSize: 48, color: '#cbd5e1', lineHeight: 1 }}>&ldquo;</div>
            <p style={{ fontSize: 22, color: '#111827', lineHeight: 1.5, maxWidth: 720, margin: '0 auto' }}>{p.quote}</p>
            <div style={{ marginTop: 24, display: 'flex', alignItems: 'center', gap: 12, justifyContent: alignValue(p.align) }}>
              {p.avatar && <img src={p.avatar} alt={p.author} style={{ width: 48, height: 48, borderRadius: '50%' }} />}
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontWeight: 700, color: '#111827' }}>{p.author}</div>
                <div style={{ color: '#6b7280', fontSize: 14 }}>{p.role}</div>
              </div>
            </div>
          </div>
        </section>
      );

    case 'gallery':
      return (
        <section style={{ padding: '40px 24px' }}>
          <div style={{ ...CONTAINER, display: 'grid', gridTemplateColumns: `repeat(${p.columns || 3}, 1fr)`, gap: p.gap }}>
            {(p.images || []).map((src: string, i: number) => (
              <img key={i} src={src} alt="" style={{ width: '100%', height: 200, objectFit: 'cover', borderRadius: 12 }} />
            ))}
          </div>
        </section>
      );

    case 'video':
      return (
        <section style={{ padding: '40px 24px' }}>
          <div style={{ maxWidth: p.maxWidth, margin: '0 auto', aspectRatio: p.aspectRatio === '4:3' ? '4 / 3' : '16 / 9' }}>
            <iframe src={p.url} title="Video" style={{ width: '100%', height: '100%', border: 'none', borderRadius: 12 }} allowFullScreen />
          </div>
        </section>
      );

    case 'cta':
      return (
        <section style={{ background: p.background, color: p.textColor, textAlign: p.align, padding: `${p.paddingY}px 24px` }}>
          <div style={CONTAINER}>
            <h2 style={{ fontSize: 36, fontWeight: 800, margin: 0 }}>{p.headline}</h2>
            {p.subheadline && <p style={{ fontSize: 18, opacity: 0.9, marginTop: 12 }}>{p.subheadline}</p>}
            <a href={p.buttonLink} style={{ display: 'inline-block', marginTop: 26, background: '#ffffff', color: '#111827', padding: '14px 32px', borderRadius: 999, fontWeight: 700, textDecoration: 'none' }}>{p.buttonText}</a>
          </div>
        </section>
      );

    case 'newsletter':
      return (
        <section style={{ padding: '60px 24px', textAlign: p.align }}>
          <div style={CONTAINER}>
            <h2 style={{ fontSize: 30, fontWeight: 800, color: '#111827', margin: 0 }}>{p.headline}</h2>
            {p.subtext && <p style={{ color: '#6b7280', marginTop: 8 }}>{p.subtext}</p>}
            <form style={{ display: 'flex', gap: 8, maxWidth: 440, margin: '24px auto 0', flexWrap: 'wrap' }} onSubmit={(e) => e.preventDefault()}>
              <input type="email" placeholder={p.placeholder} style={{ flex: 1, minWidth: 200, padding: '14px 18px', borderRadius: 999, border: '1px solid #d1d5db', fontSize: 15 }} />
              <button type="submit" style={{ padding: '14px 26px', borderRadius: 999, background: '#2563eb', color: '#fff', fontWeight: 700, border: 'none', cursor: 'pointer' }}>{p.buttonText}</button>
            </form>
          </div>
        </section>
      );

    case 'divider':
      return (
        <section style={{ padding: '16px 24px' }}>
          <hr style={{ border: 'none', borderTop: `${p.thickness}px solid ${p.color}`, width: p.width, margin: '0 auto' }} />
        </section>
      );

    case 'spacer':
      return <section style={{ height: p.height }} />;

    case 'pricing':
      return (
        <section style={{ padding: '60px 24px' }}>
          <div style={CONTAINER}>
            <h2 style={{ textAlign: p.align, fontSize: 32, fontWeight: 800, color: '#111827', margin: 0 }}>{p.title}</h2>
            {p.subtitle && <p style={{ textAlign: p.align, color: '#6b7280', marginTop: 8, fontSize: 17 }}>{p.subtitle}</p>}
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${(p.plans || []).length || 3}, 1fr)`, gap: 24, marginTop: 40 }}>
              {(p.plans || []).map((plan: any, i: number) => (
                <div key={i} style={{ background: plan.featured ? '#111827' : '#ffffff', color: plan.featured ? '#ffffff' : '#111827', padding: 32, borderRadius: 16, boxShadow: '0 4px 20px rgba(0,0,0,0.06)', border: plan.featured ? 'none' : '1px solid #e5e7eb' }}>
                  <div style={{ fontSize: 18, fontWeight: 700 }}>{plan.name}</div>
                  <div style={{ marginTop: 12, fontSize: 40, fontWeight: 800 }}>
                    {plan.price}<span style={{ fontSize: 16, fontWeight: 400, opacity: 0.6 }}>{plan.period}</span>
                  </div>
                  <ul style={{ listStyle: 'none', padding: 0, margin: '20px 0', textAlign: 'left' }}>
                    {(plan.features || []).map((f: string, x: number) => (
                      <li key={x} style={{ padding: '6px 0', opacity: 0.85, fontSize: 15 }}>✓ {f}</li>
                    ))}
                  </ul>
                  <a href="#" style={{ display: 'block', textAlign: 'center', padding: '12px', borderRadius: 999, background: plan.featured ? '#2563eb' : '#111827', color: '#fff', fontWeight: 700, textDecoration: 'none' }}>{plan.cta}</a>
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case 'faq':
      return (
        <section style={{ padding: '50px 24px' }}>
          <div style={{ ...CONTAINER, maxWidth: 760 }}>
            <h2 style={{ textAlign: p.align, fontSize: 30, fontWeight: 800, color: '#111827', margin: 0 }}>{p.title}</h2>
            <div style={{ marginTop: 28, textAlign: 'left' }}>
              {(p.items || []).map((item: any, i: number) => (
                <div key={i} style={{ borderBottom: '1px solid #e5e7eb', padding: '16px 0' }}>
                  <div style={{ fontWeight: 700, color: '#111827', fontSize: 17 }}>{item.q}</div>
                  <p style={{ color: '#6b7280', marginTop: 6, lineHeight: 1.6 }}>{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case 'logocloud':
      return (
        <section style={{ padding: '40px 24px' }}>
          <div style={CONTAINER}>
            <p style={{ textAlign: p.align, color: '#9ca3af', fontSize: 14, letterSpacing: 1, textTransform: 'uppercase' }}>{p.heading}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 32, justifyContent: 'center', marginTop: 20 }}>
              {(p.logos || []).map((logo: any, i: number) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#6b7280', fontSize: 18, fontWeight: 600 }}>
                  <span style={{ fontSize: 24 }}>{logo.emoji}</span>{logo.name}
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    default:
      return null;
  }
}

