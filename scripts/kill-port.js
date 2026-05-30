/* eslint-disable @typescript-eslint/no-require-imports */
const { execSync } = require("node:child_process");

function killPort(port) {
  const platform = process.platform;

  try {
    if (platform === "win32") {
      const output = execSync(`netstat -ano -p tcp | findstr :${port}`, {
        stdio: ["ignore", "pipe", "ignore"],
        encoding: "utf8",
      });

      const pids = Array.from(
        new Set(
          output
            .split(/\r?\n/)
            .map((line) => line.trim())
            .filter(Boolean)
            .map((line) => line.split(/\s+/).pop())
            .filter(Boolean)
        )
      );

      if (!pids.length) {
        console.log(`[kill-port] No process found on port ${port}.`);
        return;
      }

      for (const pid of pids) {
        try {
          execSync(`taskkill /PID ${pid} /F`, { stdio: "ignore" });
          console.log(`[kill-port] Killed PID ${pid} on port ${port}.`);
        } catch {
          console.log(`[kill-port] Could not kill PID ${pid} (might already be closed).`);
        }
      }
      return;
    }

    const pidOutput = execSync(`lsof -ti tcp:${port}`, {
      stdio: ["ignore", "pipe", "ignore"],
      encoding: "utf8",
    });
    const pids = pidOutput
      .split(/\r?\n/)
      .map((x) => x.trim())
      .filter(Boolean);

    if (!pids.length) {
      console.log(`[kill-port] No process found on port ${port}.`);
      return;
    }

    execSync(`kill -9 ${pids.join(" ")}`, { stdio: "ignore" });
    console.log(`[kill-port] Killed PID(s) ${pids.join(", ")} on port ${port}.`);
  } catch {
    console.log(`[kill-port] No process found on port ${port}.`);
  }
}

const rawPort = process.argv[2] || "3000";
const port = Number(rawPort);

if (!Number.isInteger(port) || port <= 0) {
  console.error(`[kill-port] Invalid port: ${rawPort}`);
  process.exit(1);
}

killPort(port);
