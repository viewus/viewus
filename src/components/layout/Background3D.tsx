import { lazy, Suspense, useEffect, useState } from 'react'
import styles from './Background3D.module.css'

const BackgroundScene = lazy(() => import('../three/BackgroundScene'))

/** Fixed 3D layer behind every page, loaded after first paint. */
export default function Background3D() {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const id = window.setTimeout(() => setReady(true), 400)
    return () => window.clearTimeout(id)
  }, [])

  if (!ready) return null
  return (
    <div className={styles.layer} aria-hidden="true">
      <Suspense fallback={null}>
        <BackgroundScene />
      </Suspense>
    </div>
  )
}
