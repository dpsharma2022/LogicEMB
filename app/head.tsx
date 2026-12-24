export default function Head() {
  const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL
  let apiOrigin: string | null = null

  try {
    if (configuredApiUrl) apiOrigin = new URL(configuredApiUrl).origin
  } catch {
    apiOrigin = null
  }

  return (
    <>
      {apiOrigin && <link rel="preconnect" href={apiOrigin} crossOrigin="anonymous" />}
      {apiOrigin && <link rel="dns-prefetch" href={apiOrigin} />}
    </>
  )
}
