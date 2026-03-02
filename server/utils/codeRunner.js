import { execSync, spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import config from '../config/config.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Code Execution Engine
 * Handles compilation and execution of code
 * Uses child_process for code isolation
 * Future: Implement Docker sandboxing for production
 */

const TEMP_DIR = path.join(__dirname, '../temp');

// Ensure temp directory exists
if (!fs.existsSync(TEMP_DIR)) {
  fs.mkdirSync(TEMP_DIR, { recursive: true });
}

/**
 * Execute code for a specific test case
 * @param {string} code - Source code
 * @param {string} language - Programming language
 * @param {string} input - Test input
 * @param {object} options - Execution options
 * @returns {object} Execution result
 */
export const executeCode = async (code, language, input, options = {}) => {
  const timeout = options.timeout || config.codeExecution.timeout;
  const maxOutputSize = config.codeExecution.maxOutputSize;

  try {
    let result = {};

    switch (language.toLowerCase()) {
      case 'cpp':
      case 'c++':
        result = await executeCpp(code, input, timeout);
        break;

      case 'python':
      case 'python3':
        result = await executePython(code, input, timeout);
        break;

      case 'javascript':
      case 'js':
      case 'nodejs':
        result = await executeJavaScript(code, input, timeout);
        break;

      case 'java':
        result = await executeJava(code, input, timeout);
        break;

      default:
        throw new Error(`Language '${language}' not supported`);
    }

    // Limit output size
    if (result.output && result.output.length > maxOutputSize) {
      result.output = result.output.substring(0, maxOutputSize) + '\n... (output truncated)';
      result.truncated = true;
    }

    return result;
  } catch (error) {
    return {
      success: false,
      output: '',
      error: error.message,
      exitCode: 1,
    };
  }
};

/**
 * Execute C++ Code
 */
const executeCpp = async (code, input, timeout) => {
  const filename = `cpp_${Date.now()}_${Math.random().toString(36).substring(7)}`;
  const sourceFile = path.join(TEMP_DIR, `${filename}.cpp`);
  const outputFile = path.join(TEMP_DIR, `${filename}.exe`);

  try {
    // Write code to file
    fs.writeFileSync(sourceFile, code);

    // Compile
    execSync(`g++ -o "${outputFile}" "${sourceFile}"`, { timeout });

    // Execute
    const { stdout, stderr } = executeWithTimeout(outputFile, input, timeout);

    return {
      success: true,
      output: stdout,
      error: stderr || '',
      exitCode: 0,
    };
  } catch (error) {
    return {
      success: false,
      output: '',
      error: error.message || 'Compilation or execution failed',
      exitCode: error.exitCode || 1,
    };
  } finally {
    // Cleanup
    cleanupFiles([sourceFile, outputFile]);
  }
};

/**
 * Execute Python Code
 */
const executePython = async (code, input, timeout) => {
  const filename = `python_${Date.now()}_${Math.random().toString(36).substring(7)}`;
  const sourceFile = path.join(TEMP_DIR, `${filename}.py`);

  try {
    // Write code to file
    fs.writeFileSync(sourceFile, code);

    // Execute directly (Python is interpreted)
    const { stdout, stderr } = executeWithTimeout(`python3 "${sourceFile}"`, input, timeout);

    return {
      success: true,
      output: stdout,
      error: stderr || '',
      exitCode: 0,
    };
  } catch (error) {
    return {
      success: false,
      output: '',
      error: error.message || 'Execution failed',
      exitCode: error.exitCode || 1,
    };
  } finally {
    cleanupFiles([sourceFile]);
  }
};

/**
 * Execute JavaScript Code
 */
const executeJavaScript = async (code, input, timeout) => {
  const filename = `js_${Date.now()}_${Math.random().toString(36).substring(7)}`;
  const sourceFile = path.join(TEMP_DIR, `${filename}.js`);

  try {
    // Wrap code to handle input from process.stdin
    const wrappedCode = `
      const fs = require('fs');
      const input = \`${input.replace(/\\/g, '\\\\').replace(/`/g, '\\`')}\`;
      const lines = input.split('\\n');
      let lineIndex = 0;

      global.readline = () => lines[lineIndex++] || '';

      ${code}
    `;

    fs.writeFileSync(sourceFile, wrappedCode);

    const { stdout, stderr } = executeWithTimeout(`node "${sourceFile}"`, '', timeout);

    return {
      success: true,
      output: stdout,
      error: stderr || '',
      exitCode: 0,
    };
  } catch (error) {
    return {
      success: false,
      output: '',
      error: error.message || 'Execution failed',
      exitCode: error.exitCode || 1,
    };
  } finally {
    cleanupFiles([sourceFile]);
  }
};

