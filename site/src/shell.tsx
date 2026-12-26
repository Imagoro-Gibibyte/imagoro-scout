import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { ACCOUNT_PAGES, AccountMenu, MODERATION_ROUTE, PEOPLE_ROUTE } from "./auth";
import { canonicalRoute, footerLinks, nav, site } from "./content";
import { DevlogPage } from "./devlog";
import { AsciiBrand, AsciiHero, SeaBackdrop } from "./effects";
import { PrivacyPage, TermsPage } from "./legal";
import { ModerationPage } from "./moderation";
import { PublicProfilePage } from "./people";
import { NotFound, PageView, pageFor } from "./pages";
import { POSTS_ROUTE, PostPage, SUBMIT_ROUTE, SubmitPage } from "./posts";
import { Link, useRoute } from "./router";
import { SkillsPage } from "./skills";

// xterm is ~500 kB, and most visits never open the terminal, so it loads on
// demand instead of shipping in the landing-page bundle.
const TerminalPage = lazy(() =>
  import("./term/App").then((module) => ({ default: module.TerminalPage }))
);

function NavIcon({ name }: { name?: string }) {
  if (name === "question") {
    return <span className="pf-nav-icon" aria-hidden="true">?</span>;
  }
  if (name === "harness") {
    return (
      <span className="pf-nav-icon pf-nav-icon-img" aria-hidden="true">
        <img src="/icons/harness-32.png" alt="" width={18} height={18} />
      </span>
    );
  }
  return null;
}

function Nav({ route }: { route: string }) {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const activeRoute = canonicalRoute(route);

  useEffect(() => {
    setOpenMenu(null);
  }, [route]);

  useEffect(() => {
    if (!openMenu) return;
    function onPointerDown(event: MouseEvent) {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpenMenu(null);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [openMenu]);

  const toggle = (key: string) => setOpenMenu((prev) => (prev === key ? null : key));

  return (
    <nav className={`pf-nav${openMenu ? " has-open-menu" : ""}`} aria-label="Primary" ref={navRef}>
      {nav.map((item) =>
        item.children ? (
          <div
            className={`pf-nav-group${openMenu === item.label ? " is-open" : ""}`}
            key={item.label}
          >
            <button
              className="pf-nav-link pf-nav-trigger"
              type="button"
              aria-haspopup="menu"
              aria-expanded={openMenu === item.label}
              onClick={() => toggle(item.label)}
            >
              <NavIcon name={item.icon} />
              <span className="pf-nav-label">{item.label}</span>
              <span className="pf-nav-caret" aria-hidden="true">▾</span>
            </button>
            <div className="pf-nav-dropdown" role="menu">
              {item.children.map((child) => (
                <Link
                  className="pf-nav-dropdown-link"
                  key={child.route}
                  to={child.route}
                  onClick={() => setOpenMenu(null)}
                  aria-current={canonicalRoute(child.route) === activeRoute ? "page" : undefined}
                >
                  {child.label}
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <Link
            className="pf-nav-link"
            key={item.label}
            to={item.route ?? "/"}
            onClick={() => setOpenMenu(null)}
            aria-current={item.route && canonicalRoute(item.route) === activeRoute ? "page" : undefined}
          >
            {item.label}
          </Link>
        )
      )}
      <AccountMenu
        open={openMenu === "__account__"}
        onToggle={() => toggle("__account__")}
        onClose={() => setOpenMenu(null)}
      />
    </nav>
  );
}

export function Shell() {
  const route = useRoute();
  const resolvedRoute = canonicalRoute(route);
  const page = pageFor(resolvedRoute);
  const isTerminal = resolvedRoute === "/web-term";
  const isSkills = resolvedRoute === "/skills";
  const isDevlog = resolvedRoute === "/devlog";
  const isSubmit = resolvedRoute === SUBMIT_ROUTE;
  const postSlug = !isSubmit && route.startsWith(`${POSTS_ROUTE}/`) ? route.slice(POSTS_ROUTE.length + 1) : null;
  const account = ACCOUNT_PAGES[resolvedRoute];
  const legal =
    resolvedRoute === "/privacy"
      ? { title: "Privacy", Page: PrivacyPage }
      : resolvedRoute === "/terms"
        ? { title: "Terms", Page: TermsPage }
        : null;
  const handle = route.startsWith(`${PEOPLE_ROUTE}/`) ? route.slice(PEOPLE_ROUTE.length + 1) : null;
  const plain =
    account ??
    legal ??
    (resolvedRoute === MODERATION_ROUTE ? { title: "Moderation", Page: ModerationPage } : null) ??
    (handle ? { title: `@${handle}`, Page: () => <PublicProfilePage handle={handle} /> } : null);

  const title = isTerminal
    ? `Web term · ${site.title}`
    : isSkills || isSubmit || postSlug
      ? `Skills & Tools · ${site.title}`
    : isDevlog
      ? `Devlog · ${site.title}`
    : plain
      ? `${plain.title} · ${site.title}`
    : page
      ? page.route === "/"
        ? site.title
        : `${page.title} · ${site.title}`
      : `Not found · ${site.title}`;

  const heroText = isSkills || isSubmit ? "Skills" : isDevlog ? "Devlog" : page && page.route !== "/" ? page.title : null;

  useEffect(() => {
    document.title = title;
    const link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (link) {
      link.href = `https://imagoro.net${resolvedRoute === "/" ? "/" : resolvedRoute}`;
    }
  }, [title, resolvedRoute]);

  return (
    <div className={isTerminal ? "pf-shell pf-shell-term" : "pf-shell"}>
      <SeaBackdrop route={resolvedRoute} />
      <header className="pf-header">
        <Link className="pf-brand" to="/">
          <AsciiBrand
            text={site.title}
            fallback={
              <>
                <span aria-hidden="true" className="pf-brand-mark">
                  ◇
                </span>
                <span className="pf-brand-name">{site.title}</span>
              </>
            }
          />
        </Link>
        <Nav route={route} />
      </header>

      <main className={isTerminal ? "pf-main pf-main-term" : "pf-main"}>
        {heroText ? <AsciiHero text={heroText} /> : null}
        {isTerminal ? (
          <Suspense fallback={<p className="pf-muted">Loading terminal…</p>}>
            <TerminalPage />
          </Suspense>
        ) : isSkills ? (
          <SkillsPage />
        ) : isSubmit ? (
          <SubmitPage />
        ) : postSlug ? (
          <PostPage slug={postSlug} />
        ) : isDevlog ? (
          <DevlogPage />
        ) : plain ? (
          <plain.Page />
        ) : page ? (
          <PageView page={page} />
        ) : (
          <NotFound route={route} />
        )}
      </main>

      <footer className="pf-footer">
        <span className="pf-muted">{site.tagline}</span>
        <div className="pf-footer-links">
          {footerLinks.map((link) =>
            link.href.startsWith("/") ? (
              <Link key={link.href} className="pf-nav-link" to={link.href} aria-current={canonicalRoute(link.href) === resolvedRoute ? "page" : undefined}>
                {link.label}
              </Link>
            ) : (
              <a key={link.href} className="pf-nav-link" href={link.href} rel="noreferrer noopener" target="_blank">
                {link.label}
              </a>
            )
          )}
        </div>
      </footer>
    </div>
  );
}
