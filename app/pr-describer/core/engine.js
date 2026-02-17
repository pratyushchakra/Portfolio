/**
 * Core AI Engine - Shared between CLI and Webhook
 * Pure function: diff in → description out
 */

const OpenAI = require('openai');

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * Parse git diff to extract meaningful information
 */
function parseDiff(diff) {
  const files = [];
  const fileRegex = /^diff --git a\/(.+) b\/(.+)$/gm;
  let match;

  while ((match = fileRegex.exec(diff)) !== null) {
    const filePath = match[2];
    const fileStart = match.index;
    const nextMatch = fileRegex.exec(diff);
    const fileEnd = nextMatch ? nextMatch.index : diff.length;
    const fileDiff = diff.slice(fileStart, fileEnd);
    
    // Reset regex lastIndex
    fileRegex.lastIndex = nextMatch ? nextMatch.index : diff.length;

    // Extract change stats
    const additions = (fileDiff.match(/^\+[^+]/gm) || []).length;
    const deletions = (fileDiff.match(/^-[^-]/gm) || []).length;
    
    // Detect change type
    let changeType = 'modified';
    if (fileDiff.includes('new file mode')) changeType = 'added';
    if (fileDiff.includes('deleted file mode')) changeType = 'deleted';
    if (fileDiff.includes('rename from')) changeType = 'renamed';

    // Extract function/class names from context
    const contextLines = fileDiff.match(/^@@ .+ @@ (.+)$/gm) || [];
    const contexts = contextLines.map(line => {
      const match = line.match(/^@@ .+ @@\s*(.+)$/);
      return match ? match[1].trim() : '';
    }).filter(Boolean);

    files.push({
      path: filePath,
      changeType,
      additions,
      deletions,
      contexts: contexts.slice(0, 3), // Limit contexts
    });
  }

  return files;
}

/**
 * Build optimized prompt for OpenAI
 */
function buildPrompt(files, diff, options = {}) {
  const totalAdditions = files.reduce((sum, f) => sum + f.additions, 0);
  const totalDeletions = files.reduce((sum, f) => sum + f.deletions, 0);
  
  const fileSummary = files.map(f => {
    const icon = f.changeType === 'added' ? '+' : f.changeType === 'deleted' ? '-' : '~';
    return `${icon} ${f.path} (+${f.additions}/-${f.deletions})`;
  }).join('\n');

  const contexts = files
    .flatMap(f => f.contexts)
    .filter((v, i, a) => a.indexOf(v) === i)
    .slice(0, 10);

  return `
You are an expert code reviewer. Analyze this git diff and write a clear, professional PR description.

## Change Statistics
- Files changed: ${files.length}
- Lines added: ${totalAdditions}
- Lines removed: ${totalDeletions}

## Files Changed
${fileSummary}

## Code Contexts
${contexts.length > 0 ? contexts.join('\n') : 'N/A'}

## Raw Diff (truncated)
\`\`\`diff
${diff.slice(0, 8000)}
\`\`\`

## Instructions
Write a PR description with:

1. **Summary** (2-3 sentences max): What this PR does and why
2. **Type**: feat | fix | refactor | docs | test | chore (pick one)
3. **Changes** (bullet points): Key changes, grouped by file/component
4. **Breaking Changes**: List any (or "None")
5. **Testing**: How to test (or "N/A")

Format in clean Markdown. Be concise but informative.
${options.tone === 'technical' ? 'Use technical language appropriate for senior engineers.' : ''}
${options.includeImpact ? 'Include impact analysis on existing code.' : ''}
`;
}

/**
 * Main function: Generate description from diff
 */
async function generateDescription(diff, options = {}) {
  if (!diff || diff.trim().length === 0) {
    return {
      success: false,
      error: 'No diff provided',
      description: null,
    };
  }

  try {
    const files = parseDiff(diff);
    
    if (files.length === 0) {
      return {
        success: false,
        error: 'Could not parse diff',
        description: null,
      };
    }

    const prompt = buildPrompt(files, diff, options);

    const response = await openai.chat.completions.create({
      model: options.model || 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a senior software engineer writing PR descriptions. Be concise, accurate, and professional.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.3,
      max_tokens: 1500,
    });

    const description = response.choices[0]?.message?.content?.trim();

    if (!description) {
      return {
        success: false,
        error: 'AI returned empty response',
        description: null,
      };
    }

    return {
      success: true,
      error: null,
      description,
      metadata: {
        filesChanged: files.length,
        model: response.model,
        tokensUsed: response.usage?.total_tokens,
      },
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
      description: null,
    };
  }
}

/**
 * Generate commit message (shorter version)
 */
async function generateCommitMessage(diff, options = {}) {
  const result = await generateDescription(diff, {
    ...options,
    model: 'gpt-4o-mini', // Faster, cheaper for commits
  });

  if (!result.success) return result;

  // Extract first line as commit title, rest as body
  const lines = result.description.split('\n').filter(l => l.trim());
  const title = lines.find(l => !l.startsWith('#') && l.length < 72) || lines[0] || 'Update code';
  const body = lines.slice(lines.indexOf(title) + 1).join('\n').trim();

  return {
    ...result,
    description: body ? `${title}\n\n${body}` : title,
    title,
    body,
  };
}

module.exports = {
  generateDescription,
  generateCommitMessage,
  parseDiff,
  buildPrompt,
};
