import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { signOut } from './actions'
import { Suspense } from 'react'
import { connection } from 'next/server'

type Filters = { category?: string; status?: string }

async function DashboardContent({ searchParams }: { searchParams: Promise<Filters> }) {
  await connection()
    const supabase = await createClient()
    
  const { data: auth } = await supabase.auth.getClaims()

  if (!auth || auth.claims.sub !== process.env.ADMIN_USER_ID) {
    redirect('/login')
  }

  const { category = 'all', status = 'all' } = await searchParams

  const { data, error } = await supabase
    .from('leads')
    .select('id, name, email, company, score, category, reason, status, created_at')
    .order('created_at', { ascending: false })

  if (error) {
    return <p className="p-8 text-red-600">Error: {error.message}</p>
  }

  const leads = data ?? []
  const filtered = leads.filter(
    (l) =>
      (category === 'all' || l.category === category) &&
      (status === 'all' || l.status === status)
  )

  const count = (c: string) => leads.filter((l) => l.category === c).length
  const cards = [
    { label: 'Total', value: leads.length },
    { label: 'Hot', value: count('hot') },
    { label: 'Warm', value: count('warm') },
    { label: 'Cold', value: count('cold') },
  ]

  const statuses = ['all', ...new Set(leads.map((l) => l.status))]
  const groups = [
    { key: 'category', current: category, options: ['all', 'hot', 'warm', 'cold'] },
    { key: 'status', current: status, options: statuses },
  ]

  return (
    <main className="mx-auto  w-full max-w-6xl space-y-6 p-8"> 
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Lead Dashboard</h1>
        <form action={signOut}>
          <Button type="submit" variant="outline">Sign out</Button>
        </form>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {cards.map((card) => (
          <Card key={card.label}>
            <CardHeader>
              <CardTitle>{card.label}</CardTitle>
            </CardHeader>
            <CardContent className="text-3xl font-bold">{card.value}</CardContent>
          </Card>
        ))}
      </div>

      {groups.map((group) => (
        <div key={group.key} className="flex flex-wrap items-center gap-2">
          <span className="w-20 text-sm capitalize">{group.key}</span>
          {group.options.map((option) => (
            <Link
              key={option}
              href={{
                pathname: '/dashboard',
                query: { category, status, [group.key]: option },
              }}
              className={`rounded-md border px-3 py-1 text-sm capitalize ${
                group.current === option ? 'bg-black text-white' : ''
              }`}
            >
              {option}
            </Link>
          ))}
        </div>
      ))}

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Company</TableHead>
            <TableHead>Score</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Reason</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filtered.map((lead) => (
            <TableRow key={lead.id}>
              <TableCell>{lead.name}</TableCell>
              <TableCell>{lead.email}</TableCell>
              <TableCell>{lead.company}</TableCell>
              <TableCell>{lead.score ?? '-'}</TableCell>
              <TableCell>
                {lead.category ? <Badge>{lead.category}</Badge> : 'Not scored'}
              </TableCell>
              <TableCell>{lead.status}</TableCell>
              <TableCell className="min-w-64 whitespace-normal">
                {lead.reason ?? '-'}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {filtered.length === 0 && <p>No leads found.</p>}
    </main>
  )
}

export default function DashboardPage({ searchParams }: { searchParams: Promise<Filters> }) {
  return (
    <Suspense fallback={<p className="p-8">Loading...</p>}>
      <DashboardContent searchParams={searchParams} />
    </Suspense>
  )
}