import { Link } from 'react-router-dom'
import StatusPanel from '../components/StatusPanel.jsx'
import { useLanguage } from '../i18n.jsx'

const COPY = {
  en: {
    title: 'Page Not Found',
    desc: 'We could not find that page. Return to the Home screen.',
    home: 'Go to Home',
  },
  mr: {
    title: 'पान सापडले नाही',
    desc: 'हे पान उपलब्ध नाही. कृपया मुख्यपृष्ठावर जा.',
    home: 'मुख्यपृष्ठावर जा',
  },
  hi: {
    title: 'पेज नहीं मिला',
    desc: 'यह पेज उपलब्ध नहीं है। कृपया होम स्क्रीन पर जाएं।',
    home: 'होम पर जाएं',
  },
}

export default function NotFoundPage() {
  const { language } = useLanguage()
  const copy = COPY[language] || COPY.en
  return (
    <StatusPanel
      type="error"
      title={copy.title}
      description={copy.desc}
      action={
        <Link to="/" className="sm-btn-primary">
          {copy.home}
        </Link>
      }
    />
  )
}
