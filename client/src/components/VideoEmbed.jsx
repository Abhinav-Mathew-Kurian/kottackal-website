import { useState } from 'react'
import { PlayIcon } from '../icons.jsx'

export default function VideoEmbed({ vimeoId, poster, title, theme }) {
  const [playing, setPlaying] = useState(false)

  if (vimeoId && playing) {
    return (
      <div className="video-embed">
        <iframe
          src={`https://player.vimeo.com/video/${vimeoId}?autoplay=1`}
          title={title}
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
        />
      </div>
    )
  }

  return (
    <button
      type="button"
      className={`video-embed placeholder ${theme || ''}`}
      style={{ backgroundImage: `url(${poster})` }}
      onClick={() => vimeoId && setPlaying(true)}
    >
      <span className="video-scrim" />
      <span className="play-btn"><PlayIcon /></span>
      <span className="video-caption">
        {vimeoId ? `Watch: ${title}` : 'Product walkthrough — video coming soon'}
      </span>
    </button>
  )
}
