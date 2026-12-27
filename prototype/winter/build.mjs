import { build } from 'esbuild'
import { readFile, writeFile } from 'node:fs/promises'

const { outputFiles } = await build({
  entryPoints: ['src/app.jsx'],
  bundle: true,
  write: false,
  minify: true,
  legalComments: 'inline',
  target: ['chrome110', 'safari16'],
  jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"production"' },
})

const css = await readFile('src/design.css', 'utf8')
const assets = {}
for (const name of ['campus', 'cats', 'icon']) {
  assets[name] = 'data:image/png;base64,' + (await readFile('assets/' + name + '.png', 'base64'))
}
const styles = css.replace(/url\(assets\/(\w+)\.png\)/g, (_, name) => 'url(' + assets[name] + ')')
const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content">
<meta name="theme-color" content="#0c1326">
<title>科小喵测试版 · 河南科技大学</title>
<link rel="icon" href="${assets.icon}">
<style>${styles}</style>
</head>
<body>
<div id="root"></div>
<script>${outputFiles[0].text.replaceAll('</script', '<\\/script')}</script>
</body>
</html>`
await writeFile('index.html', html)
