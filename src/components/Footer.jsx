import { ArrowLeftRight } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="border-t border-forest-100 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-forest-600 text-white">
              <ArrowLeftRight className="h-4 w-4" />
            </span>
            <span className="font-display text-base font-bold">
              NurseSwap <span className="text-forest-600">Kenya</span>
            </span>
          </div>
          <p className="max-w-md text-sm text-forest-500">
            Built for nurses working in Kenyan public hospitals who want a transparent, verified
            way to find a transfer match. Hospitali Yangu, Hospitali Tarajiwa — kwa uwazi.
          </p>
        </div>
        <p className="mt-8 text-xs text-forest-400">
          © {new Date().getFullYear()} NurseSwap Kenya. Not affiliated with the Ministry of
          Health or any County Public Service Board.
        </p>
      </div>
    </footer>
  )
}
