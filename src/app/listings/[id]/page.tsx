import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'

const conditionColors: Record<string, string> = {
  mint: 'bg-green-100 text-green-700',
  near_mint: 'bg-blue-100 text-blue-700',
  excellent: 'bg-yellow-100 text-yellow-700',
  good: 'bg-orange-100 text-orange-700',
  poor: 'bg-red-100 text-red-700',
}

export default async function ListingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: listing } = await supabase
    .from('listings')
    .select('*, profiles(username)')
    .eq('id', id)
    .single()

  if (!listing) notFound()

  const { data: { user } } = await supabase.auth.getUser()
  const isOwner = user?.id === listing.seller_id

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl shadow overflow-hidden">
        <div className="bg-gradient-to-br from-yellow-100 to-yellow-200 h-64 flex items-center justify-center text-8xl">
          {listing.image_url ? (
            <img src={listing.image_url} alt={listing.card_name} className="h-full w-full object-cover" />
          ) : (
            '🃏'
          )}
        </div>
        <div className="p-8">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">{listing.card_name}</h1>
              {listing.card_set && <p className="text-gray-400">{listing.card_set}</p>}
            </div>
            <span className={`text-sm font-semibold px-3 py-1 rounded-full ${conditionColors[listing.condition] ?? 'bg-gray-100 text-gray-600'}`}>
              {listing.condition.replace('_', ' ')}
            </span>
          </div>

          {listing.description && (
            <p className="text-gray-600 mb-6">{listing.description}</p>
          )}

          <div className="flex items-center gap-3 mb-8">
            {listing.price_cents && (
              <span className="text-3xl font-bold text-yellow-500">
                ${(listing.price_cents / 100).toFixed(2)}
              </span>
            )}
            {listing.for_trade && (
              <span className="bg-purple-100 text-purple-700 font-semibold px-3 py-1 rounded-full text-sm">
                Available for trade
              </span>
            )}
          </div>

          <p className="text-sm text-gray-400 mb-6">Listed by <span className="font-semibold text-gray-600">@{listing.profiles?.username}</span></p>

          {listing.sold ? (
            <div className="bg-gray-100 text-gray-500 font-bold text-center py-3 rounded-lg">
              This card has been sold
            </div>
          ) : isOwner ? (
            <div className="bg-yellow-50 text-yellow-600 font-semibold text-center py-3 rounded-lg border border-yellow-200">
              This is your listing
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {listing.price_cents && (
                <Link
                  href={`/listings/${listing.id}/buy`}
                  className="w-full bg-yellow-400 hover:bg-yellow-500 text-white font-bold py-3 rounded-lg text-center transition"
                >
                  Buy Now — ${(listing.price_cents / 100).toFixed(2)}
                </Link>
              )}
              {listing.for_trade && (
                <Link
                  href={`/listings/${listing.id}/trade`}
                  className="w-full bg-purple-500 hover:bg-purple-600 text-white font-bold py-3 rounded-lg text-center transition"
                >
                  Propose a Trade
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
