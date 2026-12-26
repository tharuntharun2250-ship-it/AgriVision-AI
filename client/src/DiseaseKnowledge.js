const diseases = {
  bract_mosaic_virus: [
    "Bract mosaic virus", "வாழை மொசைக் வைரஸ்",
    "Mosaic patterns and reddish streaks.",
    "இலைகளில் மொசைக் வடிவம் மற்றும் சிவப்பு கோடுகள்.",
    "Use disease-free planting material and monitor aphids.",
    "நோயற்ற கன்றுகளைப் பயன்படுத்தி அசுவினிப் பூச்சிகளைக் கண்காணிக்கவும்."
  ],
  cordana: [
    "Cordana leaf spot", "கோர்டானா இலைப்புள்ளி",
    "Oval brown spots with yellow margins.",
    "மஞ்சள் விளிம்புடன் பழுப்பு நிறப் புள்ளிகள்.",
    "Improve airflow and avoid prolonged leaf wetness.",
    "காற்றோட்டத்தை அதிகரித்து இலைகள் நீண்ட நேரம் ஈரமாக இருப்பதைத் தவிர்க்கவும்."
  ],
  moko: [
    "Moko bacterial wilt", "மோகோ பாக்டீரியா வாடல்",
    "Wilting and internal discoloration.",
    "வாடல் மற்றும் உட்பகுதி நிறமாற்றம்.",
    "Avoid moving planting material and disinfect tools. Seek expert confirmation.",
    "கன்றுகளை வேறு இடத்திற்கு எடுத்துச் செல்ல வேண்டாம். கருவிகளைச் சுத்தப்படுத்தி நிபுணரின் ஆலோசனையைப் பெறவும்."
  ],
  panama: [
    "Panama wilt", "பனாமா வாடல் நோய்",
    "Yellowing and wilting of older leaves.",
    "முதிர்ந்த இலைகள் மஞ்சளாகி வாடுதல்.",
    "Avoid moving contaminated soil and use verified disease-free plants.",
    "பாதிக்கப்பட்ட மண்ணைப் பரப்பாமல் நோயற்ற கன்றுகளைப் பயன்படுத்தவும்."
  ],
  pestalotiopsis: [
    "Pestalotiopsis leaf spot", "பெஸ்டலோடியாப்சிஸ் இலைப்புள்ளி",
    "Brown or grey leaf lesions.",
    "பழுப்பு அல்லது சாம்பல் நிற இலைப்புள்ளிகள்.",
    "Reduce plant stress and maintain field sanitation.",
    "செடிகளின் அழுத்தத்தைக் குறைத்து வயலைச் சுத்தமாக வைத்திருக்கவும்."
  ],
  sigatoka: [
    "Sigatoka leaf spot", "சிகடோகா இலைப்புள்ளி",
    "Dark streaks and elongated leaf lesions.",
    "கருமையான கோடுகள் மற்றும் நீண்ட இலைப்புள்ளிகள்.",
    "Improve drainage and airflow. Consult an expert about affected leaves.",
    "வடிகால் மற்றும் காற்றோட்டத்தை மேம்படுத்தி நிபுணரின் ஆலோசனையைப் பெறவும்."
  ],
  yb_sigatoka: [
    "Sigatoka complex", "சிகடோகா இலைப்புள்ளி நோய்",
    "Yellow or dark streaks and necrotic patches.",
    "மஞ்சள் அல்லது கருமையான கோடுகள் மற்றும் கருகிய பகுதிகள்.",
    "Monitor disease spread and improve field ventilation.",
    "நோய் பரவலைக் கண்காணித்து காற்றோட்டத்தை மேம்படுத்தவும்."
  ],
  blackrot: [
    "Black rot", "கருப்பு அழுகல் நோய்",
    "Yellow V-shaped lesions and dark veins.",
    "V வடிவ மஞ்சள் பகுதிகள் மற்றும் கருமையான நரம்புகள்.",
    "Use clean seed, rotate crops and avoid overhead irrigation.",
    "நோயற்ற விதைகளைப் பயன்படுத்தி பயிர் சுழற்சியை மேற்கொள்ளவும்."
  ],
  bacterial_spot_rot: [
    "Bacterial spot or rot", "பாக்டீரியா புள்ளி அல்லது அழுகல்",
    "Water-soaked spots or tissue decay.",
    "நீர் ஊறிய புள்ளிகள் அல்லது திசு அழுகல்.",
    "Improve drainage and disinfect equipment.",
    "வடிகாலை மேம்படுத்தி கருவிகளைச் சுத்தப்படுத்தவும்."
  ],
  downy_mildew: [
    "Downy mildew", "அடிச்சாம்பல் நோய்",
    "Yellow patches and growth beneath leaves.",
    "மஞ்சள் திட்டுகள் மற்றும் இலையின் அடிப்பகுதியில் பூஞ்சை போன்ற வளர்ச்சி.",
    "Improve ventilation and reduce prolonged leaf wetness.",
    "காற்றோட்டத்தை அதிகரித்து இலை ஈரத்தைக் குறைக்கவும்."
  ],
  anthracnose: [
    "Anthracnose", "ஆந்த்ராக்னோஸ் நோய்",
    "Dark sunken lesions, especially on fruits.",
    "காய்களில் கருமையான குழிந்த புள்ளிகள்.",
    "Use clean seeds and manage infected crop residues.",
    "நோயற்ற விதைகளைப் பயன்படுத்தி பாதிக்கப்பட்ட பயிர்க் கழிவுகளை நிர்வகிக்கவும்."
  ],
  leafcurl: [
    "Leaf curl", "இலைச்சுருட்டு நோய்",
    "Curled leaves and reduced growth.",
    "இலைகள் சுருண்டு வளர்ச்சி குறைதல்.",
    "Monitor whiteflies and obtain expert diagnosis.",
    "வெள்ளை ஈக்களைக் கண்காணித்து நிபுணரின் ஆலோசனையைப் பெறவும்."
  ],
  leafspot: [
    "Leaf spot", "இலைப்புள்ளி நோய்",
    "Brown or dark spots on leaves.",
    "இலைகளில் பழுப்பு அல்லது கருமையான புள்ளிகள்.",
    "Improve airflow and avoid unnecessary leaf wetness.",
    "காற்றோட்டத்தை மேம்படுத்தி இலை ஈரத்தைக் குறைக்கவும்."
  ],
  whitefly: [
    "Whitefly", "வெள்ளை ஈ",
    "Small white insects beneath leaves.",
    "இலைகளின் அடிப்பகுதியில் சிறிய வெள்ளை நிறப் பூச்சிகள்.",
    "Inspect leaf undersides and use monitoring traps.",
    "இலைகளின் அடிப்பகுதியைப் பரிசோதித்து கண்காணிப்புப் பொறிகளைப் பயன்படுத்தவும்."
  ],
  yellowish: [
    "Leaf yellowing", "இலை மஞ்சளாதல்",
    "Yellowing may have several different causes.",
    "பல காரணங்களால் இலைகள் மஞ்சளாகலாம்.",
    "Check soil moisture, nutrients and pests before treatment.",
    "மண்ணின் ஈரம், ஊட்டச்சத்து மற்றும் பூச்சிகளைப் பரிசோதிக்கவும்."
  ],
  early_leaf_spot: [
    "Early leaf spot", "ஆரம்ப இலைப்புள்ளி நோய்",
    "Brown spots, often with yellow margins.",
    "மஞ்சள் விளிம்புடன் பழுப்பு நிறப் புள்ளிகள்.",
    "Rotate crops and manage infected crop residues.",
    "பயிர் சுழற்சி செய்து பாதிக்கப்பட்ட பயிர்க் கழிவுகளை நிர்வகிக்கவும்."
  ],
  late_leaf_spot: [
    "Late leaf spot", "பிந்தைய இலைப்புள்ளி நோய்",
    "Dark brown or black leaf spots.",
    "கரும்பழுப்பு அல்லது கருப்பு இலைப்புள்ளிகள்.",
    "Monitor disease spread and practice crop rotation.",
    "நோய் பரவலைக் கண்காணித்து பயிர் சுழற்சியை மேற்கொள்ளவும்."
  ],
  rust: [
    "Rust disease", "துரு நோய்",
    "Reddish-brown pustules on leaves.",
    "இலைகளில் சிவப்பு கலந்த பழுப்பு நிறத் துருத் திட்டுகள்.",
    "Monitor affected plants and consult an agricultural officer.",
    "பாதிக்கப்பட்ட செடிகளைக் கண்காணித்து வேளாண்மை அலுவலரின் ஆலோசனையைப் பெறவும்."
  ],
  nutrition_deficiency: [
    "Possible nutrient deficiency", "சாத்தியமான ஊட்டச்சத்துக் குறைபாடு",
    "Yellowing or abnormal plant growth.",
    "மஞ்சளாதல் அல்லது இயல்பற்ற வளர்ச்சி.",
    "Conduct soil or tissue testing before applying fertilizer.",
    "உரம் இடுவதற்கு முன் மண் அல்லது திசுப் பரிசோதனை செய்யவும்."
  ],
  black_leaf_spot: [
    "Black leaf spot", "கருப்பு இலைப்புள்ளி",
    "Dark circular leaf lesions.",
    "இலைகளில் வட்டமான கருமைப் புள்ளிகள்.",
    "Use clean seeds and practice crop rotation.",
    "நோயற்ற விதைகளைப் பயன்படுத்தி பயிர் சுழற்சி செய்யவும்."
  ],
  flea_beetle: [
    "Flea beetle", "இலைத் துளைப்பான் வண்டு",
    "Small feeding holes in leaves.",
    "இலைகளில் சிறிய துளைகள்.",
    "Inspect young plants and monitor beetle activity.",
    "இளம் செடிகளைப் பரிசோதித்து வண்டுகளைக் கண்காணிக்கவும்."
  ],
  mosaic: [
    "Mosaic symptoms", "மொசைக் நோய் அறிகுறிகள்",
    "Irregular light and dark green patterns.",
    "ஒழுங்கற்ற வெளிர் மற்றும் அடர் பச்சை வடிவங்கள்.",
    "Use clean planting material and seek virus confirmation.",
    "நோயற்ற நடவுப் பொருட்களைப் பயன்படுத்தி வைரஸ் பரிசோதனை செய்யவும்."
  ],
  insectpest: [
    "Possible insect damage", "சாத்தியமான பூச்சித் தாக்குதல்",
    "Feeding damage or visible insect activity.",
    "இலை சேதம் அல்லது பூச்சிகளின் நடமாட்டம்.",
    "Identify the pest before selecting a control method.",
    "கட்டுப்பாட்டு முறையைத் தேர்வு செய்வதற்கு முன் பூச்சியை அடையாளம் காணவும்."
  ],
  healthy: [
    "Healthy-looking crop", "ஆரோக்கியமாகத் தோன்றும் பயிர்",
    "The model detected a healthy-looking region.",
    "மாதிரி ஆரோக்கியமாகத் தோன்றும் பகுதியைக் கண்டறிந்துள்ளது.",
    "Continue regular monitoring. Hidden diseases are not ruled out.",
    "தொடர்ந்து கண்காணிக்கவும். மறைந்திருக்கும் நோய்களை நிராகரிக்க முடியாது."
  ]
};

diseases.early_rust = diseases.rust;
diseases.downey_mildew = diseases.downy_mildew;

export function getGuidance(label) {
  const key = String(label)
    .toLowerCase()
    .split("_").slice(1).join("_")
    .replace(/\s+/g, "");

  return diseases[key] || null;
}
