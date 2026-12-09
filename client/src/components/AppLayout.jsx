import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { Icon } from './Icons.jsx'
import { useLanguage } from '../i18n.jsx'

const NAV_COPY = {
  en: {
    brand: 'ShetiMitra AI',
    tagline: 'Simple Crop Care',
    home: 'Home',
    detect: 'Detect Disease',
    weather: 'Weather',
    history: 'History',
    voice: 'Voice Help',
    guide: 'Crop Guide',
    profile: 'Profile',
    menu: 'Open navigation menu',
    close: 'Close navigation menu',
  },
  mr: {
    brand: 'शेतीमित्र AI',
    tagline: 'सोपी पीक काळजी',
    home: 'मुख्यपृष्ठ',
    detect: 'रोग तपासणी',
    weather: 'हवामान',
    history: 'इतिहास',
    voice: 'आवाज मदत',
    guide: 'पीक माहिती',
    profile: 'प्रोफाइल',
    menu: 'नेव्हिगेशन मेनू उघडा',
    close: 'नेव्हिगेशन मेनू बंद करा',
  },
  hi: {
    brand: 'खेतीमित्र AI',
    tagline: 'आसान फसल देखभाल',
    home: 'होम',
    detect: 'रोग जांच',
    weather: 'मौसम',
    history: 'इतिहास',
    voice: 'आवाज मदद',
    guide: 'फसल सलाह',
    profile: 'प्रोफाइल',
    menu: 'नेविगेशन मेनू खोलें',
    close: 'नेविगेशन मेनू बंद करें',
  },
}

export default function AppLayout() {
  const { language, setLanguage } = useLanguage()
  const copy = NAV_COPY[language] || NAV_COPY.en
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const sidebarItems = [
    { to: '/', label: copy.home, icon: 'home', end: true },
    { to: '/scan', label: copy.detect, icon: 'camera' },
    { to: '/assistant', label: copy.voice, icon: 'mic' },
    { to: '/weather', label: copy.weather, icon: 'weather' },
    { to: '/guidance', label: copy.guide, icon: 'book' },
    { to: '/history', label: copy.history, icon: 'history' },
    { to: '/settings', label: copy.profile, icon: 'user' },
  ]

  const mobileBottomItems = [
    { to: '/', label: copy.home, icon: 'home', end: true },
    { to: '/scan', label: copy.detect, icon: 'camera' },
    { to: '/weather', label: copy.weather, icon: 'weather' },
    { to: '/history', label: copy.history, icon: 'history' },
    { to: '/settings', label: copy.profile, icon: 'user' },
  ]

  return (
    <div className="unified-app">
      {/* Compact Desktop & Tablet Sidebar */}
      <aside id="main-sidebar" className={`unified-sidebar${mobileMenuOpen ? ' is-open' : ''}`} aria-label="Main navigation">
        <Link to="/" className="sidebar-brand">
          <span className="sidebar-brand-icon">
            <Icon name="leaf" size={20} />
          </span>
          <div className="sidebar-brand-text">
            <strong>{copy.brand}</strong>
            <small>{copy.tagline}</small>
          </div>
        </Link>

        <nav className="sidebar-nav">
          {sidebarItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <Icon name={item.icon} size={19} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <img
          className="sidebar-farmer-illustration"
          src="/assets/sidebar-farmer-quote.png"
          alt="Farmer in a field with the quote: Better information today, healthier crops tomorrow."
        />
      </aside>

      {mobileMenuOpen && (
        <button
          type="button"
          className="unified-sidebar-backdrop"
          aria-label={copy.close}
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="unified-main-wrapper">
        {/* Clean Mobile Header */}
        <header className="mobile-top-header">
          <Link to="/" className="mobile-brand">
            <span className="mobile-brand-icon">
              <Icon name="leaf" size={18} />
            </span>
            <div className="mobile-brand-titles">
              <strong>{copy.brand}</strong>
            </div>
          </Link>

          <button
            type="button"
            className="mobile-menu-toggle"
            aria-label={mobileMenuOpen ? copy.close : copy.menu}
            aria-controls="main-sidebar"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            <Icon name={mobileMenuOpen ? 'x' : 'menu'} size={19} />
          </button>

          <div className="mobile-header-actions">
            <Link
              to="/assistant"
              className="mobile-assistant-shortcut"
              aria-label={copy.voice}
              title={copy.voice}
            >
              <Icon name="mic" size={18} />
            </Link>

            <div className="mobile-lang-picker">
              <Icon name="globe" size={14} />
              <select
                aria-label="Language"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                <option value="mr">मराठी</option>
                <option value="hi">हिन्दी</option>
                <option value="en">EN</option>
              </select>
            </div>
          </div>
        </header>

        <main className="unified-content">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="mobile-bottom-bar" aria-label="Bottom navigation">
        {mobileBottomItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => `mobile-bottom-item ${isActive ? 'active' : ''}`}
          >
            <Icon name={item.icon} size={20} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
