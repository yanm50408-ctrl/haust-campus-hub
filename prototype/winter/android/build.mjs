import '../build.mjs'
import { execFileSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { existsSync } from 'node:fs'
import { copyFile, mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'

// The offline preview has its own app ID and local test key.
const sdk = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT
const jdk = process.env.JAVA_HOME
if (!sdk || !jdk) throw new Error('请先设置 ANDROID_HOME 和 JAVA_HOME')
const ext = process.platform === 'win32' ? '.exe' : ''
const tools = join(sdk, 'build-tools', '36.0.0')
const platform = join(sdk, 'platforms', 'android-36', 'android.jar')
const local = resolve('android/.local')
const key = join(local, 'preview.p12')
const passwordFile = join(local, 'preview.pass')
const manifest = resolve('android/AndroidManifest.xml')
const source = resolve('android/PreviewActivity.java')
await mkdir(local, { recursive: true })
const work = await mkdtemp(join(local, 'build-'))
const resources = join(work, 'res/drawable-xxxhdpi')

function run(program, ...args) {
  execFileSync(program + ext, args, { cwd: work, stdio: 'inherit', windowsHide: true })
}

const java = join(jdk, 'bin/java')
const aapt = join(tools, 'aapt2')
const signer = join(tools, 'lib/apksigner.jar')

try {
  await mkdir(resources, { recursive: true })
  await mkdir(join(work, 'assets'))
  await mkdir(join(work, 'classes'))
  await copyFile('assets/icon.png', join(resources, 'campus.png'))
  await copyFile('index.html', join(work, 'assets/index.html'))
  run(aapt, 'compile', '--dir', 'res', '-o', 'res.zip')
  run(aapt, 'link', '-I', platform, '--manifest', manifest, '-A', 'assets', '-o', 'preview.apk', 'res.zip')
  run(join(jdk, 'bin/javac'), '--release', '8', '-encoding', 'UTF-8', '-cp', platform, '-d', 'classes', source)
  const files = await readdir(join(work, 'classes'), { recursive: true })
  const classes = files.filter((file) => file.endsWith('.class')).map((file) => join('classes', file))
  run(java, '-cp', join(tools, 'lib/d8.jar'), 'com.android.tools.r8.D8',
    '--lib', platform, '--min-api', '26', '--output', '.', ...classes)
  run(join(tools, 'aapt'), 'add', 'preview.apk', 'classes.dex')
  run(join(tools, 'zipalign'), '-p', '4', 'preview.apk', 'aligned.apk')
  if (!existsSync(key)) {
    if (!existsSync(passwordFile)) {
      await writeFile(passwordFile, randomBytes(32).toString('hex'), { mode: 0o600, flag: 'wx' })
    }
    run(join(jdk, 'bin/keytool'), '-genkeypair', '-alias', 'preview', '-keystore', key,
      '-storetype', 'PKCS12', '-storepass:file', passwordFile, '-keyalg', 'RSA', '-keysize', '2048',
      '-validity', '3650', '-dname', 'CN=Campus UI Preview')
  }
  run(java, '-jar', signer, 'sign', '--ks', key, '--ks-pass', 'file:' + passwordFile, '--out', 'signed.apk', 'aligned.apk')
  run(java, '-jar', signer, 'verify', '--verbose', 'signed.apk')
  run(join(tools, 'zipalign'), '-c', '4', 'signed.apk')
  await copyFile(join(work, 'signed.apk'), 'Kexiaomiao-0.08-beta.1.apk')
} finally {
  if (dirname(work) === local) await rm(work, { recursive: true })
}
