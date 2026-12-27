/**
 * Plain-language navigation for the global chrome (header, mobile menu,
 * footer, mega-menu footer row). Labels describe what a visitor will find,
 * not internal names: "Spaces" instead of "Solutions", "Custom Work" instead
 * of "Custom Studio". Routes are unchanged.
 */

export type NavItem = {
  label: string;
  href: string;
};

/** Primary destinations: what you buy, where it goes, what we have built, who we are. */
export const primaryNav: readonly NavItem[] = [
  { label: "Products", href: "/products" },
  { label: "Spaces", href: "/solutions" },
  { label: "Projects", href: "/projects" },
  { label: "Custom Work", href: "/custom-studio" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

/**
 * "Start here" actions: the four ways a visitor moves from browsing to a
 * real conversation. Shown in the mobile menu and the products mega-menu.
 */
export const startHereNav: readonly NavItem[] = [
  { label: "Get a quote", href: "/quote" },
  { label: "Book a consultation", href: "/consultation" },
  { label: "Order samples", href: "/samples" },
  { label: "Designers & contractors", href: "/trade" },
];

/** Mega-menu footer row. */
export const megaQuickLinks: readonly NavItem[] = [
  { label: "All products", href: "/products" },
  { label: "Order samples", href: "/samples" },
  { label: "Book a consultation", href: "/consultation" },
  { label: "Designers & contractors", href: "/trade" },
];
