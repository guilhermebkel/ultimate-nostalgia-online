import { test as base, expect } from "@playwright/test";

const LOOPBACK_HOSTNAMES = new Set(["localhost", "127.0.0.1", "[::1]"]);
// Why: the site loads the owner's analytics script from this URL; a test answers it with an empty script instead of letting it leave the machine.
const ANALYTICS_SCRIPT_URL = "https://static.guilherr.me/js/gbkel.js";

// Why: tests must not depend on the network, so every request that leaves loopback is aborted, in the context, so popups and workers of a test are covered too.
export const test = base.extend({
  context: async ({ context }, use) => {
    await context.route(
      (url) => !LOOPBACK_HOSTNAMES.has(url.hostname),
      (route) =>
        route.request().url() === ANALYTICS_SCRIPT_URL
          ? route.fulfill({ contentType: "text/javascript", body: "" })
          : route.abort(),
    );
    await use(context);
  },
});

export { expect };
