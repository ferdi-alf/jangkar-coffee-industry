#!/usr/bin/env node
/**
 * Runs the Cloudflare audit validators on every OS the workbench uses.
 * Usage: node validate-audit.mjs findings|ledger <file>
 *
 * The upstream CLIs (validate-findings.cjs, validate-coverage-ledger.cjs) open
 * their input with O_NOFOLLOW | O_NONBLOCK and refuse to run where Node lacks
 * those flags, which includes Windows. There this wrapper reads the file after
 * an lstat check (regular file, no symlink or hard link, within the byte limit)
 * and calls the same exported validators. Elsewhere it runs the upstream CLI
 * unchanged. Read-only: it never writes, spawns anything but Node, or uses the network.
 */
import { spawnSync } from 'node:child_process';
import { constants, lstatSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

const KINDS = {
  findings: 'validate-findings.cjs',
  ledger: 'validate-coverage-ledger.cjs',
};

export const hasSafeOpen = () =>
  Number.isInteger(constants.O_NOFOLLOW) && constants.O_NOFOLLOW !== 0 && Number.isInteger(constants.O_NONBLOCK) && constants.O_NONBLOCK !== 0;

/** Reads the input the way the upstream CLI would, without the POSIX-only open flags. Returns the text or throws with a safe message. */
export function readInput(file, maxBytes) {
  let stat;
  try {
    stat = lstatSync(file);
  } catch {
    throw new Error('input could not be opened or read safely');
  }
  if (stat.isSymbolicLink()) throw new Error('input must not be a symlink');
  if (!stat.isFile()) throw new Error('input must be a regular file');
  if (stat.nlink > 1) throw new Error('input must not be a hard-linked file');
  if (stat.size > maxBytes) throw new Error(`input exceeds ${maxBytes} byte limit`);

  const bytes = readFileSync(file);
  if (bytes.length > maxBytes) throw new Error(`input exceeds ${maxBytes} byte limit`);
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    throw new Error('input is not valid UTF-8');
  }
}

/** Validates one file in-process. Returns { errors, count } or throws with a safe message. */
export function validateFile(kind, file) {
  const ledger = require('./validate-coverage-ledger.cjs');
  const validator = kind === 'findings' ? require('./validate-findings.cjs') : ledger;
  const contents = readInput(file, validator.LIMITS.inputBytes);

  // Depth, size, and count preflight before JSON.parse (both upstream files share these JSON limits).
  ledger.preflightJsonText(contents);
  let document;
  try {
    document = JSON.parse(contents);
  } catch {
    throw new Error('invalid JSON syntax');
  }

  if (kind === 'ledger') return { errors: ledger.validateDocument(document), count: document.length };

  const schema = JSON.parse(readFileSync(join(here, 'report-schema.json'), 'utf8'));
  const schemaErrors = validator.collectSchemaErrors(schema);
  if (schemaErrors.length > 0) throw new Error(`unsupported or invalid report schema: ${schemaErrors[0]}`);
  return { errors: validator.validateDocument(document, schema), count: document.length };
}

export function run(kind, file) {
  if (!KINDS[kind] || !file) {
    console.error('usage: node validate-audit.mjs findings|ledger <file>');
    return 1;
  }
  if (hasSafeOpen()) {
    const result = spawnSync(process.execPath, [join(here, KINDS[kind]), file], { stdio: 'inherit' });
    return result.status ?? 1;
  }

  const label = kind === 'findings' ? 'findings JSON' : 'coverage ledger';
  let result;
  try {
    result = validateFile(kind, file);
  } catch (error) {
    console.error(`Failed to validate ${label}: ${error.message}`);
    return 1;
  }
  for (const message of result.errors) console.error('ERROR:', JSON.stringify(message).slice(1, -1));
  if (result.errors.length > 0) {
    console.error(`FAIL: ${result.errors.length} validation error(s)`);
    return 1;
  }
  console.log(kind === 'findings' ? `PASS: ${result.count} findings valid` : `PASS: ${result.count} coverage units valid`);
  return 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  process.exitCode = run(process.argv[2], process.argv[3]);
}
