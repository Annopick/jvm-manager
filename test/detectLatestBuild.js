function detectLatestBuild(version) {
  const arch = detectArch();
  
  let osArch = "x64";
  if (arch === "arm64") {
    osArch = "aarch64";
  }
  
  const url = `https://download.java.net/java/GA/jdk${version}/latest/openjdk-${version}_linux-${osArch}_bin.tar.gz`;
  const filename = `openjdk-${version}_linux-${osArch}_bin.tar.gz`;
  
  return {
    link: url,
    filename: filename
  };
}