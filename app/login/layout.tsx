import SessionProviderWrapper from '@/components/providers/SessionProviderWrapper'

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <SessionProviderWrapper>{children}</SessionProviderWrapper>
}
