export const TOMATO_ADVISORY_MAP = {
  Tomato___Bacterial_spot: {
    diseaseName: 'Tomato Bacterial Spot',
    scientificName: 'Xanthomonas campestris pv. vesicatoria',
    symptoms:
      'Small dark, water-soaked spots on leaves and stems that turn brown/black with yellow halos.',
    culturalControl:
      'Remove heavily infected leaves, avoid working in wet fields, and water at the soil base instead of overhead.',
    chemicalPrecautions:
      'Spray Copper Oxychloride 50% WP @ 2.5–3 g/L water as advised by your local agricultural center.',
    proTip: 'Use disease-free seeds and avoid overhead sprinkler irrigation during humid weather.',
  },
  Tomato___Early_blight: {
    diseaseName: 'Tomato Early Blight',
    scientificName: 'Alternaria solani',
    symptoms:
      'Dark brown spots with concentric ring ("target board") patterns on older lower leaves, often with yellowing around the spots.',
    culturalControl:
      'Prune and destroy infected lower leaves. Water at the base with drip lines and keep good spacing between plants.',
    chemicalPrecautions:
      'Spray Mancozeb 75% WP @ 2.5 g/L or Copper Oxychloride 50% WP @ 3.0 g/L water.',
    proTip: 'Rotate crops away from tomato, potato, and brinjal for at least 2 seasons.',
  },
  Tomato___Late_blight: {
    diseaseName: 'Tomato Late Blight',
    scientificName: 'Phytophthora infestans',
    symptoms:
      'Large irregular dark water-soaked patches on leaves that turn brown-black quickly, with white mold underneath in cool damp weather.',
    culturalControl:
      'Remove severely affected plants immediately, improve field drainage, and avoid excessive nitrogen fertilizer.',
    chemicalPrecautions:
      'Apply Metalaxyl 8% + Mancozeb 64% WP @ 2.5 g/L water before rain or spread.',
    proTip: 'Inspect fields daily during cool, foggy, or rainy weather.',
  },
  Tomato___Leaf_Mold: {
    diseaseName: 'Tomato Leaf Mold',
    scientificName: 'Passalora fulva',
    symptoms:
      'Pale yellow patches on the upper leaf surface with olive-green to grayish velvety mold on the underside.',
    culturalControl:
      'Increase air circulation by pruning lower leaves and spacing plants well; avoid wetting foliage.',
    chemicalPrecautions:
      'Consult your local agricultural center for a suitable protective fungicide if spread continues.',
    proTip: 'Good ventilation is the best defense against leaf mold, especially in polyhouses.',
  },
  Tomato___Septoria_leaf_spot: {
    diseaseName: 'Tomato Septoria Leaf Spot',
    scientificName: 'Septoria lycopersici',
    symptoms:
      'Many small circular spots with dark brown borders and light gray centers on lower leaves.',
    culturalControl:
      'Remove infected lower leaves, mulch around the base to stop soil splash, and water only at the roots.',
    chemicalPrecautions:
      'Spray Mancozeb 75% WP @ 2.5 g/L or Chlorothalonil as recommended locally.',
    proTip: 'Clean up old tomato crop debris after harvest so spores do not survive in soil.',
  },
  'Tomato___Spider_mites Two-spotted_spider_mite': {
    diseaseName: 'Tomato Two-Spotted Spider Mites',
    scientificName: 'Tetranychus urticae',
    symptoms:
      'Tiny yellow speckles on leaves, bronzing or dry curling foliage, and fine webbing on the underside of leaves.',
    culturalControl:
      'Spray water gently on leaf undersides in the morning and remove heavily infested leaves.',
    chemicalPrecautions:
      'Use Neem oil (1500 ppm @ 5 ml/L) or a recommended miticide after consulting your local Krishi Kendra.',
    proTip: 'Spider mites multiply fast in hot, dry, dusty weather—keep plants well watered.',
  },
  Tomato___Target_Spot: {
    diseaseName: 'Tomato Target Spot',
    scientificName: 'Corynespora cassiicola',
    symptoms:
      'Brown circular spots with faint concentric rings that can merge and cause leaves to yellow and drop.',
    culturalControl:
      'Remove affected lower leaves, improve airflow between rows, and avoid overhead irrigation.',
    chemicalPrecautions:
      'Apply protective fungicide such as Mancozeb or Azoxystrobin per local agricultural advice.',
    proTip: 'Stake tomato plants properly to keep foliage off wet soil.',
  },
  Tomato___Tomato_mosaic_virus: {
    diseaseName: 'Tomato Mosaic Virus',
    scientificName: 'Tomato mosaic virus (ToMV)',
    symptoms:
      'Light and dark green mottled patches on leaves, narrow or distorted leaf growth, and stunted plants.',
    culturalControl:
      'Uproot and destroy infected plants early. Wash hands and tools with soap before touching healthy plants.',
    chemicalPrecautions:
      'No chemical spray cures viral infections. Focus on sanitation and removing infected plants.',
    proTip: 'Do not use tobacco near tomato seedlings, as the virus spreads easily by touch.',
  },
  Tomato___Tomato_Yellow_Leaf_Curl_Virus: {
    diseaseName: 'Tomato Yellow Leaf Curl Virus',
    scientificName: 'Tomato yellow leaf curl virus (TYLCV)',
    symptoms:
      'Upward curling of leaf edges, yellowing between veins, small crumpled leaves, and stunted plant growth.',
    culturalControl:
      'Install yellow sticky traps (15–20 per acre) to catch whiteflies and remove badly infected plants early.',
    chemicalPrecautions:
      'Sprays cannot cure the virus; control the whitefly carrier with Neem oil or locally advised whitefly spray.',
    proTip: 'Grow resistant varieties and protect young nursery plants with fine insect-proof netting.',
  },
  Tomato___healthy: {
    diseaseName: 'Healthy Tomato Foliage',
    scientificName: 'Solanum lycopersicum',
    symptoms: 'Uniform vibrant green leaves with no dark spots, mold, or curling.',
    culturalControl: 'Continue regular root-zone watering and balanced nutrition.',
    chemicalPrecautions: 'No chemical spray needed.',
    proTip: 'Check the underside of lower leaves once a week to catch any problem early.',
  },
}

export function formatPredictionName(rawClass) {
  return TOMATO_ADVISORY_MAP[rawClass]?.diseaseName || rawClass.replace(/___/g, ' - ').replace(/_/g, ' ')
}
