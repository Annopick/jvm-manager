# AGENTS.md - jvm-manager

## 项目概述

jvm-manager (`jvm-manager-cli`) 是一个纯 Node.js CLI 工具，用于在 Linux 上管理 JDK 安装。
单文件架构 (`bin/jvm.js`)，零运行时依赖，通过 npm 全局安装后提供 `jvm` 命令。

- **语言**: JavaScript (ES Modules)
- **运行时**: Node.js >= 14
- **模块系统**: ESM (`"type": "module"` in package.json)
- **依赖**: 零运行时依赖；仅 jest 作为 devDependency
- **平台**: 仅 Linux (Ubuntu/Debian, Fedora/CentOS/RHEL, Arch Linux)

## 构建 / 测试 / 发布命令

```bash
# 安装依赖
npm install

# 运行全部测试
npm test
# 等价于: node --experimental-vm-modules node_modules/jest/bin/jest.js

# 运行单个测试文件
node --experimental-vm-modules node_modules/jest/bin/jest.js test/basic.spec.mjs

# 运行匹配名称的测试
node --experimental-vm-modules node_modules/jest/bin/jest.js -t "should display help"

# 验证 CLI 可执行
npm run check          # node bin/jvm.js --help

# 本地链接为全局命令
npm run link           # npm unlink && npm link

# 构建 (仅拷贝文件到 dist/)
npm run build
```

### CI/CD

- GitHub Actions: `.github/workflows/publish.yml`
- 推送 `main` 分支触发构建，推送 `v*` 标签触发 npm 发布
- CI 使用 Node.js 18

## 项目结构

```
bin/jvm.js           # 唯一源文件，包含所有业务逻辑 (~800 行)
shell/jvm.sh         # Shell 集成脚本 (由 jvm init 输出，注入 CLI 路径)
test/
  basic.spec.mjs     # Jest 测试 (ESM, .spec.mjs 格式)
  debug.js            # 调试脚本 (非测试)
  detectLatestBuild.js # 辅助脚本 (非测试)
  installSystem.js    # 辅助脚本 (非测试)
package.json
```

## 代码风格

### 通用规则

- **无 linter/formatter 配置** — 项目未使用 ESLint/Prettier，遵循现有代码风格即可
- 缩进: 2 空格
- 字符串: 主文件 (`bin/jvm.js`) 使用**单引号**，测试文件使用**双引号**
- 分号: 必须加分号
- 行尾: LF (Unix)
- 最大行宽: 无硬性限制，但保持合理 (~120 字符)

### 导入风格

```javascript
// ESM import — 仅使用 Node.js 内置模块，无第三方依赖
import { execSync } from 'child_process';
import { existsSync, mkdirSync, readFileSync } from 'fs';
import { dirname, join, resolve } from 'path';
import { homedir } from 'os';

// 测试文件中也可使用 node: 前缀
import { existsSync, readdirSync } from 'node:fs';
```

- 使用**命名导入** (named imports)，不使用默认导入
- 主文件使用裸模块名 (`'fs'`)，测试/调试脚本中也使用 `'node:fs'` 前缀
- 导入顺序: child_process → fs → path → os

### 函数风格

- 所有功能使用**顶层 function 声明** (非箭头函数、非 class)
- 函数命名: camelCase
- 常量: UPPER_SNAKE_CASE（仅限模块级别常量）
- 无 async/await — 所有外部命令通过 `execSync` 同步执行

```javascript
// 常量定义
const APP_NAME = 'jvm-manager';
const HOME = homedir();
const APP_DIR = join(HOME, '.local', 'share', APP_NAME);

// 函数定义
function install(version) { ... }
function listInstalled() { ... }
```

### 错误处理

```javascript
// 致命错误: 使用 fail() 打印消息并 process.exit(1)
function fail(msg) {
  console.error(`Error: ${msg}`);
  process.exit(1);
}

// 外部命令执行: try/catch 包裹 execSync
try {
  run('sudo apt update -qq');
} catch (err) {
  console.error('Failed to update...');
  fail('Failed to install OpenJDK');
}

// 顶层命令分发的 catch:
try { ... } catch (error) {
  const message = error?.stderr || error?.message || String(error);
  fail(message);
}
```

- 使用 `console.error()` 输出错误信息
- 使用 `console.log()` 输出正常信息
- 非致命警告直接 `console.log(err)` 后继续

### 外部命令执行

```javascript
// 统一通过 run() 封装 execSync
function run(cmd, options = {}) {
  return execSync(cmd, {
    stdio: ['ignore', 'pipe', 'pipe'],
    encoding: 'utf8',
    ...options
  }).trim();
}
```

- 路径参数用双引号包裹: `run('readlink -f "' + path + '"')`
- 字符串拼接使用 `+` 运算符（非模板字符串），主文件中两者混用
- 模板字符串主要用于用户提示消息

### 测试规范

- 框架: Jest 29，ESM 模式 (`--experimental-vm-modules`)
- 测试文件: `test/**/*.spec.mjs` 或 `test/**/*.test.js`
- 测试风格: `describe()` + `it()` (非 `test()`)
- 通过 `execSync` 调用 `node bin/jvm.js` 进行集成测试
- 断言: `expect(...).toContain()`, `expect(...).not.toThrowError()`

```javascript
// 测试辅助函数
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
    expect(helpOutput.toLowerCase()).toContain("usage:");
  });
});
```

## 关键约束

1. **零依赖原则** — 不引入任何运行时第三方依赖
2. **单文件架构** — 所有逻辑在 `bin/jvm.js` 中，如需拆分需与维护者确认
3. **仅限 Linux** — 不考虑 macOS/Windows 兼容
4. **同步执行** — 使用 `execSync`，不使用 async/await
5. **ESM 模块** — 使用 `import`/`export`，不使用 `require()`
6. **注释语言** — 代码注释使用中文或英文均可（现有代码中混用）
7. **commit 消息** — 中文，格式: `fix: 修复xxx` / `feat: 新增xxx`

## 数据目录

- 应用根目录: `~/.local/share/jvm-manager/`
- JDK 存储: `~/.local/share/jvm-manager/jdks/`
- 当前全局版本: `~/.local/share/jvm-manager/current` (符号链接)
- 项目版本: 项目根目录的 `.jvmrc` 文件
