import { t } from '@/shared/i18n'
export function Unsupported() {
  return (
    <main className="mx-auto flex h-full max-w-md flex-col justify-center gap-4 p-6">
      <h1 className="font-hand text-3xl leading-[1.6]">{t('Trình duyệt này chưa chạy được VietRoam')}</h1>
      <p>{t('Game cần WebGL 2 để vẽ cảnh 3D. Hãy cập nhật trình duyệt, hoặc bật tăng tốc phần cứng trong phần cài đặt rồi tải lại trang.')}</p>
    </main>
  )
}
