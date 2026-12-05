import { Icon } from './Icons.jsx'

const styles = {
  empty: { icon: 'leaf', color: 'bg-[#EEF5EF] text-[#246B3C]' },
  unavailable: { icon: 'info', color: 'bg-[#FEF7EA] text-[#8A510E]' },
  error: { icon: 'alertTriangle', color: 'bg-[#FDF2F1] text-[#9C2F26]' },
  loading: { icon: 'sprout', color: 'bg-[#EEF5EF] text-[#246B3C]' },
  success: { icon: 'check', color: 'bg-[#EEF5EF] text-[#246B3C]' },
}

export default function StatusPanel({ type = 'empty', title, description, action }) {
  const style = styles[type] || styles.empty
  return (
    <div
      className="sm-card flex flex-col items-center justify-center py-10 px-6 text-center"
      role={type === 'error' ? 'alert' : 'status'}
    >
      <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl ${style.color}`}>
        {type === 'loading' ? (
          <span className="animate-pulse">
            <Icon name={style.icon} size={24} />
          </span>
        ) : (
          <Icon name={style.icon} size={24} />
        )}
      </div>
      <h2 className="text-base font-bold text-[#26352B]">{title}</h2>
      {description && (
        <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[#56695D]">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
