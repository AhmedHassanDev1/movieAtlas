import { test as base, expect } from "@playwright/test";

// Posters, backdrops and video embeds come from third parties. Waiting for them makes the
// suite depend on their speed, so they are replaced with a 1x1 image.
const PIXEL = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M/wHwAF/gL+XwAAAABJRU5ErkJggg==",
  "base64",
);

export const test = base.extend({
  context: async ({ context }, run) => {
    await context.route(/\/_next\/image|image\.tmdb\.org|res\.cloudinary\.com|ytimg\.com/, (route) =>
      route.fulfill({ contentType: "image/png", body: PIXEL }),
    );
    await context.route(/youtube(-nocookie)?\.com/, (route) => route.abort());
    await run(context);
  },
});

export { expect };
