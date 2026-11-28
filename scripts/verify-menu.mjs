#!/usr/bin/env node
/**
 * Checks src/chess-menu/tree.ts:
 *  - errors: illegal moves or replies, bad or repeated ids, two sub-pages on the same square,
 *    sub-pages without a reply, `page:` keys with no component
 *  - warnings: long labels, labels on side-by-side squares (they may overlap)
 * and prints the tree with the moves that open each page.
 *
 * Run with: npm run verify-menu
 */
import { createServer } from 'vite'

const server = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
  optimizeDeps: { noDiscovery: true, include: [] },
})
const load = (path) => server.ssrLoadModule(path)

const MAX_LABEL = 10
const fileIndex = (sq) => sq.charCodeAt(0) - 97

let errors = 0
let warnings = 0

try {
  const { menuTree } = await load('/src/chess-menu/tree.ts')
  const { buildTree, pgnOf, pliesTo } = await load('/src/chess-menu/lib/tree.ts')
  const { pages } = await load('/src/chess-menu/pages/index.tsx')
  const tree = buildTree(menuTree)

  for (const p of tree.problems) {
    errors++
    console.log(`✗ ${p}`)
  }

  const walk = (node, depth) => {
    const notes = []
    if (node.page && !pages[node.page]) {
      errors++
      notes.push(`✗ no component "${node.page}" in pages/index.tsx`)
    }
    if (node.parent && node.label.length > MAX_LABEL) {
      warnings++
      notes.push(`! label "${node.label}" is ${node.label.length} characters: it may not fit on the square`)
    }
    const kids = node.children
    for (let i = 0; i < kids.length; i++) {
      for (let j = i + 1; j < kids.length; j++) {
        const a = kids[i].move.to
        const b = kids[j].move.to
        if (a[1] === b[1] && Math.abs(fileIndex(a) - fileIndex(b)) === 1) {
          warnings++
          notes.push(`! "${kids[i].label}" (${a}) and "${kids[j].label}" (${b}) are side by side: their labels may overlap`)
        }
      }
    }

    const line = node.parent ? `${'  '.repeat(depth)}${node.label.padEnd(24 - depth * 2)} ${pgnOf(pliesTo(node, tree.preamble))}` : `${node.title} (${node.href}) — entered with ${pgnOf(pliesTo(node, tree.preamble))}`
    console.log(line)
    notes.forEach((n) => console.log(`${'  '.repeat(depth + 2)}${n}`))
    kids.forEach((k) => walk(k, depth + 1))
  }
  walk(tree.root, 0)

  console.log(`\n${tree.byKey.size} pages · ${errors} errors · ${warnings} warnings`)
} finally {
  await server.close()
}

process.exit(errors ? 1 : 0)
