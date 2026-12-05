import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../components/Icons.jsx'
import StatusPanel from '../components/StatusPanel.jsx'
import { useLanguage } from '../i18n.jsx'
import { apiListCrops } from '../lib/api.js'

const COPY = {
  en: {
    title: 'Crop Disease Guide',
    subtitle: 'Learn common leaf symptoms and simple ways to protect your crops.',
    searchPlaceholder: 'Search by crop or disease...',
    allCrops: 'All Crops',
    loading: 'Loading disease guide...',
    errorTitle: 'Could not load disease guide',
    errorDesc: 'Please check your connection and try again.',
    retry: 'Try Again',
    emptyTitle: 'No matching diseases found',
    emptyDesc: 'Try a different crop filter or search word.',
    symptoms: 'Symptoms',
    care: 'Care & Prevention',
    spray: 'Treatment Guidance',
    checkLeaf: 'Check a Leaf Photo',
  },
  mr: {
    title: 'पीक रोग माहिती',
    subtitle: 'पानांवरील लक्षणे आणि पिकाची काळजी घेण्याचे सोपे उपाय वाचा.',
    searchPlaceholder: 'पीक किंवा रोगाचे नाव शोधा...',
    allCrops: 'सर्व पिके',
    loading: 'माहिती लोड होत आहे...',
    errorTitle: 'माहिती लोड होऊ शकली नाही',
    errorDesc: 'कृपया इंटरनेट तपासा आणि पुन्हा प्रयत्न करा.',
    retry: 'पुन्हा प्रयत्न करा',
    emptyTitle: 'कोणतीही माहिती सापडली नाही',
    emptyDesc: 'दुसरे पीक किंवा शब्द शोधून पहा.',
    symptoms: 'लक्षणे',
    care: 'पिकाची काळजी व प्रतिबंध',
    spray: 'औषध व फवारणी मार्गदर्शन',
    checkLeaf: 'पानाचा फोटो तपासा',
  },
  hi: {
    title: 'फसल रोग गाइड',
    subtitle: 'फसल रोगों के लक्षण और बचाव के आसान तरीके पढ़ें।',
    searchPlaceholder: 'फसल या रोग के नाम से खोजें...',
    allCrops: 'सभी फसलें',
    loading: 'जानकारी लोड हो रही है...',
    errorTitle: 'जानकारी लोड नहीं हो सकी',
    errorDesc: 'कृपया अपना नेटवर्क जांचें और फिर कोशिश करें।',
    retry: 'फिर कोशिश करें',
    emptyTitle: 'कोई रोग नहीं मिला',
    emptyDesc: 'दूसरी फसल चुनें या अलग शब्द खोजें।',
    symptoms: 'लक्षण',
    care: 'देखभाल व रोकथाम',
    spray: 'उपचार सलाह',
    checkLeaf: 'पत्ती की फोटो जांचें',
  },
}

