function install(version) {
  ensureDirs();
  if (!/^\d+$/.test(version)) {
    fail("Version should be a major number, e.g. 8, 11, 17, 21");
  }
  const target = join(JDKS_DIR, version);
  if (existsSync(target)) {
    console.log(`JDK ${version} already installed: ${target}`);
    return;
  }
  
  // Detect OS and use appropriate package manager
  const osRelease = getOSRelease();
  console.log(`Detected OS: ${osRelease.PRETTY_NAME}`);
  
  if (osRelease.ID === "ubuntu" || osRelease.ID === "debian") {
    // For Ubuntu/Debian, use apt package manager
    installUbuntuDebian(version, target);
  } else if (osRelease.ID === "fedora" || osRelease.ID === "centos" || osRelease.ID === "rhel") {
    // For Fedora/CentOS/RHEL, use dnf/yum
    installFedoraCentOSRHEL(version, target);
  } else if (osRelease.ID === "arch") {
    // For Arch Linux, use pacman
    installArchLinux(version, target);
  } else {
    // For other OSes, fall back to downloading
    installFromDownload(version, target);
  }
}

function installUbuntuDebian(version, target) {
  const packageName = `openjdk-${version}-jdk`;
  
  console.log(`Installing OpenJDK ${version} using apt...`);
  run(`sudo apt update`);
  run(`sudo apt install -y ${packageName}`);
  
  // Find the installed JDK path
  let jdkPath;
  if (existsSync("/usr/lib/jvm")) {
    const entries = readdirSync("/usr/lib/jvm", { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isDirectory() && entry.name.includes(`java-${version}`)) {
        jdkPath = join("/usr/lib/jvm", entry.name);
        break;
      }
    }
  }
  
  if (!jdkPath) {
    fail(`Could not find installed OpenJDK ${version} in /usr/lib/jvm`);
  }
  
  // Create symlink to system JDK
  symlinkSync(jdkPath, target, "dir");
  console.log(`Installed OpenJDK ${version} at ${target}`);
}

function installFedoraCentOSRHEL(version, target) {
  const packageName = `java-${version}-openjdk-devel`;
  
  console.log(`Installing OpenJDK ${version} using dnf...`);
  run(`sudo dnf install -y ${packageName}`);
  
  // Find the installed JDK path
  let jdkPath;
  if (existsSync("/usr/lib/jvm")) {
    const entries = readdirSync("/usr/lib/jvm", { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isDirectory() && entry.name.includes(`java-${version}`)) {
        jdkPath = join("/usr/lib/jvm", entry.name);
        break;
      }
    }
  }
  
  if (!jdkPath) {
    fail(`Could not find installed OpenJDK ${version} in /usr/lib/jvm`);
  }
  
  // Create symlink to system JDK
  symlinkSync(jdkPath, target, "dir");
  console.log(`Installed OpenJDK ${version} at ${target}`);
}

function installArchLinux(version, target) {
  const packageName = `jdk${version}-openjdk`;
  
  console.log(`Installing OpenJDK ${version} using pacman...`);
  run(`sudo pacman -Syu --noconfirm ${packageName}`);
  
  // Find the installed JDK path
  let jdkPath;
  if (existsSync("/usr/lib/jvm")) {
    const entries = readdirSync("/usr/lib/jvm", { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isDirectory() && entry.name.includes(`java-${version}`)) {
        jdkPath = join("/usr/lib/jvm", entry.name);
        break;
      }
    }
  }
  
  if (!jdkPath) {
    fail(`Could not find installed OpenJDK ${version} in /usr/lib/jvm`);
  }
  
  // Create symlink to system JDK
  symlinkSync(jdkPath, target, "dir");
  console.log(`Installed OpenJDK ${version} at ${target}`);
}

function installFromDownload(version, target) {
  const { link, filename } = detectLatestBuild(version);
  const tmpDir = run("mktemp -d");
  const tarPath = join(tmpDir, filename);

  try {
    console.log(`Downloading JDK ${version}...`);
    run(`curl -fL "${link}" -o "${tarPath}"`, { stdio: "inherit" });
    mkdirSync(target, { recursive: true });
    run(`tar -xzf "${tarPath}" -C "${target}" --strip-components=1`, { stdio: "inherit" });
  } catch (error) {
    rmSync(target, { recursive: true, force: true });
    throw error;
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
  console.log(`Installed JDK ${version} at ${target}`);
}

function getOSRelease() {
  const releaseFile = "/etc/os-release";
  if (!existsSync(releaseFile)) {
    return {
      ID: "unknown",
      PRETTY_NAME: "Unknown"
    };
  }
  
  const content = readFileSync(releaseFile, "utf8");
  const releaseInfo = {};
  
  content.split("\n").forEach(line => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith("#")) {
      const [key, value] = trimmed.split("=");
      releaseInfo[key] = value ? value.replace(/['"]/g, "") : "";
    }
  });
  
  return releaseInfo;
}