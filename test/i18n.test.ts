/// <reference types="node" />
import { globSync, readFileSync } from 'node:fs'
import ts from 'typescript'
import { describe, expect, it } from 'vitest'
import en from '@/shared/i18n/en'

const VIETNAMESE = /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i
/** Signs in the street and names on the map stay as they are, and nobody but the developer sees the debug panel. */
const NOT_SPOKEN = [/region-[^/]+\/lib\/(signs|letters)\.ts$/, /journey\/[^/]+\/signs\.ts$/, /shared\/nature\/Signs\.tsx$/, /models\/shop-names\.ts$/, /config\/destinations\.ts$/, /debug-panel\//, /i18n\/en\.ts$/]

const spoken = new Set<string>(), forgotten: string[] = []
for (const file of globSync('src/**/*.{ts,tsx}').map((name) => name.replaceAll('\\', '/'))) {
  if (NOT_SPOKEN.some((pattern) => pattern.test(file))) continue
  const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS)
  const walk = (node: ts.Node) => {
    const said = ts.isCallExpression(node) && node.expression.getText() === 't' ? node.arguments[0] : undefined
    if (said && ts.isStringLiteralLike(said)) {
      spoken.add(said.text)
      ;(node as ts.CallExpression).arguments.slice(1).forEach(walk)
      return
    }
    if ((ts.isStringLiteralLike(node) || ts.isJsxText(node) || ts.isTemplateLiteralToken(node)) && VIETNAMESE.test(node.text) && node.text !== 'Tiếng Việt') forgotten.push(`${file}: ${node.text.trim()}`)
    ts.forEachChild(node, walk)
  }
  walk(source)
}
const holes = (sentence: string) => [...sentence.matchAll(/\{\d\}/g)].map(([hole]) => hole).sort()

describe('English', () => {
  it('knows every sentence of the game', () => expect([...spoken].filter((sentence) => !(sentence in en))).toEqual([]))
  it('has no sentences left over', () => expect(Object.keys(en).filter((sentence) => !spoken.has(sentence))).toEqual([]))
  it('is asked for everywhere', () => expect(forgotten).toEqual([]))
  it('uses the same values', () => { for (const [sentence, said] of Object.entries(en)) expect(holes(said), sentence).toEqual(holes(sentence)) })
})
