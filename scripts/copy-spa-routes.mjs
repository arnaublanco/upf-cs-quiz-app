import { copyFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const quizDir = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'quiz');
const adminDir = join(quizDir, 'admin');

await mkdir(adminDir, { recursive: true });
await copyFile(join(quizDir, 'index.html'), join(adminDir, 'index.html'));
