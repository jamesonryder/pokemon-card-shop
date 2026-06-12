import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import TradeCard from '@/components/TradeCard'

export default async function TradesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: trades } = await supabase
    .from('trades')
    .select(`
      *,
      proposer:profiles!trades_proposer_id_fkey(username),
      receiver:profiles!trades_receiver_id_fkey(username),
      proposer_listing:listings!trades_proposer_listing_id_fkey(card_name, card_set, condition),
      receiver_listing:listings!trades_receiver_listing_id_fkey(card_name, card_set, condition)
    `)
    .or(`proposer_id.eq.${user.id},receiver_id.eq.${user.id}`)
    .order('created_at', { ascending: false })

  const incoming = trades?.filter(t => t.receiver_id === user.id && t.status === 'pending') ?? []
  const outgoing = trades?.filter(t => t.proposer_id === user.id) ?? []
  const received = trades?.filter(t => t.receiver_id === user.id && t.status !== 'pending') ?? []

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">My Trades</h1>

      {incoming.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xl font-bold text-purple-600 mb-4">Incoming Offers ({incoming.length})</h2>
          <div className="space-y-4">
            {incoming.map(t => <TradeCard key={t.id} trade={t} currentUserId={user.id} />)}
          </div>
        </section>
      )}

      {outgoing.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xl font-bold text-gray-700 mb-4">Offers You Sent</h2>
          <div className="space-y-4">
            {outgoing.map(t => <TradeCard key={t.id} trade={t} currentUserId={user.id} />)}
          </div>
        </section>
      )}

      {received.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xl font-bold text-gray-700 mb-4">Past Trades</h2>
          <div className="space-y-4">
            {received.map(t => <TradeCard key={t.id} trade={t} currentUserId={user.id} />)}
          </div>
        </section>
      )}

      {(!trades || trades.length === 0) && (
        <div className="text-center py-20 text-gray-400">
          <p className="text-5xl mb-4">🔄</p>
          <p className="text-xl">No trades yet.</p>
          <a href="/listings" className="mt-3 inline-block text-yellow-500 font-semibold hover:underline">
            Browse cards to propose a trade
          </a>
        </div>
      )}
    </div>
  )
}
