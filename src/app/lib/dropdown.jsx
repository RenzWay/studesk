import { SidebarMenuItem } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import {
  Check,
  EllipsisVertical,
  Languages,
  LogOut,
  Moon,
  Plus,
  Sun,
} from "lucide-react";
import ModelFirestore from "@/model/model";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FormattedMessage, useIntl } from "react-intl";
import { useLocale } from "@/providers/IntlProvider";
import { auth } from "@/firebase/firebase";
import {
  getSavedAccounts,
  saveAccount,
  switchAccount,
} from "@/firebase/accountManager";

const model = new ModelFirestore();

export function DropdownFooterSidebar({ theme, toggleTheme, user }) {
  const router = useRouter();
  const intl = useIntl();
  const { locale, changeLocale } = useLocale();
  const [accounts, setAccounts] = useState([]);

  useEffect(() => {
    setAccounts(user?.email ? saveAccount(user) : getSavedAccounts());
  }, [user]);

  const handleLogout = async () => {
    try {
      await model.logout();
      window.alert(intl.formatMessage({ id: "sidebar.logout.success" }));
      router.push("/");
    } catch (error) {
      console.error("Error logging out:", error);
      window.alert(intl.formatMessage({ id: "sidebar.logout.error" }));
    }
  };

  return (
    <SidebarMenuItem className="px-3 pb-3">
      <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-slate-900">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="h-auto min-w-0 flex-1 justify-between rounded-md p-2 text-left transition-colors hover:bg-slate-100 dark:hover:bg-slate-800">
              <div className="flex min-w-0 items-center gap-3">
                <Avatar className="size-9 shrink-0 border border-slate-200 dark:border-slate-700">
                  <AvatarImage
                    src={user?.photoURL || undefined}
                    alt={intl.formatMessage({ id: "sidebar.avatarAlt" })}
                  />
                  <AvatarFallback className="bg-slate-950 text-xs font-bold text-white dark:bg-white dark:text-slate-950">
                    {user?.displayName
                      ? user.displayName[0].toUpperCase()
                      : "?"}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 text-left">
                  <span className="block truncate text-sm font-semibold leading-tight text-slate-900 dark:text-slate-50">
                    {user?.displayName ||
                      intl.formatMessage({ id: "sidebar.userFallback" })}
                  </span>
                  <p
                    title={user?.email}
                    className="max-w-35 truncate text-xs text-slate-500 dark:text-slate-400">
                    {user?.email ||
                      intl.formatMessage({ id: "sidebar.noEmail" })}
                  </p>
                </div>
              </div>
              {/* <ChevronDown className="size-4 shrink-0 text-slate-400" /> */}
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            className="w-60 rounded-lg border-slate-200 dark:border-slate-800"
            align="start"
            side="top">
            <DropdownMenuLabel>
              <FormattedMessage id="sidebar.switchAccount" />
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {accounts.length > 0 ? (
              accounts.map((account) => {
                const isActive = account.appName === auth.app.name;

                return (
                  <DropdownMenuItem
                    key={account.appName}
                    disabled={isActive}
                    onClick={() => switchAccount(account)}>
                    <Avatar className="size-7 shrink-0">
                      <AvatarImage src={account.photoURL || undefined} />
                      <AvatarFallback className="text-xs">
                        {account.displayName[0]?.toUpperCase() || "?"}
                      </AvatarFallback>
                    </Avatar>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">
                        {account.displayName}
                      </span>
                      <span className="block truncate text-xs text-slate-500">
                        {account.email}
                      </span>
                    </span>
                    {isActive && <Check className="size-4" />}
                  </DropdownMenuItem>
                );
              })
            ) : (
              <DropdownMenuItem disabled>
                <FormattedMessage id="sidebar.noSavedAccounts" />
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => router.push("/auth/login?addAccount=true")}>
              <Plus className="mr-2 size-4" />
              <FormattedMessage id="sidebar.addAccount" />
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="size-9 shrink-0 rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              aria-label={intl.formatMessage({
                id: "sidebar.accountSettings",
              })}>
              <EllipsisVertical className="size-4" />
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            className="w-60 rounded-lg border-slate-200 dark:border-slate-800"
            align="end"
            side="top">
            <DropdownMenuLabel>
              <FormattedMessage id="sidebar.accountSettings" />
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => changeLocale(locale === "id" ? "en" : "id")}>
              <Languages className="mr-2 h-4 w-4" />
              <FormattedMessage
                id={
                  locale === "id"
                    ? "common.language.english"
                    : "common.language.indonesian"
                }
              />
            </DropdownMenuItem>
            <DropdownMenuItem onClick={toggleTheme}>
              {theme === "light" ? (
                <>
                  <Sun className="mr-2 h-4 w-4" />
                  <FormattedMessage id="sidebar.theme.dark" />
                </>
              ) : (
                <>
                  <Moon className="mr-2 h-4 w-4" />
                  <FormattedMessage id="sidebar.theme.light" />
                </>
              )}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              <FormattedMessage id="sidebar.logout" />
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </SidebarMenuItem>
  );
}
