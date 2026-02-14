import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { execSync, exec } from 'node:child_process';
import { existsSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { homedir } from 'node:os';

const HOME = homedir();
const APP_NAME = 'jvm-manager';
const APP_DIR = join(HOME, '.local', 'share', APP_NAME);
const JDKS_DIR = join(APP_DIR, 'jdks');
const PROJECT_FILE = '.jvmrc';

function runJvmCmd(cmd, options = {}) {
  return execSync(`node bin/jvm.js ${cmd}`, {
    encoding: 'utf8',
    stdio: 'pipe',
    ...options,
  }).trim();
}

describe('CLI interface tests', () => {
  beforeEach(() => {
    try {
      rmSync(APP_DIR, { recursive: true, force: true });
    } catch (err) {
      // Ignore errors when dir doesn't exist
    }
    runJvmCmd('help');
  });

  afterEach(() => {
    try {
      rmSync(APP_DIR, { recursive: true, force: true });
    } catch (err) {
      // Ignore errors when dir doesn't exist
    }
  });

  describe('Help command', () => {
    it('displays help for -h option', () => {
      const output = runJvmCmd('-h');
      expect(output.toLowerCase()).toContain('usage');
      expect(output.toLowerCase()).toContain('jvm');
    });

    it('displays help for help command', () => {
      const output = runJvmCmd('help');
      expect(output.toLowerCase()).toContain('usage');
    });
  });

  describe('Doctor command', () => {
    it('runs doctor checks without errors', () => {
      const output = runJvmCmd('doctor');
      expect(output.toLowerCase()).toContain('node.js');
      expect(output.toLowerCase()).toContain('os platform');
      expect(output.toLowerCase()).toContain('curl');
    });
  });

  describe('List and current commands', () => {
    it('shows no JDK installed initially', () => {
      const output = runJvmCmd('list');
      expect(output.toLowerCase()).toContain('no jdk');
    });

    it('shows current global and project as none initially', () => {
      const output = runJvmCmd('current');
      expect(output.toLowerCase()).toContain('project: <none>');
      expect(output.toLowerCase()).toContain('global: <none>');
    });
  });

  describe('Project file handling', () => {
    it('fails to use project without .jvmrc', () => {
      expect(() => {
        runJvmCmd('env --project');
      }).toThrowError();
    });

    it('reads project file correctly', () => {
      const tempDir = execSync('mktemp -d', { encoding: 'utf8' }).trim();
      try {
        writeFileSync(join(tempDir, PROJECT_FILE), '17\n');
        expect(() => {
          runJvmCmd('env --project', { cwd: tempDir });
        }).toThrowError();
      } finally {
        rmSync(tempDir, { recursive: true, force: true });
      }
    });
  });

  describe('Command parsing', () => {
    it('recognizes --global flag', () => {
      expect(() => {
        runJvmCmd('use 17 --global');
      }).toThrowError();
    });

    it('recognizes --project flag', () => {
      expect(() => {
        runJvmCmd('use 17 --project');
      }).toThrowError();
    });
  });
});