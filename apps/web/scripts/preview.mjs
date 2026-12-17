import { createRequire } from "node:module";

// Limit draft access to an explicitly started, loopback-only development server.
process.env.GTG_PREVIEW_DRAFTS = "1";
process.argv = [process.execPath, "next", "dev", "--hostname", "127.0.0.1", "--port", process.env.PORT || "3000"];
createRequire(import.meta.url)("next/dist/bin/next");
