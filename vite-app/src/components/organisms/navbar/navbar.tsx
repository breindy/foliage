import { ComponentProps, forwardRef } from "react";
import AccountMenu from "./account-menu";
import MobileNavigation from "./mobile-navigation";
import { navigationItems, navigationLinkClasses } from "./navigation-items";

export interface NavbarUser {
  name: string;
}

type NavbarBaseProps = Omit<ComponentProps<"nav">, "children" | "className">;

export type NavbarProps = NavbarBaseProps &
  (
    | {
        user: NavbarUser;
        onSignOut: () => void;
      }
    | {
        user?: null;
        onSignOut?: never;
      }
  );

const Navbar = forwardRef<HTMLElement, NavbarProps>((props, forwardedRef) => {
  const { user, onSignOut, ...rest } = props;

  return (
    <nav
      ref={forwardedRef}
      aria-label="Primary navigation"
      className="sticky top-0 z-50 w-full border-b border-neutral-200 bg-white shadow-sm"
      {...rest}
    >
      <div className="mx-auto flex h-16 max-w-screen-xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a
          href="/"
          className="shrink-0 rounded-md focus:outline-none focus:ring-2 focus:ring-green-700 focus:ring-offset-2"
          aria-label="Foliage home"
        >
          <img src="/foliage-icon.png" alt="Foliage" className="h-10 w-auto" />
        </a>

        <div className="hidden items-center gap-1 md:flex">
          {user ? (
            <>
              {navigationItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className={navigationLinkClasses}
                >
                  {item.label}
                </a>
              ))}

              <AccountMenu name={user.name} onSignOut={onSignOut} />
            </>
          ) : (
            <a href="/sign-in" className={navigationLinkClasses}>
              Sign in
            </a>
          )}
        </div>

        {user ? (
          <MobileNavigation userName={user.name} onSignOut={onSignOut} />
        ) : (
          <MobileNavigation />
        )}
      </div>
    </nav>
  );
});

Navbar.displayName = "Navbar";

export default Navbar;
