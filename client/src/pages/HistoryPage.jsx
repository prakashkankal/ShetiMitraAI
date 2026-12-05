import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../components/Icons.jsx'
import StatusPanel from '../components/StatusPanel.jsx'
import { useLanguage } from '../i18n.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { deleteDiagnosisById, fetchDiagnosisHistory } from '../services/detectionService.js'

const COPY = {
  en: {
    title: 'Diagnosis History',
    subtitle: 'Open any previous leaf check to view symptoms and treatment advice.',
    newCheck: 'New Leaf Check',
    loadingTitle: 'Loading your history...',
    emptyTitle: 'No diagnoses yet',
    emptyDesc: 'When you check a crop leaf photo, your results will appear here.',
    startBtn: 'Detect Crop Disease',
    healthy: 'Healthy',
    uncertain: 'Uncertain',
    detected: 'Detected',
    sampleTag: 'Sample',
    deleteLabel: 'Delete',
    deletedToast: 'Diagnosis removed.',
    syncWarning: 'Showing locally saved checks. Could not sync with server.',
  },
  mr: {
    title: 'तपासणी इतिहास',
    subtitle: 'मागील पानांची लक्षणे व उपाय पाहण्यासाठी कोणत्याही नोंदीवर क्लिक करा.',
    newCheck: 'नवीन तपासणी',
    loadingTitle: 'इतिहास लोड होत आहे...',
    emptyTitle: 'अद्याप कोणतीही तपासणी नाही',
    emptyDesc: 'तुम्ही पानाचा फोटो तपासल्यानंतर निकाल येथे जतन होतील.',
    startBtn: 'पीक रोग तपासा',
    healthy: 'निरोगी',
    uncertain: 'अनिश्चित',
    detected: 'रोग आढळला',
    sampleTag: 'नमुना',
    deleteLabel: 'हटवा',
    deletedToast: 'नोंद काढली.',
    syncWarning: 'फोनवर जतन केलेल्या तपासण्या दाखवत आहे. सर्व्हरशी संपर्क होऊ शकला नाही.',
  },
  hi: {
    title: 'जांच इतिहास',
    subtitle: 'लक्षण और उपचार फिर से देखने के लिए किसी भी पिछली जांच पर टैप करें।',
    newCheck: 'नई जांच',
    loadingTitle: 'इतिहास लोड हो रहा है...',
    emptyTitle: 'अभी तक कोई जांच नहीं हुई है',
    emptyDesc: 'पत्ती की फोटो जांचने के बाद आपके परिणाम यहां दिखाई देंगे।',
    startBtn: 'फसल रोग जांचें',
    healthy: 'स्वस्थ',
    uncertain: 'अनिश्चित',
    detected: 'रोग मिला',
    sampleTag: 'नमूना',
    deleteLabel: 'हटाएं',
    deletedToast: 'जांच हटा दी गई।',
    syncWarning: 'डिवाइस पर सहेजी गई जांच दिख रही है। सर्वर से सिंक नहीं हो सका।',
  },
}

export default function HistoryPage() {
  const { language } = useLanguage()
  const { isAuthenticated } = useAuth()
  const copy = COPY[language] || COPY.en

  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [syncError, setSyncError] = useState('')
  const [toast, setToast] = useState('')

  const loadHistory = useCallback(async () => {
    setLoading(true)
    setSyncError('')
    const res = await fetchDiagnosisHistory({ isAuthenticated })
    setItems(res.items || [])
    if (res.error) setSyncError(copy.syncWarning)
    setLoading(false)
  }, [isAuthenticated, copy.syncWarning])

  useEffect(() => {
    loadHistory()
  }, [loadHistory])

  const handleDelete = async (e, id) => {
    e.preventDefault()
    e.stopPropagation()
    try {
      await deleteDiagnosisById(id)
    } catch {
      // local removal already handled inside service if applicable
    }
    setItems((prev) => prev.filter((item) => item.id !== id))
    setToast(copy.deletedToast)
    setTimeout(() => setToast(''), 2500)
  }

  const formatDate = (iso) => {
    try {
      return new Date(iso).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    } catch {
      return ''
    }
  }

  return (
    <div className="sm-page">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="sm-page-header">
          <h1 className="sm-page-title">{copy.title}</h1>
          <p className="sm-page-subtitle">{copy.subtitle}</p>
        </div>

        <Link to="/scan" className="sm-btn-primary">
          <Icon name="camera" size={18} />
          <span>{copy.newCheck}</span>
        </Link>
      </header>

      {syncError && (
        <div className="rounded-xl border border-[#F2D7A0] bg-[#FEF7EA] px-4 py-2.5 text-xs font-medium text-[#8A510E]">
          {syncError}
        </div>
      )}

      {loading ? (
        <StatusPanel type="loading" title={copy.loadingTitle} />
      ) : items.length === 0 ? (
        <StatusPanel
          type="empty"
          title={copy.emptyTitle}
          description={copy.emptyDesc}
          action={
            <Link to="/scan" className="sm-btn-primary">
              <Icon name="camera" size={18} />
              <span>{copy.startBtn}</span>
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <Link
              key={item.id}
              to={`/result/${item.id}`}
              state={{ result: item }}
              className="sm-card flex items-center gap-4 p-3.5 transition hover:border-[#246B3C] sm:p-4"
            >
              {item.imageUrl ? (
                <img
                  src={item.imageUrl}
                  alt={item.diseaseName}
                  className="h-16 w-16 shrink-0 rounded-xl object-cover bg-[#EEF5EF]"
                />
              ) : (
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[#EEF5EF] text-[#246B3C]">
                  <Icon name="leaf" size={26} />
                </div>
              )}

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`sm-badge ${
                      item.status === 'healthy'
                        ? 'sm-badge-green'
                        : item.status === 'uncertain'
                        ? 'sm-badge-warn'
                        : 'sm-badge-danger'
                    }`}
                  >
                    {item.status === 'healthy'
                      ? copy.healthy
                      : item.status === 'uncertain'
                      ? copy.uncertain
                      : copy.detected}
                  </span>
                  {item.isMockData && <span className="sm-badge sm-badge-mock">{copy.sampleTag}</span>}
                  <span className="text-xs text-[#56695D]">{formatDate(item.createdAt)}</span>
                </div>

                <h2 className="mt-1 truncate text-base font-bold text-[#26352B]">
                  {item.diseaseName}
                </h2>
                <p className="text-xs text-[#56695D]">{item.cropType}</p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={(e) => handleDelete(e, item.id)}
                  aria-label={copy.deleteLabel}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#DCE6DE] bg-white text-[#56695D] transition hover:border-[#F3C8C4] hover:bg-[#FDF2F1] hover:text-[#9C2F26]"
                >
                  <Icon name="trash" size={16} />
                </button>
                <Icon name="chevronRight" size={18} className="text-[#56695D]" />
              </div>
            </Link>
          ))}
        </div>
      )}

      {toast && (
        <div className="sm-toast" role="status">
          <Icon name="check" size={16} />
          <span>{toast}</span>
        </div>
      )}
    </div>
  )
}
