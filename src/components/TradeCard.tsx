'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

type Trade = {
  id: string
  status: string
  message: string | null
  proposer_id: string
  receiver_id: string
  proposer: { username: string } | null
  receiver: { username: string } | null
  proposer_listing: { card_name: string; card_set: string | null; condition: string } | null
  receiver_listing: { card_name: string; card_set: string | null; condition: string } | null
}

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700',
  accepted: 'bg-green-100 text-green-700',
  declined: 'bg-red-100 text-red-700',
  cancelled: 'bg-gray-100 text-gray-500',
}

export default function TradeCard({ trade, currentUserId }: { trade: Trade; currentUserId: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const isReceiver = currentUserId === trade.receiver_id

  async function updateStatus(status: 'accepted' | 'declined' | 'cancelled') {
    setLoading(true)
    const supabase = createClient()
    await supabase.from('trades').update({ status }).eq('id', trade.id)
    router.refresh()
    setLoading(false)
  }

  return (
    <div className="bg-white rounded-2xl shadow p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="text-sm text-gray-500">
          <span className="font-semibold text-gray-700">@{trade.proposer?.username}</span>
          {' '} offered {' '}
          <span className="font-semibold text-gray-700">@{trade.receiver?.username}</span>
        </div>
        <span className={`text-xs font-semibold px-3 py-1 rounded-full ${statusColors[trade.status] ?? 'bg-gray-100 text-gray-600'}`}>
          {trade.status}
        </span>
      </div>

      <div className="flex items-center gap-4 mb-4">
        <div className="flex-1 bg-purple-50 rounded-xl p-3 text-center">
          <p className="text-xs text-gray-400 mb-1">They offer</p>
          <p className="font-bold text-gray-800">{trade.proposer_listing?.card_name}</p>
          <p className="text-xs text-gray-400">{trade.proposer_listing?.card_set}</p>
        </div>
        <span className="text-2xl">⇄</span>
        <div className="flex-1 bg-yellow-50 rounded-xl p-3 text-center">
          <p className="text-xs text-gray-400 mb-1">For your</p>
          <p className="font-bold text-gray-800">{trade.receiver_listing?.card_name}</p>
          <p className="text-xs text-gray-400">{trade.receiver_listing?.card_set}</p>
        </div>
      </div>

      {trade.message && (
        <p className="text-sm text-gray-600 italic bg-gray-50 rounded-lg px-4 py-2 mb-4">
          &ldquo;{trade.message}&rdquo;
        </p>
      )}

      {trade.status === 'pending' && (
        <div className="flex gap-2">
          {isReceiver ? (
            <>
              <button
                onClick={() => updateStatus('accepted')}
                disabled={loading}
                className="flex-1 bg-green-500 hover:bg-green-600 text-white font-bold py-2 rounded-lg transition disabled:opacity-50"
              >
                Accept
              </button>
              <button
                onClick={() => updateStatus('declined')}
                disabled={loading}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white font-bold py-2 rounded-lg transition disabled:opacity-50"
              >
                Decline
              </button>
            </>
          ) : (
            <button
              onClick={() => updateStatus('cancelled')}
              disabled={loading}
              className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold py-2 rounded-lg transition disabled:opacity-50"
            >
              Cancel Offer
            </button>
          )}
        </div>
      )}
    </div>
  )
}
