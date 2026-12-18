import { useEffect, lazy, Suspense } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import Home from './pages/Home.jsx'
import NotFound from './pages/NotFound.jsx'

// Home ships in the first bundle; the other pages load on demand and are prefetched once the
// browser is idle, so the first visit is light and moving between pages is still instant.
const loadProduct = () => import('./pages/ProductDetail.jsx')
const loadAbout = () => import('./pages/About.jsx')
const loadBlog = () => import('./pages/Blog.jsx')
const loadPost = () => import('./pages/BlogPost.jsx')
const loadCryptoScan = () => import('./pages/CryptoScan.jsx')
const ProductDetail = lazy(loadProduct)
const About = lazy(loadAbout)
const Blog = lazy(loadBlog)
const BlogPost = lazy(loadPost)
const CryptoScan = lazy(loadCryptoScan)
// the admin panel: never prefetched, and shown without the site's header and footer
const Admin = lazy(() => import('./pages/Admin.jsx'))

function usePrefetchPages() {
  useEffect(() => {
    const run = () => { loadProduct(); loadAbout(); loadBlog(); loadPost(); loadCryptoScan() }
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 1500))
    const id = idle(run, { timeout: 4000 })
    return () => (window.cancelIdleCallback || clearTimeout)(id)
  }, [])
}

function OldName() {
  const { pathname, search, hash } = useLocation()
  return <Navigate replace to={`${pathname.replace('/cryptomap', '/cryptoscan')}${search}${hash}`} />
}

function ScrollToTop() {
  const location = useLocation()
  useEffect(() => {
    if (!location.state?.scrollTo) window.scrollTo(0, 0)
  }, [location.pathname])
  return null
}

export default function App() {
  const location = useLocation()
  usePrefetchPages()

  if (location.pathname === '/admin') {
    return (
      <Suspense fallback={<div className="route-wait" />}>
        <Admin />
      </Suspense>
    )
  }

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <ScrollToTop />
      <Header />
      <AnimatePresence initial={false} mode="wait">
        <motion.main
          id="main"
          key={location.pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.32, ease: [0.23, 1, 0.32, 1] } }}
          exit={{ opacity: 0, transition: { duration: 0.16, ease: [0.23, 1, 0.32, 1] } }}
        >
          <Suspense fallback={<div className="route-wait" />}>
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/index.html" element={<Home />} />
            <Route path="/products/:slug" element={<ProductDetail />} />
            <Route path="/about" element={<About />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:slug" element={<BlogPost />} />
            <Route path="/cryptoscan" element={<CryptoScan />} />
            <Route path="/cryptoscan/r" element={<CryptoScan />} />
            {/* the tool's old name: keep earlier links working */}
            <Route path="/cryptomap" element={<OldName />} />
            <Route path="/cryptomap/r" element={<OldName />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          </Suspense>
        </motion.main>
      </AnimatePresence>
      <Footer />
    </>
  )
}
