import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { canonicalRoute, findPage, nav } from "../src/content";

describe("domain cutover files", () => {
  it("ships SPA fallback _redirects", () => {
    const redirects = readFileSync(resolve("public", "_redirects"), "utf8").trim();
    expect(redirects).toBe("/* /index.html 200");
  });

  it("ships HSTS and security _headers", () => {
    const headers = readFileSync(resolve("public", "_headers"), "utf8");
    expect(headers).toContain("Strict-Transport-Security: max-age=31536000; includeSubDomains; preload");
    expect(headers).toContain("X-Content-Type-Options: nosniff");
    expect(headers).toContain("Referrer-Policy: strict-origin-when-cross-origin");
  });
});

describe("routes, aliases and navigation", () => {
  it("resolves canonical routes and legacy aliases without 404s", () => {
    expect(canonicalRoute("/how-it-works")).toBe("/how-it-works");
    expect(canonicalRoute("/services")).toBe("/how-it-works");
    expect(canonicalRoute("/architecture")).toBe("/architecture");
    expect(canonicalRoute("/insights")).toBe("/architecture");
    expect(canonicalRoute("/web-term")).toBe("/web-term");
    expect(canonicalRoute("/term")).toBe("/web-term");
    expect(canonicalRoute("/terminal")).toBe("/web-term");

    expect(findPage("/how-it-works")?.title).toBe("How it works");
    expect(findPage("/services")?.title).toBe("How it works");
    expect(findPage("/architecture")?.title).toBe("Architecture");
    expect(findPage("/insights")?.title).toBe("Architecture");
    expect(findPage("/why")?.title).toBe("Why");
  });

  it("places Devlog inside the About us dropdown and Web term in Tools", () => {
    const about = nav.find((item) => item.label === "About us");
    expect(about?.children?.map((c) => c.route)).toEqual(["/why", "/how-it-works", "/architecture", "/devlog"]);

    const tools = nav.find((item) => item.label === "Tools");
    expect(tools?.children?.map((c) => c.route)).toEqual(["/web-term", "/skills"]);
  });

  it("replaces the homepage hero with the Kao/Scout ecosystem copy and trace", () => {
    const home = findPage("/");
    const hero = home?.sections[0];
    expect(hero?.kind).toBe("hero");
    if (hero?.kind === "hero") {
      expect(hero.sub).toContain("Kao creates and acts, Scout keeps it all running.");
      expect(hero.actions?.map((a) => a.href)).toEqual(["/web-term", "/architecture", "/devlog"]);
      expect(hero.trace?.badge).toBe("FAIL-CLOSED");
      expect(hero.trace?.lines.join("\n")).toContain("[04] COMMIT");
    }
  });

  it("includes the side-scrollable concept menu on the architecture page", () => {
    const arch = findPage("/architecture");
    const scroller = arch?.sections.find((s) => s.kind === "scroller");
    expect(scroller?.kind).toBe("scroller");
    if (scroller?.kind === "scroller") {
      expect(scroller.items.map((i) => i.title)).toEqual([
        "Imagoro Client Tools",
        "Kao",
        "Scout",
        "Mesh & Shared Board"
      ]);
    }
  });
});
