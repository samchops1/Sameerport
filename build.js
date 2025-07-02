#!/usr/bin/env node

import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

async function build() {
  try {
    console.log("Building frontend...");
    await execAsync("vite build --config vite.config.ts");

    console.log("Building backend with ESM format...");
    await execAsync(
      "esbuild server/index.ts --platform=node --packages=external --bundle --format=esm --outdir=dist",
    );

    console.log("Build completed successfully!");
  } catch (error) {
    console.error("Build failed:", error);
    console.error("Error details:", error.stdout, error.stderr);
    process.exit(1);
  }
}

build();
