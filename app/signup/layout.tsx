import SessionProviderWrapper from '@/components/providers/SessionProviderWrapper'

export default function SignupLayout({ children }: { children: React.ReactNode }) {
  return <SessionProviderWrapper>{children}</SessionProviderWrapper>
}
