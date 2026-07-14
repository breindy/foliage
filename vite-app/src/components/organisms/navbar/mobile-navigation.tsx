import { Popover } from "@base-ui/react/popover";
import { Bars3Icon, XMarkIcon } from "@heroicons/react/24/outline";
import { navigationItems, navigationLinkClasses } from "./navigation-items";

type MobileNavigationProps =
  | {
      userName: string;
      onSignOut: () => void;
    }
  | {
      userName?: undefined;
      onSignOut?: never;
    };

function MobileNavigation({ userName, onSignOut }: MobileNavigationProps) {
  return (
    <Popover.Root>
      <Popover.Trigger
        className="inline-flex items-center justify-center rounded-md p-2 text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-green-800 focus:outline-none focus:ring-2 focus:ring-green-700 focus:ring-offset-2 md:hidden"
        render={(triggerProps, state) => (
          <button
            {...triggerProps}
            type="button"
            aria-label={
              state.open ? "Close navigation menu" : "Open navigation menu"
            }
          >
            {state.open ? (
              <XMarkIcon aria-hidden="true" className="h-6 w-6" />
            ) : (
              <Bars3Icon aria-hidden="true" className="h-6 w-6" />
            )}
          </button>
        )}
      />

      <Popover.Portal>
        <Popover.Positioner
          side="bottom"
          align="end"
          sideOffset={12}
          collisionPadding={16}
          className="z-[60] w-[calc(100vw-2rem)] outline-none md:hidden"
        >
          <Popover.Popup className="w-full rounded-lg border border-neutral-200 bg-white p-3 shadow-lg outline-none">
            <div className="flex flex-col gap-1">
              {userName ? (
                <>
                  <p className="px-3 pb-2 text-sm font-semibold text-neutral-900">
                    {userName}
                  </p>
                  {navigationItems.map((item) => (
                    <Popover.Close
                      key={item.href}
                      nativeButton={false}
                      render={<a href={item.href} />}
                      role="link"
                      className={navigationLinkClasses}
                    >
                      {item.label}
                    </Popover.Close>
                  ))}
                  <Popover.Close
                    nativeButton={false}
                    render={<a href="/profile" />}
                    role="link"
                    className={navigationLinkClasses}
                  >
                    Profile
                  </Popover.Close>
                  <Popover.Close
                    type="button"
                    className={`${navigationLinkClasses} text-left`}
                    onClick={onSignOut}
                  >
                    Sign out
                  </Popover.Close>
                </>
              ) : (
                <Popover.Close
                  nativeButton={false}
                  render={<a href="/sign-in" />}
                  role="link"
                  className={navigationLinkClasses}
                >
                  Sign in
                </Popover.Close>
              )}
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

export default MobileNavigation;
