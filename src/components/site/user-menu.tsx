"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type Me = { name: string; avatarUrl: string | null; isStaff: boolean } | null;

/** Sign-in link or the member's name + sign out. Loaded client-side so pages stay cacheable. */
export function UserMenu({ labels }: { labels: { signIn: string; signOut: string; admin: string } }) {
  const pathname = usePathname();
  const [me, setMe] = useState<Me | undefined>(undefined);
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLSpanElement>(null);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !boxRef.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    let alive = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { user: null }))
      .then((d: { user: Me }) => alive && setMe(d.user))
      .catch(() => alive && setMe(null));
    return () => {
      alive = false;
    };
  }, [pathname]);

  if (me === undefined)
    return <span className="inline-block h-4 w-16 animate-pulse bg-black/10 on-hero:bg-white/20" aria-hidden="true" />;
  if (!me) {
    return (
      <Link
        href={`${pathname === "/km" || pathname.startsWith("/km/") ? "/km" : ""}/signin?next=${encodeURIComponent(pathname)}`}
        className="inline-flex items-center gap-1.5 px-2.5 py-2 text-sm text-ink-soft transition-colors hover:text-ink on-hero:text-white/75 on-hero:hover:text-white"
        data-testid="signin-link"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0" strokeLinecap="round" />
        </svg>
        {labels.signIn}
      </Link>
    );
  }
  const avatar = (size: string) =>
    me.avatarUrl ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={me.avatarUrl} alt="" className={`${size} rounded-full`} referrerPolicy="no-referrer" />
    ) : (
      <span
        className={`grid ${size} place-items-center rounded-full bg-ink text-sm text-white on-hero:bg-white on-hero:text-ink`}
        aria-hidden="true"
      >
        {me.name.slice(0, 1).toUpperCase()}
      </span>
    );
  const signOut = (className: string) => (
    <form action="/auth/logout" method="post">
      <input type="hidden" name="next" value={pathname} />
      <button type="submit" className={className}>
        {labels.signOut}
      </button>
    </form>
  );

  return (
    <span className="relative flex items-center" data-testid="user-menu">
      {/* In the header bar: just the avatar, which opens a small menu. */}
      <span className="in-data-[place=panel]:hidden" ref={boxRef}>
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label={me.name}
          title={me.name}
          onClick={() => setOpen((v) => !v)}
          className="ml-1 grid size-9 place-items-center rounded-full transition hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
        >
          {avatar("size-8")}
        </button>
        {open && (
          <span
            role="menu"
            className="absolute top-full right-0 z-50 mt-2 flex w-56 animate-step flex-col border border-ink bg-white py-1 text-sm text-ink shadow-lg"
          >
            <span className="truncate border-b border-line px-4 py-2.5 font-semibold">{me.name}</span>
            {me.isStaff && (
              <Link href="/admin" role="menuitem" className="px-4 py-2.5 transition-colors hover:bg-canvas">
                {labels.admin}
              </Link>
            )}
            {signOut("w-full px-4 py-2.5 text-left text-ink-soft transition-colors hover:bg-canvas hover:text-ink")}
          </span>
        )}
      </span>
      {/* In the mobile menu panel: everything in one row. */}
      <span className="hidden items-center gap-3 in-data-[place=panel]:flex">
        {avatar("size-8")}
        <span className="max-w-36 truncate text-sm text-ink">{me.name}</span>
        {me.isStaff && (
          <Link href="/admin" className="text-sm text-ink underline underline-offset-2">
            {labels.admin}
          </Link>
        )}
        {signOut("text-sm text-muted transition-colors hover:text-ink")}
      </span>
    </span>
  );
}
