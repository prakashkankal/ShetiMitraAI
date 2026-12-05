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
    helplineLabel: 'Kisan Helpline',
    helplineNumber: '1800-180-1551',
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
    helplineLabel: 'किसान हेल्पलाइन',
    helplineNumber: '1800-180-1551',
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
    helplineLabel: 'किसान हेल्पलाइन',
    helplineNumber: '1800-180-1551',
  },
}

export default function AppLayout() {
  const { language, setLanguage } = useLanguage()
  const copy = NAV_COPY[language] || NAV_COPY.en

  const sidebarItems = [
    { to: '/', label: copy.home, icon: 'home', end: true },
    { to: '/scan', label: copy.detect, icon: 'camera' },
    { to: '/weather', label: copy.weather, icon: 'weather' },
    { to: '/history', label: copy.history, icon: 'history' },
    { to: '/assistant', label: copy.voice, icon: 'mic' },
    { to: '/guidance', label: copy.guide, icon: 'book' },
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
      <aside className="unified-sidebar" aria-label="Main navigation">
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
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <Icon name={item.icon} size={19} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-lang-picker">
            <Icon name="globe" size={16} />
            <select
              aria-label="Language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="lang-select"
            >
              <option value="mr">मराठी</option>
              <option value="hi">हिन्दी</option>
              <option value="en">English</option>
            </select>
          </div>

          <a href="tel:18001801551" className="sidebar-helpline">
            <span className="helpline-icon">
              <Icon name="phone" size={15} />
            </span>
            <div>
              <span className="helpline-label">{copy.helplineLabel}</span>
              <span className="helpline-num">{copy.helplineNumber}</span>
            </div>
          </a>
        </div>
      </aside>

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
