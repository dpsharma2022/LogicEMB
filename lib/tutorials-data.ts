export interface TutorialItem {
  id: string
  slug: string
  title: string
  category: 'PCB Design' | 'Embedded C' | 'Python' | 'Electronics' | 'Microcontrollers' | 'JavaScript'
  categoryColor: string
  readTime: string
  date: string
  author: string
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced'
  image: string
  excerpt: string
  content: string
  tags: string[]
  keyTakeaways: string[]
  codeSnippet?: {
    code: string
    language: string
    filename: string
  }
}

export const CHEAT_SHEETS = [
  {
    id: 'cs-01',
    title: 'STM32 Pinout & Alternate Function Reference',
    category: 'Firmware',
    description: 'Quick reference cheat sheet for GPIO modes, timer channels, UART/SPI/I2C pin mappings, and interrupt lines on popular STM32F4/G4/H7 MCUs.',
    downloadCount: '4.8k downloads',
    format: 'PDF Guide + Table'
  },
  {
    id: 'cs-02',
    title: 'IPC-2152 PCB Trace Width & Current Capacity Chart',
    category: 'Hardware',
    description: 'Look-up table for internal vs external copper trace widths, temperature rise (10°C to 30°C), and 1oz/2oz current carrying limits.',
    downloadCount: '6.2k downloads',
    format: 'Interactive Tool & PDF'
  },
  {
    id: 'cs-03',
    title: 'Decoupling Capacitor & Power Plane Placement Rules',
    category: 'PCB Design',
    description: 'Guidelines on MLCC package selection (0402 vs 0603), ESL minimization, via-in-pad vs via-next-to-pad, and resonance suppression.',
    downloadCount: '3.9k downloads',
    format: 'Cheatsheet'
  },
  {
    id: 'cs-04',
    title: 'Serial Protocols Compared: UART vs SPI vs I2C vs CAN',
    category: 'Protocols',
    description: 'Complete comparison of throughput, wire count, arbitration, distance limits, clocking, and typical hardware schematic pull-up circuits.',
    downloadCount: '7.1k downloads',
    format: 'Reference Sheet'
  }
]
