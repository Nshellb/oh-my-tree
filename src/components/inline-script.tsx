"use client";

/**
 * Runs while the HTML is parsed, before the first paint. The type differs on the
 * client because React warns about executable scripts it renders in the browser.
 */
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
