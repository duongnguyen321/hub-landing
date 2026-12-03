export const pages = [
  ['index', 'Design overview'],
  ['components', 'Components'],
  ['screens', 'Screens'],
  ['prototype', 'Prototype'],
  ['rules', 'Rules'],
  ['tokens', 'Tokens'],
  ['landing', 'Home'],
  ['overview', 'Product tour'],
  ['try', 'Try'],
] as const;
export const tabs: Record<string, string> = {
  Home: 's03',
  Devices: 's08',
  Tasks: 's07',
  Routines: 's13',
  Settings: 's15',
  Activity: 's14',
  'AI models': 's11',
};
export const transitions: Record<string, [string, string][]> = {
  s01: [
    ['.btn.tint', 's02'],
    ['.btn:not(.tint)', 's03'],
  ],
  s02: [
    ['.btn.tint', 's03'],
    ['.btn:not(.tint)', 's02'],
  ],
  s03: [
    ['.chip:nth-child(1)', 's04'],
    ['.chip:nth-child(2)', 's04'],
    ['.chip:nth-child(3)', 's06'],
    ['.chip:nth-child(4)', 's05'],
    ['.task .icon-btn', 's07'],
    ['.task', 's06'],
    ['.card.grow', 's08'],
    ['.send', 's04'],
  ],
  s04: [
    ['.send', 's07'],
    ['.step.ask', 's05'],
  ],
  s05: [
    ['.btn.tint', 's07'],
    ['.btn:not(.tint)', 's03'],
  ],
  s06: [['.toast .act', 's07']],
  s07: [
    ['.scroll > .row-flex .icon-btn', 's03'],
    ['.task .icon-btn', 's07'],
    ['.task', 's06'],
    ['.list .row', 's14'],
  ],
  s08: [
    ['.icon-btn.tint', 's09'],
    ['.device .icon-btn', 's10'],
  ],
  s10: [['.dock .icon-btn:last-child', 's08']],
  s11: [['.toolbar .icon-btn:last-child', 's12']],
  s12: [['.btn.plain', 's11']],
  s13: [['.scroll > .row-flex .icon-btn', 's03']],
};
export function referenceHref(href: string) {
  return href.replace(/^([\w-]+)\.html/, (_, p) => (p === 'landing' ? '/' : `/${p}`));
}
