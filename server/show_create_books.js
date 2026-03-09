import fs from 'fs';
import path from 'path';

async function dumpLog() {
  try {
    const logPath = path.join(process.cwd(), 'server', 'debug_books.log');
    if (fs.existsSync(logPath)) {
        const content = fs.readFileSync(logPath, 'utf8');
        fs.writeFileSync(path.join(process.cwd(), 'server', 'log_dump.txt'), content);
        console.log('Log dumped to server/log_dump.txt');
    } else {
        console.log('Log file not found');
    }
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

dumpLog();
