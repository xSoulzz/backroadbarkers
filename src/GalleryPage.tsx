import { useLayoutEffect, useRef, useState } from 'react'
import { ComingSoon, Icon } from './components'
import { BookingCTA } from './site'
import { filters, filterEntries, galleryFilterFromSearch, galleryManifest, nextIndex } from './galleryData'
import type { GalleryFilter, GalleryEntry } from './galleryData'
import { useContent, imageUrl } from './content'
import { chapters } from './album'
import './GalleryPage.css'

type Photo = GalleryEntry & { caption: string; src: string }
type Album = { title?: string; note?: string; photos: Photo[]; featured?: boolean }

const originals = import.meta.glob<string>('./assets/gallery/*.{jpg,jpeg,png,webp}', {
  eager: true, query: '?url', import: 'default',
})
const albums: Album[] = chapters.map(({ title, note, photos }, index) => ({
  title, note, featured: index === 0,
  photos: photos.flatMap(([id, caption]) => {
    const entry = galleryManifest.find(photo => photo.id === id)
    const src = entry && originals['./assets/gallery/' + entry.file]
    return entry && src ? [{ ...entry, caption, src }] : []
  }),
}))

export default function GalleryPage() {
  const [filter, setFilter] = useState(() => galleryFilterFromSearch(location.search))
  const [selectedId, select] = useState<string | null>(null)
  const firstButton = useRef<HTMLButtonElement>(null)
  const { items, status } = useContent('photo')
  const uploads: Photo[] = items.map(item => ({
    id: 'upload-' + item.id, file: '', alt: item.body || item.title, category: item.category,
    comparison: !!item.comparison, src: imageUrl(item), caption: item.title,
  }))
  const library = uploads.length
    ? [{ title: 'Fresh from the salon', note: 'New snapshots from Bree.', photos: uploads }, ...albums]
    : albums
  const matching = library.map(page => ({ ...page, photos: filterEntries(page.photos, filter) }))
    .filter(page => page.photos.length)
  const photos = matching.flatMap(page => page.photos)
  const pages: Album[] = filter === 'All' ? matching : [{ photos }]
  const dental = filter === 'Dental'
  // Owner uploads may arrive while the lightbox is open. Keep the same photo in view.
  const index = photos.findIndex(photo => photo.id === selectedId)

  function choose(category: GalleryFilter) {
    setFilter(category)
    const url = new URL(location.href)
    if (category === 'All') url.searchParams.delete('category')
    else url.searchParams.set('category', category)
    history.replaceState(history.state, '', url)
  }

  return <div className="gallery-page">
    <section className="album wrap" aria-label="Salon scrapbook">
      <div className="album-intro">
        <p className="eyebrow">Backroad Barkers · Kaslo, BC</p>
        <h1>The salon <span>scrapbook</span></h1>
        <div className="gallery-filters" role="group" aria-label="Filter gallery">
          {filters.map(value => <button key={value} ref={value === 'All' ? firstButton : null}
            aria-pressed={value === filter} onClick={() => choose(value)}>{value}</button>)}
        </div>
        <p role="status">{photos.length} {photos.length === 1 ? 'photo' : 'photos'} · {dental
          ? 'Close-ups before and after teeth cleaning.'
          : 'Select Dental to see teeth cleaning close-ups.'}</p>
      </div>
      {dental && <div className="album-dental">
        <ComingSoon/>
        <h2>Non-anesthetic teeth cleaning</h2>
        <a className="text-link" href="/services#teeth-cleaning">Details and pricing <Icon name="arrow"/></a>
      </div>}
      {status === 'error' && <p>New photos are temporarily unavailable. The original scrapbook is still here.</p>}
      {pages.map((page, n) => <div key={page.title ?? filter} className="album-chapter">
        {page.title && <div className="album-heading">
          <h2>{page.title}</h2><p>{page.note}</p>
        </div>}
        <div className={page.featured ? 'album-grid album-feature' : 'album-grid'}>
          {page.photos.map((entry, i) => <button key={entry.id} className="album-print"
            aria-haspopup="dialog" onClick={() => select(entry.id)}>
            <span className="album-frame">
              <img src={entry.src} alt={entry.alt} loading={n === 0 && i < 5 ? 'eager' : 'lazy'}/>
              <span aria-hidden="true" className="album-zoom">+</span>
            </span>
            <span>{entry.caption}</span>
          </button>)}
        </div>
      </div>)}
      {photos.length === 0 && <p>No photos to show yet.</p>}
      {filter !== 'All' && <button className="album-reset text-link" onClick={() => {
        choose('All')
        firstButton.current?.focus({ preventScroll: true })
        firstButton.current?.scrollIntoView({ block: 'center' })
      }}>See the whole scrapbook <Icon name="arrow"/></button>}
    </section>
    {!dental && <section className="gallery-booking">
      <Icon name="paw"/>
      <h2>Your dog’s turn?</h2>
      <p>Show Bree a favourite look at your visit.</p>
      <BookingCTA/>
    </section>}
    {index >= 0 && <PhotoViewer photo={photos[index]} index={index} total={photos.length}
      close={() => select(null)} move={direction => select(photos[nextIndex(index, direction, photos.length)].id)}/>}
  </div>
}

function PhotoViewer({ photo, index, total, close, move }: {
  photo: Photo; index: number; total: number; close: () => void; move: (direction: number) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const touch = useRef<{ x: number; y: number } | null>(null)
  useLayoutEffect(() => {
    const modal = dialog.current!
    modal.showModal()
    return () => modal.close()
  }, [])

  return <dialog ref={dialog} className="gallery-lightbox" aria-labelledby="photo-title"
    aria-describedby="photo-help" onCancel={close}
    onClick={event => { if (event.target === event.currentTarget) close() }}
    onKeyDown={event => {
      if (event.key === 'ArrowRight') { event.preventDefault(); move(1) }
      if (event.key === 'ArrowLeft') { event.preventDefault(); move(-1) }
    }}>
    <div className="lightbox-content">
      <div className="lightbox-top">
        <h2 id="photo-title">{photo.caption}</h2>
        <button autoFocus onClick={close} aria-label="Close photo"><Icon name="close"/></button>
      </div>
      <div className="lightbox-stage"
        onTouchStart={event => {
          const point = event.touches[0]
          touch.current = event.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null
        }}
        onTouchCancel={() => { touch.current = null }}
        onTouchEnd={event => {
          const start = touch.current
          touch.current = null
          if (!start || !event.changedTouches.length) return
          const dx = event.changedTouches[0].clientX - start.x
          const dy = event.changedTouches[0].clientY - start.y
          if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) move(dx < 0 ? 1 : -1)
        }}>
        <img key={photo.id} src={photo.src} alt={photo.alt}
          className={photo.file.endsWith('.png') ? 'small-original' : undefined}/>
      </div>
      <div className="lightbox-controls">
        <button aria-label="Previous photo" onClick={() => move(-1)} disabled={total < 2}><Icon name="arrow"/></button>
        <p aria-live="polite">{index + 1} of {total}</p>
        <button aria-label="Next photo" onClick={() => move(1)} disabled={total < 2}><Icon name="arrow"/></button>
      </div>
      <p id="photo-help">Use the arrow keys or swipe to browse. Press Escape to close.</p>
    </div>
  </dialog>
}
