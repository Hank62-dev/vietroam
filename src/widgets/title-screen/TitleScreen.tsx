interface Props { ready: boolean; onStart: () => void }

export function TitleScreen({ ready, onStart }: Props) {
  return (
    <main className="pointer-events-none absolute inset-0 flex flex-col justify-end bg-linear-to-t from-ink/70 via-ink/10 via-45% to-transparent p-6 pb-[max(2rem,env(safe-area-inset-bottom))] sm:p-12">
      <h1 className="font-hand text-shadow-lg">
        <span className="block text-5xl/[1.6] sm:text-7xl/[1.6]">VietRoam</span>
        <span className="block text-xl/[1.8] sm:text-3xl/[1.8]">Sổ Tay Di Sản</span>
      </h1>
      <p className="mt-4 max-w-md text-pretty text-shadow-md">
        Ông nội để lại một cuốn sổ ký họa còn dang dở. Đi dọc đất nước và tô màu lại từng trang.
      </p>
      <button
        type="button"
        disabled={!ready}
        onClick={onStart}
        className="pointer-events-auto mt-6 min-h-12 w-fit cursor-pointer rounded-md border-2 border-paper bg-seal px-7 py-3 font-semibold outline-2 outline-offset-0 outline-seal transition-transform hover:-rotate-1 active:scale-97 disabled:cursor-progress disabled:opacity-70 motion-reduce:transition-none"
      >
        {ready ? 'Ngắm vịnh Nha Trang' : 'Đang dựng vịnh…'}
      </button>
    </main>
  )
}
