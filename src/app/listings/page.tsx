import { createClient } from '@/lib/supabase/server'
import ListingCard from '@/components/ListingCard'
import Link from 'next/link'

export default async function ListingsPage() {
  const supabase = await createClient()
  const { data: listings } = await supabase
    .from('listings')
    .select('*, profiles(username)')
    .eq('sold', false)
    .order('created_at', { ascending: false })

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Browse Cards</h1>
        <Link href="/listings/new" className="bg-yellow-400 hover:bg-yellow-500 text-white font-bold px-6 py-2 rounded-full transition">
          + List a Card
        </Link>
      </div>

      {listings && listings.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {listings.map(listing => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      ) : (
        <div className="text-center py-24 text-gray-400">
          <p className="text-6xl mb-4">🃏</p>
          <p className="text-xl">No cards listed yet.</p>
          <Link href="/listings/new" className="mt-4 inline-block text-yellow-500 font-semibold hover:underline">
            Be the first to list one!
          </Link>
        </div>
      )}
    </div>
  )
}
