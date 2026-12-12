// Publish the lobby and its playable files without checking out a second copy of the games.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmdirSync, unlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const cwd = fileURLToPath(new URL('../', import.meta.url))
const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim()
const source = git('rev-parse', 'HEAD')
const html = git('show', source + ':index.html')
// The movies are Release assets. Only local game entry points belong to Pages.
const games = [...html.matchAll(/href="([^":]+\.html)"/g)].map(match => match[1])
const paths = ['.nojekyll', 'index.html', 'lobby', ...games]
const tracked = git('ls-tree', '-r', '--name-only', source).split('\n')
const movies = tracked.filter(path => /\.(mp4|webm)$/i.test(path))
if (movies.length) throw new Error('请先将视频移至 Releases 并取消 Git 跟踪。\n' + movies.join('\n'))

function siteTree() {
  const temp = mkdtempSync(join(tmpdir(), 'game-spark-pages-'))
  const index = join(temp, 'index')
  const stage = (...args) => execFileSync('git', args, {
    cwd, encoding: 'utf8', env: { ...process.env, GIT_INDEX_FILE: index }
  }).trim()
  stage('read-tree', '--empty')
  try {
    stage('restore', '--source=' + source, '--staged', '--', ...paths)
    return stage('write-tree')
  } finally {
    unlinkSync(index)
    rmdirSync(temp)
  }
}

function publish(tree) {
  git('fetch', 'origin', '--no-tags')
  if (git('rev-parse', 'origin/main') !== source) {
    throw new Error('请先核对并同步本地 HEAD 和 origin/main。')
  }
  const current = git('branch', '-r', '--list', 'origin/gh-pages')
  const parents = []
  if (current) {
    if (git('rev-parse', current + '^{tree}') === tree) {
      console.log('发布内容没有变化。')
      return
    }
    parents.push('-p', git('rev-parse', current))
  }
  const commit = git('commit-tree', tree, ...parents, '-m', '发布 Game Spark · ' + source.slice(0, 8))
  git('push', 'origin', commit + ':refs/heads/gh-pages')
  console.log('已推送 gh-pages，等待 GitHub Pages 部署。')
}

const tree = siteTree()
console.log(git('ls-tree', '-rl', tree))
if (process.argv[2] === '--publish') publish(tree)
