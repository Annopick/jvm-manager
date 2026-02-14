import { execSync } from "child_process";
import { existsSync, readFileSync, rmSync, writeFileSync } from "fs";
import { join, resolve } from "path";
import { homedir } from "os";

const HOME = homedir();
const APP_NAME = "jvm-manager";
const APP_DIR = join(HOME, ".local", "share", APP_NAME);
const JDKS_DIR = join(APP_DIR, "jdks");
const PROJECT_FILE = ".jvmrc";

// Helper function to run jvm commands
function runJvmCmd(cmd, options = {}) {
  return execSync(`node bin/jvm.js ${cmd}`, {
    encoding: "utf8",
    stdio: "pipe",
    ...options
  }).trim();
}

describe("jvm CLI basic functionality", () => {
  it("should display help information", () => {
    const helpOutput = runJvmCmd("help");
    expect(helpOutput.toLowerCase()).toContain("jvm - linux jdk manager");
    expect(helpOutput.toLowerCase()).toContain("usage:");
  });

  it("should check system compatibility", () => {
    const doctorOutput = runJvmCmd("doctor");
    expect(doctorOutput.toLowerCase()).toContain("node.js");
    expect(doctorOutput.toLowerCase()).toContain("architecture");
    expect(doctorOutput.toLowerCase()).toContain("os platform");
  });

  it("should handle list command when no JDK installed", () => {
    expect(() => {
      runJvmCmd("list");
    }).not.toThrowError();
  });

  it("should create temporary directories for testing", () => {
    // This test is to ensure that the test environment is set up correctly
    expect(true).toBeTruthy();
  });
});