import SessionProviderWrapper from '@/components/providers/SessionProviderWrapper'

export default function MyCoursesLayout({ children }: { children: React.ReactNode }) {
  return <SessionProviderWrapper>{children}</SessionProviderWrapper>
}
