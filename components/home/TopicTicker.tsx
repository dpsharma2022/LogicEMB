import Link from 'next/link'
import { ArrowUpRight, Sparkles } from 'lucide-react'

const topics = [
  { label: 'STM32 · GPIO to DMA', href: '/tutorials?q=STM32' },
  { label: 'ESP32 · Wi-Fi & IoT', href: '/tutorials?q=ESP32' },
  { label: 'PCB Design · Layout & Signal Integrity', href: '/tutorials?category=PCB+Design' },
  { label: 'Embedded C · Firmware Essentials', href: '/tutorials?category=Embedded+C' },
  { label: 'Electronics · Circuits & Components', href: '/tutorials?category=Electronics' },
]

export default function TopicTicker() {
  return (
    <section
      aria-label="Explore engineering topics"
      className="topic-ticker border-b border-[#173452] bg-[#071A30] text-white"
    >
      <div className="mx-auto flex h-11 max-w-[1280px] items-center gap-4 px-4 md:px-6">
        <span className="hidden shrink-0 items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-orange-300 sm:inline-flex">
          <Sparkles size={13} aria-hidden="true" />
          Explore
        </span>
        <div className="topic-ticker__viewport min-w-0 flex-1">
          <div className="topic-ticker__track">
            {[0, 1].map((copy) => (
              <div
                key={copy}
                className="topic-ticker__group"
                aria-hidden={copy === 1 ? true : undefined}
              >
                {topics.map((topic) => (
                  <Link
                    key={`${copy}-${topic.label}`}
                    href={topic.href}
                    tabIndex={copy === 1 ? -1 : undefined}
                    className="inline-flex min-h-11 shrink-0 items-center gap-2 px-4 text-xs font-medium text-slate-200 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-orange-300"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#E65100]" aria-hidden="true" />
                    {topic.label}
                    <ArrowUpRight size={13} className="text-slate-400" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
