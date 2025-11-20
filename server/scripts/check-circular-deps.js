#!/usr/bin/env node

/**
 * Circular Dependency Checker
 * 
 * Scans the codebase for potential circular dependencies by analyzing import statements.
 * This is a simple static analysis tool - for more advanced detection, use tools like madge.
 * 
 * Usage:
 *   node server/scripts/check-circular-deps.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SERVER_SRC = path.join(__dirname, '../src');

// Known safe patterns (these are intentional and safe)
const SAFE_PATTERNS = [
  /from ['"]\.\.\/infrastructure\/config['"]/, // Config imports
  /from ['"]\.\.\/shared\/utils\/logger['"]/, // Logger imports
];

// Critical modules that should not have circular dependencies
const CRITICAL_MODULES = [
  'infrastructure/config',
  'shared/utils/logger',
  'shared/utils/cors',
];

/**
 * Extract imports from a file
 */
function extractImports(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const imports = [];
  
  // Match ES6 imports: import ... from '...'
  const importRegex = /import\s+.*?\s+from\s+['"]([^'"]+)['"]/g;
  let match;
  
  while ((match = importRegex.exec(content)) !== null) {
    const importPath = match[1];
    
    // Resolve relative paths
    if (importPath.startsWith('.')) {
      const resolvedPath = path.resolve(path.dirname(filePath), importPath);
      const relativePath = path.relative(SERVER_SRC, resolvedPath);
      imports.push(relativePath.replace(/\\/g, '/'));
    } else {
      // External dependency, skip
      continue;
    }
  }
  
  return imports;
}

/**
 * Build dependency graph
 */
function buildDependencyGraph(dir, graph = new Map(), visited = new Set()) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    const relativePath = path.relative(SERVER_SRC, fullPath).replace(/\\/g, '/');
    
    if (entry.isDirectory()) {
      buildDependencyGraph(fullPath, graph, visited);
    } else if (entry.isFile() && entry.name.endsWith('.ts')) {
      if (visited.has(relativePath)) continue;
      visited.add(relativePath);
      
      try {
        const imports = extractImports(fullPath);
        graph.set(relativePath, imports);
      } catch (error) {
        console.warn(`Warning: Could not parse ${relativePath}:`, error.message);
      }
    }
  }
  
  return graph;
}

/**
 * Check for circular dependencies using DFS
 */
function detectCycles(graph) {
  const cycles = [];
  const visited = new Set();
  const recursionStack = new Set();
  
  function dfs(node, path = []) {
    if (recursionStack.has(node)) {
      const cycleStart = path.indexOf(node);
      const cycle = [...path.slice(cycleStart), node];
      cycles.push(cycle);
      return;
    }
    
    if (visited.has(node)) {
      return;
    }
    
    visited.add(node);
    recursionStack.add(node);
    
    const dependencies = graph.get(node) || [];
    for (const dep of dependencies) {
      // Only check if dependency exists in graph
      if (graph.has(dep)) {
        dfs(dep, [...path, node]);
      }
    }
    
    recursionStack.delete(node);
  }
  
  for (const node of graph.keys()) {
    if (!visited.has(node)) {
      dfs(node);
    }
  }
  
  return cycles;
}

/**
 * Check critical modules for problematic imports
 */
function checkCriticalModules(graph) {
  const issues = [];
  
  for (const module of CRITICAL_MODULES) {
    const modulePath = module + '.ts';
    const dependencies = graph.get(modulePath) || [];
    
    // Check if config imports logger or anything that imports logger
    if (module === 'infrastructure/config') {
      for (const dep of dependencies) {
        if (dep.includes('logger')) {
          issues.push({
            module: modulePath,
            issue: `Config imports logger-related module: ${dep}`,
            severity: 'HIGH',
          });
        }
      }
    }
    
    // Check if logger imports config
    if (module === 'shared/utils/logger') {
      for (const dep of dependencies) {
        if (dep.includes('config')) {
          issues.push({
            module: modulePath,
            issue: `Logger imports config: ${dep}`,
            severity: 'HIGH',
          });
        }
      }
    }
  }
  
  return issues;
}

/**
 * Main function
 */
function main() {
  console.log('🔍 Scanning for circular dependencies...\n');
  
  const graph = buildDependencyGraph(SERVER_SRC);
  console.log(`📊 Analyzed ${graph.size} modules\n`);
  
  // Check critical modules
  const criticalIssues = checkCriticalModules(graph);
  if (criticalIssues.length > 0) {
    console.log('⚠️  Critical Module Issues:');
    criticalIssues.forEach(({ module, issue, severity }) => {
      console.log(`  [${severity}] ${module}: ${issue}`);
    });
    console.log('');
  }
  
  // Detect cycles
  const cycles = detectCycles(graph);
  if (cycles.length > 0) {
    console.log('🚨 Circular Dependencies Detected:');
    cycles.forEach((cycle, index) => {
      console.log(`\n  Cycle ${index + 1}:`);
      console.log(`    ${cycle.join(' → ')}`);
    });
    console.log('');
    process.exit(1);
  } else {
    console.log('✅ No circular dependencies detected!\n');
  }
  
  if (criticalIssues.length > 0) {
    process.exit(1);
  }
}

// Run if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export { buildDependencyGraph, detectCycles, checkCriticalModules };

