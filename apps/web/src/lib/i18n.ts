export interface UILabels {
  appName: string;
  tagline: string;
  startListening: string;
  stopListening: string;
  holdToTalk: string;
  releaseToSend: string;
  thinking: string;
  typeMessage: string;
  send: string;
  stopSpeaking: string;
  language: string;
  logout: string;
  login: string;
  register: string;
  email: string;
  password: string;
  displayName: string;
  noAccount: string;
  haveAccount: string;
  welcome: string;
  continuousMode: string;
  pushToTalk: string;
  transliterationHint: string;
  errorOccurred: string;
  connecting: string;
  connected: string;
  disconnected: string;
}

export const LABELS: Record<string, UILabels> = {
  en: {
    appName: "JARVIS 2.0",
    tagline: "Your AI Voice Assistant",
    startListening: "Start Listening",
    stopListening: "Stop Listening",
    holdToTalk: "Hold to Talk",
    releaseToSend: "Release to Send",
    thinking: "Thinking...",
    typeMessage: "Type a message...",
    send: "Send",
    stopSpeaking: "Stop Speaking",
    language: "Language",
    logout: "Logout",
    login: "Login",
    register: "Register",
    email: "Email",
    password: "Password",
    displayName: "Display Name (optional)",
    noAccount: "Don't have an account? Register",
    haveAccount: "Already have an account? Login",
    welcome: "Welcome back",
    continuousMode: "Continuous",
    pushToTalk: "Push-to-Talk",
    transliterationHint: "",
    errorOccurred: "An error occurred",
    connecting: "Connecting...",
    connected: "Connected",
    disconnected: "Disconnected",
  },
  ne: {
    appName: "JARVIS २.०",
    tagline: "तपाईंको AI भ्वाइस सहायक",
    startListening: "सुन्न सुरु गर्नुहोस्",
    stopListening: "सुन्न बन्द गर्नुहोस्",
    holdToTalk: "कुराकानी गर्न थिच्नुहोस्",
    releaseToSend: "पठाउन छाड्नुहोस्",
    thinking: "सोच्दै...",
    typeMessage: "सन्देश टाइप गर्नुहोस्...",
    send: "पठाउनुहोस्",
    stopSpeaking: "बोल्न बन्द गर्नुहोस्",
    language: "भाषा",
    logout: "बाहिर निस्कनुहोस्",
    login: "लग इन",
    register: "दर्ता गर्नुहोस्",
    email: "इमेल",
    password: "पासवर्ड",
    displayName: "प्रदर्शन नाम (वैकल्पिक)",
    noAccount: "खाता छैन? दर्ता गर्नुहोस्",
    haveAccount: "पहिले नै खाता छ? लग इन गर्नुहोस्",
    welcome: "स्वागत छ",
    continuousMode: "निरन्तर",
    pushToTalk: "थिचेर कुराकानी",
    transliterationHint: "Roman Nepali टाइप गर्न सक्नुहुन्छ: 'k cha' = के छ",
    errorOccurred: "त्रुटि भयो",
    connecting: "जोड्दै...",
    connected: "जोडिएको छ",
    disconnected: "विच्छेद भयो",
  },
  hi: {
    appName: "JARVIS २.०",
    tagline: "आपका AI वॉयस असिस्टेंट",
    startListening: "सुनना शुरू करें",
    stopListening: "सुनना बंद करें",
    holdToTalk: "बात करने के लिए दबाएं",
    releaseToSend: "भेजने के लिए छोड़ें",
    thinking: "सोच रहा हूँ...",
    typeMessage: "संदेश टाइप करें...",
    send: "भेजें",
    stopSpeaking: "बोलना बंद करें",
    language: "भाषा",
    logout: "लॉग आउट",
    login: "लॉग इन",
    register: "रजिस्टर करें",
    email: "ईमेल",
    password: "पासवर्ड",
    displayName: "प्रदर्शन नाम (वैकल्पिक)",
    noAccount: "खाता नहीं है? रजिस्टर करें",
    haveAccount: "पहले से खाता है? लॉग इन करें",
    welcome: "वापसी पर स्वागत है",
    continuousMode: "निरंतर",
    pushToTalk: "दबाकर बोलें",
    transliterationHint: "Hinglish में टाइप करें: 'kya hal hai' = क्या हाल है",
    errorOccurred: "कोई त्रुटि हुई",
    connecting: "कनेक्ट हो रहा है...",
    connected: "कनेक्टेड",
    disconnected: "डिसकनेक्टेड",
  },
  bn: {
    appName: "JARVIS ২.০",
    tagline: "আপনার AI ভয়েস সহকারী",
    startListening: "শোনা শুরু করুন",
    stopListening: "শোনা বন্ধ করুন",
    holdToTalk: "কথা বলতে ধরে রাখুন",
    releaseToSend: "পাঠাতে ছেড়ে দিন",
    thinking: "ভাবছি...",
    typeMessage: "বার্তা টাইপ করুন...",
    send: "পাঠান",
    stopSpeaking: "কথা বলা বন্ধ করুন",
    language: "ভাষা",
    logout: "লগআউট",
    login: "লগ ইন",
    register: "নিবন্ধন করুন",
    email: "ইমেইল",
    password: "পাসওয়ার্ড",
    displayName: "প্রদর্শন নাম (ঐচ্ছিক)",
    noAccount: "অ্যাকাউন্ট নেই? নিবন্ধন করুন",
    haveAccount: "ইতিমধ্যে অ্যাকাউন্ট আছে? লগ ইন করুন",
    welcome: "স্বাগতম",
    continuousMode: "অব্যাহত",
    pushToTalk: "চেপে কথা বলুন",
    transliterationHint: "Banglish-এ টাইপ করুন: 'kemon acho' = কেমন আছো",
    errorOccurred: "একটি ত্রুটি ঘটেছে",
    connecting: "সংযুক্ত হচ্ছে...",
    connected: "সংযুক্ত",
    disconnected: "সংযোগ বিচ্ছিন্ন",
  },
  es: {
    appName: "JARVIS 2.0",
    tagline: "Tu Asistente de Voz con IA",
    startListening: "Empezar a escuchar",
    stopListening: "Dejar de escuchar",
    holdToTalk: "Mantener para hablar",
    releaseToSend: "Soltar para enviar",
    thinking: "Pensando...",
    typeMessage: "Escribe un mensaje...",
    send: "Enviar",
    stopSpeaking: "Dejar de hablar",
    language: "Idioma",
    logout: "Cerrar sesión",
    login: "Iniciar sesión",
    register: "Registrarse",
    email: "Correo electrónico",
    password: "Contraseña",
    displayName: "Nombre para mostrar (opcional)",
    noAccount: "¿No tienes cuenta? Regístrate",
    haveAccount: "¿Ya tienes cuenta? Inicia sesión",
    welcome: "Bienvenido de nuevo",
    continuousMode: "Continuo",
    pushToTalk: "Pulsar para hablar",
    transliterationHint: "",
    errorOccurred: "Ocurrió un error",
    connecting: "Conectando...",
    connected: "Conectado",
    disconnected: "Desconectado",
  },
};

export const BCP47_MAP: Record<string, string> = {
  en: "en-US",
  ne: "ne-NP",
  hi: "hi-IN",
  bn: "bn-BD",
  es: "es-ES",
};

export const SUPPORTED_LANGUAGES = [
  { code: "en", name: "English", native: "English" },
  { code: "ne", name: "Nepali", native: "नेपाली" },
  { code: "hi", name: "Hindi", native: "हिन्दी" },
  { code: "bn", name: "Bengali", native: "বাংলা" },
  { code: "es", name: "Spanish", native: "Español" },
];

export function getLabels(lang: string): UILabels {
  return LABELS[lang] || LABELS["en"];
}

export function getBcp47(lang: string): string {
  return BCP47_MAP[lang] || "en-US";
}
