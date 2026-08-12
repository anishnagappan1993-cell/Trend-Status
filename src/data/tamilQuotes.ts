export interface TamilQuotePreset {
  category: string;
  tamil: string;
  english: string;
}

export const TAMIL_QUOTE_PRESETS: TamilQuotePreset[] = [
  {
    category: 'Motivation',
    tamil: 'இன்று கடினமாக இருந்தாலும் நாளை உன் நாள் தான்!',
    english: 'Even if today is tough, tomorrow will be your day! Keep Going... 💪'
  },
  {
    category: 'Motivation',
    tamil: 'துணிந்து நில், தொடர்ந்து செல். வெற்றி நிச்சயம்!',
    english: 'Stand bold, move forward. Success is guaranteed! 🚀'
  },
  {
    category: 'Motivation',
    tamil: 'உன்னை ஜெயிக்க பிறந்தது நீ மட்டுமே!',
    english: 'You were born to conquer yourself! 🔥'
  },
  {
    category: 'Motivation',
    tamil: 'இனிய நாள் தொடக்கம்! இந்த நாள் வெற்றியால் நிறையட்டும் 🌄✨',
    english: 'Starting the day with positive energy and enthusiasm! ☀️'
  },
  {
    category: 'Motivation',
    tamil: 'புதிய விடியல், புதிய வாய்ப்புகள்! முன்னேறி செல் ☕🌸',
    english: 'New dawn, new opportunities! Move forward with confidence! 🌅'
  },
  {
    category: 'Good Night',
    tamil: 'இனிய இரவு வணக்கம்! அமைதியான உறக்கம் பெருக 🌙⭐',
    english: 'Good Night! Have a peaceful and blessed sleep! ✨'
  },
  {
    category: 'Love',
    tamil: 'உன் அன்பில் நான் என்னை கண்டேன்! ❤️',
    english: 'Love is Beautiful... In your affection I found myself! 💖'
  },
  {
    category: 'Love',
    tamil: 'என் இதயம் தேடும் ஒரே முகவரி நீ மட்டுமே! 💑',
    english: 'You are the only address my heart searches for! 💓'
  },
  {
    category: 'Attitude',
    tamil: 'என் பாதை என் தனித்துவம்! Attitude is My Style 😎🔥',
    english: 'My path, my uniqueness! Attitude is My Style 🔥'
  },
  {
    category: 'Attitude',
    tamil: 'சிங்கம் தனியாகத்தான் வரும்! 🦁🔥',
    english: 'The Lion walks alone with ultimate pride! 👑'
  },
  {
    category: 'God',
    tamil: 'கடவுள் மீது நம்பிக்கை வைத்திரு, எல்லாம் நலமாகும்! 🕉️🙏',
    english: 'Have faith in God, everything will turn out wonderful! 🙏✨'
  },
  {
    category: 'God',
    tamil: 'அன்பே சிவம்! எல்லாம் அவன் செயல் 🔱',
    english: 'Love is Divine! Everything happens by His supreme grace 🕉️'
  },
  {
    category: 'Birthday',
    tamil: 'இனிய பிறந்தநாள் நல்வாழ்த்துகள்! பிறந்தநாள் வாழ்த்துக்கள் 🎂🎉',
    english: 'Happy Birthday! Wishing you a blessed year ahead! 🥳🎈'
  },
  {
    category: 'Sad',
    tamil: 'சில மௌனங்கள் ஆயிரம் வார்த்தைகளை விட ஆழமானது... 💔',
    english: 'Some silences speak deeper than a thousand words... 🌧️'
  }
];

export const BACKGROUND_TEMPLATES = [
  {
    id: 'sunset1',
    name: 'Red Sunset Boy',
    url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
    category: 'Motivation'
  },
  {
    id: 'sunset_silhouette',
    name: 'Romantic Couple Sunset',
    url: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=800&q=80',
    category: 'Love'
  },
  {
    id: 'night_moon',
    name: 'Night Sky Moon',
    url: 'https://images.unsplash.com/photo-1532767153582-b1a0e5145009?auto=format&fit=crop&w=800&q=80',
    category: 'Good Night'
  },
  {
    id: 'morning_sun',
    name: 'Golden Sunrise',
    url: 'https://images.unsplash.com/photo-1470240731273-7821a6eeb6bd?auto=format&fit=crop&w=800&q=80',
    category: 'Good Morning'
  },
  {
    id: 'lion_attitude',
    name: 'Majestic Lion Attitude',
    url: 'https://images.unsplash.com/photo-1546182990-dffeafbe841d?auto=format&fit=crop&w=800&q=80',
    category: 'Attitude'
  },
  {
    id: 'krishna_god',
    name: 'Devotional Aesthetic',
    url: 'https://images.unsplash.com/photo-1567157577867-05ccb1388e66?auto=format&fit=crop&w=800&q=80',
    category: 'God'
  },
  {
    id: 'flowers_birthday',
    name: 'Happy Birthday Flowers',
    url: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=800&q=80',
    category: 'Birthday'
  },
  {
    id: 'mountains_alone',
    name: 'Dream Big Mountains',
    url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80',
    category: 'Motivation'
  }
];
