import { notFound } from 'next/navigation'

const VALID_SLUGS = ['about', 'contact']

export const dynamicParams = true

export default async function SlugPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params

  if (!VALID_SLUGS.includes(slug)) {
    notFound()
  }

  return (
    <div>
      <h1>{slug}</h1>
    </div>
  )
}
