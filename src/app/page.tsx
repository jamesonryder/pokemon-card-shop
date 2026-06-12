import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import ListingCard from '@/components/ListingCard'

export default async function HomePage() {
  const supabase = await createClient()
  const { data: listings } = await supabase
    .from('listings')
    .select('*, profiles(username)')
    .eq('sold', false)
    .order('created_at', { ascending: false })
    .limit(8)

  return (
    <div>
      <div className="text-center py-12">
        <h1 className="text-5xl font-bold text-yellow-500 mb-4">⚡ PokéTrade</h1>
        <p className="text-xl text-gray-600 mb-8">Buy, sell, and trade Pokemon cards with other trainers!</p>
        <div className="flex gap-4 justify-center">
          <Link href="/listings" className="bg-yellow-400 hover:bg-yellow-500 text-white font-bold px-8 py-3 rounded-full text-lg transition">
            Browse Cards
          </Link>
          <Link href="/listings/new" className="bg-white hover:bg-yellow-50 text-yellow-500 font-bold px-8 py-3 rounded-full text-lg border-2 border-yellow-400 transition">
            Sell a Card
          </Link>
        </div>
      </div>

      <h2 className="text-2xl font-bold text-gray-800 mb-6">Latest Listings</h2>
      {listings && listings.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {listings.map(listing => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 text-gray-400">
          <p className="text-5xl mb-4">🃏</p>
          <p className="text-xl">No cards listed yet. Be the first!</p>
        </div>
      )}
    </div>
  )
}