/**
 * Execute Java Code
 */
const executeJava = async (code, input, timeout) => {
  const filename = `Main_${Date.now()}`;
  const sourceFile = path.join(TEMP_DIR, `${filename}.java`);
  const classFile = path.join(TEMP_DIR, `${filename}.class`);

  try {
    // Java requires public class name to match file name
    const modifiedCode = code.replace(/public\s+class\s+\w+/, `public class ${filename}`);
    fs.writeFileSync(sourceFile, modifiedCode);

    // Compile
    execSync(`javac "${sourceFile}"`, { timeout });

    // Execute
    const { stdout, stderr } = executeWithTimeout(`java -cp "${TEMP_DIR}" ${filename}`, input, timeout);

    return {
      success: true,
      output: stdout,
      error: stderr || '',
      exitCode: 0,
    };
  } catch (error) {
    return {
      success: false,
      output: '',
      error: error.message || 'Compilation or execution failed',
      exitCode: error.exitCode || 1,
    };
  } finally {
    cleanupFiles([sourceFile, classFile]);
  }
};

/**
 * Execute command with timeout
 * @private
 */
const executeWithTimeout = (command, input, timeout) => {
  return new Promise((resolve, reject) => {
    let stdout = '';
    let stderr = '';

    const child = spawn(command, {
      shell: true,
      timeout,
    });

    // Capture output
    child.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    child.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    // Send input if provided
    if (input) {
      child.stdin.write(input);
      child.stdin.end();
    }

    // Handle timeout
    const timer = setTimeout(() => {
      child.kill();
      reject(new Error('Execution timeout exceeded'));
    }, timeout);

    child.on('close', (code) => {
      clearTimeout(timer);
      resolve({ stdout, stderr, exitCode: code });
    });

    child.on('error', (error) => {
      clearTimeout(timer);
      reject(error);
    });
  });
};

/**
 * Compare output with expected output
 */
export const compareOutput = (actual, expected, language = 'default') => {
  // Normalize whitespace
  const actualLines = actual.trim().split('\n');
  const expectedLines = expected.trim().split('\n');

  if (actualLines.length !== expectedLines.length) {
    return {
      match: false,
      message: `Line count mismatch: got ${actualLines.length}, expected ${expectedLines.length}`,
    };
  }

  for (let i = 0; i < actualLines.length; i++) {
    const actualTrimmed = actualLines[i].trim();
    const expectedTrimmed = expectedLines[i].trim();

    // For floating point comparisons
    if (language === 'python' || language === 'cpp') {
      const actualNum = parseFloat(actualTrimmed);
      const expectedNum = parseFloat(expectedTrimmed);

      if (!isNaN(actualNum) && !isNaN(expectedNum)) {
        if (Math.abs(actualNum - expectedNum) > 1e-6) {
          return {
            match: false,
            message: `Value mismatch at line ${i + 1}: got ${actualTrimmed}, expected ${expectedTrimmed}`,
          };
        }
        continue;
      }
    }

    if (actualTrimmed !== expectedTrimmed) {
      return {
        match: false,
        message: `Output mismatch at line ${i + 1}: got "${actualTrimmed}", expected "${expectedTrimmed}"`,
      };
    }
  }

  return { match: true, message: 'Output matches' };
};

/**
 * Cleanup temporary files
 * @private
 */
const cleanupFiles = (files) => {
  files.forEach(file => {
    try {
      if (fs.existsSync(file)) {
        fs.unlinkSync(file);
      }
    } catch (error) {
      console.warn(`Failed to cleanup file ${file}: ${error.message}`);
    }
  });
};

/**
 * Generate execution trace for Code Replay
 * This is a simplified version; full implementation would use debugger
 */
export const generateExecutionTrace = (code, language, input) => {
  // TODO: Implement with actual debugger integration
  // For now, return simulated trace
  return [
    {
      step: 0,
      line: 1,
      variables: { input: input.split('\n')[0] },
      output: '',
    },
    {
      step: 1,
      line: 2,
      variables: { n: 5, sum: 0 },
      output: '',
    },
  ];
};

export default {
  executeCode,
  compareOutput,
  generateExecutionTrace,
};