export default function GuidancePage() {
  const { language } = useLanguage()
  const copy = COPY[language] || COPY.en

  const [crops, setCrops] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedCrop, setSelectedCrop] = useState('all')
  const [search, setSearch] = useState('')
  const [expandedId, setExpandedId] = useState('')

  const loadCrops = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await apiListCrops()
      const list = Array.isArray(res?.data) ? res.data : []
      setCrops(list)
      if (list[0]?._id) setExpandedId(list[0]._id)
    } catch (err) {
      setError(err.message || copy.errorDesc)
    } finally {
      setLoading(false)
    }
  }, [copy.errorDesc])

  useEffect(() => {
    loadCrops()
  }, [loadCrops])

  const cropNames = Array.from(new Set(crops.map((c) => c.crop).filter(Boolean)))

  const filtered = crops.filter((item) => {
    if (selectedCrop !== 'all' && item.crop?.toLowerCase() !== selectedCrop.toLowerCase()) {
      return false
    }
    if (search.trim()) {
      const q = search.toLowerCase()
      return (
        item.name?.toLowerCase().includes(q) ||
        item.crop?.toLowerCase().includes(q) ||
        item.scientificName?.toLowerCase().includes(q)
      )
    }
    return true
  })

  return (
    <div className="sm-page">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="sm-page-header">
          <h1 className="sm-page-title">{copy.title}</h1>
          <p className="sm-page-subtitle">{copy.subtitle}</p>
        </div>
        <Link to="/scan" className="sm-btn-primary">
          <Icon name="camera" size={18} />
          <span>{copy.checkLeaf}</span>
        </Link>
      </header>

      {/* Search & Filter */}
      <div className="sm-card flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Icon
            name="search"
            size={17}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#56695D]"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={copy.searchPlaceholder}
            className="w-full rounded-xl border border-[#DCE6DE] bg-[#F8FBF8] py-2.5 pl-9 pr-3 text-sm text-[#26352B] outline-none focus:border-[#246B3C]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCrop('all')}
            className={`rounded-full px-3.5 py-2 text-xs font-semibold transition ${
              selectedCrop === 'all'
                ? 'bg-[#246B3C] text-white'
                : 'border border-[#DCE6DE] bg-white text-[#26352B]'
            }`}
          >
            {copy.allCrops}
          </button>
          {cropNames.map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => setSelectedCrop(name)}
              className={`rounded-full px-3.5 py-2 text-xs font-semibold transition ${
                selectedCrop === name
                  ? 'bg-[#246B3C] text-white'
                  : 'border border-[#DCE6DE] bg-white text-[#26352B]'
              }`}
            >
              {name}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <StatusPanel type="loading" title={copy.loading} />
      ) : error ? (
        <StatusPanel
          type="error"
          title={copy.errorTitle}
          description={error}
          action={
            <button type="button" onClick={loadCrops} className="sm-btn-primary">
              <Icon name="refresh" size={17} />
              <span>{copy.retry}</span>
            </button>
          }
        />
      ) : filtered.length === 0 ? (
        <StatusPanel type="empty" title={copy.emptyTitle} description={copy.emptyDesc} />
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const id = item._id || item.name
            const open = expandedId === id
            const symptoms = Array.isArray(item.symptoms) ? item.symptoms : [item.symptoms].filter(Boolean)
            const cultural = Array.isArray(item.cultural) ? item.cultural : [item.cultural].filter(Boolean)
            const chemical = Array.isArray(item.chemical) ? item.chemical : [item.chemical].filter(Boolean)

            return (
              <article key={id} className="sm-card p-0 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setExpandedId(open ? '' : id)}
                  aria-expanded={open}
                  className="flex w-full items-center justify-between gap-3 p-4 text-left transition hover:bg-[#F8FBF8]"
                >
                  <div className="min-w-0">
                    <span className="sm-badge sm-badge-green mb-1.5">{item.crop}</span>
                    <h2 className="text-base font-bold text-[#26352B]">{item.name}</h2>
                  </div>
                  <Icon
                    name={open ? 'chevronDown' : 'chevronRight'}
                    size={20}
                    className="shrink-0 text-[#56695D]"
                  />
                </button>

                {open && (
                  <div className="space-y-4 border-t border-[#DCE6DE] bg-[#F8FBF8] p-4 sm:p-5">
                    {symptoms.length > 0 && (
                      <div>
                        <h3 className="text-sm font-bold text-[#26352B]">{copy.symptoms}</h3>
                        <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-[#26352B]">
                          {symptoms.map((s, idx) => (
                            <li key={idx}>{s}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {cultural.length > 0 && (
                      <div>
                        <h3 className="text-sm font-bold text-[#26352B]">{copy.care}</h3>
                        <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-[#26352B]">
                          {cultural.map((c, idx) => (
                            <li key={idx}>{c}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {chemical.length > 0 && (
                      <div className="rounded-xl border border-[#DCE6DE] bg-white p-3.5">
                        <h3 className="text-sm font-bold text-[#246B3C]">{copy.spray}</h3>
                        <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-[#26352B]">
                          {chemical.map((ch, idx) => (
                            <li key={idx}>{ch}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
