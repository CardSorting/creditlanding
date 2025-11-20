#!/usr/bin/env node
/**
 * Post-build script to add .js extensions to ES module imports
 * This fixes the issue where Node.js ES modules require explicit .js extensions
 */

const fs = require('fs');
const path = require('path');

const distDir = path.join(__dirname, '../dist');

function fixImports(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let modified = false;

  // Fix relative imports (./something or ../something) that don't have extensions
  // Match: from './path' or from '../path' but not from './path.js' or './path.json'
  const importRegex = /from\s+['"](\.\.?\/[^'"]+)(?<!\.js)(?<!\.json)(?<!\.css)['"]/g;
  
  content = content.replace(importRegex, (match, importPath) => {
    // Skip if it's a directory import (ends with /)
    if (importPath.endsWith('/')) {
      return match;
    }
    
    // Check if the file exists
    const dir = path.dirname(filePath);
    const fullPath = path.join(dir, importPath + '.js');
    
    if (fs.existsSync(fullPath)) {
      modified = true;
      return match.replace(importPath, importPath + '.js');
    }
    
    // Also check for index.js
    const indexPath = path.join(dir, importPath, 'index.js');
    if (fs.existsSync(indexPath)) {
      modified = true;
      return match.replace(importPath, importPath + '/index.js');
    }
    
    return match;
  });

  if (modified) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Fixed imports in: ${path.relative(distDir, filePath)}`);
  }
}

function walkDir(dir) {
  const files = fs.readdirSync(dir);
  
  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory()) {
      walkDir(filePath);
    } else if (file.endsWith('.js')) {
      fixImports(filePath);
    }
  }
}

if (fs.existsSync(distDir)) {
  console.log('Fixing ES module imports...');
  walkDir(distDir);
  console.log('Done!');
} else {
  console.error(`Dist directory not found: ${distDir}`);
  process.exit(1);
}

