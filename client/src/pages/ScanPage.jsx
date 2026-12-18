import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from '../components/Icons.jsx'
import { useLanguage } from '../i18n.jsx'
import {
  analyzeLeafImage,
  fetchSampleLeafCases,
  saveLastResult,
  saveScanHistory,
} from '../services/detectionService.js'

const CROPS = [
  { id: 'tomato', en: 'Tomato', mr: 'टोमॅटो', hi: 'टमाटर' },
  { id: 'potato', en: 'Potato', mr: 'बटाटा', hi: 'आलू' },
  { id: 'cotton', en: 'Cotton', mr: 'कापूस', hi: 'कपास' },
  { id: 'chilli', en: 'Chilli', mr: 'मिरची', hi: 'मिर्च' },
]

const COPY = {
  en: {
    title: 'Detect Crop Disease',
    subtitle: 'Choose your crop, add a clear leaf photo, and tap Analyze.',
    stepCrop: '1. Select Crop',
    stepPhoto: '2. Add Leaf Photo',
    uploadGallery: 'Upload from Gallery',
    openCamera: 'Take Photo with Camera',
    capture: 'Capture Photo',
    cancelCamera: 'Cancel',
    photoTip: 'Use bright daylight and keep the leaf centered. (JPG, PNG, WebP up to 5 MB)',
    previewLabel: 'Selected Leaf Photo',
    replaceBtn: 'Replace Image',
    removeBtn: 'Remove Image',
    analyzeBtn: 'Analyze Leaf',
    analyzingBtn: 'Checking leaf...',
    cameraUnsupported: 'Live camera is not available on this device. Opening photo picker instead.',
    fileTooLarge: 'Image is larger than 5 MB. Please choose a smaller photo.',
    analysisErrorTitle: 'Could not analyze right now',
    trySampleTitle: 'Want to test with a sample leaf? (Demo)',
    sampleTag: 'Sample Demo',
  },
  mr: {
    title: 'पीक रोग तपासणी',
    subtitle: 'पीक निवडा, पानाचा स्पष्ट फोटो जोडा आणि तपासा बटणावर दाबा.',
    stepCrop: '१. पीक निवडा',
    stepPhoto: '२. पानाचा फोटो जोडा',
    uploadGallery: 'गॅलरीतून निवडा',
    openCamera: 'कॅमेऱ्याने फोटो काढा',
    capture: 'फोटो काढा',
    cancelCamera: 'रद्द करा',
    photoTip: 'चांगल्या उजेडात पानाचा स्पष्ट फोटो घ्या. (JPG, PNG, WebP कमाल ५ MB)',
    previewLabel: 'निवडलेला पानाचा फोटो',
    replaceBtn: 'फोटो बदला',
    removeBtn: 'फोटो काढा',
    analyzeBtn: 'रोग तपासा',
    analyzingBtn: 'तपासणी सुरू आहे...',
    cameraUnsupported: 'या डिव्हाइसवर थेट कॅमेरा उपलब्ध नाही. कृपया गॅलरीतून फोटो निवडा.',
    fileTooLarge: 'फोटो ५ MB पेक्षा मोठा आहे. कृपया लहान फोटो निवडा.',
    analysisErrorTitle: 'सध्या तपासणी होऊ शकली नाही',
    trySampleTitle: 'नमुना पानावर चाचणी करून पाहायची का? (डेमो)',
    sampleTag: 'नमुना डेमो',
  },
  hi: {
    title: 'फसल रोग जांच',
    subtitle: 'फसल चुनें, पत्ती की साफ फोटो लगाएं और जांच करें बटन दबाएं।',
    stepCrop: '1. फसल चुनें',
    stepPhoto: '2. पत्ती की फोटो जोड़ें',
    uploadGallery: 'गैलरी से चुनें',
    openCamera: 'कैमरे से फोटो लें',
    capture: 'फोटो खींचें',
    cancelCamera: 'रद्द करें',
    photoTip: 'साफ रोशनी में पत्ती की नजदीकी फोटो लें। (JPG, PNG, WebP अधिकतम 5 MB)',
    previewLabel: 'चुनी गई पत्ती की फोटो',
    replaceBtn: 'फोटो बदलें',
    removeBtn: 'फोटो हटाएं',
    analyzeBtn: 'पत्ती जांचें',
    analyzingBtn: 'जांच हो रही है...',
    cameraUnsupported: 'इस डिवाइस पर लाइव कैमरा उपलब्ध नहीं है। कृपया गैलरी से फोटो चुनें।',
    fileTooLarge: 'फोटो 5 MB से बड़ी है। कृपया छोटी फोटो चुनें।',
    analysisErrorTitle: 'अभी जांच पूरी नहीं हो सकी',
    trySampleTitle: 'नमूना पत्ती से जांच आज़माना चाहते हैं? (डेमो)',
    sampleTag: 'नमूना डेमो',
  },
}

