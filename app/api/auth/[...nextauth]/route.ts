import NextAuth from 'next-auth'
import GoogleProvider from 'next-auth/providers/google'

const handler = NextAuth({
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async jwt({ token, account, profile }) {
      // On first sign-in, sync with our backend and get logicemb JWT
      if (account?.provider === 'google' && profile?.email) {
        try {
          const res = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/auth/google-sync`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                email: profile.email,
                full_name: (profile as { name?: string }).name ?? profile.email.split('@')[0],
                google_id: account.providerAccountId,
              }),
            }
          )
          if (res.ok) {
            const data = await res.json()
            token.logicembToken = data.data.access_token
            token.logicembUser = data.data.user
          }
        } catch (err) {
          console.error('[NextAuth] Backend sync failed:', err)
        }
      }
      return token
    },
    async session({ session, token }) {
      // Expose logicemb data to the client session
      ;(session as unknown as Record<string, unknown>).logicembToken =
        token.logicembToken
      ;(session as unknown as Record<string, unknown>).logicembUser =
        token.logicembUser
      return session
    },
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  secret: process.env.NEXTAUTH_SECRET,
})

export { handler as GET, handler as POST }
