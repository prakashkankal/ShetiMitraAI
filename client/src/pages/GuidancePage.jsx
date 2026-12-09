import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../components/Icons.jsx'
import { useLanguage } from '../i18n.jsx'
import './GuidancePage.css'

const CROP_DATA = [
  [
    'tomato', 'Tomato', '🍅', 'vegetables', '#e86d58',
    'A warm-season crop that grows best with steady watering, good airflow and well-drained soil.',
    'Stake plants and water at the soil level to help keep leaves dry.',
    [
      ['Early Blight', 'Lower leaves develop brown spots with ring-like patterns; leaves may yellow and drop.', 'A fungal disease that persists in crop residue and spreads in warm, damp conditions.', 'Rotate crops, remove infected debris and avoid overhead watering.', 'Remove badly affected leaves and ask a local crop advisor about approved treatment options.'],
      ['Late Blight', 'Water-soaked leaf patches enlarge quickly; white growth may appear beneath leaves in humid weather.', 'A fast-spreading pathogen favored by cool, wet weather and infected plant material.', 'Use healthy seedlings, improve airflow and remove volunteer potato or tomato plants.', 'Remove infected plants promptly and seek local guidance on registered control products.'],
      ['Septoria Leaf Spot', 'Small dark spots with pale centers appear first on older leaves.', 'A fungus spread by splashing water and infected plant debris.', 'Mulch soil, rotate crops and avoid working among wet plants.', 'Prune affected lower leaves and dispose of debris away from the crop.'],
      ['Leaf Curl', 'Leaves curl upward or downward, become smaller, and plants may be stunted.', 'Often associated with whitefly-transmitted viruses; symptoms can have other causes too.', 'Use clean seedlings, remove infected plants and monitor whiteflies.', 'Confirm the cause before treatment; control insect vectors using locally approved methods.'],
    ],
  ],
  [
    'chilli', 'Chilli', '🌶️', 'vegetables', '#e9574f',
    'Chilli plants need warm conditions, even moisture and good drainage through the root zone.',
    'Keep weeds down and avoid waterlogging around the roots.',
    [
      ['Anthracnose', 'Sunken dark lesions may form on ripe fruits and stems can show dieback.', 'Fungal spores spread through infected seed, plant material and splashing rain.', 'Use clean seed, rotate crops and remove infected fruits.', 'Remove affected fruit and consult local guidance for a registered fungicide if needed.'],
      ['Powdery Mildew', 'White powdery patches develop on leaves, which may yellow and fall.', 'A fungus that spreads in warm conditions with crowded, poorly ventilated foliage.', 'Space plants well and remove heavily affected leaves.', 'Improve airflow and confirm the disease before choosing a locally approved treatment.'],
      ['Leaf Curl', 'Leaves curl, thicken or become misshapen; plants may remain small.', 'Often linked to whitefly-transmitted viruses, though similar symptoms have other causes.', 'Use healthy seedlings and monitor for whiteflies early.', 'Remove confirmed infected plants and seek local advice on vector management.'],
    ],
  ],
  [
    'potato', 'Potato', '🥔', 'vegetables', '#c69355',
    'Potatoes perform well in loose, well-drained soil with consistent moisture during tuber growth.',
    'Hill soil around stems and avoid leaving harvested tubers in direct sunlight.',
    [
      ['Late Blight', 'Irregular water-soaked leaf patches spread rapidly; tubers may develop brown rot.', 'A destructive pathogen that thrives in cool, wet weather and infected seed tubers.', 'Plant certified seed, ensure airflow and destroy volunteer plants.', 'Remove infected foliage and consult local extension advice for approved controls.'],
      ['Early Blight', 'Brown target-like spots appear on older leaves, often with yellowing around them.', 'A fungus that survives on crop residue and is favored by warm, humid weather.', 'Rotate crops, maintain plant vigor and clear old foliage after harvest.', 'Remove affected leaves and seek locally approved treatment guidance.'],
      ['Black Scurf', 'Dark, rough, soil-like patches cling to the tuber skin; shoots may emerge unevenly.', 'A soil- and seed-borne fungus that forms dark resting bodies on tubers.', 'Use certified seed and rotate away from potato and related crops.', 'Sort and discard affected tubers; use clean seed for the next planting.'],
    ],
  ],
  [
    'cotton', 'Cotton', '☁️', 'field', '#9caa85',
    'Cotton is a long-season fiber crop that benefits from balanced nutrition and careful pest monitoring.',
    'Scout fields regularly and remove crop residue after picking.',
    [
      ['Bacterial Blight', 'Angular, water-soaked leaf spots may darken; stems or bolls can also show lesions.', 'Bacteria carried on infected seed and spread by rain splash or field work.', 'Plant clean seed, rotate crops and avoid handling wet plants.', 'Remove infected residue and consult local extension services about management options.'],
      ['Cotton Leaf Curl Disease', 'Leaves curl and thicken, with vein swelling and reduced plant growth.', 'A virus complex spread by whiteflies.', 'Use locally recommended varieties and monitor whiteflies from early growth.', 'Remove severely affected plants and seek local advice on vector control.'],
    ],
  ],
  [
    'brinjal', 'Brinjal', '🍆', 'vegetables', '#9272b7',
    'Brinjal prefers warm weather, fertile soil and regular inspection of leaves, stems and fruit.',
    'Remove damaged fruit promptly and keep the field free of crop debris.',
    [
      ['Phomopsis Blight', 'Leaves show brown spots; stems may canker and fruit may develop soft, sunken rot.', 'A fungus that may be carried in seed and survive in infected plant debris.', 'Use healthy seed, rotate crops and remove affected plant material.', 'Harvest and discard infected fruit; ask a local advisor about registered controls.'],
      ['Bacterial Wilt', 'Plants wilt suddenly, often while leaves remain green; vascular tissue may turn brown.', 'Soil-borne bacteria that enter through roots and persist in infested soil.', 'Use clean transplants, rotate crops and avoid moving contaminated soil.', 'Remove wilted plants with roots and seek local guidance before replanting.'],
      ['Little Leaf', 'Leaves become tiny and pale, shoots bunch together and plants produce few fruits.', 'A phytoplasma spread by leafhoppers.', 'Use healthy seedlings and monitor leafhopper populations.', 'Remove affected plants and consult local extension advice on vector management.'],
    ],
  ],
  [
    'paddy', 'Paddy', '🌾', 'field', '#91aa50',
    'Rice needs a well-managed water supply, balanced nutrients and timely field scouting.',
    'Use clean seed and avoid excessive nitrogen that can make plants more disease-prone.',
    [
      ['Rice Blast', 'Spindle-shaped leaf spots have gray centers and dark borders; neck infection can affect panicles.', 'A fungus favored by humid weather, susceptible varieties and excess nitrogen.', 'Use resistant varieties where available and apply balanced fertilizer.', 'Remove infected residue and follow local rice extension recommendations.'],
      ['Bacterial Leaf Blight', 'Water-soaked yellow streaks begin at leaf tips and may spread along leaf edges.', 'Bacteria spread through water, infected seed and crop debris.', 'Use clean seed, avoid excessive nitrogen and keep field channels managed.', 'Remove infected residue and seek local guidance; avoid unverified sprays.'],
      ['Sheath Blight', 'Oval green-gray lesions appear near the waterline and can spread up leaf sheaths.', 'A soil-borne fungus that spreads in dense, humid crop canopies.', 'Maintain suitable spacing and balanced nitrogen; remove straw from affected fields.', 'Improve airflow where possible and follow region-specific extension guidance.'],
    ],
  ],
  [
    'onion', 'Onion', '🧅', 'vegetables', '#d98b72',
    'Onions need loose soil, consistent early growth and good curing conditions after harvest.',
    'Give plants enough spacing and avoid keeping foliage wet for long periods.',
    [
      ['Purple Blotch', 'Leaves develop small water-soaked spots that turn purple-brown with yellow edges.', 'A fungus spread by infected debris and prolonged leaf wetness.', 'Rotate crops, remove residue and irrigate early so leaves dry quickly.', 'Remove infected foliage and consult local guidance on approved protection.'],
      ['Downy Mildew', 'Pale elongated patches appear; leaves may bend and develop a gray-violet coating.', 'A pathogen favored by cool, humid nights and dense foliage.', 'Use well-spaced rows, rotate crops and avoid excess irrigation.', 'Remove affected plants and seek local extension advice for suitable control.'],
      ['Basal Rot', 'Leaf tips yellow and die back; roots and the bulb base become brown and soft.', 'A soil-borne fungus that can enter through roots or wounds.', 'Use healthy planting material and avoid injuring bulbs during harvest.', 'Remove rotted bulbs and avoid replanting onions in affected soil immediately.'],
    ],
  ],
  [
    'wheat', 'Wheat', '🌾', 'field', '#d5a74f',
    'Wheat benefits from timely sowing, balanced nutrition and monitoring as the crop canopy develops.',
    'Inspect leaves during humid periods and use locally recommended varieties.',
    [
      ['Leaf Rust', 'Small orange-brown pustules appear on leaves and may spread across the canopy.', 'A wind-dispersed fungus that infects wheat under favorable temperatures and moisture.', 'Grow resistant varieties and remove volunteer wheat plants.', 'Use local crop advisories to decide whether registered fungicide treatment is warranted.'],
      ['Powdery Mildew', 'White powdery growth appears on leaves and stems, later becoming dull or gray.', 'A fungus favored by dense growth and mild, humid conditions.', 'Avoid excess nitrogen and maintain suitable plant spacing.', 'Remove volunteer hosts and consult local extension services about treatment thresholds.'],
      ['Loose Smut', 'Ears emerge as dark powdery masses in place of healthy grain.', 'A seed-borne fungus that infects seedlings and becomes visible at heading.', 'Plant certified, disease-free seed and choose resistant varieties.', 'Use clean seed for future sowing; seek local seed-treatment advice.'],
    ],
  ],
  [
    'sugarcane', 'Sugarcane', '🎋', 'field', '#75a85e',
    'Sugarcane is a long-duration crop that needs healthy setts and careful water and nutrient management.',
    'Select disease-free planting material and remove infected clumps early.',
    [
      ['Red Rot', 'Canes show red internal tissue with pale cross-bands; tops may dry prematurely.', 'A fungus carried in infected setts and crop residue.', 'Plant healthy setts, use resistant varieties and remove diseased clumps.', 'Rogue infected stools and follow local recommendations for sett treatment.'],
      ['Smut', 'A black whip-like structure emerges from the growing point; plants may become thin.', 'A fungus spread through infected setts and airborne spores.', 'Use clean seed cane and plant resistant varieties where available.', 'Remove and destroy smut whips before spores spread; replace infected clumps.'],
    ],
  ],
  [
    'soybean', 'Soybean', '🫘', 'field', '#7d9a5d',
    'Soybean needs good drainage, timely weed control and close observation through flowering and pod fill.',
    'Use clean seed and rotate with non-legume crops to reduce disease carryover.',
    [
      ['Soybean Rust', 'Tiny tan or reddish-brown pustules develop mainly on the lower leaf surface.', 'A wind-dispersed fungus that spreads rapidly in warm, humid conditions.', 'Use resistant varieties where available and monitor regional alerts.', 'Follow local advisories before considering a registered fungicide.'],
      ['Bacterial Pustule', 'Small raised spots appear on leaves, often with yellow halos and torn centers.', 'Bacteria carried in seed and spread by rain splash or field operations.', 'Use clean seed, rotate crops and avoid working fields when foliage is wet.', 'Remove infected residue after harvest and use healthy seed next season.'],
      ['Charcoal Rot', 'Plants wilt early; lower stems and roots show gray discoloration and tiny black specks.', 'A soil-borne fungus favored by hot, dry stress and susceptible plants.', 'Maintain soil moisture where possible and rotate crops.', 'Remove crop residue and choose locally adapted varieties for future planting.'],
    ],
  ],
  [
    'maize', 'Maize', '🌽', 'field', '#d7a93e',
    'Maize grows best with even establishment, balanced nutrients and scouting of leaves and stalks.',
    'Rotate crops and remove heavily infected residue after harvest.',
    [
      ['Northern Leaf Blight', 'Long cigar-shaped gray-green lesions spread along leaf blades.', 'A fungus that survives on maize residue and spreads in humid weather.', 'Rotate crops, manage residue and plant tolerant varieties where available.', 'Scout early and follow local extension guidance for management decisions.'],
      ['Gray Leaf Spot', 'Rectangular gray or tan lesions form between leaf veins, often starting low on the plant.', 'A residue-borne fungus favored by prolonged humidity and dense canopies.', 'Rotate crops, manage residue and maintain suitable plant spacing.', 'Protect upper leaves by following region-specific crop advisories.'],
      ['Downy Mildew', 'Pale stripes run along leaves; plants may be stunted and produce poorly formed ears.', 'A pathogen carried in infected seed or plant debris, depending on the region.', 'Use clean seed and locally recommended resistant varieties.', 'Remove affected plants and consult local extension services about seed health.'],
    ],
  ],
  [
    'grapes', 'Grapes', '🍇', 'fruits', '#8d68b1',
    'Grapevines benefit from an open canopy, careful pruning and consistent monitoring of leaves and clusters.',
    'Prune for airflow and avoid overhead irrigation where practical.',
    [
      ['Downy Mildew', 'Yellow oil-like spots appear on upper leaves; white down may form beneath them.', 'A pathogen favored by warm, wet weather and prolonged leaf wetness.', 'Train an open canopy, remove infected leaves and improve drainage.', 'Use local disease alerts and follow label guidance for any approved treatment.'],
      ['Powdery Mildew', 'White-gray powder coats leaves, shoots or berries; young berries may crack.', 'A fungus that can develop without free water in warm, shaded canopies.', 'Prune for airflow and remove infected material.', 'Monitor early and consult regional extension guidance for suitable controls.'],
      ['Anthracnose', 'Dark sunken spots form on leaves and berries; lesions may have pale centers.', 'A fungus that survives in infected canes and spreads during rainy periods.', 'Prune out infected canes and remove mummified berries.', 'Clean affected material and seek local advice before applying crop protection products.'],
    ],
  ],
  [
    'banana', 'Banana', '🍌', 'fruits', '#e6c348',
    'Banana plants need healthy suckers, reliable drainage and regular removal of dry or diseased leaves.',
    'Use disease-free planting material and keep tools clean between plants.',
    [
      ['Black Sigatoka', 'Dark streaks and spots expand on leaves, reducing green leaf area.', 'A fungus spread by spores in humid conditions and infected leaves.', 'Remove infected leaves, improve airflow and use clean planting material.', 'Follow local banana advisories for timing and approved control measures.'],
      ['Fusarium Wilt', 'Older leaves yellow, collapse around the pseudostem and show internal vascular browning.', 'A persistent soil-borne fungus spread through infected planting material and soil.', 'Plant resistant varieties and avoid moving soil from affected areas.', 'Remove affected mats and do not replant susceptible bananas in infested soil.'],
      ['Bacterial Wilt', 'Leaves wilt and fruits may ripen unevenly; cut stems can ooze bacterial droplets.', 'Bacteria spread by insects, contaminated tools and infected planting material.', 'Use clean suckers, disinfect tools and remove infected plants promptly.', 'Rogue affected mats and follow local quarantine and sanitation advice.'],
    ],
  ],
  [
    'groundnut', 'Groundnut', '🥜', 'field', '#c68b4d',
    'Groundnut needs loose soil for pegging and pod development, with attention to drainage and leaf health.',
    'Rotate crops and avoid leaving infected haulms in the field.',
    [
      ['Early Leaf Spot', 'Small brown spots with yellow halos appear on older leaves and may cause defoliation.', 'A fungus that survives in crop debris and spreads by rain splash.', 'Rotate crops, manage residue and avoid extended leaf wetness.', 'Remove infected debris and follow local extension recommendations.'],
      ['Late Leaf Spot', 'Dark brown to black spots develop, often on the lower leaf surface, followed by leaf drop.', 'A fungus favored by humid weather and dense foliage.', 'Use crop rotation, suitable spacing and timely field scouting.', 'Use regional disease advisories to guide any registered treatment.'],
      ['Rust', 'Orange-brown pustules form on leaf undersides and leaves may yellow or fall.', 'A wind-dispersed fungus that spreads under warm, humid conditions.', 'Grow tolerant varieties where available and monitor nearby fields.', 'Consult local crop advisors if rust appears early or spreads quickly.'],
    ],
  ],
].map(([id, name, emoji, category, accent, description, tip, diseases]) => ({
  id,
  name,
  emoji,
  category,
  accent,
  description,
  tip,
  diseases: diseases.map(([diseaseName, symptoms, causes, prevention, treatment]) => ({
    id: `${id}-${diseaseName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    name: diseaseName,
    symptoms: [symptoms],
    causes: [causes],
    prevention: [prevention],
    treatment: [treatment],
  })),
}))

const COPY = {
  en: {
    title: 'Crop Disease Guide',
    subtitle: 'Explore crops, identify common diseases and learn how to protect your plants.',
    checkLeaf: 'Check a Leaf Photo',
    selectorTitle: 'Choose a crop',
    selectorSubtitle: 'Select a crop to explore common diseases and practical care tips.',
    searchPlaceholder: 'Search crops or diseases...',
    searchLabel: 'Search crops or diseases',
    clearSearch: 'Clear search',
    filtersLabel: 'Filter crops',
    categories: { all: 'All crops', vegetables: 'Vegetables', field: 'Field crops', fruits: 'Fruits' },
    cropCount: (count) => `${count} crops`,
    previousCrops: 'Scroll crops left',
    nextCrops: 'Scroll crops right',
    noCrops: 'No crops or diseases match your search. Try another name.',
    selectHint: 'Select a crop above to view its crop guide.',
    cropDetails: 'Crop overview',
    crop: 'Crop',
    commonDiseases: 'Common diseases',
    diseaseCount: (count) => `${count} common diseases`,
    symptoms: 'Symptoms',
    causes: 'Causes',
    prevention: 'Prevention',
    treatment: 'Treatment',
    viewDetails: 'View disease details',
    noDiseases: 'No diseases match this search for the selected crop.',
    farmingTip: 'Farming tip',
    close: 'Close disease details',
    modalEyebrow: 'Disease guide',
    diseaseOnCrop: (crop) => `Common on ${crop}`,
    loading: 'Loading crop guide…',
    errorTitle: 'Crop guide could not be loaded',
    retry: 'Try again',
  },
  mr: {
    title: 'पीक रोग मार्गदर्शक',
    subtitle: 'पिके जाणून घ्या, सामान्य रोग ओळखा आणि पिकांचे संरक्षण कसे करावे ते शिका.',
    checkLeaf: 'पानाचा फोटो तपासा',
    selectorTitle: 'पीक निवडा',
    selectorSubtitle: 'सामान्य रोग आणि पिकाची काळजी पाहण्यासाठी पीक निवडा.',
    searchPlaceholder: 'पीक किंवा रोग शोधा...',
    searchLabel: 'पीक किंवा रोग शोधा',
    clearSearch: 'शोध पुसा',
    filtersLabel: 'पिकांचे फिल्टर',
    categories: { all: 'सर्व पिके', vegetables: 'भाजीपाला', field: 'शेत पिके', fruits: 'फळे' },
    cropCount: (count) => `${count} पिके`,
    previousCrops: 'पिके डावीकडे सरकवा',
    nextCrops: 'पिके उजवीकडे सरकवा',
    noCrops: 'शोधाशी जुळणारे पीक किंवा रोग नाही. दुसरे नाव वापरून पहा.',
    selectHint: 'पीक मार्गदर्शक पाहण्यासाठी वरील पीक निवडा.',
    cropDetails: 'पीक माहिती',
    crop: 'पीक',
    commonDiseases: 'सामान्य रोग',
    diseaseCount: (count) => `${count} सामान्य रोग`,
    symptoms: 'लक्षणे',
    causes: 'कारणे',
    prevention: 'प्रतिबंध',
    treatment: 'उपचार',
    viewDetails: 'रोगाची माहिती पहा',
    noDiseases: 'निवडलेल्या पिकासाठी या शोधाशी जुळणारा रोग नाही.',
    farmingTip: 'शेतीची टीप',
    close: 'रोगाची माहिती बंद करा',
    modalEyebrow: 'रोग मार्गदर्शक',
    diseaseOnCrop: (crop) => `${crop} पिकावरील सामान्य रोग`,
    loading: 'पीक मार्गदर्शक लोड होत आहे…',
    errorTitle: 'पीक मार्गदर्शक लोड होऊ शकला नाही',
    retry: 'पुन्हा प्रयत्न करा',
  },
  hi: {
    title: 'फसल रोग गाइड',
    subtitle: 'फसलें जानें, सामान्य रोग पहचानें और पौधों की सुरक्षा के तरीके सीखें।',
    checkLeaf: 'पत्ती की फोटो जांचें',
    selectorTitle: 'फसल चुनें',
    selectorSubtitle: 'सामान्य रोग और देखभाल के सुझाव देखने के लिए फसल चुनें।',
    searchPlaceholder: 'फसल या रोग खोजें...',
    searchLabel: 'फसल या रोग खोजें',
    clearSearch: 'खोज हटाएं',
    filtersLabel: 'फसल फ़िल्टर',
    categories: { all: 'सभी फसलें', vegetables: 'सब्ज़ियां', field: 'खेत की फसलें', fruits: 'फल' },
    cropCount: (count) => `${count} फसलें`,
    previousCrops: 'फसलों को बाईं ओर स्क्रोल करें',
    nextCrops: 'फसलों को दाईं ओर स्क्रोल करें',
    noCrops: 'आपकी खोज से मेल खाती फसल या बीमारी नहीं मिली। दूसरा नाम आज़माएं।',
    selectHint: 'फसल गाइड देखने के लिए ऊपर से फसल चुनें।',
    cropDetails: 'फसल की जानकारी',
    crop: 'फसल',
    commonDiseases: 'सामान्य रोग',
    diseaseCount: (count) => `${count} सामान्य रोग`,
    symptoms: 'लक्षण',
    causes: 'कारण',
    prevention: 'बचाव',
    treatment: 'उपचार',
    viewDetails: 'रोग की जानकारी देखें',
    noDiseases: 'चुनी हुई फसल के लिए इस खोज से मेल खाता रोग नहीं है।',
    farmingTip: 'खेती का सुझाव',
    close: 'रोग की जानकारी बंद करें',
    modalEyebrow: 'रोग गाइड',
    diseaseOnCrop: (crop) => `${crop} में आम रोग`,
    loading: 'फसल गाइड लोड हो रही है…',
    errorTitle: 'फसल गाइड लोड नहीं हो सकी',
    retry: 'फिर कोशिश करें',
  },
}

const FILTER_KEYS = ['all', 'vegetables', 'field', 'fruits']

function getVisibleCrops(query, category) {
  const term = query.trim().toLowerCase()
  return CROP_DATA.filter((crop) => {
    if (category !== 'all' && crop.category !== category) return false
    if (!term) return true
    const cropMatches = crop.name.toLowerCase().includes(term)
    const diseaseMatches = crop.diseases.some((disease) =>
      [
        disease.name,
        ...disease.symptoms,
        ...disease.causes,
        ...disease.prevention,
        ...disease.treatment,
      ]
        .join(' ')
        .toLowerCase()
        .includes(term),
    )
    return cropMatches || diseaseMatches
  })
}

function getMatchingDiseases(crop, query) {
  const term = query.trim().toLowerCase()
  if (!term || crop.name.toLowerCase().includes(term)) return crop.diseases
  return crop.diseases.filter((disease) =>
    [
      disease.name,
      ...disease.symptoms,
      ...disease.causes,
      ...disease.prevention,
      ...disease.treatment,
    ]
      .join(' ')
      .toLowerCase()
      .includes(term),
  )
}

function CropArtwork({ crop, className = '' }) {
  return (
    <span
      className={`cg-crop-art ${className}`}
      style={{ '--crop-accent': crop.accent }}
      aria-hidden="true"
    >
      <span className="cg-crop-emoji">{crop.emoji}</span>
      <span className="cg-crop-leaf">
        <Icon name="leaf" size={14} />
      </span>
    </span>
  )
}

export default function GuidancePage() {
  const { language } = useLanguage()
  const copy = COPY[language] || COPY.en
  const [selectedCropId, setSelectedCropId] = useState('tomato')
  const [category, setCategory] = useState('all')
  const [search, setSearch] = useState('')
  const [selectedDisease, setSelectedDisease] = useState(null)
  const [modalClosing, setModalClosing] = useState(false)
  const cropTrackRef = useRef(null)
  const dragRef = useRef(null)
  const draggedRef = useRef(false)
  const closeTimerRef = useRef(null)
  const modalCloseButtonRef = useRef(null)

  const visibleCrops = getVisibleCrops(search, category)
  const selectedCrop = CROP_DATA.find((crop) => crop.id === selectedCropId) || CROP_DATA[0]
  const selectedCropVisible = visibleCrops.some((crop) => crop.id === selectedCrop.id)
  const diseases = selectedCropVisible ? getMatchingDiseases(selectedCrop, search) : []

  useEffect(() => {
    const element = cropTrackRef.current
    if (!element) return undefined

    const handleWheel = (event) => {
      if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
        element.scrollLeft += event.deltaY
        event.preventDefault()
      }
    }

    element.addEventListener('wheel', handleWheel, { passive: false })
    return () => element.removeEventListener('wheel', handleWheel)
  }, [visibleCrops.length])

  const handleSearch = (value) => {
    setSearch(value)
    const matches = getVisibleCrops(value, category)
    if (matches.length && !matches.some((crop) => crop.id === selectedCropId)) {
      setSelectedCropId(matches[0].id)
    }
  }

  const handleCategory = (nextCategory) => {
    setCategory(nextCategory)
    const matches = getVisibleCrops(search, nextCategory)
    if (matches.length && !matches.some((crop) => crop.id === selectedCropId)) {
      setSelectedCropId(matches[0].id)
    }
  }

  const handleCropMouseDown = (event) => {
    if (event.button !== 0) return
    draggedRef.current = false
    dragRef.current = {
      startX: event.clientX,
      startScroll: event.currentTarget.scrollLeft,
    }
  }

  const handleCropMouseMove = (event) => {
    if (!dragRef.current) return
    const distance = event.clientX - dragRef.current.startX
    if (Math.abs(distance) > 4) {
      draggedRef.current = true
      event.currentTarget.scrollLeft = dragRef.current.startScroll - distance
      event.preventDefault()
    }
  }

  const stopCropDrag = () => {
    dragRef.current = null
  }

  const closeDiseaseModal = useCallback(() => {
    if (closeTimerRef.current !== null) return
    setModalClosing(true)
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null
      setSelectedDisease(null)
      setModalClosing(false)
    }, 190)
  }, [])

  useEffect(() => {
    if (!selectedDisease) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    modalCloseButtonRef.current?.focus()

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') closeDiseaseModal()
    }
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [selectedDisease, closeDiseaseModal])

  useEffect(
    () => () => {
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current)
    },
    [],
  )

  const openDisease = (disease) => {
    draggedRef.current = false
    setModalClosing(false)
    setSelectedDisease({ crop: selectedCrop, disease })
  }

  const scrollCrops = (direction) => {
    cropTrackRef.current?.scrollBy({ left: direction * 290, behavior: 'smooth' })
  }

  return (
    <div className="sm-page cg-page">
      <header className="cg-header">
        <div className="cg-title-wrap">
          <span className="cg-title-icon">
            <Icon name="leaf" size={22} />
          </span>
          <div>
            <h1 className="cg-title">{copy.title}</h1>
            <p className="cg-subtitle">{copy.subtitle}</p>
          </div>
        </div>
        <Link to="/scan" className="cg-primary-button">
          <Icon name="camera" size={18} />
          <span>{copy.checkLeaf}</span>
        </Link>
      </header>

      <section className="cg-panel cg-selector-panel" aria-label={copy.selectorTitle}>
        <div className="cg-panel-heading">
          <div>
            <h2>{copy.selectorTitle}</h2>
            <p>{copy.selectorSubtitle}</p>
          </div>
          <span className="cg-crop-count">{copy.cropCount(CROP_DATA.length)}</span>
        </div>

        <div className="cg-tools">
          <label className="cg-search">
            <Icon name="search" size={18} />
            <input
              type="search"
              value={search}
              onChange={(event) => handleSearch(event.target.value)}
              placeholder={copy.searchPlaceholder}
              aria-label={copy.searchLabel}
            />
            {search && (
              <button
                type="button"
                className="cg-clear-search"
                onClick={() => handleSearch('')}
                aria-label={copy.clearSearch}
              >
                <Icon name="x" size={16} />
              </button>
            )}
          </label>

          <div className="cg-filters" role="group" aria-label={copy.filtersLabel}>
            {FILTER_KEYS.map((key) => (
              <button
                type="button"
                key={key}
                className={`cg-filter-button${category === key ? ' is-active' : ''}`}
                onClick={() => handleCategory(key)}
                aria-pressed={category === key}
              >
                {copy.categories[key]}
              </button>
            ))}
          </div>
        </div>

        {visibleCrops.length > 0 ? (
          <div className="cg-carousel">
            <button
              type="button"
              className="cg-carousel-arrow cg-arrow-left"
              onClick={() => scrollCrops(-1)}
              aria-label={copy.previousCrops}
            >
              <Icon name="chevronRight" size={19} />
            </button>
            <div
              className="cg-crop-track"
              ref={cropTrackRef}
              onMouseDown={handleCropMouseDown}
              onMouseMove={handleCropMouseMove}
              onMouseUp={stopCropDrag}
              onMouseLeave={stopCropDrag}
            >
              {visibleCrops.map((crop) => {
                const isSelected = selectedCrop.id === crop.id
                return (
                  <button
                    type="button"
                    key={crop.id}
                    className={`cg-crop-choice${isSelected ? ' is-selected' : ''}`}
                    style={{ '--crop-accent': crop.accent }}
                    onClick={() => {
                      if (draggedRef.current) {
                        draggedRef.current = false
                        return
                      }
                      setSelectedCropId(crop.id)
                    }}
                    aria-pressed={isSelected}
                    aria-label={`${crop.name}${isSelected ? ' — selected' : ''}`}
                  >
                    <CropArtwork crop={crop} />
                    <span className="cg-crop-name">{crop.name}</span>
                  </button>
                )
              })}
            </div>
            <button
              type="button"
              className="cg-carousel-arrow cg-arrow-right"
              onClick={() => scrollCrops(1)}
              aria-label={copy.nextCrops}
            >
              <Icon name="chevronRight" size={19} />
            </button>
          </div>
        ) : (
          <div className="cg-empty-message">
            <Icon name="search" size={19} />
            <p>{copy.noCrops}</p>
          </div>
        )}
      </section>

      {selectedCropVisible ? (
        <>
          <section className="cg-panel cg-crop-overview" aria-live="polite">
            <CropArtwork crop={selectedCrop} className="cg-overview-art" />
            <div className="cg-overview-copy">
              <span className="cg-overline">{copy.cropDetails}</span>
              <h2>{selectedCrop.name}</h2>
              <p>{selectedCrop.description}</p>
              <span className="cg-category-tag">{copy.categories[selectedCrop.category]}</span>
            </div>
            <div className="cg-overview-stat">
              <strong>{selectedCrop.diseases.length}</strong>
              <span>{copy.commonDiseases}</span>
            </div>
          </section>

          <section className="cg-disease-section" aria-label={copy.commonDiseases}>
            <div className="cg-section-heading">
              <div>
                <span className="cg-overline">{selectedCrop.name}</span>
                <h2>{copy.commonDiseases}</h2>
              </div>
              <span className="cg-crop-count">{copy.diseaseCount(diseases.length)}</span>
            </div>

            {diseases.length > 0 ? (
              <div className="cg-disease-grid">
                {diseases.map((disease, index) => (
                  <button
                    type="button"
                    className="cg-disease-card"
                    key={disease.id}
                    style={{ '--stagger-index': index }}
                    onClick={() => openDisease(disease)}
                    aria-label={`${copy.viewDetails}: ${disease.name}`}
                  >
                    <span className="cg-disease-card-icon">
                      <Icon name="leaf" size={19} />
                    </span>
                    <span className="cg-disease-card-copy">
                      <strong>{disease.name}</strong>
                      <span>
                        <b>{copy.symptoms}:</b> {disease.symptoms[0]}
                      </span>
                      <span>
                        <b>{copy.causes}:</b> {disease.causes[0]}
                      </span>
                    </span>
                    <span className="cg-disease-arrow">
                      <Icon name="chevronRight" size={18} />
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="cg-empty-message">
                <Icon name="search" size={19} />
                <p>{copy.noDiseases}</p>
              </div>
            )}
          </section>

          <aside className="cg-farming-tip">
            <span className="cg-tip-icon">
              <Icon name="sprout" size={20} />
            </span>
            <div>
              <strong>{copy.farmingTip}</strong>
              <p>{selectedCrop.tip}</p>
            </div>
          </aside>
        </>
      ) : (
        <div className="cg-panel cg-select-hint">
          <Icon name="info" size={20} />
          <p>{copy.selectHint}</p>
        </div>
      )}

      {selectedDisease && (
        <div
          className={`cg-modal-backdrop${modalClosing ? ' is-closing' : ''}`}
          onClick={(event) => {
            if (event.target === event.currentTarget) closeDiseaseModal()
          }}
        >
          <section
            className={`cg-modal${modalClosing ? ' is-closing' : ''}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cg-modal-title"
            tabIndex={-1}
          >
            <header className="cg-modal-header">
              <span
                className="cg-disease-art"
                style={{ '--crop-accent': selectedDisease.crop.accent }}
                aria-hidden="true"
              >
                <span>{selectedDisease.crop.emoji}</span>
                <Icon name="leaf" size={20} />
              </span>
              <div className="cg-modal-title-wrap">
                <span className="cg-overline">{copy.modalEyebrow}</span>
                <h2 id="cg-modal-title">{selectedDisease.disease.name}</h2>
                <p>{copy.diseaseOnCrop(selectedDisease.crop.name)}</p>
              </div>
              <button
                type="button"
                ref={modalCloseButtonRef}
                className="cg-modal-close"
                onClick={closeDiseaseModal}
                aria-label={copy.close}
              >
                <Icon name="x" size={19} />
              </button>
            </header>

            <div className="cg-modal-body">
              {[
                { title: copy.symptoms, icon: 'info', content: selectedDisease.disease.symptoms },
                { title: copy.causes, icon: 'search', content: selectedDisease.disease.causes },
                { title: copy.prevention, icon: 'shieldCheck', content: selectedDisease.disease.prevention },
                { title: copy.treatment, icon: 'sprout', content: selectedDisease.disease.treatment },
              ].map((section) => (
                <section className="cg-modal-detail" key={section.title}>
                  <h3>
                    <Icon name={section.icon} size={17} />
                    {section.title}
                  </h3>
                  <ul>
                    {section.content.map((text) => (
                      <li key={text}>{text}</li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
