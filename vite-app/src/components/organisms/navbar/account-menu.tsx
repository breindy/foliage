import { Menu } from "@base-ui/react/menu";
import { ChevronDownIcon } from "@heroicons/react/24/outline";
import { popupItemClasses } from "./navigation-items";

interface AccountMenuProps {
  name: string;
  onSignOut: () => void;
}

function AccountMenu({ name, onSignOut }: AccountMenuProps) {
  return (
    <Menu.Root>
      <Menu.Trigger
        className="ml-2 flex max-w-48 items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-green-800 focus:outline-none focus:ring-2 focus:ring-green-700 focus:ring-offset-2"
        render={(triggerProps, state) => (
          <button {...triggerProps} type="button">
            <span className="truncate">{name}</span>
            <ChevronDownIcon
              aria-hidden="true"
              className={`h-4 w-4 shrink-0 transition-transform ${
                state.open ? "rotate-180" : ""
              }`}
            />
          </button>
        )}
      />

      <Menu.Portal>
        <Menu.Positioner
          side="bottom"
          align="end"
          sideOffset={8}
          className="z-[60] outline-none"
        >
          <Menu.Popup className="w-44 rounded-lg border border-neutral-200 bg-white p-1 shadow-lg outline-none">
            <Menu.LinkItem
              href="/profile"
              closeOnClick
              className={popupItemClasses}
            >
              Profile
            </Menu.LinkItem>
            <Menu.Item className={popupItemClasses} onClick={onSignOut}>
              Sign out
            </Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}

export default AccountMenu;
