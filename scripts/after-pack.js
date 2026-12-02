/**
 * Hook electron-builder: ký ad-hoc cho app macOS.
 *
 * Vì cấu hình đặt mac.identity = null (không có Apple Developer ID), electron-builder
 * bỏ qua bước ký. Trên macOS — nhất là Apple Silicon — app không có chữ ký hợp lệ sẽ bị
 * báo "is damaged and can't be opened. You should move it to the Trash."
 *
 * Hook này chạy sau khi pack app và trước khi tạo DMG, ký bằng danh tính ad-hoc "-"
 * để macOS chấp nhận app (người dùng chỉ cần chuột phải > Open ở lần mở đầu tiên).
 */
const { execFileSync } = require('node:child_process')
const path = require('node:path')

module.exports = async function afterPack(context) {
  if (context.electronPlatformName !== 'darwin') return
  if (process.platform !== 'darwin') return

  const productName = context.packager.appInfo.productFilename
  const appPath = path.join(context.appOutDir, `${productName}.app`)

  console.log(`  • ad-hoc signing ${appPath}`)
  execFileSync('codesign', ['--force', '--deep', '--sign', '-', appPath], { stdio: 'inherit' })
  execFileSync('codesign', ['--verify', '--deep', '--strict', appPath], { stdio: 'inherit' })
  console.log('  • ad-hoc signature verified')
}
