#!/usr/bin/env node

/**
 * PR Describer CLI
 * Usage: git diff | npx pr-describe
 *        npx pr-describe --staged
 *        npx pr-describe --file diff.txt
 */

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { generateDescription, generateCommitMessage } = require('../core/engine');

// Parse CLI arguments
const args = process.argv.slice(2);
const options = {
  staged: args.includes('--staged') || args.includes('-s'),
  commit: args.includes('--commit') || args.includes('-c'),
  file: args.find((_, i) => args[i - 1] === '--file' || args[i - 1] === '-f'),
  output: args.find((_, i) => args[i - 1] === '--output' || args[i - 1] === '-o'),
  preview: args.includes('--preview') || args.includes('-p'),
  help: args.includes('--help') || args.includes('-h'),
  version: args.includes('--version') || args.includes('-v'),
};

// Show help
if (options.help) {
  console.log(`
PR Describer - AI-powered code description generator

Usage:
  git diff | pr-describe              # Pipe diff from stdin
  pr-describe --staged                # Use staged changes
  pr-describe --commit                # Generate commit message
  pr-describe --file diff.txt         # Read diff from file
  pr-describe --output desc.md        # Save to file
  pr-describe --preview               # Preview without saving

Environment:
  OPENAI_API_KEY    Required. Your OpenAI API key.

Examples:
  # Generate PR description
  git diff main...feature | pr-describe

  # Generate commit message for staged changes
  pr-describe --staged --commit

  # Save description to file
  git diff | pr-describe --output pr-description.md
`);
  process.exit(0);
}

// Show version
if (options.version) {
  console.log('pr-describe v1.0.0');
  process.exit(0);
}

// Check API key
if (!process.env.OPENAI_API_KEY) {
  console.error('❌ Error: OPENAI_API_KEY environment variable not set');
  console.error('   Get your key at: https://platform.openai.com/api-keys');
  process.exit(1);
}

/**
 * Get diff from various sources
 */
async function getDiff() {
  // From file
  if (options.file) {
    if (!fs.existsSync(options.file)) {
      console.error(`❌ Error: File not found: ${options.file}`);
      process.exit(1);
    }
    return fs.readFileSync(options.file, 'utf-8');
  }

  // From staged changes
  if (options.staged) {
    return new Promise((resolve, reject) => {
      const git = spawn('git', ['diff', '--cached']);
      let output = '';
      git.stdout.on('data', (data) => output += data);
      git.stderr.on('data', (data) => reject(new Error(data.toString())));
      git.on('close', (code) => {
        if (code !== 0) reject(new Error(`git diff exited with code ${code}`));
        resolve(output);
      });
    });
  }

  // From stdin (pipe)
  if (!process.stdin.isTTY) {
    return new Promise((resolve) => {
      let input = '';
      process.stdin.setEncoding('utf-8');
      process.stdin.on('data', (chunk) => input += chunk);
      process.stdin.on('end', () => resolve(input));
    });
  }

  // Default: unstaged changes
  return new Promise((resolve, reject) => {
    const git = spawn('git', ['diff']);
    let output = '';
    git.stdout.on('data', (data) => output += data);
    git.stderr.on('data', (data) => reject(new Error(data.toString())));
    git.on('close', (code) => {
      if (code !== 0) reject(new Error(`git diff exited with code ${code}`));
      resolve(output);
    });
  });
}

/**
 * Main execution
 */
async function main() {
  try {
    console.log('🔍 Analyzing code changes...\n');

    const diff = await getDiff();

    if (!diff || diff.trim().length === 0) {
      console.log('ℹ️  No changes detected.');
      process.exit(0);
    }

    // Generate based on mode
    const result = options.commit
      ? await generateCommitMessage(diff)
      : await generateDescription(diff);

    if (!result.success) {
      console.error(`❌ Error: ${result.error}`);
      process.exit(1);
    }

    // Output
    if (options.output) {
      fs.writeFileSync(options.output, result.description);
      console.log(`✅ Description saved to: ${options.output}`);
    }

    if (options.preview || !options.output) {
      console.log('='.repeat(60));
      console.log(options.commit ? '📝 Generated Commit Message:' : '📝 Generated Description:');
      console.log('='.repeat(60));
      console.log('');
      console.log(result.description);
      console.log('');
      console.log('='.repeat(60));
      
      if (result.metadata) {
        console.log(`📊 Files: ${result.metadata.filesChanged} | Tokens: ${result.metadata.tokensUsed}`);
      }
    }

    // Copy to clipboard if available (macOS/Linux)
    if (process.platform === 'darwin') {
      const pbcopy = spawn('pbcopy');
      pbcopy.stdin.write(result.description);
      pbcopy.stdin.end();
      console.log('📋 Copied to clipboard!');
    }

  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
    process.exit(1);
  }
}

main();
