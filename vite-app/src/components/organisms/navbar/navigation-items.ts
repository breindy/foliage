export const navigationItems = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Buy/Sell", href: "/trade" },
  { label: "Portfolio", href: "/portfolio" },
] as const;

export const navigationLinkClasses =
  "rounded-md px-3 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-green-800 focus:outline-none focus:ring-2 focus:ring-green-700 focus:ring-offset-2";

export const popupItemClasses =
  "flex w-full cursor-default items-center rounded-md px-3 py-2 text-sm text-neutral-700 outline-none data-[highlighted]:bg-neutral-100 data-[highlighted]:text-green-800";
