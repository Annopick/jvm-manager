function main() {
  const args = process.argv.slice(2);
  const cmd = args[0];
  if (!cmd || cmd === "-h" || cmd === "--help" || cmd === "help") {
    usage();
    return;
  }

  try {
    if (cmd === "install") {
      const version = args[1];
      if (!version) fail("Missing version. Example: jvm install 17");
      install(version);
      return;
    }
    if (cmd === "link") {
      const systemPath = args[1];
      const version = args[2];
      if (!systemPath || !version) fail("Usage: jvm link <system-path> <version>");
      linkSystemJdk(systemPath, version);
      return;
    }
    if (cmd === "list") {
      listInstalled();
      return;
    }
    if (cmd === "use") {
      const version = args[1];
      if (!version) fail("Missing version. Example: jvm use 21 --global");
      const flags = parseFlags(args.slice(2));
      if (flags.global && flags.project) {
        fail("Cannot use --global and --project together");
      }
      if (flags.project) {
        setProject(version);
      } else {
        setGlobal(version);
      }
      return;
    }
    if (cmd === "env") {
      const flags = parseFlags(args.slice(1));
      if (flags.global && flags.project) {
        fail("Cannot use --global and --project together");
      }
      if (flags.project) {
        printEnv("project");
      } else {
        printEnv("global");
      }
      return;
    }
    if (cmd === "current") {
      showCurrent();
      return;
    }
    if (cmd === "doctor") {
      doctor();
      return;
    }
    if (cmd === "remove") {
      const version = args[1];
      if (!version) fail("Missing version. Example: jvm remove 17");
      removeJdk(version);
      return;
    }
  } catch (error) {
    const message = error?.stderr || error?.message || String(error);
    fail(message);
  }

  fail(`Unknown command: ${cmd}`);
}