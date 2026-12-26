import { lazy, Suspense, type ReactNode } from "react";
import { findPage, type Page, type Section } from "./content";
import { formatAttrs } from "./format";
import { reducedMotion } from "./effects";
import { Link } from "./router";

const NotFoundGame = lazy(() => import("./game/NotFoundGame").then((module) => ({ default: module.NotFoundGame })));

function CtaLink({ label, href, variant = "primary" }: { label: string; href: string; variant?: "primary" | "secondary" | "ghost" }) {
  const internal = href.startsWith("/");
  const cls =
    variant === "secondary"
      ? "pf-btn pf-btn-secondary"
      : variant === "ghost"
        ? "pf-btn pf-btn-ghost"
        : "pf-btn";
  return (
    <a
      className={cls}
      href={href}
      {...(internal ? {} : { target: "_blank", rel: "noreferrer noopener" })}
    >
      {label}
    </a>
  );
}

function SectionView({ section, index }: { section: Section; index: number }) {
  const f = (element: string) => formatAttrs(section.style, index, element);
  switch (section.kind) {
    case "hero": {
      const hasSplit = Boolean(section.trace);
      return (
        <section
          className={hasSplit ? "pf-section pf-hero pf-hero-split" : "pf-section pf-hero"}
          aria-labelledby={index === 0 ? "pf-hero-heading" : undefined}
          {...f("tile")}
        >
          <div className="pf-hero-copy">
            {section.kicker ? <p className="pf-hero-kicker">{section.kicker}</p> : null}
            <h1 id={index === 0 ? "pf-hero-heading" : undefined} {...f("headline")}>
              {section.headline}
            </h1>
            <p className="pf-sub" {...f("sub")}>
              {section.sub}
            </p>
            {section.actions && section.actions.length > 0 ? (
              <div className="pf-cta-links pf-hero-actions">
                {section.actions.map((action) => (
                  <CtaLink key={action.href} label={action.label} href={action.href} variant={action.variant} />
                ))}
              </div>
            ) : null}
            {section.clarifier ? <p className="pf-hero-clarifier">{section.clarifier}</p> : null}
          </div>

          {section.trace ? (
            <div className="pf-hero-trace" role="region" aria-label="Example Policy Execution Trace">
              <div className="pf-trace-bar">
                <span className="pf-trace-title">{section.trace.title}</span>
                <span className="pf-trace-badge">{section.trace.badge}</span>
              </div>
              <pre className="pf-trace-log">{section.trace.lines.join("\n")}</pre>
            </div>
          ) : null}
        </section>
      );
    }

    case "features":
      return (
        <section className="pf-section" {...f("tile")}>
          {section.headline ? <h2 {...f("headline")}>{section.headline}</h2> : null}
          <ul className="pf-cards" {...f("cards")}>
            {section.features.map((feature) => (
              <li className="pf-card" key={feature.title}>
                <h3>{feature.title}</h3>
                <p>{feature.body}</p>
              </li>
            ))}
          </ul>
        </section>
      );

    case "text":
      return (
        <section className="pf-section" {...f("tile")}>
          {section.headline ? <h2 {...f("headline")}>{section.headline}</h2> : null}
          {section.sub ? (
            <p className="pf-sub" {...f("sub")}>
              {section.sub}
            </p>
          ) : null}
          {section.points ? (
            <ul className="pf-points" {...f("points")}>
              {section.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          ) : null}
        </section>
      );

    case "flow":
      return (
        <section className="pf-section" {...f("tile")}>
          <h2 {...f("headline")}>{section.headline}</h2>
          <p className="pf-sub" {...f("sub")}>
            {section.sub}
          </p>
          <ol className="pf-flow" {...f("steps")}>
            {section.nodes.map((node) => (
              <li className="pf-flow-node" key={node.name}>
                <span className="pf-flow-name">{node.name}</span>
                <span className="pf-flow-body">{node.body}</span>
              </li>
            ))}
          </ol>
        </section>
      );

    case "cta":
      return (
        <section className="pf-section" {...f("tile")}>
          <h2 {...f("headline")}>{section.headline}</h2>
          <p className="pf-sub" {...f("sub")}>
            {section.sub}
          </p>
          <div className="pf-cta-links" {...f("buttons")}>
            {section.links.map((link) => (
              <CtaLink key={link.href} label={link.label} href={link.href} />
            ))}
          </div>
        </section>
      );
  }
}

/** `aside` goes after the first section: the home page's login panel sits under the hero. */
export function PageView({ page, aside = null }: { page: Page; aside?: ReactNode }) {
  return (
    <article className="pf-page">
      {page.route === "/" ? null : (
        <header className="pf-page-head">
          <h1>{page.title}</h1>
          <p className="pf-sub">{page.description}</p>
        </header>
      )}
      {page.sections.slice(0, 1).map((section, index) => (
        <SectionView key={index} section={section} index={index} />
      ))}
      {aside}
      {page.sections.slice(1).map((section, index) => (
        <SectionView key={index + 1} section={section} index={index + 1} />
      ))}
    </article>
  );
}

function NotFoundText({ route }: { route: string }) {
  return (
    <>
      <header className="pf-page-head">
        <h1>Not found</h1>
        <p className="pf-sub">No page matches {route}.</p>
      </header>
      <div className="pf-cta-links" aria-label="Published pages">
        <Link to="/" className="pf-btn">
          home
        </Link>
        <Link to="/how-it-works" className="pf-btn">
          /how-it-works
        </Link>
        <Link to="/architecture" className="pf-btn">
          /architecture
        </Link>
        <Link to="/why" className="pf-btn">
          /why
        </Link>
        <Link to="/skills" className="pf-btn">
          /skills
        </Link>
        <Link to="/devlog" className="pf-btn">
          /devlog
        </Link>
        <Link to="/web-term" className="pf-btn">
          /web-term
        </Link>
        <Link to="/contact" className="pf-btn">
          /contact
        </Link>
      </div>
    </>
  );
}

export function NotFound({ route }: { route: string }) {
  const text = <NotFoundText route={route} />;
  return (
    <article className="pf-page">
      {reducedMotion ? (
        text
      ) : (
        <Suspense fallback={text}>
          <NotFoundGame>{text}</NotFoundGame>
        </Suspense>
      )}
    </article>
  );
}

export function pageFor(route: string): Page | undefined {
  return findPage(route);
}
