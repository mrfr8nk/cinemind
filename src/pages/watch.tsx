import { Link, useParams } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { ArrowLeft, Download, Play, Tv } from 'lucide-react'
import { Container } from '@/components/ui/section'
import { Center, ErrorBox } from '@/components/ui/loading'
import {
  itemDetails, media, proxyDownloadUrl, fmtSize, streamQuality, pickStream,
  type DownloadEntry, type MovieItem, type StreamEntry,
} from '@/lib/api'
import { cn } from '@/lib/cn'

export function WatchPage() {
  const { id } = useParams({ from: '/watch/$id' })
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['details', id],
    queryFn: () => itemDetails(id, undefined),
  })

  const [season, setSeason] = useState(0)
  const [episode, setEpisode] = useState(0)

  if (isLoading) return <Center label="Loading…" />
  if (error || !data) return <ErrorBox message="Couldn't load this title." onRetry={() => refetch()} />

  const m = data.subject
  const dp = m.detailPath ?? ''
  const resourceSeasons = data.resource?.seasons ?? m.seasons ?? []
  const seasons = resourceSeasons.filter((s) => s.maxEp > 0)
  const isSeries = seasons.length > 0
  const cur = seasons.find((s) => s.se === season)

  return (
    <Player
      m={m}
      detailPath={dp}
      season={season}
      episode={episode}
      isSeries={isSeries}
      seasons={seasons}
      episodeCount={cur?.maxEp ?? 0}
      setSeason={(n) => { setSeason(n); setEpisode(0); }}
      setEpisode={setEpisode}
    />
  )
}

function Player({ m, detailPath, season, episode, isSeries, seasons, episodeCount, setSeason, setEpisode }: {
  m: MovieItem; detailPath: string; season: number; episode: number
  isSeries: boolean; seasons: { se: number; maxEp: number }[]; episodeCount: number
  setSeason: (n: number) => void; setEpisode: (n: number) => void
}) {
  const { data: med, isLoading: mLoading, error: mErr, refetch: mRefetch } = useQuery({
    queryKey: ['media', m.subjectId, detailPath, season, episode],
    queryFn: () => media(m.subjectId, detailPath, season, episode),
  })

  const streams = med?.stream?.data?.streams ?? []
  const [chosen, setChosen] = useState<StreamEntry | null>(null)
  const active = chosen ?? pickStream(streams) ?? null

  const download = () => {
    if (!active) return
    const target = active.streamUrl ?? active.url
    const q = streamQuality(active)
    const label = `${m.title}${isSeries ? ` S${season}E${episode}` : ''}`
    const a = document.createElement('a')
    a.href = proxyDownloadUrl(target, label, q)
    a.download = `${label} ${q}.mp4`
    a.rel = 'noopener'
    document.body.appendChild(a)
    a.click()
    a.remove()
  }

  return (
    <Container className="py-8">
      <Link to="/title/$id" params={{ id: m.subjectId }} className="mb-5 inline-flex items-center gap-2 text-sm text-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> Back to {m.title}
      </Link>

      <div className="overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="relative aspect-video bg-black">
          {mLoading ? (
            <Center label="Finding streams…" />
          ) : mErr ? (
            <Center>
              <span className="text-sm text-danger">Stream failed</span>
              <button onClick={() => mRefetch()} className="mt-3 rounded-full border border-line px-4 py-2 text-sm">Retry</button>
            </Center>
          ) : active ? (
            <video
              key={active.id}
              controls autoPlay playsInline
              className="h-full w-full"
              src={active.streamUrl ?? active.url}
            />
          ) : (
            <Center label="No playable stream available for this title." />
          )}
        </div>

        <div className="flex flex-col gap-4 p-5">
          <div>
            <h1 className="text-xl font-display font-semibold md:text-2xl">
              {m.title}
              {isSeries && <span className="text-muted"> · S{season}{episode > 0 ? ` E${episode}` : ''}</span>}
            </h1>
            <div className="mt-1 flex items-center gap-2 text-sm text-muted">
              <Play className="h-4 w-4 text-brand" />
              {active ? <>Playing <b className="text-ink">{active.format}</b> @ {streamQuality(active)}{active.size ? ` · ${fmtSize(active.size)}` : ''}</> : 'Ready'}
            </div>
          </div>

          {streams.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Quality &amp; source</p>
              <div className="flex flex-wrap gap-2">
                {streams.map((s) => (
                  <button key={s.id} onClick={() => setChosen(s)}
                    className={cn('rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors',
                      active?.id === s.id ? 'border-brand bg-brand text-brand-ink' : 'border-line text-ink hover:border-brand')}>
                    {s.format} · {streamQuality(s)}{s.source ? ` · ${s.source}` : ''}
                  </button>
                ))}
              </div>
            </div>
          )}

          {isSeries && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Season</p>
                <div className="flex flex-wrap gap-2">
                  {seasons.map((s) => (
                    <button key={s.se} onClick={() => setSeason(s.se)}
                      className={cn('rounded-full border px-3.5 py-1.5 text-xs font-medium',
                        season === s.se ? 'border-brand bg-brand text-brand-ink' : 'border-line text-ink hover:border-brand')}>
                      S{s.se}
                    </button>
                  ))}
                </div>
              </div>
              {episodeCount > 0 && (
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Episodes ({episodeCount})</p>
                  <div className="no-scrollbar flex max-w-[280px] flex-wrap gap-2 sm:max-w-none">
                    {Array.from({ length: Math.min(episodeCount, 40) }).map((_, i) => (
                      <button key={i} onClick={() => setEpisode(i + 1)}
                        className={cn('shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium',
                          episode === i + 1 ? 'border-brand bg-brand text-brand-ink' : 'border-line text-ink hover:border-brand')}>
                        E{i + 1}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button onClick={download} disabled={!active}
              className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-brand disabled:opacity-40">
              <Download className="h-4 w-4" /> Download {active ? streamQuality(active) : ''}
            </button>
            {med?.subtitles?.data?.captions && med.subtitles.data.captions.length > 0 && (
              <span className="inline-flex items-center gap-2 text-xs text-muted">
                <Tv className="h-3.5 w-3.5" /> Subtitles: {med.subtitles.data.captions.map((c) => c.lanName || c.lan).join(', ')}
              </span>
            )}
            {med?.downloads?.data?.downloads && med.downloads.data.downloads.length > 0 && (
              <a href={proxyDownloadUrl(med.downloads.data.downloads[0].url, m.title, 'best')}
                className="text-xs text-muted underline-offset-4 hover:text-brand hover:underline">
                Full download list ({med.downloads.data.downloads.length})
              </a>
            )}
          </div>
        </div>
      </div>
    </Container>
  )
}
