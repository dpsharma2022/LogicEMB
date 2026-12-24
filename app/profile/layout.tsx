import SessionProviderWrapper from '@/components/providers/SessionProviderWrapper'

export default function ProfileLayout({ children }: { children: React.ReactNode }) {
  return <SessionProviderWrapper>{children}</SessionProviderWrapper>
}
