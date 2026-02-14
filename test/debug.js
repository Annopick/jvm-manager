#!/usr/bin/env node
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

const APP_NAME = "jvm-manager";
const HOME = process.env.HOME;
const APP_DIR = join(HOME, ".local", "share", APP_NAME);
const JDKS_DIR = join(APP_DIR, "jdks");

console.log("=== System JVM directory ===");
if (existsSync("/usr/lib/jvm")) {
  console.log("/usr/lib/jvm exists");
  console.log("Directories in /usr/lib/jvm:");
  readdirSync("/usr/lib/jvm", { withFileTypes: true }).forEach(entry => {
    console.log(`  ${entry.name} (${entry.isDirectory() ? "directory" : "file"})`);
  });
} else {
  console.log("/usr/lib/jvm does NOT exist");
}

console.log("\n=== Local jvm-manager directory ===");
if (existsSync(APP_DIR)) {
  console.log(APP_DIR + " exists");
  console.log("Contents:");
  readdirSync(APP_DIR, { withFileTypes: true }).forEach(entry => {
    console.log(`  ${entry.name} (${entry.isDirectory() ? "directory" : "file"})`);
    if (entry.isDirectory() && entry.name === "jdks") {
      console.log("  jdks contents:");
      readdirSync(JDKS_DIR, { withFileTypes: true }).forEach(jdkEntry => {
        console.log(`    ${jdkEntry.name}`);
      });
    }
  });
} else {
  console.log(APP_DIR + " does NOT exist");
}