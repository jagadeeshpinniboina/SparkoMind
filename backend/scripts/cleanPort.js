import { execSync } from 'child_process';

const PORTS = [
  Number(process.env.PORT) || 8000,
  Number(process.env.SECONDARY_PORT) || 5000
];

export const freePort = (port) => {
  if (!port || isNaN(port)) return;

  try {
    if (process.platform === 'win32') {
      const output = execSync('netstat -ano -p tcp', { encoding: 'utf-8' });
      const lines = output.split('\n');

      for (const line of lines) {
        if (line.includes(`:${port}`) && line.includes('LISTENING')) {
          const parts = line.trim().split(/\s+/);
          const pid = parts[parts.length - 1];

          if (pid && pid !== '0' && pid !== '4' && Number(pid) !== process.pid && Number(pid) !== process.ppid) {
            try {
              execSync(`taskkill /F /PID ${pid}`, { stdio: 'ignore' });
              console.log(`[cleanPort] Closed stale process (PID ${pid}) on port ${port}.`);
            } catch {
              // Stale process already exited or access denied
            }
          }
        }
      }
    } else {
      try {
        const pids = execSync(`lsof -ti :${port}`, { encoding: 'utf-8' }).trim().split('\n');
        for (const pid of pids) {
          if (pid && Number(pid) !== process.pid && Number(pid) !== process.ppid) {
            execSync(`kill -9 ${pid}`, { stdio: 'ignore' });
            console.log(`[cleanPort] Closed stale process (PID ${pid}) on port ${port}.`);
          }
        }
      } catch {
        // No process on port
      }
    }
  } catch {
    // Port lookup failed or no processes listening
  }
};

export const cleanPorts = () => {
  const uniquePorts = Array.from(new Set(PORTS));
  for (const port of uniquePorts) {
    freePort(port);
  }
};

// Run directly when invoked from CLI
if (process.argv[1] && process.argv[1].endsWith('cleanPort.js')) {
  cleanPorts();
}

export default cleanPorts;
