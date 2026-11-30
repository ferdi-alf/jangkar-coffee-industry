#!/usr/bin/env node
/**
 * Run a command while a dev server is up, then stop the server (ADR-0063 stage 5 checks need a live page).
 *
 *   node .workbench/skills/visual-qa/scripts/with-server.mjs --cmd "npm run dev" --url http://localhost:3000/arah/a \
 *     [--timeout 120] [--warm 300] [--cwd .] -- node .workbench/skills/visual-qa/scripts/check-layout.mjs --url http://localhost:3000/arah/a ...
 *
 * If --url already answers, that server is used and never stopped. Otherwise --cmd starts (shell), the url is polled every
 * 500 ms until its status is below 500, the command after "--" runs with inherited stdio, and the server's whole process
 * tree is stopped (taskkill /T /F on Windows, a process group on POSIX), also on SIGINT, SIGTERM, and errors.
 * Warm-up: once the server answers, each target URL is fetched once (--url plus every http(s) URL or --url value in the
 * wrapped command, deduplicated) with a long timeout, so a first dev compile (Next.js) does not starve the wrapped check.
 * --warm <seconds> sets that timeout (default 300); --warm 0 turns it off. One line per URL: "warm <url> <status> <seconds>s".
 * Exit codes: the command's own exit code; 3 the server did not answer in time (its last 40 output lines are printed);
 * 2 wrong arguments.
 */
import { spawn, spawnSync } from 'node:child_process';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function answers(url) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(2000) });
    await res.body?.cancel();
    return res.status < 500;
  } catch {
    return false;
  }
}

/** Target URLs: --url plus the http(s) URLs in the wrapped command (also after --url), deduplicated. */
export function targetUrls(url, command) {
  const found = command.filter((a) => /^https?:\/\//.test(a));
  return [...new Set([url, ...found])];
}

/** GET each URL once with a long timeout and print one line per URL. Failures are reported, never fatal. */
export async function warmUp(urls, seconds) {
  for (const u of urls) {
    const t0 = Date.now();
    let status;
    try {
      const res = await fetch(u, { signal: AbortSignal.timeout(seconds * 1000) });
      await res.arrayBuffer();
      status = res.status;
    } catch (err) {
      status = err.name === 'TimeoutError' ? 'timeout' : 'error';
    }
    console.log(`warm ${u} ${status} ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  }
}

/** Stop a process and everything it started. */
export function killTree(child) {
  if (!child || !child.pid || child.exitCode !== null) return;
  if (process.platform === 'win32') {
    spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true });
  } else {
    try {
      process.kill(-child.pid, 'SIGKILL');
    } catch {
      try {
        child.kill('SIGKILL');
      } catch {
        // already gone
      }
    }
  }
}

export function parseArgs(argv) {
  const split = argv.indexOf('--');
  const head = split === -1 ? argv : argv.slice(0, split);
  const command = split === -1 ? [] : argv.slice(split + 1);
  const get = (name) => (head.includes(name) ? head[head.indexOf(name) + 1] : undefined);
  const warm = get('--warm') === undefined ? 300 : Number(get('--warm'));
  const timeout = get('--timeout') === undefined ? 120 : Number(get('--timeout'));
  return { cmd: get('--cmd'), url: get('--url'), cwd: get('--cwd') || process.cwd(), timeout, warm, command, valid: !!get('--cmd') && !!get('--url') && command.length > 0 && timeout > 0 && Number.isFinite(warm) && warm >= 0 };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.valid) {
    console.error('usage: node with-server.mjs --cmd "<start command>" --url <url> [--timeout 120] [--warm 300] [--cwd .] -- <command> [args...]');
    process.exit(2);
  }
  let server = null;
  let code = 1;
  const stop = () => killTree(server);
  for (const sig of ['SIGINT', 'SIGTERM']) {
    process.on(sig, () => {
      stop();
      process.exit(130);
    });
  }
  try {
    if (await answers(args.url)) {
      console.log('server sudah berjalan, dipakai dan tidak dihentikan');
    } else {
      const lines = [];
      server = spawn(args.cmd, { shell: true, cwd: args.cwd, detached: process.platform !== 'win32', stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
      const collect = (chunk) => {
        lines.push(...String(chunk).split(/\r?\n/).filter(Boolean));
        if (lines.length > 200) lines.splice(0, lines.length - 200);
      };
      server.stdout.on('data', collect);
      server.stderr.on('data', collect);
      let ready = false;
      const deadline = Date.now() + args.timeout * 1000;
      while (Date.now() < deadline) {
        if (await answers(args.url)) {
          ready = true;
          break;
        }
        await sleep(500);
      }
      if (!ready) {
        stop();
        console.error(`server tidak menjawab ${args.url} dalam ${args.timeout} detik. 40 baris terakhir:\n${lines.slice(-40).join('\n')}`);
        process.exitCode = 3;
        return;
      }
    }
    if (args.warm > 0) await warmUp(targetUrls(args.url, args.command), args.warm);
    const [bin, ...rest] = args.command;
    code = await new Promise((done) => {
      const child = spawn(bin, rest, { stdio: "inherit", cwd: process.cwd() });
      child.on("error", (err) => {
        console.error(`perintah tidak bisa dijalankan: ${err.message}`);
        done(127);
      });
      child.on("close", (status, signal) => done(status ?? (signal ? 1 : 1)));
    });
  } finally {
    stop();
  }
  process.exitCode = code;
}

if (process.argv[1] && process.argv[1].endsWith('with-server.mjs')) await main();
