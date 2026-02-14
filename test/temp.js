function detectSystemJdks() {
  const versions = new Set();
  
  try {
    if (existsSync("/usr/lib/jvm")) {
      const entries = readdirSync("/usr/lib/jvm", { withFileTypes: true });
      for (const entry of entries) {
        if (entry.isDirectory() && entry.name.includes("-amd64") || entry.name.includes("-aarch64")) {
          const match17 = entry.name.match(/java-17/);
          const match8 = entry.name.match(/java-8/);
          const match21 = entry.name.match(/java-21/);
          if (match17) versions.add("17");
          if (match8) versions.add("8");
          if (match21) versions.add("21");
        }
      }
    }
  } catch (err) {
    // Ignore errors when /usr/lib/jvm doesn't exist
  }

  try {
    const versionStr = run("java -version 2>&1 | head -1");
    const match = versionStr.match(/version "(.*)"/);
    if (match) {
      const javaVersion = match[1];
      if (javaVersion.startsWith("1.")) {
        const oldVersion = javaVersion.match(/1\.(\d+)\.0/);
        if (oldVersion) {
          versions.add(oldVersion[1]);
        }
      } else {
        const newVersion = javaVersion.match(/(\d+)/);
        if (newVersion) {
          versions.add(newVersion[1]);
        }
      }
    }
  } catch (err) {
    // Ignore errors when java is not available
  }

  return Array.from(versions).sort((a, b) => Number(a) - Number(b));
}