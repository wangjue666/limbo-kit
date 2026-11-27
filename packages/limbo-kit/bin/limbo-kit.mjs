#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const USAGE = `limbo-kit CLI

Usage:
  limbo-kit init-skill [options]

Options:
  -g, --global       Install into ~/.gemini/config/skills/limbo-kit
  -d, --dir <path>   Custom destination directory (default: .agents/skills/limbo-kit)
  -f, --force        Overwrite existing files if present
  -h, --help         Show this help message
`;

function parseArgs(argv) {
  let command = null;
  let globalInstall = false;
  let customDir = null;
  let force = false;
  let help = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') {
      help = true;
    } else if (arg === '-g' || arg === '--global') {
      globalInstall = true;
    } else if (arg === '-f' || arg === '--force') {
      force = true;
    } else if (arg === '-d' || arg === '--dir') {
      const next = argv[i + 1];
      if (!next || next.startsWith('-')) {
        throw new Error(`Missing directory path after ${arg}.`);
      }
      customDir = next;
      i += 1;
    } else if (arg.startsWith('--dir=')) {
      const val = arg.slice('--dir='.length);
      if (!val) {
        throw new Error('Missing directory path after --dir=.');
      }
      customDir = val;
    } else if (arg.startsWith('-')) {
      throw new Error(`Unknown option: ${arg}`);
    } else if (!command) {
      command = arg;
    } else {
      throw new Error(`Unexpected argument: ${arg}`);
    }
  }

  return { command, globalInstall, customDir, force, help };
}

function resolveDestination({ globalInstall, customDir }) {
  if (customDir) {
    return path.resolve(process.cwd(), customDir);
  }
  if (globalInstall) {
    return path.join(os.homedir(), '.gemini', 'config', 'skills', 'limbo-kit');
  }
  return path.join(process.cwd(), '.agents', 'skills', 'limbo-kit');
}

function runInitSkill(parsed) {
  const sourceDir = path.resolve(fileURLToPath(new URL('../skills/limbo-kit', import.meta.url)));
  const sourceSkillMd = path.join(sourceDir, 'SKILL.md');
  if (!fs.existsSync(sourceSkillMd)) {
    throw new Error(`Bundled skill directory not found at ${sourceDir}.`);
  }

  const destDir = resolveDestination(parsed);
  if (path.resolve(sourceDir) === path.resolve(destDir)) {
    console.log(`Target is already the bundled skill directory: ${destDir}`);
    return 0;
  }

  const destSkillMd = path.join(destDir, 'SKILL.md');
  if (fs.existsSync(destSkillMd) && !parsed.force) {
    console.error(`Skill already exists at ${destDir}. Re-run with --force to overwrite.`);
    return 1;
  }

  fs.mkdirSync(path.dirname(destDir), { recursive: true });
  fs.cpSync(sourceDir, destDir, { recursive: true, force: true });

  console.log(`Installed limbo-kit skill to ${destDir}`);
  console.log(`- ${path.join(destDir, 'SKILL.md')}`);
  console.log(`- ${path.join(destDir, 'references', 'assets.md')}`);
  return 0;
}

function main() {
  let parsed;
  try {
    parsed = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`Error: ${err instanceof Error ? err.message : String(err)}\n`);
    console.error(USAGE);
    process.exit(1);
  }

  if (parsed.help || !parsed.command) {
    if (parsed.help) {
      console.log(USAGE);
      process.exit(0);
    }
    console.error('Error: Missing command.\n');
    console.error(USAGE);
    process.exit(1);
  }

  if (parsed.command !== 'init-skill') {
    console.error(`Error: Unknown command "${parsed.command}".\n`);
    console.error(USAGE);
    process.exit(1);
  }

  try {
    const code = runInitSkill(parsed);
    process.exit(code);
  } catch (err) {
    console.error(`Error: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }
}

main();
