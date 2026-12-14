import type { SVGProps } from "react";

/** Тонкие линейные иконки (stroke 1.5), без эмодзи */
const base = (p: SVGProps<SVGSVGElement>) => ({
  width: 22,
  height: 22,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  ...p,
});

export const IconPlay = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><path d="M7 5.5v13l11-6.5z" /></svg>);
export const IconPause = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><path d="M8 5v14M16 5v14" /></svg>);
export const IconLock = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><rect x="5" y="11" width="14" height="9" rx="1" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>);
export const IconCheck = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>);
export const IconArrow = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><path d="M5 12h14M13 6l6 6-6 6" /></svg>);
export const IconClose = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><path d="M6 6l12 12M18 6 6 18" /></svg>);
export const IconMenu = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><path d="M4 7h16M4 12h16M4 17h16" /></svg>);
export const IconCrown = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><path d="M4 17h16l-1.5-9-4.5 4-2-6-2 6-4.5-4z" /><path d="M5 20h14" /></svg>);
export const IconFire = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><path d="M12 21c-4 0-6.5-2.6-6.5-6 0-3.5 3-5.5 3.5-9 2 1.5 3 3.5 3 5 1-1 1.5-2 1.5-3.5 2.5 2 5 4.5 5 7.5 0 3.4-2.5 6-6.5 6Z" /></svg>);
export const IconPin = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><path d="M12 21s-6.5-6.2-6.5-11.2A6.5 6.5 0 0 1 18.5 9.8C18.5 14.8 12 21 12 21Z" /><circle cx="12" cy="10" r="2.3" /></svg>);
export const IconPassport = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><rect x="5" y="3" width="14" height="18" rx="1.5" /><circle cx="12" cy="10" r="3" /><path d="M8.5 16.5h7" /></svg>);
export const IconStar = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" /></svg>);
export const IconSafe = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><rect x="3.5" y="4.5" width="17" height="15" rx="1.5" /><circle cx="12" cy="12" r="3.5" /><path d="M12 8.5v1M12 14.5v1M8.5 12h1M14.5 12h1M6 19.5v1.5M18 19.5v1.5" /></svg>);
export const IconPager = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><rect x="3" y="6" width="18" height="12" rx="2" /><rect x="6" y="9" width="9" height="4" /><path d="M17.5 10h.5M17.5 13h.5" /></svg>);
export const IconMic = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7" /></svg>);
export const IconSwap = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><path d="M4 8h14l-3.5-3.5M20 16H6l3.5 3.5" /></svg>);
export const IconDownload = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><path d="M12 4v11M7 10.5l5 5 5-5M5 20h14" /></svg>);
export const IconTicket = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><path d="M3.5 8.5V6h17v2.5a2 2 0 0 0 0 4V18h-17v-5.5a2 2 0 0 0 0-4Z" /><path d="M14 6v12" strokeDasharray="1.5 2" /></svg>);
export const IconUser = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><circle cx="12" cy="8.5" r="3.8" /><path d="M4.5 20.5c1.2-3.6 4-5.5 7.5-5.5s6.3 1.9 7.5 5.5" /></svg>);
export const IconSend = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><path d="M20.5 3.5 3.5 10.8l6.8 2.9 2.9 6.8z" /><path d="m10.3 13.7 4.2-4.2" /></svg>);
