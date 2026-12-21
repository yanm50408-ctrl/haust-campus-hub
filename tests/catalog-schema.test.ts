import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'

const VALIDATE_SCRIPT = path.resolve(process.cwd(), 'scripts', 'validate-catalog.mjs')

function runValidateWithCatalog(catalogObj: unknown) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hk-cat-test-'))
  const dataDir = path.join(tmpDir, 'data')
  fs.mkdirSync(dataDir, { recursive: true })
  fs.writeFileSync(path.join(dataDir, 'catalog.json'), JSON.stringify(catalogObj, null, 2), 'utf8')
  const res = spawnSync(process.execPath, [VALIDATE_SCRIPT], { cwd: tmpDir, encoding: 'utf8' })
  fs.rmSync(tmpDir, { recursive: true, force: true })
  return res
}

test('validate-catalog.mjs 放行包含全部扩展字段的合法 catalog.json', () => {
  const res = runValidateWithCatalog({
    schemaVersion: 1,
    updatedAt: '2026-12-21T12:00:00+08:00',
    featured: [],
    announcements: [],
    resources: [
      {
        id: 'res-ugc-01',
        title: '高等数学A(一) 期末速通笔记',
        discipline: '高等数学与理化',
        course: '高等数学A',
        courseCode: 'MATH101',
        aliases: ['高数', '高数上'],
        examRelevant: true,
        materialType: '期末复习',
        fileType: 'pptx',
        fileSizeBytes: 1200000,
        year: '2026',
        summary: '学长手写重点',
        r2Url: 'https://files.luoyangcampus.cn/uploads/math_notes.pptx',
        contributor: 'LIKE',
        sourceType: 'ugc',
        publishedAt: '2026-12-21'
      }
    ],
    jobs: [],
    aiNews: []
  })
  assert.equal(res.status, 0, res.stderr)
})

test('validate-catalog.mjs 严格拦截 pending/ 隔离区直链与非法 sourceType', () => {
  const res = runValidateWithCatalog({
    schemaVersion: 1,
    updatedAt: '2026-12-21T12:00:00+08:00',
    featured: [],
    announcements: [],
    resources: [
      {
        id: 'res-bad-01',
        title: '未审核隔离区文件',
        discipline: '高等数学与理化',
        course: '高等数学',
        materialType: '期末复习',
        fileType: 'pdf',
        fileSizeBytes: 50000,
        year: '2026',
        summary: 'test',
        r2Url: 'https://files.luoyangcampus.cn/pending/files/test.pdf',
        sourceType: 'anonymous',
        publishedAt: '2026-12-21'
      }
    ],
    jobs: [],
    aiNews: []
  })
  assert.notEqual(res.status, 0)
  assert.match(res.stderr, /uploads\//)
  assert.match(res.stderr, /sourceType/)
})
