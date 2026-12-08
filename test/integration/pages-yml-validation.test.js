import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { build } from "esbuild";
import { expect, test } from "vitest";
import YAML from "yaml";
import { ROOT_DIR } from "#lib/paths.js";
import { withTempDirAsync } from "#test/test-utils.js";

const PAGES_CMS_REPO = "https://github.com/pages-cms/pages-cms";
// Validate against a released schema, not whichever revision is on main.
const PAGES_CMS_RELEASE = "3.2.0";
const CLONE_TIMEOUT_MS = 120_000;

test(
  ".pages.yml passes the Pages CMS configuration schema",
  ({ skip }) =>
    withTempDirAsync("pages-cms-validation", async (dir) => {
      const upstream = path.join(dir, "pages-cms");
      const clone = spawnSync(
        "git",
        [
          "clone",
          "--depth",
          "1",
          "--branch",
          PAGES_CMS_RELEASE,
          PAGES_CMS_REPO,
          upstream,
        ],
        { encoding: "utf8", timeout: CLONE_TIMEOUT_MS },
      );
      if (clone.status !== 0) {
        const reason = clone.error?.message ?? clone.stderr.trim();
        const message = `Could not clone ${PAGES_CMS_REPO} at ${PAGES_CMS_RELEASE}: ${reason}`;
        if (process.env.CI) throw new Error(message);
        console.warn(`Skipping Pages CMS schema validation: ${message}`);
        return skip();
      }

      // Bundle the released schema with its own field registry and module
      // aliases. Our Zod package already ships the v4 entry point it uses.
      const schemaPath = path.join(dir, "configuration-schema.mjs");
      await build({
        absWorkingDir: ROOT_DIR,
        entryPoints: [
          path.join(upstream, "src/shared/configuration-schema.ts"),
        ],
        tsconfig: path.join(upstream, "tsconfig.json"),
        alias: { zod: "zod/v4" },
        bundle: true,
        format: "esm",
        platform: "node",
        outfile: schemaPath,
      });
      const { ConfigurationSchema } = await import(schemaPath);
      const source = fs.readFileSync(path.join(ROOT_DIR, ".pages.yml"), "utf8");
      const result = ConfigurationSchema.safeParse(YAML.parse(source));

      if (!result.success) {
        const messages = result.error.issues.map((issue) => {
          const loc = issue.path.join(".");
          return `  [${issue.code}] ${loc}: ${issue.message}`;
        });
        throw new Error(
          `.pages.yml validation failed with ${messages.length} error(s):\n${messages.join("\n")}`,
        );
      }

      expect(result.success).toBe(true);
    }),
  CLONE_TIMEOUT_MS + 10_000,
);
