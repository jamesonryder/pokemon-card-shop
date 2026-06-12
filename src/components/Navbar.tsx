import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'

export default async function Navbar() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  async function signOut() {
    'use server'
    const { createClient } = await import('@/lib/supabase/server')
    const supabase = await createClient()
    await supabase.auth.signOut()
  }

  return (
    <nav className="bg-yellow-400 shadow-md">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/" className="text-2xl font-bold text-white tracking-tight">
          ⚡ PokéTrade
        </Link>
        <div className="flex items-center gap-4">
          <Link href="/listings" className="text-white font-medium hover:text-yellow-100 transition">
            Browse Cards
          </Link>
          {user ? (
            <>
              <Link href="/listings/new" className="bg-white text-yellow-500 font-bold px-4 py-1.5 rounded-full hover:bg-yellow-50 transition text-sm">
                + List a Card
              </Link>
              <Link href="/trades" className="text-white font-medium hover:text-yellow-100 transition">
                My Trades
              </Link>
              <form action={signOut}>
                <button className="text-white font-medium hover:text-yellow-100 transition text-sm">
                  Sign Out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/auth/login" className="text-white font-medium hover:text-yellow-100 transition">
                Sign In
              </Link>
              <Link href="/auth/signup" className="bg-white text-yellow-500 font-bold px-4 py-1.5 rounded-full hover:bg-yellow-50 transition text-sm">
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
