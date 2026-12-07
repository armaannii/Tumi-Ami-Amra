"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, LogOut, Menu, UserRound, X } from "lucide-react";
import { cn } from "cn";
import ThemeToggle from "./theme-toggle";
import { signOut, useSession } from "@/lib/auth-client";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { Button } from "@heroui/react";


const userMenu = [
  { label: "Create Event", href: "/pages/create-event" },
  { label: "Manage Events", href: "/pages/manage-events" },
  { label: "Joined Events", href: "/pages/joined-events" },
];


export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { data: session } = useSession();
  const router = useRouter();


  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const handleSignOut = async () => {
    await signOut({
      fetchOptions: {
        onSuccess: () => {
          router.push("/pages/log-in");
        },
      },
    });
    toast.success("Sign Out successfull!")
  };

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-colors duration-300 border-b-2 border-forest/10 bg-white/95 backdrop-blur dark:border-white/10 dark:bg-night/95"
      )}
    >
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:h-22 lg:px-8">
        {/* Logo */}
        <Link
          href="/"
          className="group flex items-center gap-2.5"
          aria-label="Tumi Ami Amra home"
        >

          <span className="font-display text-base leading-none font-black tracking-tight text-forest uppercase dark:text-brand lg:text-lg">
            Tumi<span className="text-brand dark:text-white"> Ami </span>Amra
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary">
          <Suspense >
            <Link
              href={"/pages/upcomming-events"}
              className="relative py-1 font-display text-[13px] font-semibold tracking-wide text-forest uppercase transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-left after:scale-x-0 after:bg-brand after:transition-transform hover:after:scale-x-100 dark:text-white dark:hover:text-brand"
            >
              Upcommign Events
            </Link>
          </Suspense>
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2.5">
          <ThemeToggle />

          {session?.user ? (
            <div ref={menuRef} className="relative hidden lg:block">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setMenuOpen((v) => !v)}
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                  className="group flex items-center gap-3 py-1.5 pr-2 pl-1.5 transition-colors rounded-2xl border-2 hover:bg-brand dark:border-brand dark:hover:bg-forest"
                >
                  {/* Hover display name (assignment: avatar hover → user name) */}
                  <span className="max-w-0 overflow-hidden font-display text-xs font-semibold whitespace-nowrap text-forest uppercase opacity-0 transition-all duration-300 group-hover:max-w-40 group-hover:opacity-100 dark:text-brand">
                    {session.user.name}
                  </span>

                  {
                    session.user.image ?
                      <img
                        src={session.user.image}
                        alt={session.user.name}
                        width={34}
                        height={34}
                        className="size-8.5 rounded-full object-cover"
                      /> : <UserRound className="text-black dark:text-white" />
                  }
                  <ChevronDown
                    className={cn(
                      "size-4 text-forest transition-transform dark:text-brand",
                      menuOpen && "rotate-180",
                    )}
                  />
                </button>
                <Button
                  onClick={() => handleSignOut()}
                  className="font-bold text-red-600 bg-white/15 rounded-2xl border-2 px-2 py-4.5 hover:text-white hover:bg-red-500 dark:bg-forest"
                >
                  <LogOut size={17} />
                  Log Out
                </Button>
              </div>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-52 border-2 border-forest bg-white shadow-[6px_6px_0_0_var(--brand)] dark:border-brand dark:bg-forest"
                >
                  <div className="border-b-2 border-forest/10 px-4 py-3 dark:border-white/10">
                    <p className="font-display text-sm font-bold text-forest uppercase dark:text-brand">
                      {session.user.name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {session.user.email}
                    </p>
                  </div>
                  {userMenu.map((item) => (
                    <Link
                      key={item.label}
                      href={item.href}
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="block px-4 py-2.5 font-display text-xs font-semibold tracking-wide text-forest uppercase transition-colors hover:bg-brand hover:text-forest dark:text-white dark:hover:text-forest"
                    >
                      {item.label}
                    </Link>
                  ))}
                  <div className="border-t-2 border-forest/10 dark:border-white/10">
                    <button
                      onClick={() => handleSignOut()}
                      className="flex items-center gap-2 pl-4 w-full py-1 font-bold text-red-600 bg-white hover:text-white hover:bg-red-500 dark:bg-forest"
                    >
                      <LogOut size={17} />
                      Log Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/pages/log-in"
              className="hidden border-2 border-gray bg-brand px-5 py-2.5 font-display text-xs font-bold tracking-wide text-forest uppercase transition-colors hover:bg-forest hover:text-brand sm:inline-flex dark:border-brand dark:hover:bg-brand dark:hover:text-forest rounded-2xl"
            >
              Log In
            </Link>
          )}

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="flex size-10 items-center justify-center border-2 border-forest/20 text-forest dark:border-white/25 dark:text-brand lg:hidden"
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {/* Mobile nav panel */}
      {mobileOpen && (
        <nav
          aria-label="Mobile"
          className="border-t-2 border-forest/10 bg-white px-4 pb-6 pt-3 dark:border-white/10 dark:bg-night lg:hidden"
        >
          <Link
            href="/pages/upcomming-events"
            onClick={() => setMobileOpen(false)}
            className="block border-b border-forest/10 py-3 font-display text-sm font-semibold tracking-wide text-forest uppercase dark:border-white/10 dark:text-white"
          >
            Upcomming Events
          </Link>
          {session?.user ? (
            <>
              <div className="mt-3 flex items-center gap-3 border-b border-forest/10 py-3 dark:border-white/10">
                {session.user.image ? (
                  <img
                    src={session.user.image}
                    alt={session.user.name}
                    width={40}
                    height={40}
                    className="size-10 shrink-0 rounded-full object-cover"
                  />
                ) : (
                  <UserRound className="size-10 shrink-0 text-forest dark:text-brand" />
                )}
                <div className="min-w-0">
                  <p className="truncate font-display text-sm font-bold text-forest uppercase dark:text-brand">
                    {session.user.name}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {session.user.email}
                  </p>
                </div>
              </div>
              {userMenu.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="block py-3 font-display text-sm font-semibold tracking-wide text-brand uppercase dark:text-brand"
                >
                  {item.label}
                </Link>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  handleSignOut();
                }}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-red-600 px-5 py-3 font-display text-sm font-bold tracking-wide text-red-600 uppercase transition-colors hover:bg-red-500 hover:text-white dark:bg-night"
              >
                <LogOut size={17} />
                Log Out
              </button>
            </>
          ) : (
            <Link
              href="/pages/log-in"
              onClick={() => setMobileOpen(false)}
              className="mt-4 inline-flex border-2 border-forest bg-brand px-6 py-3 font-display text-sm font-bold text-forest uppercase"
            >
              Log In
            </Link>
          )}
        </nav>
      )}
    </header>
  );
}
