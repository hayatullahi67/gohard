import type { NavItem } from '@/types';

export const SITE = {
    name: 'GOHARDREPUBLIC',
    tagline: 'Wear Your Confidence',
    established: 'EST. 2026',
    sector: 'LAGOS / NGA',
    whatsapp: '+2348069372600',
    whatsappFooter: '2349155277239',
    tiktok: 'https://www.tiktok.com/@gohardrepublic',
    snapchat: 'https://snapchat.com/t/oKbuEh5Y',
    copyright: '© 2026 GOHARDREPUBLIC. ALL RIGHTS RESERVED.',
} as const;

export const NAV_ITEMS: NavItem[] = [
    { label: 'HOME', href: '/' },
    { label: 'SHOP', href: '/shop' },
    { label: 'ABOUT', href: '/about' },
];

export const ADMIN_CREDENTIALS = {
    username: 'gohard',
    password: 'gohard44',
} as const;

export const PRODUCT_CATEGORIES = ['Tops', 'Shorts', 'Caps', 'Jackets', 'Apparel', 'Accessories', 'Unisex'] as const;

export const ORDER_STATUS_OPTIONS = [
    { value: 'pending', label: 'Pending', dbValue: 'Pending' },
    { value: 'shipped', label: 'Shipped', dbValue: 'Shipped' },
    { value: 'delivered', label: 'Delivered', dbValue: 'Delivered' },
    { value: 'cancelled', label: 'Cancelled', dbValue: 'Cancelled' },
] as const;

export const MARQUEE_ITEMS = [
    "GO HARD OR DON'T GO AT ALL",
    'WEAR STRUGGLE LIKE A BADGE',
    'HUSTLE TURNS INTO LEGACY',
    'PASSION MEETS PURPOSE',
    'BORN FROM THE GRIND',
    'PROGRESS LIKE A CROWN',
];
