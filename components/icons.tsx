import { type CSSProperties, createElement } from 'react';
import reference from '../lib/reference.json';
export type DesignNode =
  | string
  | { tag: string; attrs: Record<string, string | null>; children: DesignNode[] };
export function reactStyle(value: string): CSSProperties {
  const out: Record<string, string> = {};
  for (const bit of value.split(/;(?![^()]*\))/)) {
    const p = bit.indexOf(':');
    if (p < 0) continue;
    const key = bit.slice(0, p).trim();
    out[key.startsWith('--') ? key : key.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase())] =
      bit.slice(p + 1).trim();
  }
  return out as CSSProperties;
}
export function svgNodes(nodes: DesignNode[]): React.ReactNode {
  return nodes.map((n, i) => {
    if (typeof n === 'string') return n;
    const props: Record<string, unknown> = { key: i };
    for (const [k, v] of Object.entries(n.attrs))
      props[
        k === 'class' ? 'className' : k.replace(/[-:]([a-z])/g, (_, c: string) => c.toUpperCase())
      ] = v;
    return createElement(n.tag, props, svgNodes(n.children));
  });
}
export function Icon({
  name,
  className = '',
  style,
}: {
  name: string;
  className?: string;
  style?: CSSProperties;
}) {
  const nodes = (reference.icons as unknown as Record<string, DesignNode[]>)[name];
  return (
    <svg
      className={`i ${className}`}
      style={style}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      {nodes ? svgNodes(nodes) : null}
    </svg>
  );
}
export function GlassDefs() {
  const map = encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><defs><linearGradient id="x"><stop stop-color="rgb(255,0,0)"/><stop offset=".14" stop-color="rgb(128,0,0)"/><stop offset=".86" stop-color="rgb(128,0,0)"/><stop offset="1" stop-color="rgb(0,0,0)"/></linearGradient><linearGradient id="y" x1="0" x2="0" y1="0" y2="1"><stop stop-color="rgb(0,255,0)"/><stop offset=".14" stop-color="rgb(0,128,0)"/><stop offset=".86" stop-color="rgb(0,128,0)"/><stop offset="1" stop-color="rgb(0,0,0)"/></linearGradient></defs><rect width="200" height="200" fill="url(#x)"/><rect width="200" height="200" fill="url(#y)" style="mix-blend-mode:screen"/></svg>',
  );
  return (
    <svg className="reference-defs" aria-hidden="true">
      <defs>
        <filter
          id="lg-lens"
          x="0"
          y="0"
          width="100%"
          height="100%"
          colorInterpolationFilters="sRGB"
        >
          <feImage
            href={`data:image/svg+xml;utf8,${map}`}
            x="0"
            y="0"
            width="100%"
            height="100%"
            preserveAspectRatio="none"
            result="map"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="map"
            scale="28"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  );
}
