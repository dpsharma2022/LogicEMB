import SessionProviderWrapper from '@/components/providers/SessionProviderWrapper'

export default function OrderHistoryLayout({ children }: { children: React.ReactNode }) {
  return <SessionProviderWrapper>{children}</SessionProviderWrapper>
}
