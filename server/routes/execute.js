const express = require('express');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');
const router = express.Router();

const LANGUAGE_CONFIG = {
  javascript: { ext: 'js', cmd: 'node' },
  python: { ext: 'py', cmd: 'python' },
  java: { ext: 'java', cmd: null },
  cpp: { ext: 'cpp', cmd: null },
};

router.post('/', async (req, res) => {
  const { code, language, input } = req.body;
  if (!code || !language) {
    return res.status(400).json({ message: 'Code and language are required.' });
  }

  const config = LANGUAGE_CONFIG[language];
  if (!config) {
    return res.status(400).json({ message: 'Unsupported language.' });
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'code-'));
  const fileName = language === 'java' ? 'Main.java' : `main.${config.ext}`;
  const filePath = path.join(tmpDir, fileName);
  fs.writeFileSync(filePath, code);

  let command, args;

  switch (language) {
    case 'javascript':
      command = 'node';
      args = [filePath];
      break;
    case 'python':
      command = 'python';
      args = [filePath];
      break;
    case 'cpp': {
      const outPath = path.join(tmpDir, 'main.exe');
      try {
        await new Promise((resolve, reject) => {
          const compile = spawn('g++', [filePath, '-o', outPath], { timeout: 10000 });
          let stderr = '';
          compile.stderr.on('data', (d) => (stderr += d.toString()));
          compile.on('close', (code) => (code === 0 ? resolve() : reject(new Error(stderr))));
          compile.on('error', reject);
        });
        command = outPath;
        args = [];
      } catch (err) {
        cleanup(tmpDir);
        return res.json({ stdout: '', stderr: err.message, exitCode: 1 });
      }
      break;
    }
    case 'java': {
      try {
        await new Promise((resolve, reject) => {
          const compile = spawn('javac', [filePath], { timeout: 10000 });
          let stderr = '';
          compile.stderr.on('data', (d) => (stderr += d.toString()));
          compile.on('close', (code) => (code === 0 ? resolve() : reject(new Error(stderr))));
          compile.on('error', reject);
        });
        command = 'java';
        args = ['-cp', tmpDir, 'Main'];
      } catch (err) {
        cleanup(tmpDir);
        return res.json({ stdout: '', stderr: err.message, exitCode: 1 });
      }
      break;
    }
  }

  const proc = spawn(command, args, { timeout: 5000, cwd: tmpDir });
  let stdout = '', stderr = '';

  if (input) {
    proc.stdin.write(input);
    proc.stdin.end();
  }

  proc.stdout.on('data', (data) => (stdout += data.toString()));
  proc.stderr.on('data', (data) => (stderr += data.toString()));

  proc.on('close', (exitCode) => {
    cleanup(tmpDir);
    res.json({ stdout, stderr, exitCode });
  });

  proc.on('error', (err) => {
    cleanup(tmpDir);
    res.json({ stdout: '', stderr: err.message, exitCode: 1 });
  });
});

function cleanup(dir) {
  try {
    fs.rmSync(dir, { recursive: true, force: true });
  } catch {}
}

module.exports = router;
