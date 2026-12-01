import React, { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext();

const TRANSLATIONS = {
  en: {
    // Brand & Navigation
    brandName: 'ShilpSetu',
    brandTagline: 'Crafted by Tradition',
    home: 'Home',
    explore: 'Explore Crafts',
    exploreTitle: 'Explore Heritage Crafts',
    artisans: 'Master Artisans',
    customOrder: 'Custom Order',
    about: 'About Us',
    more: 'More',
    becomeArtisan: 'Become a Master Artisan',
    artisanStudio: 'Artisan Studio',
    wishlist: 'Wishlist',
    orders: 'Enquiries',
    account: 'Account',
    manageProfile: 'Manage Your Profile',
    login: 'Log In',
    register: 'Register',
    signOut: 'Sign Out',
    signIn: 'Sign In',
    theme: 'Theme',
    language: 'Language',
    light: 'Light',
    dark: 'Dark',
    giTagStandards: 'GI-Tag Authenticity Standards',
    support: '24x7 Artisan Help & Support',
    searchPlaceholder: 'Search "Blue Pottery", "Madhubani", "Silk"...',
    searchAllCrafts: 'Search all crafts',

    // Craft Categories
    all: 'All Crafts',
    allCrafts: 'All Crafts',
    bluePottery: 'Blue Pottery',
    madhubani: 'Madhubani Painting',
    handloom: 'Handwoven Textiles',
    woodwork: 'Wooden Handicrafts',
    brassArt: 'Brass Art & Dhokra',
    terracotta: 'Terracotta Pottery',
    jewellery: 'Handmade Jewellery',
    leatherCraft: 'Leather Crafts',
    stoneCarving: 'Stone Carvings',

    // Hero Section
    heroEyebrow: 'Digital Marketplace for Traditional Indian Artisans',
    heroTitle1: 'Connecting Hands of Tradition to',
    heroTitle2: 'Hearts of the World.',
    heroDesc: 'Discover exquisite handcrafted Blue Pottery, Madhubani Art, Banarasi Handlooms, and Lost-Wax Brass Castings. Enquire directly with verified master artisans across India without middleman markups.',
    heroBtnExplore: 'Explore Crafts',
    heroBtnCustom: 'Request Custom Order',
    heroStat1Num: '100%',
    heroStat1Label: 'Handcrafted Origin',
    heroStat2Num: '7+',
    heroStat2Label: 'Heritage Craft Hubs',
    heroStat3Num: 'Direct',
    heroStat3Label: 'Artisan Enquiries',
    zeroBrokerage: 'Zero Brokerage',
    directConnection: 'Direct Customer Connection',

    // In-page category showcase
    inpageEyebrow: 'Instant Craft Showcase',
    craftsAvailable: 'Crafts Available',
    craftAvailable: 'Craft Available',
    masterpieces: 'Masterpieces',
    inpageSubtitle: 'Showing authentic handcrafted creations directly from verified master artisan workshops',
    showFullHome: 'Show Full Homepage',
    emptyCategory: 'New crafts are currently being handcrafted in the artisan studio.',
    browseAll: 'Browse All Crafts',

    // Featured section
    masterCreations: 'Master Craft Creations',
    readyForEnquiry: 'Handmade Masterpieces Ready for Enquiry',
    featuredSubtitle: 'Each creation is individually handcrafted by certified master artisans across Rajasthan, Bihar, and Uttar Pradesh.',
    exploreCatalogue: 'Explore Complete Craft Catalogue',

    // Value Pillars
    pillar1Title: 'Authenticity Guaranteed',
    pillar1Desc: 'Each craft is made with traditional techniques—natural mineral pigments, quartz paste, handloom fibers, and organic beeswax.',
    pillar2Title: 'Direct Artisan Dialogue',
    pillar2Desc: 'Enquire directly with master craftsmen. Discuss dimensions, motifs, and timelines without middleman distortion.',
    pillar3Title: 'Custom Heritage Orders',
    pillar3Desc: 'Commission bespoke ceremonial sets, wedding gifts, family nameplates, and bespoke architectural carvings.',
    pillar4Title: 'Zero Brokerage Impact',
    pillar4Desc: '100% of agreed value reaches the artisan household directly, sustaining multi-generational craft traditions.',

    // Artisan spotlight
    livingTraditions: 'The Living Traditions',
    meetMasterArtisans: 'Meet Master Artisans Behind the Crafts',
    artisanSpotlightDesc: 'Preserving sacred techniques passed down across generations. Connect directly with their registered studios.',
    yearsMastery: 'Years Craft Mastery',
    creations: 'Creations',
    viewStudio: 'View Studio & Works',
    viewAllArtisans: 'View All Registered Artisans',

    // Join banner
    empowermentProgram: 'Artisan Empowerment Program',
    areYouArtisan: 'Are you a traditional Indian artisan?',
    joinDesc: 'Showcase your handmade crafts directly to heritage admirers across India. Receive genuine custom commissions with zero commission fees.',
    registerWorkshop: 'Register Your Workshop',

    // Explore page & filters
    filterTitle: 'Filter Crafts',
    resetAll: 'Reset All',
    sortBy: 'Sort By',
    newest: 'Newest Arrivals',
    priceAsc: 'Price: Low to High',
    priceDesc: 'Price: High to Low',
    maxBudget: 'Max Budget',
    customOnly: 'Show Customisable Crafts Only',
    originState: 'Craft Origin / State',
    allStates: 'All States',
    showProducts: 'Show Products',
    matchingResults: 'Matching Crafts',

    // Product cards & details
    verifiedArtisan: 'Verified Master Artisan',
    giTagged: 'GI Tagged',
    price: 'Price',
    directPrice: 'Direct Workshop Price',
    enquire: 'Enquire',
    enquireNow: 'Enquire with Artisan',
    whatsappChat: 'WhatsApp Artisan',
    readyToShip: 'In Stock (Ready to Ship)',
    madeToOrder: 'Made to Order',
    craftStory: 'Craft Story & Technique',
    materialsUsed: 'Materials Used',
    craftRegion: 'Origin Region',
    artisanWorkshop: 'Artisan Workshop',
    viewArtisanProfile: 'View Artisan Profile',
    sendEnquiryModalTitle: 'Send Direct Enquiry to Artisan',
    yourMessage: 'Your Message / Requirement',
    yourName: 'Your Name',
    yourPhone: 'Phone / WhatsApp Number',
    yourEmail: 'Email Address',
    targetDate: 'Required By Date (Optional)',
    submitEnquiry: 'Submit Enquiry',
    cancel: 'Cancel',
    sending: 'Sending...',
    enquirySuccess: 'Enquiry sent successfully! The artisan will contact you soon.',
    madeWithPride: 'Handcrafted with pride in India',

    // Footer
    footerTagline: '"Connecting Hands of Tradition to Hearts of the World."',
    footerDesc: 'A dedicated digital platform empowering India’s traditional master artisans through direct enquiry-based cultural commerce, preserving heritage craft genealogies.',
    verifiedArtisansPill: '100% Verified Indian Artisans',
    craftCategories: 'Craft Categories',
    platformLinks: 'Platform Links',
    contactSupport: 'Contact & Support',
    helpline: 'WhatsApp Direct Helpline',
    copyright: 'All Rights Reserved • Handcrafted in India',
  },
  hi: {
    // Brand & Navigation
    brandName: 'शिल्पसेतु',
    brandTagline: 'परंपरा से प्रेरित • भारत में हस्तनिर्मित',
    home: 'होम',
    explore: 'शिल्प खोजें',
    exploreTitle: 'पारंपरिक भारतीय हस्तशिल्प खोजें',
    artisans: 'शिल्पकार',
    customOrder: 'कस्टम शिल्प',
    about: 'हमारे बारे में',
    more: 'अन्य विकल्प',
    becomeArtisan: 'कारीगर बनें (दुकान खोलें)',
    artisanStudio: 'कारीगर स्टूडियो',
    wishlist: 'पसंदीदा',
    orders: 'पूछताछ',
    account: 'खाता',
    manageProfile: 'प्रोफ़ाइल प्रबंधित करें',
    login: 'लॉग इन',
    register: 'पंजीकरण',
    signOut: 'साइन आउट',
    signIn: 'साइन इन',
    theme: 'थीम',
    language: 'भाषा',
    light: 'लाइट',
    dark: 'डार्क',
    giTagStandards: 'सरकारी जीआई-टैग प्रमाणिकता',
    support: '24x7 कारीगर हेल्पलाइन व सहायता',
    searchPlaceholder: 'खोजें "ब्लू पॉटरी", "मधुबनी", "सिल्क", "पीतल"...',
    searchAllCrafts: 'सभी शिल्प खोजें',

    // Craft Categories
    all: 'सभी शिल्प',
    allCrafts: 'सभी शिल्प',
    bluePottery: 'ब्लू पॉटरी',
    madhubani: 'मधुबनी कला',
    handloom: 'बनारसी हथकरघा सिल्क',
    woodwork: 'काष्ठ नक्काशी शिल्प',
    brassArt: 'ढोकरा पीतल कला',
    terracotta: 'टेराकोटा मिट्टी शिल्प',
    jewellery: 'चांदी तारकशी आभूषण',
    leatherCraft: 'चमड़ा शिल्प',
    stoneCarving: 'पत्थर नक्काशी',

    // Hero Section
    heroEyebrow: 'पारंपरिक भारतीय शिल्पकारों का डिजिटल मंच',
    heroTitle1: 'परंपरा के हाथों को विश्व के',
    heroTitle2: 'हृदय से जोड़ता सेतु।',
    heroDesc: 'प्रामाणिक जयपुर ब्लू पॉटरी, मिथिला मधुबनी कला, बनारसी हैंडलूम और बस्तर ढोकरा शिल्प खोजें। बिना किसी बिचौलिए के सीधे भारत के सत्यापित शिल्पकारों से संवाद करें।',
    heroBtnExplore: 'शिल्प देखें',
    heroBtnCustom: 'कस्टम ऑर्डर दें',
    heroStat1Num: '100%',
    heroStat1Label: 'प्रामाणिक हस्तनिर्मित',
    heroStat2Num: '7+',
    heroStat2Label: 'शिल्प संकुल केंद्र',
    heroStat3Num: 'सीधा',
    heroStat3Label: 'कारीगर से संवाद',
    zeroBrokerage: 'शून्य दलाली शुल्क',
    directConnection: 'कारीगर से सीधा जुड़ाव',

    // In-page category showcase
    inpageEyebrow: 'तत्काल शिल्प प्रदर्शनी',
    craftsAvailable: 'शिल्प उपलब्ध हैं',
    craftAvailable: 'शिल्प उपलब्ध है',
    masterpieces: 'उत्कृष्ट कलाकृतियाँ',
    inpageSubtitle: 'सत्यापित शिल्पकारों की कार्यशाला से सीधे प्रामाणिक हस्तशिल्प',
    showFullHome: 'पूरा होमपेज देखें',
    emptyCategory: 'कारीगर की कार्यशाला में इस श्रेणी के नए शिल्प तैयार हो रहे हैं।',
    browseAll: 'सभी शिल्प देखें',

    // Featured section
    masterCreations: 'सिद्धहस्त शिल्पकारों की कृतियाँ',
    readyForEnquiry: 'पूछताछ व ऑर्डर के लिए तैयार अनूठी कलाकृतियाँ',
    featuredSubtitle: 'प्रत्येक रचना राजस्थान, बिहार, उत्तर प्रदेश के प्रमाणित शिल्पकारों द्वारा स्वयं अपने हाथों से तैयार की गई है।',
    exploreCatalogue: 'संपूर्ण हस्तशिल्प कैटलॉग देखें',

    // Value Pillars
    pillar1Title: '100% प्रमाणिकता की गारंटी',
    pillar1Desc: 'प्रत्येक शिल्प पारंपरिक पद्धति, प्राकृतिक खनिज रंगों, क्वार्ट्ज पेस्ट और जैविक सामग्री से निर्मित है।',
    pillar2Title: 'कारीगर से सीधा संवाद',
    pillar2Desc: 'सीधे सिद्धहस्त कारीगर से बात करें। आकार, रंग, डिज़ाइन व समय पर बिना किसी बिचौलिए के चर्चा करें।',
    pillar3Title: 'मनपसंद कस्टम शिल्प',
    pillar3Desc: 'शादी-विवाह, उपहार, नेमप्लेट या घर के लिए विशेष ऑर्डर पर शिल्प बनवाएं।',
    pillar4Title: 'शून्य कमीशन नीति',
    pillar4Desc: 'शिल्प का पूरा 100% मूल्य सीधे कारीगर के परिवार तक पहुंचता है, जिससे परंपरा जीवित रहती है।',

    // Artisan spotlight
    livingTraditions: 'जीवंत भारतीय परंपराएं',
    meetMasterArtisans: 'शिल्प के पीछे छिपे सिद्धहस्त कारीगरों से मिलें',
    artisanSpotlightDesc: 'पीढ़ियों से संजोई गई पारंपरिक कला को जीवंत रखने वाले शिल्पकारों की कार्यशाला से जुड़ें।',
    yearsMastery: 'वर्षों का शिल्प अनुभव',
    creations: 'कृतियाँ',
    viewStudio: 'स्टूडियो व कार्य देखें',
    viewAllArtisans: 'सभी पंजीकृत शिल्पकार देखें',

    // Join banner
    empowermentProgram: 'कारीगर सशक्तिकरण अभियान',
    areYouArtisan: 'क्या आप एक पारंपरिक भारतीय शिल्पकार हैं?',
    joinDesc: 'अपने हस्तशिल्प को देशभर के कलाप्रेमियों तक पहुंचाएं। बिना किसी कमीशन के सीधे ऑर्डर और पूछताछ प्राप्त करें।',
    registerWorkshop: 'अपनी कार्यशाला पंजीकृत करें',

    // Explore page & filters
    filterTitle: 'शिल्प फ़िल्टर',
    resetAll: 'सभी रीसेट करें',
    sortBy: 'क्रमबद्ध करें',
    newest: 'नवीनतम शिल्प',
    priceAsc: 'मूल्य: कम से अधिक',
    priceDesc: 'मूल्य: अधिक से कम',
    maxBudget: 'अधिकतम बजट',
    customOnly: 'केवल कस्टमाइज़ होने वाले शिल्प',
    originState: 'शिल्प उत्पत्ति / राज्य',
    allStates: 'सभी राज्य',
    showProducts: 'शिल्प देखें',
    matchingResults: 'उपलब्ध शिल्प',

    // Product cards & details
    verifiedArtisan: 'प्रमाणित शिल्पकार',
    giTagged: 'सरकारी जीआई टैग',
    price: 'मूल्य',
    directPrice: 'सीधा कारीगर मूल्य',
    enquire: 'पूछताछ करें',
    enquireNow: 'शिल्पकार से पूछताछ करें',
    whatsappChat: 'व्हाट्सएप पर बात करें',
    readyToShip: 'उपलब्ध (तुरंत प्रेषण)',
    madeToOrder: 'ऑर्डर पर निर्मित',
    craftStory: 'शिल्प कथा व निर्माण विधि',
    materialsUsed: 'प्रयुक्त सामग्री',
    craftRegion: 'उत्पत्ति क्षेत्र',
    artisanWorkshop: 'कारीगर कार्यशाला',
    viewArtisanProfile: 'कारीगर प्रोफाइल देखें',
    sendEnquiryModalTitle: 'शिल्पकार को सीधी पूछताछ भेजें',
    yourMessage: 'आपका संदेश या विशेष आवश्यकता',
    yourName: 'आपका नाम',
    yourPhone: 'फोन / व्हाट्सएप नंबर',
    yourEmail: 'ईमेल पता',
    targetDate: 'आवश्यकता की तिथि (वैकल्पिक)',
    submitEnquiry: 'पूछताछ भेजें',
    cancel: 'रद्द करें',
    sending: 'भेजा जा रहा है...',
    enquirySuccess: 'पूछताछ सफलतापूर्वक भेज दी गई! शिल्पकार आपसे शीघ्र संपर्क करेंगे।',
    madeWithPride: 'भारत में हस्तनिर्मित',

    // Footer
    footerTagline: '"परंपरा के हाथों को विश्व के हृदय से जोड़ता सेतु।"',
    footerDesc: 'भारत के पारंपरिक शिल्पकारों को सीधे संवाद व सांस्कृतिक वाणिज्य से सशक्त बनाने का समर्पित मंच।',
    verifiedArtisansPill: '100% प्रमाणित भारतीय शिल्पकार',
    craftCategories: 'शिल्प श्रेणियां',
    platformLinks: 'मंच के लिंक',
    contactSupport: 'संपर्क व सहायता',
    helpline: 'व्हाट्सएप सीधी हेल्पलाइन',
    copyright: 'सर्वाधिकार सुरक्षित • भारत में गर्व से निर्मित',
  },
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguageState] = useState(() => {
    return localStorage.getItem('shilpsetu_lang') || 'en';
  });

  useEffect(() => {
    document.documentElement.setAttribute('lang', language);
    localStorage.setItem('shilpsetu_lang', language);
  }, [language]);

  const setLanguage = (lang) => {
    if (lang === 'en' || lang === 'hi') {
      setLanguageState(lang);
    }
  };

  const toggleLanguage = () => {
    setLanguageState((prev) => (prev === 'en' ? 'hi' : 'en'));
  };

  const t = (key) => {
    return TRANSLATIONS[language]?.[key] || TRANSLATIONS.en[key] || key;
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        toggleLanguage,
        isHindi: language === 'hi',
        t,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
