async function getData() {
  const res = await fetch('https://httpbin.org/get', {
    next: { revalidate: 5 },
  })
  return res.json()
}

export default async function Home() {
  const data = await getData()
  return (
    <div>
      <h1>Home Page</h1>
      <p>This is the top page. If you see this, the cache is correct.</p>
      <p>Fetched at: {new Date().toISOString()}</p>
    </div>
  )
}
