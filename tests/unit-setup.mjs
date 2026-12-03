const LOOPBACK_HOSTNAMES = new Set(["localhost", "127.0.0.1", "[::1]"]);
const realFetch = globalThis.fetch;

// Why: TZ is set before any test reads a date, and fetch refuses every host but loopback, so a unit test cannot reach the network by mistake.
process.env.TZ = "UTC";

// Why: a plain assignment, not vi.stubGlobal, because vi.unstubAllGlobals would undo it before the next test file.
globalThis.fetch = (input, init) => {
  const href = input instanceof Request ? input.url : String(input);
  const { hostname } = new URL(href, "http://localhost/");
  if (!LOOPBACK_HOSTNAMES.has(hostname)) {
    throw new Error(`A unit test tried to reach ${hostname}. Unit tests do not use the network.`);
  }
  return realFetch(input, init);
};
