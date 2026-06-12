'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const CONDITIONS = ['mint', 'near_mint', 'excellent', 'good', 'poor']

export default function NewListingPage() {
  const router = useRouter()
  const [form, setForm] = useState({
    card_name: '',
    card_set: '',
    title: '',
    description: '',
    condition: 'near_mint',
    price: '',
    for_trade: false,
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function update(field: string, value: string | boolean) {
    setForm(f => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      router.push('/auth/login')
      return
    }

    if (!form.price && !form.for_trade) {
      setError('Set a price or mark the card as available for trade.')
      setLoading(false)
      return
    }

    const { error } = await supabase.from('listings').insert({
      seller_id: user.id,
      card_name: form.card_name,
      card_set: form.card_set || null,
      title: form.title || form.card_name,
      description: form.description || null,
      condition: form.condition,
      price_cents: form.price ? Math.round(parseFloat(form.price) * 100) : null,
      for_trade: form.for_trade,
    })

    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      router.push('/listings')
    }
  }

  return (
    <div className="max-w-xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">List a Card</h1>
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow p-8 space-y-5">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Card Name *</label>
          <input
            type="text"
            placeholder="e.g. Charizard"
            value={form.card_name}
            onChange={e => update('card_name', e.target.value)}
            required
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-400"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Card Set</label>
          <input
            type="text"
            placeholder="e.g. Base Set, Scarlet & Violet"
            value={form.card_set}
            onChange={e => update('card_set', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-400"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
          <textarea
            placeholder="Any extra details about the card..."
            value={form.description}
            onChange={e => update('description', e.target.value)}
            rows={3}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-400"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Condition *</label>
          <select
            value={form.condition}
            onChange={e => update('condition', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-400"
          >
            {CONDITIONS.map(c => (
              <option key={c} value={c}>{c.replace('_', ' ')}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Price (USD)</label>
          <input
            type="number"
            placeholder="Leave blank for trade only"
            value={form.price}
            onChange={e => update('price', e.target.value)}
            min="0.01"
            step="0.01"
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-400"
          />
        </div>
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={form.for_trade}
            onChange={e => update('for_trade', e.target.checked)}
            className="w-5 h-5 accent-yellow-400"
          />
          <span className="font-semibold text-gray-700">Available for trade</span>
        </label>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-yellow-400 hover:bg-yellow-500 text-white font-bold py-3 rounded-lg transition disabled:opacity-50"
        >
          {loading ? 'Listing...' : 'Post Listing'}
        </button>
      </form>
    </div>
  )
}
