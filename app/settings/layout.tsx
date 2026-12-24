import SessionProviderWrapper from '@/components/providers/SessionProviderWrapper'

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return <SessionProviderWrapper>{children}</SessionProviderWrapper>
}
