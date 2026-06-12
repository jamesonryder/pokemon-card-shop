'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

type Listing = {
  id: string
  card_name: string
  card_set: string | null
  condition: string
  seller_id: string
  profiles: { username: string } | null
}

export default function ProposeTradeePage() {
  const router = useRouter()
  const params = useParams()
  const listingId = params.id as string

  const [theirListing, setTheirListing] = useState<Listing | null>(null)
  const [myListings, setMyListings] = useState<Listing[]>([])
  const [selectedListingId, setSelectedListingId] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/auth/login'); return }

      const { data: theirCard } = await supabase
        .from('listings')
        .select('*, profiles(username)')
        .eq('id', listingId)
        .single()
      setTheirListing(theirCard)

      const { data: mine } = await supabase
        .from('listings')
        .select('*, profiles(username)')
        .eq('seller_id', user.id)
        .eq('sold', false)
        .eq('for_trade', true)
      setMyListings(mine ?? [])
    }
    load()
  }, [listingId, router])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!selectedListingId) { setError('Pick one of your cards to offer.'); return }
    setLoading(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user || !theirListing) return

    const { error } = await supabase.from('trades').insert({
      proposer_id: user.id,
      receiver_id: theirListing.seller_id,
      proposer_listing_id: selectedListingId,
      receiver_listing_id: listingId,
      message: message || null,
    })

    if (error) { setError(error.message); setLoading(false) }
    else router.push('/trades')
  }

  if (!theirListing) return <div className="text-center py-20 text-gray-400">Loading...</div>

  return (
    <div className="max-w-xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-2">Propose a Trade</h1>
      <p className="text-gray-500 mb-8">
        You want <span className="font-semibold text-gray-700">{theirListing.card_name}</span> from @{theirListing.profiles?.username}.
        Choose one of your cards to offer in return.
      </p>

      {myListings.length === 0 ? (
        <div className="bg-white rounded-2xl shadow p-8 text-center text-gray-500">
          <p className="text-4xl mb-3">🃏</p>
          <p>You have no cards marked for trade.</p>
          <a href="/listings/new" className="mt-3 inline-block text-yellow-500 font-semibold hover:underline">
            List a card for trade
          </a>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow p-8 space-y-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Your card to offer *</label>
            <div className="space-y-2">
              {myListings.map(l => (
                <label key={l.id} className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition ${selectedListingId === l.id ? 'border-yellow-400 bg-yellow-50' : 'border-gray-200 hover:border-yellow-200'}`}>
                  <input
                    type="radio"
                    name="listing"
                    value={l.id}
                    checked={selectedListingId === l.id}
                    onChange={() => setSelectedListingId(l.id)}
                    className="accent-yellow-400"
                  />
                  <div>
                    <p className="font-semibold text-gray-800">{l.card_name}</p>
                    <p className="text-xs text-gray-400">{l.card_set} — {l.condition.replace('_', ' ')}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Message (optional)</label>
            <textarea
              placeholder="Say something to the other trader..."
              value={message}
              onChange={e => setMessage(e.target.value)}
              rows={3}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-400"
            />
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-purple-500 hover:bg-purple-600 text-white font-bold py-3 rounded-lg transition disabled:opacity-50"
          >
            {loading ? 'Sending...' : 'Send Trade Proposal'}
          </button>
        </form>
      )}
    </div>
  )
}