export default function ScanPage() {
  const { language } = useLanguage()
  const navigate = useNavigate()
  const copy = COPY[language] || COPY.en

  const [selectedCrop, setSelectedCrop] = useState('tomato')
  const [imageFile, setImageFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [cameraActive, setCameraActive] = useState(false)
  const [cameraSupported] = useState(() => Boolean(navigator.mediaDevices?.getUserMedia))
  const [errorMessage, setErrorMessage] = useState('')
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [samples, setSamples] = useState([])
  const [showSamples, setShowSamples] = useState(false)

  const galleryInputRef = useRef(null)
  const cameraFallbackInputRef = useRef(null)
  const videoRef = useRef(null)
  const streamRef = useRef(null)

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
    setCameraActive(false)
  }

  useEffect(() => {
    return () => {
      stopCamera()
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  useEffect(() => {
    fetchSampleLeafCases().then((res) => {
      setSamples(res.items || [])
    })
  }, [])

  const applySelectedFile = (file) => {
    setErrorMessage('')
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage(copy.fileTooLarge)
      return
    }
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl)
    }
    const nextUrl = URL.createObjectURL(file)
    setImageFile(file)
    setPreviewUrl(nextUrl)
    stopCamera()
  }

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (file) applySelectedFile(file)
    e.target.value = ''
  }

  const handleOpenCamera = async () => {
    setErrorMessage('')
    if (!cameraSupported) {
      cameraFallbackInputRef.current?.click()
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
      })
      streamRef.current = stream
      setCameraActive(true)
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream
        }
      }, 50)
    } catch {
      if (cameraFallbackInputRef.current) {
        cameraFallbackInputRef.current.click()
      } else {
        setErrorMessage(copy.cameraUnsupported)
      }
    }
  }

  const handleCapturePhoto = () => {
    if (!videoRef.current) return
    const video = videoRef.current
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth || 640
    canvas.height = video.videoHeight || 480
    const ctx = canvas.getContext('2d')
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    canvas.toBlob(
      (blob) => {
        if (!blob) return
        const capturedFile = new File([blob], `leaf-${Date.now()}.jpg`, { type: 'image/jpeg' })
        applySelectedFile(capturedFile)
      },
      'image/jpeg',
      0.88
    )
  }

  const handleRemoveImage = () => {
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl)
    }
    setImageFile(null)
    setPreviewUrl('')
    setErrorMessage('')
  }

  const handleAnalyze = async () => {
    if (!imageFile) return
    setIsAnalyzing(true)
    setErrorMessage('')
    try {
      const result = await analyzeLeafImage({
        file: imageFile,
        cropType: selectedCrop,
        language,
        previewUrl,
      })
      const savedResult = await saveScanHistory(result, { imageFile })
      navigate(`/result/${savedResult.id}`, { state: { result: savedResult } })
    } catch (err) {
      setErrorMessage(err.message || 'Unable to reach disease detection service.')
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleOpenSample = (sample) => {
    const record = {
      ...sample,
      cropType: sample.cropType || selectedCrop,
      isMockData: true,
    }
    saveLastResult(record)
    navigate(`/result/${record.id}`, { state: { result: record } })
  }

  return (
    <div className="sm-page">
      <header className="sm-page-header">
        <h1 className="sm-page-title">{copy.title}</h1>
        <p className="sm-page-subtitle">{copy.subtitle}</p>
      </header>

      {/* Step 1: Simple Crop Selection */}
      <section className="sm-card" aria-label={copy.stepCrop}>
        <h2 className="mb-3 text-base font-bold text-[#26352B]">{copy.stepCrop}</h2>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {CROPS.map((crop) => {
            const active = selectedCrop === crop.id
            return (
              <button
                key={crop.id}
                type="button"
                onClick={() => setSelectedCrop(crop.id)}
                className={`flex min-h-[48px] items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${
                  active
                    ? 'border-[#246B3C] bg-[#246B3C] text-white'
                    : 'border-[#DCE6DE] bg-white text-[#26352B] hover:border-[#246B3C] hover:bg-[#EEF5EF]'
                }`}
              >
                <Icon name="sprout" size={17} />
                <span>{crop[language] || crop.en}</span>
              </button>
            )
          })}
        </div>
      </section>

      {/* Step 2: Upload / Camera / Large Preview */}
      <section className="sm-card" aria-label={copy.stepPhoto}>
        <h2 className="mb-3 text-base font-bold text-[#26352B]">{copy.stepPhoto}</h2>

        {/* Hidden file inputs */}
        <input
          ref={galleryInputRef}
          type="file"
          accept="image/png, image/jpeg, image/webp"
          onChange={handleFileChange}
          className="hidden"
        />
        <input
          ref={cameraFallbackInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileChange}
          className="hidden"
        />

        {cameraActive ? (
          <div className="space-y-4">
            <div className="overflow-hidden rounded-xl border border-[#DCE6DE] bg-black">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="h-72 w-full object-cover sm:h-96"
              />
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <button type="button" onClick={handleCapturePhoto} className="sm-btn-primary flex-1">
                <Icon name="camera" size={20} />
                <span>{copy.capture}</span>
              </button>
              <button type="button" onClick={stopCamera} className="sm-btn-outline">
                <Icon name="x" size={18} />
                <span>{copy.cancelCamera}</span>
              </button>
            </div>
          </div>
        ) : previewUrl ? (
          <div className="space-y-4">
            <div className="overflow-hidden rounded-xl border border-[#DCE6DE] bg-[#F8FBF8]">
              <img
                src={previewUrl}
                alt={copy.previewLabel}
                className="mx-auto max-h-[380px] w-full object-contain"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                className="sm-btn-secondary flex-1"
                disabled={isAnalyzing}
              >
                <Icon name="refresh" size={17} />
                <span>{copy.replaceBtn}</span>
              </button>

              <button
                type="button"
                onClick={handleRemoveImage}
                className="sm-btn-outline"
                disabled={isAnalyzing}
              >
                <Icon name="trash" size={17} />
                <span>{copy.removeBtn}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleAnalyze}
              disabled={isAnalyzing}
              className="sm-btn-primary w-full text-base"
            >
              <Icon name={isAnalyzing ? 'refresh' : 'scan'} size={20} className={isAnalyzing ? 'animate-spin' : ''} />
              <span>{isAnalyzing ? copy.analyzingBtn : copy.analyzeBtn}</span>
            </button>
          </div>
        ) : (
          <div className="rounded-xl border-2 border-dashed border-[#C7D8CB] bg-[#F8FBF8] p-6 text-center sm:p-8">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EEF5EF] text-[#246B3C]">
              <Icon name="leaf" size={28} />
            </div>
            <p className="mx-auto max-w-md text-sm text-[#56695D]">{copy.photoTip}</p>

            <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                className="sm-btn-primary"
              >
                <Icon name="upload" size={19} />
                <span>{copy.uploadGallery}</span>
              </button>

              <button type="button" onClick={handleOpenCamera} className="sm-btn-secondary">
                <Icon name="camera" size={19} />
                <span>{copy.openCamera}</span>
              </button>
            </div>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-3 rounded-xl border border-[#F3C8C4] bg-[#FDF2F1] p-4 text-sm text-[#9C2F26]"
          >
            <Icon name="alertTriangle" size={20} className="mt-0.5 shrink-0" />
            <div>
              <strong className="block font-bold">{copy.analysisErrorTitle}</strong>
              <p className="mt-0.5">{errorMessage}</p>
            </div>
          </div>
        )}
      </section>

      {/* Clearly labeled Sample Demo option (never mixed as user's own scan) */}
      {samples.length > 0 && (
        <section className="rounded-2xl border border-[#DCE6DE] bg-white p-4">
          <button
            type="button"
            onClick={() => setShowSamples((s) => !s)}
            className="flex w-full items-center justify-between text-left text-sm font-semibold text-[#56695D]"
          >
            <span>{copy.trySampleTitle}</span>
            <Icon name={showSamples ? 'chevronDown' : 'chevronRight'} size={18} />
          </button>

          {showSamples && (
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {samples.slice(0, 4).map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => handleOpenSample(sample)}
                  className="flex items-center gap-3 rounded-xl border border-[#DCE6DE] bg-[#F8FBF8] p-2.5 text-left transition hover:border-[#246B3C]"
                >
                  {sample.imageUrl && (
                    <img
                      src={sample.imageUrl}
                      alt={sample.diseaseName}
                      className="h-12 w-12 shrink-0 rounded-lg object-cover"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <span className="sm-badge sm-badge-mock mb-1">{copy.sampleTag}</span>
                    <strong className="block truncate text-sm text-[#26352B]">
                      {sample.diseaseName}
                    </strong>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  )
}
