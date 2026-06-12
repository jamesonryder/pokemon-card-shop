import Link from 'next/link'

type Listing = {
  id: string
  title: string
  card_name: string
  card_set: string | null
  condition: string
  price_cents: number | null
  for_trade: boolean
  image_url: string | null
  profiles: { username: string } | null
}

export default function ListingCard({ listing }: { listing: Listing }) {
  const conditionColors: Record<string, string> = {
    mint: 'bg-green-100 text-green-700',
    near_mint: 'bg-blue-100 text-blue-700',
    excellent: 'bg-yellow-100 text-yellow-700',
    good: 'bg-orange-100 text-orange-700',
    poor: 'bg-red-100 text-red-700',
  }

  return (
    <Link href={`/listings/${listing.id}`}>
      <div className="bg-white rounded-2xl shadow hover:shadow-md transition overflow-hidden cursor-pointer">
        <div className="bg-gradient-to-br from-yellow-100 to-yellow-200 h-40 flex items-center justify-center text-6xl">
          {listing.image_url ? (
            <img src={listing.image_url} alt={listing.card_name} className="h-full w-full object-cover" />
          ) : (
            '🃏'
          )}
        </div>
        <div className="p-4">
          <h3 className="font-bold text-gray-800 truncate">{listing.card_name}</h3>
          {listing.card_set && <p className="text-xs text-gray-400 mb-2">{listing.card_set}</p>}
          <div className="flex items-center gap-2 mb-3">
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${conditionColors[listing.condition] ?? 'bg-gray-100 text-gray-600'}`}>
              {listing.condition.replace('_', ' ')}
            </span>
            {listing.for_trade && (
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700">
                Trade
              </span>
            )}
          </div>
          <div className="flex items-center justify-between">
            <span className="font-bold text-yellow-500 text-lg">
              {listing.price_cents ? `$${(listing.price_cents / 100).toFixed(2)}` : 'Trade only'}
            </span>
            <span className="text-xs text-gray-400">@{listing.profiles?.username}</span>
          </div>
        </div>
      </div>
    </Link>
  )
}
