import React, { useState, useEffect, useMemo, useCallback, useReducer, useRef } from 'react';
import { 
  Copy, 
  Video, 
  Zap, 
  Camera, 
  Mic, 
  Play, 
  Layers, 
  Sparkles, 
  Aperture,
  Music,
  Ghost,
  Box,
  Smile,
  Loader2,
  Wand2,
  AlertCircle,
  ChevronDown,
  ChevronRight,
  Clock,
  TrendingUp,
  MessageSquare,
  CheckCircle2,
  Film,
  Baby,
  Hammer,
  Plus,
  Minus,
  Cat,
  Image as ImageIcon,
  ArrowRight,
  ShieldCheck,
  X,
  RotateCw,
  Settings,
  Sliders,
  History,
  Star,
  Download,
  Upload,
  Users,
  Mic as MicIcon,
  Trophy,
  TrendingUp as TrendingIcon,
  BarChart,
  Moon,
  Sun,
  WifiOff,
  Award,
  Target
} from 'lucide-react';

// --- Types & Interfaces ---

type ModelType = 'Veo3' | 'Sora2';

interface PromptTemplate {
  id: string;
  name: string;
  subScenario: string; 
  modelPreference: ModelType | 'Both';
  description: string;
  structure: {
    subject: string;
    action: string;
    scene: string;
    visualStyle: string;
    camera: string;
    lighting: string;
    audio?: string;
    dialogue?: string;
    twist?: string;
    hook?: string;
  };
}

interface TemplateCategory {
  id: string;
  title: string;
  icon: any;
  templates: PromptTemplate[];
}

interface GeneratedPrompt {
  id: string;
  prompt: string;
  model: ModelType;
  timestamp: number;
  category?: string;
  viralScore?: number;
  favorite?: boolean;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: any;
  unlocked: boolean;
  progress?: number;
  maxProgress?: number;
}

// --- CONSTANTS ---

const REALISM_MANDATE = `
  STRICT REALISM MANDATE:
  1. All outputs must be PHOTOREALISTIC and GROUNDED IN PHYSICS.
  2. REJECT high-fantasy, magic spells, or cartoon physics.
  3. If the input is abstract, re-interpret it realistically.
  4. Focus on sensory details: textures, imperfections, natural lighting.
`;

const COPYRIGHT_MANDATE = `
  STRICT COPYRIGHT & SAFETY PROTOCOL:
  1. NO THIRD-PARTY IP: No celebrities, musicians, or trademarked characters.
  2. NO BRANDS: Do not use real brand names.
  3. USE GENERIC ARCHETYPES: Transform trademarked concepts into generic equivalents.
  4. ORIGINALITY: Create original visual content safe for monetization.
`;

const SYSTEM_PROMPT = `You are a viral content strategist for Facebook Reels. 
Keep responses concise, focused, and under 500 tokens. 
Generate only the JSON requested, no additional commentary.`;

// --- ACHIEVEMENTS ---
const ACHIEVEMENTS: Achievement[] = [
  { id: 'first_prompt', title: 'First Generation', description: 'Generate your first video prompt', icon: Film, unlocked: false },
  { id: 'viral_master', title: 'Viral Sensation', description: 'Get a viral score of 9+', icon: Trophy, unlocked: false },
  { id: 'prolific', title: 'Prolific Creator', description: 'Generate 100 prompts', icon: BarChart, unlocked: false, progress: 0, maxProgress: 100 },
  { id: 'master_strategist', title: 'Master Strategist', description: 'Use all template categories', icon: Target, unlocked: false },
  { id: 'perfectionist', title: 'Perfectionist', description: 'Apply 10 auto-fixes', icon: Hammer, unlocked: false, progress: 0, maxProgress: 10 },
  { id: 'team_player', title: 'Team Player', description: 'Export/import 5 templates', icon: Users, unlocked: false, progress: 0, maxProgress: 5 }
];

// --- VIRAL SCORE PREDICTOR ---
const predictViralScore = (prompt: string): number => {
  if (!prompt) return 0;
  
  const features = {
    hasHook: /hook|0-2s|extreme close/i.test(prompt),
    hasTwist: /suddenly|twist|reveal|actually/i.test(prompt),
    hasAudio: /sound design|audio|sfx|dialogue/i.test(prompt),
    hasCamera: /camera|dolly|tracking|zoom|pov/i.test(prompt),
    hasLighting: /lighting|golden hour|neon|chiaroscuro/i.test(prompt),
    length: prompt.length,
    hasNumbers: /\d+[sk]|fps|aspect/i.test(prompt)
  };
  
  const score = 
    (features.hasHook ? 2 : 0) +
    (features.hasTwist ? 2 : 0) +
    (features.hasAudio ? 1.5 : 0) +
    (features.hasCamera ? 1.5 : 0) +
    (features.hasLighting ? 1 : 0) +
    (features.hasNumbers ? 1 : 0) +
    (prompt.length > 200 ? 1 : 0);
    
  return Math.min(10, Math.round(score * 10) / 10);
};

// --- Data: Categorized Templates ---
const VIRAL_CATEGORIES: TemplateCategory[] = [
  {
    id: 'cat_visual',
    title: '1. Visual & Conceptual (Non-Human)',
    icon: Box,
    templates: [
      {
        id: 'scale_reveal',
        name: 'Extreme Scale Reveal',
        subScenario: 'Tiny vs Massive Zoom-out',
        modelPreference: 'Sora2',
        description: 'Curiosity loop: Transitions from micro to macro scale.',
        structure: {
          hook: 'Extreme macro texture of rugged grey terrain',
          subject: 'A sleeping mythical reptile (generic dragon design)',
          action: 'Camera zooms out rapidly to reveal the creature is perched on a skyscraper',
          scene: 'Modern metropolis at sunset',
          visualStyle: 'Hyper-realistic, drone shot transition',
          camera: 'Continuous rapid zoom out (Powers of Ten style)',
          lighting: 'Golden hour hitting the scales',
          twist: 'The skyscraper is actually a Lego model in a child\'s bedroom'
        }
      },
      {
        id: 'satisfying_restoration',
        name: 'Oddly Satisfying Restoration',
        subScenario: 'Before/After Transformation',
        modelPreference: 'Veo3',
        description: 'Dopamine hit: Cleaning or fixing a vintage object.',
        structure: {
          hook: 'A completely mud-encrusted vintage object',
          subject: 'An antique golden pocket watch',
          action: 'A high-pressure laser cleaning beam stripping away rust in seconds',
          scene: 'Dark workbench with focused spot lighting',
          visualStyle: 'Macro photography, high contrast, 4k detail',
          camera: 'Static macro shot, focus shifting as layers peel',
          lighting: 'Dramatic rim lighting to highlight flying dust particles',
          audio: 'Loud satisfying crackle of rust flaking, laser hum',
          twist: 'The watch face is counting backwards'
        }
      },
      {
        id: 'mini_world',
        name: 'Miniature World',
        subScenario: 'Tiny Cities / Micro Cooking',
        modelPreference: 'Veo3',
        description: 'Physics showcase: Tiny chef cooking on a coin.',
        structure: {
          hook: 'Extreme close up of a water droplet',
          subject: 'A tiny chef no larger than a coin',
          action: 'Searing a microscopic steak on a heated penny',
          scene: 'A kitchen counter that looks like a vast landscape',
          visualStyle: 'Macro cinematography, shallow depth of field (bokeh)',
          camera: 'Slow motion, rack focus from the steak to the chef',
          lighting: 'Warm tungsten kitchen light',
          audio: 'Sizzle of the steak (ASMR style), clinking of tiny metal tools',
          twist: 'A regular sized hand comes down to grab the penny'
        }
      }
    ]
  },
  {
    id: 'cat_comedy',
    title: '2. Recurring Character Skits',
    icon: Smile,
    templates: [
      {
        id: 'literal_thinker',
        name: 'The Literal Thinker',
        subScenario: 'Misunderstanding Idioms',
        modelPreference: 'Veo3',
        description: 'Relatable comedy based on taking instructions too literally.',
        structure: {
          hook: 'A nervous employee staring at a "Fire Door" sign',
          subject: 'Office worker, 30s, messy hair',
          action: 'Holding a flamethrower aimed at the door',
          scene: 'Generic beige office hallway',
          visualStyle: 'The Office style mockumentary, handheld zoom',
          camera: 'Shaky handheld, snap zoom on face',
          lighting: 'Fluorescent office strip lighting',
          audio: 'Office hum, click of a lighter, gas hiss',
          dialogue: 'It says "Fire Door". I am just following instructions.',
          twist: 'The boss gives a thumbs up in the background'
        }
      },
      {
        id: 'overthinker',
        name: 'The Overthinker',
        subScenario: 'Paralysis by Analysis',
        modelPreference: 'Veo3',
        description: 'Internal monologue visualised. High relatability.',
        structure: {
          hook: 'Split screen: Calm face vs Chaos brain',
          subject: 'A young woman ordering coffee',
          action: 'Staring blankly at the barista while mathematical equations float around her head',
          scene: 'Hipster coffee shop line',
          visualStyle: 'Cinematic realism mixed with HUD graphics overlay',
          camera: 'Slow dolly in on the sweating forehead',
          lighting: 'Natural cafe light vs red alarm lighting in the "brain" shots',
          audio: 'Heartbeat thumping, dial-up internet sound, barista asking "Hello?"',
          dialogue: 'Oat... almond... soy... cow... what if the cow was sad?',
          twist: 'She orders water'
        }
      }
    ]
  },
  {
    id: 'cat_surreal',
    title: '3. Time-Travel & Morphs',
    icon: Clock,
    templates: [
      {
        id: 'time_morph',
        name: 'Time Travel Street',
        subScenario: 'Past vs Present Street View',
        modelPreference: 'Sora2',
        description: 'Nostalgia driver: Seamlessly morphing eras.',
        structure: {
          hook: 'Split screen effect showing 1920 vs 2050',
          subject: 'Pedestrians walking across a crosswalk',
          action: 'Morphing from vintage suits to futuristic cyber-wear mid-step',
          scene: 'Times Square, NYC',
          visualStyle: 'Seamless transition from sepia film grain to neon cyberpunk',
          camera: 'Steady dolly shot moving alongside the walkers',
          lighting: 'Transition from flat daylight to neon night',
          twist: 'A horse and carriage flies away in the future section'
        }
      }
    ]
  },
  {
    id: 'cat_fooh',
    title: '4. FOOH Visual Illusions',
    icon: Ghost,
    templates: [
      {
        id: 'fooh_illusion',
        name: 'Giant Inflatable',
        subScenario: 'Giant Objects in Cities',
        modelPreference: 'Sora2',
        description: '"Is this real?" factor. CGI mixed with phone footage.',
        structure: {
          hook: 'Pedestrians pointing up at a landmark',
          subject: 'A giant inflatable cat taking a nap',
          action: 'Slowly inflating and breathing, tail knocking over a street lamp',
          scene: 'The top of Big Ben in London, overcast day',
          visualStyle: 'Amateur phone footage, vertical video, slight compression artifacts for realism',
          camera: 'Shaky handheld from street level looking up',
          lighting: 'Overcast, flat natural lighting',
          twist: 'The cat bats at a passing real helicopter',
          audio: 'Street noise, wind, people gasping (Ambient only)'
        }
      }
    ]
  },
  {
    id: 'cat_cctv',
    title: '5. CCTV / Found Footage',
    icon: Camera,
    templates: [
      {
        id: 'cctv_surprise',
        name: 'Wholesome Twist',
        subScenario: 'Unexpected Kindness',
        modelPreference: 'Sora2',
        description: 'Authentic feel. Comment-driven ("Faith in humanity restored").',
        structure: {
          hook: 'Grainy night-vision security camera footage with timestamp',
          subject: 'A hooded figure sneaking onto a porch',
          action: 'Carefully fixing a package that the wind blew over',
          scene: 'Suburban front porch at 3 AM',
          visualStyle: 'Security camera overlay, fisheye lens, monochrome night vision',
          camera: 'Static high angle (CCTV perspective)',
          lighting: 'Infrared night vision mode',
          twist: 'The figure waters the plants before sneaking away'
        }
      }
    ]
  },
  {
    id: 'cat_pov',
    title: '6. Hyper-Specific POV',
    icon: Aperture,
    templates: [
      {
        id: 'pov_frustration',
        name: 'Relatable Frustration',
        subScenario: 'Everyday Struggle',
        modelPreference: 'Veo3',
        description: 'Universal relatability. High retention.',
        structure: {
          hook: 'POV shot of a hand holding a USB cable',
          subject: 'A hand trying to plug in a USB-A cable',
          action: 'Flipping it over, trying, flipping it back, trying, flipping it again',
          scene: 'Dark bedroom behind a computer tower',
          visualStyle: 'GoPro POV, slight grain, flashlight lighting',
          camera: 'Frantic, shaky movement following the hand',
          lighting: 'Single harsh flashlight beam in darkness',
          audio: 'Scraping of metal on metal, frustrated sigh',
          twist: 'The camera zooms out to show the port is HDMI'
        }
      }
    ]
  },
  {
    id: 'cat_baby',
    title: '7. Viral Baby (Emotional Appeal)',
    icon: Baby,
    templates: [
      {
        id: 'baby_genius',
        name: 'The Unexpected Genius',
        subScenario: 'Smart/Problem-Solving',
        modelPreference: 'Veo3',
        description: 'Humor/Awe driver. Baby doing something surprisingly adult or smart.',
        structure: {
          hook: 'A baby staring intensely at a complex puzzle',
          subject: 'A toddler in a onesie, serious expression',
          action: 'Calmly solving a Rubik\'s cube in seconds with fluid hand motions',
          scene: 'Messy living room play area',
          visualStyle: 'Documentary handheld, warm tones, high realism',
          camera: 'Eye-level with the baby, slight zoom in on hands',
          lighting: 'Soft afternoon window light',
          audio: 'Baby babbling softly, click-clack of the cube turning',
          twist: 'The baby throws the solved cube and claps for milk'
        }
      },
      {
        id: 'baby_bonding',
        name: 'Wholesome Bonding',
        subScenario: 'Baby vs Pet/Parent',
        modelPreference: 'Veo3',
        description: 'Pure emotion/oxytocin driver. High shareability.',
        structure: {
          hook: 'Close up of a giant dog nose sniffing a tiny hand',
          subject: 'A sleeping newborn and a gentle Great Dane',
          action: 'The dog carefully places a blanket over the baby with its snout',
          scene: 'Cozy bedroom with soft textures',
          visualStyle: 'Soft focus, dreamy, pastel color palette',
          camera: 'Static tripod shot, very slow push in',
          lighting: 'Golden hour backlight, rim lighting on fur',
          audio: 'Soft breathing, gentle dog whimper, lullaby hum',
          twist: 'The baby smiles in their sleep'
        }
      }
    ]
  },
  {
    id: 'cat_pets',
    title: '8. Pet Content',
    icon: Smile,
    templates: [
      {
        id: 'corp_pet',
        name: 'The Corporate Pet',
        subScenario: 'Human-like Behavior',
        modelPreference: 'Veo3',
        description: 'Workplace humor + Cute Animals. Viral gold.',
        structure: {
          hook: 'Close up of furry paws adjusting a tie',
          subject: 'A golden retriever sitting upright at a small café table, wearing thick-rimmed glasses',
          action: 'Paws frantically typing on a silver laptop, looking stressed at a smartwatch',
          scene: 'Busy cyberpunk noodle shop converted to a coworking space',
          visualStyle: 'Cinematic realism, high fidelity textures, 9:16 vertical crop',
          camera: 'Handheld, shaky cam style, slight zoom-in on face',
          lighting: 'Natural window light mixed with neon sign reflection',
          audio: 'Loud clacking of keyboard keys, ambient café chatter, espresso machine hissing',
          dialogue: 'I cannot believe this deadline.',
          twist: 'The dog sighs deeply like a human'
        }
      }
    ]
  },
  {
    id: 'cat_asmr',
    title: '9. ASMR / Satisfying',
    icon: Music,
    templates: [
      {
        id: 'asmr_peel',
        name: 'Texture Peel',
        subScenario: 'Material Separation',
        modelPreference: 'Veo3',
        description: 'High retention due to audio-visual sync.',
        structure: {
          hook: 'A sharp blade lifting the corner of a holographic foil',
          subject: 'A pristine matte black smartphone box',
          action: 'Slowly peeling the protective plastic film in one continuous motion',
          scene: 'Minimalist white studio void',
          visualStyle: 'Extreme close-up, shallow depth of field',
          camera: 'Slow tracking shot following the peel',
          lighting: 'Softbox studio lighting reflecting on the plastic',
          audio: 'Binaural amplified crinkling and sticky adhesive sound (ASMR)',
          twist: 'Under the plastic is another layer of plastic'
        }
      }
    ]
  },
  {
    id: 'cat_wild_animal',
    title: '10. Wild Animal (Nature Beauty)',
    icon: Cat,
    templates: [
      {
        id: 'majestic_encounter',
        name: 'Majestic Encounter',
        subScenario: 'Slow Motion & Atmosphere',
        modelPreference: 'Veo3',
        description: 'Awe-inspiring nature moment. Focus on texture and environment.',
        structure: {
          hook: 'Extreme close-up of an eye reflecting a snowy forest',
          subject: 'A large, silver timber wolf',
          action: 'Turning its head slowly to look directly into the camera lens, breath visible in the cold air',
          scene: 'Deep, silent winter forest with falling snow',
          visualStyle: 'National Geographic style, 8k resolution, high dynamic range',
          camera: 'Steady, slow-motion tracking shot at eye level',
          lighting: 'Diffused overcast light, soft blue tones',
          audio: 'Howling wind, crunching snow under paws, deep low growl/breathing',
          twist: 'The wolf is actually protecting a tiny, shivering kitten'
        }
      },
      {
        id: 'unlikely_friendship',
        name: 'Unlikely Friendship',
        subScenario: 'Inter-species Interaction',
        modelPreference: 'Sora2',
        description: 'Heartwarming and viral. Unexpected bond between species.',
        structure: {
          hook: 'A small rabbit freezing in fear',
          subject: 'A gentle brown bear and a white rabbit',
          action: 'The bear nudges a large, red apple towards the rabbit with its nose',
          scene: 'Sun-dappled forest clearing with wildflowers',
          visualStyle: 'Disney-esque realism, vibrant colors, soft focus background',
          camera: 'Medium shot capturing both animals in frame',
          lighting: 'Warm, golden hour sunlight filtering through trees',
          twist: 'The rabbit takes a bite and the bear mimics a happy wiggle',
          audio: 'Birds chirping, rustling leaves, crunch of the apple'
        }
      }
    ]
  }
];

// --- Custom Hooks ---

// Local Storage Hook
const useLocalStorage = <T,>(key: string, initialValue: T): [T, (value: T) => void] => {
  const [stored, setStored] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error('LocalStorage error:', error);
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(stored));
    } catch (error) {
      console.error('LocalStorage save error:', error);
    }
  }, [key, stored]);

  return [stored, setStored];
};

// IndexedDB Hook
const getDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('ViralReelDB', 1);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains('prompts')) {
        db.createObjectStore('prompts', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('templates')) {
        db.createObjectStore('templates', { keyPath: 'id' });
      }
    };
  });
};

const useIndexedDB = () => {
  const dbPromiseRef = useRef<Promise<IDBDatabase> | null>(null);

  const initDB = () => {
    if (!dbPromiseRef.current) {
      dbPromiseRef.current = getDB();
    }
    return dbPromiseRef.current;
  };

  const savePrompt = useCallback(async (prompt: GeneratedPrompt) => {
    try {
      const db = await initDB();
      return new Promise<void>((resolve, reject) => {
        const tx = db.transaction('prompts', 'readwrite');
        const store = tx.objectStore('prompts');
        const request = store.put(prompt);
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
      });
    } catch (e) {
      console.error('IndexedDB save error:', e);
    }
  }, []);

  const getPrompts = useCallback(async (): Promise<GeneratedPrompt[]> => {
    try {
      const db = await initDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction('prompts', 'readonly');
        const store = tx.objectStore('prompts');
        const request = store.getAll();
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
    } catch (e) {
      console.error('IndexedDB get error:', e);
      return [];
    }
  }, []);

  return { savePrompt, getPrompts };
};

// Web Vitals Tracking
const useWebVitals = () => {
  useEffect(() => {
    if ('performance' in window) {
      const observer = new PerformanceObserver((list) => {
        list.getEntries().forEach((entry) => {
          if (entry.entryType === 'largest-contentful-paint') {
            console.log('LCP:', entry.startTime);
          }
          if (entry.entryType === 'first-input') {
            const fidEntry = entry as PerformanceEventTiming;
            console.log('FID:', fidEntry.processingStart - fidEntry.startTime);
          }
          if (entry.entryType === 'layout-shift') {
            console.log('CLS:', (entry as any).value);
          }
        });
      });
      
      observer.observe({ entryTypes: ['largest-contentful-paint', 'first-input', 'layout-shift'] });
      return () => observer.disconnect();
    }
  }, []);
};

// Keyboard Shortcuts Hook
const useKeyboardShortcuts = (handlers: {
  onGenerate?: () => void;
  onCopy?: () => void;
  onEnhance?: () => void;
}) => {
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 'Enter' && handlers.onGenerate) {
        e.preventDefault();
        handlers.onGenerate();
      }
      if (e.ctrlKey && e.key === 'c' && handlers.onCopy && 
          !(e.target instanceof HTMLTextAreaElement) && 
          !(e.target instanceof HTMLInputElement)) {
        e.preventDefault();
        handlers.onCopy();
      }
      if (e.ctrlKey && e.key === 'e' && handlers.onEnhance) {
        e.preventDefault();
        handlers.onEnhance();
      }
    };
    
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [handlers]);
};

// Offline Status Hook
const useOfflineStatus = () => {
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOffline;
};

// --- Components ---

// Gradient Border Card
const GradientCard = ({ children, className = '' }: any) => (
  <div className="gradient-border p-[2px] rounded-xl">
    <div className={`bg-slate-900 rounded-xl p-5 ${className}`}>
      {children}
    </div>
  </div>
);

// Character Counter
const CharacterCounter = ({ text, max = 2000 }: { text: string; max?: number }) => (
  <div className={`text-[10px] ${text.length > max ? 'text-red-400' : 'text-slate-500'} transition-colors`}>
    {text.length}/{max}
  </div>
);

// Button Component
const Button = ({ onClick, children, variant = 'primary', className = '', disabled = false, title = '' }: any) => {
  const baseStyle = "px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center gap-2 text-sm shadow-sm disabled:opacity-50 disabled:cursor-not-allowed";
  const variants = {
    primary: "bg-blue-600 hover:bg-blue-500 text-white shadow-blue-500/20",
    secondary: "bg-slate-700 hover:bg-slate-600 text-slate-200 border border-slate-600",
    accent: "bg-purple-600 hover:bg-purple-500 text-white shadow-purple-500/20",
    ghost: "bg-transparent hover:bg-slate-800 text-slate-400 hover:text-white",
    magic: "bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white shadow-orange-500/20",
    enhance: "bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-500/20",
    outline: "border border-blue-500/30 hover:bg-blue-500/10 text-blue-400 hover:text-blue-300",
    audit: "bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white shadow-pink-500/20",
    social: "bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white shadow-blue-500/20",
    extend: "bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white shadow-indigo-500/20",
    fix: "bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white shadow-emerald-500/20",
    regenerate: "bg-slate-800 hover:bg-slate-700 text-amber-400 border border-amber-500/30 shadow-amber-500/10",
    free: "bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-500 hover:to-cyan-500 text-white shadow-cyan-500/20"
  };
  return (
    <button 
      onClick={onClick} 
      disabled={disabled} 
      title={title} 
      className={`${baseStyle} ${variants[variant as keyof typeof variants] || variants.primary} ${className}`}
    >
      {children}
    </button>
  );
};

// Card Component
const Card = ({ title, icon: Icon, children, className = '', headerAction }: any) => (
  <div className={`bg-slate-900 border border-slate-800 rounded-xl p-5 ${className}`}>
    {(title || headerAction) && (
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 text-slate-400 font-semibold uppercase tracking-wider text-xs">
          {Icon && <Icon size={14} className="text-blue-400" />}
          {title}
        </div>
        {headerAction}
      </div>
    )}
    {children}
  </div>
);

// TextArea Component
const TextArea = ({ label, value, onChange, placeholder, rows = 2, tip, icon: Icon, onMagicClick, magicLoading, maxLength = 500 }: any) => (
  <div className="mb-4 group">
    <div className="flex justify-between items-end mb-1.5">
      <label className="text-xs font-semibold text-slate-300 uppercase flex items-center gap-1.5">
        {Icon && <Icon size={12} className="text-slate-500 group-focus-within:text-blue-400 transition-colors" />}
        {label}
      </label>
      <div className="flex items-center gap-2">
        {tip && <span className="text-[10px] text-slate-500 group-focus-within:text-blue-400 italic transition-colors">{tip}</span>}
        {onMagicClick && (
           <button 
             onClick={onMagicClick}
             disabled={magicLoading}
             className="text-[10px] bg-slate-800 hover:bg-slate-700 text-amber-400 px-2 py-0.5 rounded flex items-center gap-1 transition-colors border border-transparent hover:border-amber-500/30"
             title="Generate with AI"
           >
             {magicLoading ? <Loader2 size={10} className="animate-spin" /> : <Sparkles size={10} />}
             AI Suggest
           </button>
        )}
      </div>
    </div>
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value.slice(0, maxLength))}
      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all placeholder:text-slate-700 resize-none"
      placeholder={placeholder}
      rows={rows}
      maxLength={maxLength}
    />
    <CharacterCounter text={value} max={maxLength} />
  </div>
);

// Achievement Badge Component
const AchievementBadge = ({ achievement }: { achievement: Achievement }) => (
  <div className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${
    achievement.unlocked 
      ? 'bg-gradient-to-r from-yellow-500/20 to-amber-500/20 border-yellow-500/50' 
      : 'bg-slate-800/50 border-slate-700 opacity-50'
  }`}>
    <div className={`p-2 rounded-lg ${
      achievement.unlocked ? 'bg-yellow-500/30' : 'bg-slate-700'
    }`}>
      <achievement.icon size={16} className={achievement.unlocked ? 'text-yellow-400' : 'text-slate-400'} />
    </div>
    <div className="flex-1">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-bold text-white">{achievement.title}</h4>
        {achievement.unlocked && <Trophy size={12} className="text-yellow-400" />}
      </div>
      <p className="text-[10px] text-slate-400">{achievement.description}</p>
      {achievement.progress !== undefined && achievement.maxProgress && (
        <div className="mt-1 w-full h-1 bg-slate-700 rounded-full overflow-hidden">
          <div 
            className="h-full bg-yellow-500 transition-all duration-300"
            style={{ width: `${(achievement.progress / achievement.maxProgress) * 100}%` }}
          />
        </div>
      )}
    </div>
  </div>
);

// Voice Input Component
const VoiceInput = ({ onTranscript }: { onTranscript: (text: string) => void }) => {
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  const startListening = () => {
    if ('webkitSpeechRecognition' in window) {
      const recognition = new (window as any).webkitSpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onerror = () => setIsListening(false);

      recognition.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => result[0].transcript)
          .join(' ');
        onTranscript(transcript);
      };

      recognition.start();
      recognitionRef.current = recognition;
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  return (
    <button
      onClick={isListening ? stopListening : startListening}
      className={`p-2 rounded-lg transition-all ${
        isListening 
          ? 'bg-red-500/20 text-red-400 border border-red-500/50' 
          : 'bg-slate-800 text-slate-400 hover:text-white border border-slate-700'
      }`}
      title={isListening ? 'Stop recording' : 'Start voice input'}
    >
      <MicIcon size={16} className={isListening ? 'animate-pulse' : ''} />
    </button>
  );
};

// Prompt History Component
const PromptHistory = ({ history, onSelect, onFavorite, favorites }: any) => (
  <Card title="Generation History" icon={History} className="mt-4">
    <div className="space-y-2 max-h-[300px] overflow-y-auto">
      {history.length === 0 ? (
        <p className="text-xs text-slate-500 text-center py-4">No prompts generated yet</p>
      ) : (
        history.map((item: GeneratedPrompt, i: number) => (
          <div 
            key={item.id || i} 
            className="flex items-center gap-2 p-2 hover:bg-slate-800 rounded-lg transition-all group cursor-pointer"
            onClick={() => onSelect(item)}
          >
            <div className="w-1 h-8 bg-blue-500 rounded-full" />
            <div className="flex-1 min-w-0">
              <p className="text-xs truncate text-slate-300 group-hover:text-white">
                {item.prompt.slice(0, 60)}...
              </p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[10px] text-slate-500">
                  {new Date(item.timestamp).toLocaleTimeString()}
                </span>
                {item.viralScore && (
                  <span className={`text-[10px] px-1.5 py-0.5 rounded ${
                    item.viralScore >= 8 ? 'bg-green-500/20 text-green-400' :
                    item.viralScore >= 5 ? 'bg-yellow-500/20 text-yellow-400' :
                    'bg-red-500/20 text-red-400'
                  }`}>
                    Score: {item.viralScore}
                  </span>
                )}
              </div>
            </div>
            <button 
              onClick={(e) => { e.stopPropagation(); onFavorite(item.id); }}
              className="opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Star size={14} className={favorites.includes(item.id) ? 'text-yellow-400 fill-yellow-400' : 'text-slate-400'} />
            </button>
          </div>
        ))
      )}
    </div>
  </Card>
);

// Trending Topics Component
const TrendingTopics = ({ onSelectTopic }: { onSelectTopic: (topic: string) => void }) => {
  const [trends] = useState([
    'ai generated videos',
    'satisfying restoration',
    'unexpected pet moments',
    'time lapse transformations',
    'behind the scenes magic'
  ]);

  return (
    <Card title="Trending Topics" icon={TrendingIcon}>
      <div className="flex flex-wrap gap-2">
        {trends.map((topic, i) => (
          <button
            key={i}
            onClick={() => onSelectTopic(topic)}
            className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-300 px-2 py-1 rounded-full border border-slate-700 transition-all"
          >
            #{topic.replace(/\s+/g, '')}
          </button>
        ))}
      </div>
    </Card>
  );
};

// Export/Import Template Component
const TemplateExporter = ({ template, onExport, onImport }: any) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const data = JSON.stringify(template, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${template.name || 'template'}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onExport?.();
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const template = JSON.parse(event.target?.result as string);
          onImport?.(template);
        } catch (error) {
          console.error('Invalid template file');
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={handleExport}
        className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-400 hover:text-white transition-all"
        title="Export Template"
      >
        <Download size={14} />
      </button>
      <button
        onClick={() => fileInputRef.current?.click()}
        className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-400 hover:text-white transition-all"
        title="Import Template"
      >
        <Upload size={14} />
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        onChange={handleImport}
        className="hidden"
      />
    </div>
  );
};

// --- Extension Modal Component ---
const ExtensionModal = ({ isOpen, onClose, data, model }: any) => {
  if (!isOpen || !data) return null;

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).catch(() => {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col">
        
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-slate-700 bg-slate-900 sticky top-0 z-10">
          <div className="flex items-center gap-3">
             <div className={`p-2 rounded-lg ${model === 'Veo3' ? 'bg-blue-600' : 'bg-purple-600'}`}>
               <Film size={20} className="text-white" />
             </div>
             <div>
               <h2 className="text-xl font-bold text-white">Sequence Extension Generated</h2>
               <p className="text-xs text-slate-400">
                 {model === 'Veo3' ? 'Veo 3: Ingredient Bridge Protocol' : 'Sora 2: Last-Frame Stitching'}
               </p>
             </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-400 hover:text-white">
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Part 1 */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                Part 1 ({model === 'Veo3' ? '0-8s' : '0-10s'})
              </span>
            </div>
            <div className="bg-black/50 border border-slate-700 rounded-xl p-4 min-h-[250px] text-xs text-slate-300 font-mono whitespace-pre-wrap leading-relaxed">
              {data.part1}
            </div>
            <Button onClick={() => copyToClipboard(data.part1)} className="w-full justify-center">
              <Copy size={14} /> Copy Part 1
            </Button>
            <div className="bg-blue-900/20 border border-blue-500/20 p-2 rounded text-[10px] text-blue-200 flex gap-2">
               <ImageIcon size={12} className="shrink-0" /> Extract last frame.
            </div>
          </div>

           {/* Part 2 */}
           <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-purple-500"></div>
                Part 2 ({model === 'Veo3' ? '8-16s' : '10-20s'})
              </span>
            </div>
            <div className="bg-black/50 border border-slate-700 rounded-xl p-4 min-h-[250px] text-xs text-slate-300 font-mono whitespace-pre-wrap leading-relaxed">
              {data.part2}
            </div>
            <Button onClick={() => copyToClipboard(data.part2)} variant="accent" className="w-full justify-center">
              <Copy size={14} /> Copy Part 2
            </Button>
             <div className="bg-purple-900/20 border border-purple-500/20 p-2 rounded text-[10px] text-purple-200 flex gap-2">
               <RotateCw size={12} className="shrink-0" /> Input Part 1 end frame.
            </div>
          </div>
          
           {/* Part 3 (Sora only) */}
           {model === 'Sora2' && data.part3 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-pink-500"></div>
                  Part 3 (20-30s)
                </span>
              </div>
              <div className="bg-black/50 border border-slate-700 rounded-xl p-4 min-h-[250px] text-xs text-slate-300 font-mono whitespace-pre-wrap leading-relaxed">
                {data.part3}
              </div>
              <Button onClick={() => copyToClipboard(data.part3)} variant="audit" className="w-full justify-center">
                <Copy size={14} /> Copy Part 3
              </Button>
               <div className="bg-pink-900/20 border border-pink-500/20 p-2 rounded text-[10px] text-pink-200 flex gap-2">
                 <ImageIcon size={12} className="shrink-0" /> Input Part 2 end frame.
              </div>
            </div>
           )}

        </div>
      </div>
    </div>
  );
};

// --- Settings Modal Component ---
const SettingsModal = ({ isOpen, onClose, theme, setTheme }: any) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700 rounded-xl w-full max-w-md shadow-2xl p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Settings size={20} className="text-blue-500" />
            Configuration
          </h2>
          <button onClick={onClose} className="p-1 hover:bg-slate-800 rounded-full transition-colors">
            <X size={18} className="text-slate-400 hover:text-white" />
          </button>
        </div>
        
        <div className="space-y-4">
          {/* Theme Toggle */}
          <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg border border-slate-700">
            <div className="flex items-center gap-2">
              {theme === 'dark' ? <Moon size={16} className="text-blue-400" /> : <Sun size={16} className="text-yellow-400" />}
              <span className="text-sm font-medium text-white">Dark Mode</span>
            </div>
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className={`relative w-12 h-6 rounded-full transition-colors ${
                theme === 'dark' ? 'bg-blue-600' : 'bg-slate-700'
              }`}
            >
              <span
                className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${
                  theme === 'dark' ? 'left-1' : 'left-7'
                }`}
              />
            </button>
          </div>
          
          <div className="bg-slate-800/50 p-3 rounded-lg border border-cyan-500/30">
            <p className="text-xs text-slate-400 flex items-center gap-2">
              <ShieldCheck size={12} className="text-green-400" />
              ✓ Authenticated by environment (API Key auto-managed)
            </p>
          </div>
          
          <Button onClick={onClose} variant="free" className="w-full justify-center">
            Save & Close
          </Button>
        </div>
      </div>
    </div>
  );
};

// --- Reducer for form state management ---
const initialState = {
  model: 'Veo3' as ModelType,
  activeTemplate: 'custom',
  expandedCategories: ['cat_visual'],
  categoryInputs: {},
  lastGeneratedMeta: null,
  proMode: false,
  showHook: true,
  hook: '',
  subject: '',
  action: '',
  scene: '',
  visualStyle: '',
  camera: '',
  lighting: '',
  audio: '',
  dialogue: '',
  twist: '',
  aiConcept: '',
  finalPrompt: '',
  generationHistory: [],
  favorites: [],
  isGeneratingFull: false,
  isEnhancing: false,
  generatingCategory: null,
  isRegenerating: false,
  generatingField: null,
  errorMsg: null,
  isAuditing: false,
  auditResult: null,
  isFixing: false,
  isWritingCaption: false,
  captionResult: '',
  isExtending: false,
  extensionResult: null,
  showExtensionModal: false,
  showSettings: false,
  customTemplates: [],
  achievements: ACHIEVEMENTS,
  theme: 'dark',
  fixCount: 0,
  categoryUsage: []
};

function appReducer(state: any, action: any) {
  switch (action.type) {
    case 'SET_FIELD':
      return { ...state, [action.field]: action.value };
    case 'SET_FORM_FIELD':
      return { ...state, [action.field]: action.value };
    case 'TOGGLE_CATEGORY':
      return {
        ...state,
        expandedCategories: state.expandedCategories.includes(action.catId)
          ? state.expandedCategories.filter((id: string) => id !== action.catId)
          : [...state.expandedCategories, action.catId]
      };
    case 'SET_CATEGORY_INPUT':
      return {
        ...state,
        categoryInputs: { ...state.categoryInputs, [action.catId]: action.value }
      };
    case 'SET_LAST_GENERATED':
      return { ...state, lastGeneratedMeta: action.meta };
    case 'ADD_TO_HISTORY':
      return {
        ...state,
        generationHistory: [{ ...action.prompt, id: crypto.randomUUID() }, ...state.generationHistory].slice(-20)
      };
    case 'ADD_TO_FAVORITES':
      return {
        ...state,
        favorites: state.favorites.includes(action.id)
          ? state.favorites.filter((id: string) => id !== action.id)
          : [...state.favorites, action.id]
      };
    case 'CLEAR_ERROR':
      return { ...state, errorMsg: null };
    case 'RESET_AUDIT':
      return { ...state, auditResult: null };
    case 'SET_EXTENSION_RESULT':
      return { ...state, extensionResult: action.data, showExtensionModal: true };
    case 'LOAD_TEMPLATE':
      return {
        ...state,
        ...action.payload,
        activeTemplate: action.templateId
      };
    case 'ADD_CUSTOM_TEMPLATE':
      return {
        ...state,
        customTemplates: [...state.customTemplates, action.template]
      };
    case 'UNLOCK_ACHIEVEMENT':
      return {
        ...state,
        achievements: state.achievements.map((a: Achievement) =>
          a.id === action.id ? { ...a, unlocked: true } : a
        )
      };
    case 'UPDATE_ACHIEVEMENT_PROGRESS':
      return {
        ...state,
        achievements: state.achievements.map((a: Achievement) =>
          a.id === action.id && a.progress !== undefined
            ? { ...a, progress: Math.min(a.progress + action.increment, a.maxProgress || a.progress),
                unlocked: a.progress + action.increment >= (a.maxProgress || Infinity) }
            : a
        )
      };
    case 'INCREMENT_FIX_COUNT':
      return {
        ...state,
        fixCount: state.fixCount + 1
      };
    case 'ADD_CATEGORY_USAGE':
      return {
        ...state,
        categoryUsage: [...new Set([...state.categoryUsage, action.category])]
      };
    default:
      return state;
  }
}

export default function App() {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const { savePrompt, getPrompts } = useIndexedDB();
  const isOffline = useOfflineStatus();
  
  // Local Storage Hooks
  const [theme, setTheme] = useLocalStorage('theme', 'dark');
  const [favorites, setFavorites] = useLocalStorage('favorite_prompts', []);
  
  // Web Vitals Tracking
  useWebVitals();

  // Destructure state
  const {
    model,
    activeTemplate,
    expandedCategories,
    categoryInputs,
    lastGeneratedMeta,
    proMode,
    showHook,
    hook,
    subject,
    action,
    scene,
    visualStyle,
    camera,
    lighting,
    audio,
    dialogue,
    twist,
    aiConcept,
    finalPrompt,
    generationHistory,
    isGeneratingFull,
    isEnhancing,
    generatingCategory,
    isRegenerating,
    generatingField,
    errorMsg,
    isAuditing,
    auditResult,
    isFixing,
    isWritingCaption,
    captionResult,
    isExtending,
    extensionResult,
    showExtensionModal,
    showSettings,
    achievements,
    fixCount,
    categoryUsage
  } = state;

  // Wrapper functions
  const setModel = (value: ModelType) => dispatch({ type: 'SET_FIELD', field: 'model', value });
  const setActiveTemplate = (value: string) => dispatch({ type: 'SET_FIELD', field: 'activeTemplate', value });
  const setProMode = (value: boolean) => dispatch({ type: 'SET_FIELD', field: 'proMode', value });
  const setShowHook = (value: boolean) => dispatch({ type: 'SET_FIELD', field: 'showHook', value });
  const setHook = (value: string) => dispatch({ type: 'SET_FORM_FIELD', field: 'hook', value });
  const setSubject = (value: string) => dispatch({ type: 'SET_FORM_FIELD', field: 'subject', value });
  const setAction = (value: string) => dispatch({ type: 'SET_FORM_FIELD', field: 'action', value });
  const setScene = (value: string) => dispatch({ type: 'SET_FORM_FIELD', field: 'scene', value });
  const setVisualStyle = (value: string) => dispatch({ type: 'SET_FORM_FIELD', field: 'visualStyle', value });
  const setCamera = (value: string) => dispatch({ type: 'SET_FORM_FIELD', field: 'camera', value });
  const setLighting = (value: string) => dispatch({ type: 'SET_FORM_FIELD', field: 'lighting', value });
  const setAudio = (value: string) => dispatch({ type: 'SET_FORM_FIELD', field: 'audio', value });
  const setDialogue = (value: string) => dispatch({ type: 'SET_FORM_FIELD', field: 'dialogue', value });
  const setTwist = (value: string) => dispatch({ type: 'SET_FORM_FIELD', field: 'twist', value });
  const setAiConcept = (value: string) => dispatch({ type: 'SET_FORM_FIELD', field: 'aiConcept', value });
  const setErrorMsg = (value: string | null) => dispatch({ type: 'SET_FIELD', field: 'errorMsg', value });
  const setIsGeneratingFull = (value: boolean) => dispatch({ type: 'SET_FIELD', field: 'isGeneratingFull', value });
  const setIsEnhancing = (value: boolean) => dispatch({ type: 'SET_FIELD', field: 'isEnhancing', value });
  const setGeneratingCategory = (value: string | null) => dispatch({ type: 'SET_FIELD', field: 'generatingCategory', value });
  const setIsRegenerating = (value: boolean) => dispatch({ type: 'SET_FIELD', field: 'isRegenerating', value });
  const setGeneratingField = (value: string | null) => dispatch({ type: 'SET_FIELD', field: 'generatingField', value });
  const setIsAuditing = (value: boolean) => dispatch({ type: 'SET_FIELD', field: 'isAuditing', value });
  const setAuditResult = (value: any) => dispatch({ type: 'SET_FIELD', field: 'auditResult', value });
  const setIsFixing = (value: boolean) => dispatch({ type: 'SET_FIELD', field: 'isFixing', value });
  const setIsWritingCaption = (value: boolean) => dispatch({ type: 'SET_FIELD', field: 'isWritingCaption', value });
  const setCaptionResult = (value: string) => dispatch({ type: 'SET_FIELD', field: 'captionResult', value });
  const setIsExtending = (value: boolean) => dispatch({ type: 'SET_FIELD', field: 'isExtending', value });
  const setExtensionResult = (data: any) => dispatch({ type: 'SET_EXTENSION_RESULT', data });
  const setShowExtensionModal = (value: boolean) => dispatch({ type: 'SET_FIELD', field: 'showExtensionModal', value });
  const setShowSettings = (value: boolean) => dispatch({ type: 'SET_FIELD', field: 'showSettings', value });

  const toggleCategory = (catId: string) => dispatch({ type: 'TOGGLE_CATEGORY', catId });
  const handleCategoryInputChange = (catId: string, value: string) => dispatch({ type: 'SET_CATEGORY_INPUT', catId, value });
  const clearError = () => dispatch({ type: 'CLEAR_ERROR' });
  const addToFavorites = (id: string) => {
    dispatch({ type: 'ADD_TO_FAVORITES', id });
    setFavorites(favorites.includes(id) ? favorites.filter((f: string) => f !== id) : [...favorites, id]);
  };
  const unlockAchievement = (id: string) => dispatch({ type: 'UNLOCK_ACHIEVEMENT', id });
  const updateAchievementProgress = (id: string, increment: number) => 
    dispatch({ type: 'UPDATE_ACHIEVEMENT_PROGRESS', id, increment });
  const addCategoryUsage = (category: string) => dispatch({ type: 'ADD_CATEGORY_USAGE', category });

  // Load generation history from IndexedDB
  useEffect(() => {
    const loadHistory = async () => {
      const prompts = await getPrompts();
      if (prompts.length > 0) {
        dispatch({ type: 'SET_FIELD', field: 'generationHistory', value: prompts });
      }
    };
    loadHistory();
  }, [getPrompts]);

  // Check achievements
  useEffect(() => {
    // First prompt achievement
    if (generationHistory.length > 0 && !achievements.find((a: Achievement) => a.id === 'first_prompt')?.unlocked) {
      unlockAchievement('first_prompt');
    }
    
    // Prolific creator achievement
    if (generationHistory.length >= 100) {
      updateAchievementProgress('prolific', generationHistory.length);
    }
    
    // Perfectionist achievement
    if (fixCount >= 10) {
      updateAchievementProgress('perfectionist', fixCount);
    }
    
    // Master strategist achievement
    if (categoryUsage.length >= VIRAL_CATEGORIES.length) {
      unlockAchievement('master_strategist');
    }
  }, [generationHistory.length, fixCount, categoryUsage.length]);

  // --- Gemini API Integration ---

  const extractJson = useCallback((text: string) => {
    try {
      return JSON.parse(text);
    } catch (e) {
      let cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
      try {
        return JSON.parse(cleanText);
      } catch (e2) {
        const start = text.indexOf('{');
        const end = text.lastIndexOf('}');
        if (start !== -1 && end !== -1 && end > start) {
          try {
            return JSON.parse(text.substring(start, end + 1));
          } catch (e3) {
            console.error("Substring extract failed:", e3);
          }
        }
        // Fallback
        return {
          hook: text.substring(0, 100),
          subject: "Generated subject",
          action: "performing action",
          scene: "in a scene",
          twist: "unexpected twist",
          visualStyle: "cinematic",
          camera: "steady shot",
          lighting: "natural",
          audio: "ambient sounds",
          dialogue: ""
        };
      }
    }
  }, []);

  const generateWithGemini = useCallback(async (prompt: string): Promise<string> => {
    setErrorMsg(null);
    const apiKey = "";
    const modelToUse = "gemini-2.5-flash-preview-09-2025";
    const fullPrompt = prompt;

    const delays = [1000, 2000, 4000, 8000, 16000];
    let attempt = 0;
    
    while (attempt <= delays.length) {
      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${modelToUse}:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: fullPrompt }] }],
              systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] }
            }),
          }
        );

        if (!response.ok) {
          const errorBody = await response.text();
          throw new Error(`API Error: ${response.status} - ${errorBody}`);
        }

        const data = await response.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        
        if (!text) {
          throw new Error("Empty response from AI");
        }
        
        return text;
      } catch (error) {
        console.warn(`Attempt ${attempt + 1} failed:`, error);
        
        if (attempt === delays.length) {
          setErrorMsg("AI is currently unavailable. Please check your connection or try again later.");
          return '';
        }
        
        await new Promise(resolve => setTimeout(resolve, delays[attempt]));
        attempt++;
      }
    }
    return '';
  }, []);

  // Feature: AI Smart-Architect
  const handleFullAutoGenerate = async () => {
    if (!aiConcept) return;
    setIsGeneratingFull(true);
    setActiveTemplate('custom');
    await runGenerationLogic(aiConcept, "General");
    setIsGeneratingFull(false);
  };

  // Feature: Category Auto-Generate
  const handleCategoryGenerate = async (categoryId: string, categoryTitle: string) => {
    setGeneratingCategory(categoryId);
    setActiveTemplate('custom');
    addCategoryUsage(categoryId);
    
    const specificTopic = categoryInputs[categoryId] || "any popular trend";
    
    dispatch({ type: 'SET_LAST_GENERATED', meta: { id: categoryId, title: categoryTitle, topic: specificTopic } });
    
    const conceptPrompt = `A brand new, unique viral video concept for the category: "${categoryTitle}". The specific topic is: "${specificTopic}". It must be high-retention and unique, not a generic example. Keep it concise.`;
    
    await runGenerationLogic(conceptPrompt, categoryTitle);
    setGeneratingCategory(null);
  };

  // Feature: Regenerate from Last Category
  const handleRegenerateLast = async () => {
    if (!lastGeneratedMeta) return;
    setIsRegenerating(true);
    const conceptPrompt = `A COMPLETELY DIFFERENT, fresh viral video concept for category: "${lastGeneratedMeta.title}". Topic: "${lastGeneratedMeta.topic}". Do not repeat previous ideas. Be creative and concise.`;
    await runGenerationLogic(conceptPrompt, lastGeneratedMeta.title);
    setIsRegenerating(false);
  };

  // Shared Generation Logic
  const runGenerationLogic = async (concept: string, context: string) => {
    const historyContext = generationHistory.length > 0 
      ? `\nPreviously generated ideas (DO NOT REPEAT):\n- ${generationHistory.slice(-3).map((h: any) => h.prompt?.slice(0, 50)).join('\n- ')}\n`
      : '';

    const prompt = `
      Generate viral video prompt for ${model} based on: "${concept}".
      Category: ${context}.
      ${historyContext}
      
      ${REALISM_MANDATE}
      ${COPYRIGHT_MANDATE}
      
      Return ONLY valid JSON with fields: hook, subject, action, scene, twist, visualStyle, camera, lighting, audio, dialogue.
      Keep all descriptions brief and realistic.
    `;

    try {
      let result = await generateWithGemini(prompt);
      if (!result) throw new Error("No response from AI");
      
      const data = extractJson(result);

      setHook(data.hook || '');
      if (data.hook) setShowHook(true);
      
      setSubject(data.subject || '');
      setAction(data.action || '');
      setScene(data.scene || '');
      setTwist(data.twist || '');
      setVisualStyle(data.visualStyle || '');
      setCamera(data.camera || '');
      setLighting(data.lighting || '');
      setAudio(data.audio || '');
      setDialogue(data.dialogue || '');

      // Create prompt object
      const promptObj: GeneratedPrompt = {
        id: crypto.randomUUID(),
        prompt: `${data.subject} ${data.action} in ${data.scene}`,
        model,
        timestamp: Date.now(),
        category: context,
        viralScore: predictViralScore(JSON.stringify(data))
      };

      // Save to history
      dispatch({ type: 'ADD_TO_HISTORY', prompt: promptObj });
      await savePrompt(promptObj);
      
      setAuditResult(null);
      setCaptionResult('');
      setExtensionResult(null);

    } catch (e) {
      console.error("Generation failed", e);
      if (!errorMsg) setErrorMsg("AI generation failed. Please try again.");
    }
  };

  // Feature: Magic Enhance
  const handleMagicEnhance = async () => {
    if (!subject && !scene && !action) {
      setErrorMsg("Fill in some fields to enhance.");
      return;
    }
    setIsEnhancing(true);
    const prompt = `
      Make this video prompt PHOTOREALISTIC and physically possible:
      Subject: ${subject || 'unknown'}
      Action: ${action || 'unknown'}
      Scene: ${scene || 'unknown'}
      
      Return JSON with: subject, action, scene, twist, visualStyle, lighting.
      Keep descriptions brief and grounded.
    `;
    try {
      let result = await generateWithGemini(prompt);
      const data = extractJson(result);
      if (data.subject) setSubject(data.subject);
      if (data.action) setAction(data.action);
      if (data.scene) setScene(data.scene);
      if (data.twist) setTwist(data.twist);
      if (data.visualStyle) setVisualStyle(data.visualStyle);
      if (data.lighting) setLighting(data.lighting);
    } catch (e) {
      if (!errorMsg) setErrorMsg("Enhancement failed. Try again.");
    } finally {
      setIsEnhancing(false);
    }
  };

  // Feature: Magic Twist
  const handleMagicTwist = async () => {
    if (!subject && !action) { setErrorMsg("Please fill in Subject and Action first."); return; }
    setGeneratingField('twist');
    const prompt = `Generate 1 realistic, surprising twist for: ${subject} ${action}. Return ONLY the twist text, 5-10 words.`;
    const result = await generateWithGemini(prompt);
    if (result) setTwist(result.replace(/["']/g, '').trim());
    setGeneratingField(null);
  };

  // Feature: Magic Audio
  const handleMagicAudio = async () => {
     if (!scene && !action) { setErrorMsg("Please fill in Scene and Action first."); return; }
     setGeneratingField('audio');
     const prompt = `Create sound effects and 1 dialogue line for: ${subject} ${action} in ${scene}. Return JSON: {"audio": "sound effects...", "dialogue": "spoken line"}`;
     try {
        let result = await generateWithGemini(prompt);
        const data = extractJson(result);
        setAudio((data.audio || '').slice(0, 100));
        setDialogue((data.dialogue || '').slice(0, 50));
     } catch (e) {
        if (!errorMsg) setErrorMsg("Failed to generate audio.");
     } finally {
        setGeneratingField(null);
     }
  };

  // Feature: Viral Audit
  const handleViralAudit = async () => {
    if (!finalPrompt) { setErrorMsg("Generate a prompt first."); return; }
    setIsAuditing(true);
    
    // Use predictor for immediate feedback
    const predictedScore = predictViralScore(finalPrompt);
    
    const prompt = `Rate this video prompt virality (0-10): "${finalPrompt.slice(0, 200)}". Return JSON: {"score": number, "critique": "short", "improvement": "1 fix"}`;
    try {
      const result = await generateWithGemini(prompt);
      const data = extractJson(result);
      setAuditResult({
        score: Math.min(10, Math.max(0, parseInt(data.score) || predictedScore)),
        critique: (data.critique || "Good hook but could be more relatable").slice(0, 100),
        improvement: (data.improvement || "Add a more surprising reveal").slice(0, 100)
      });
    } catch (e) {
      // Fallback to predictor
      setAuditResult({
        score: predictedScore,
        critique: "Based on viral patterns analysis",
        improvement: "Consider adding a stronger hook or twist"
      });
    } finally {
      setIsAuditing(false);
    }
  };

  // Feature: Apply Fix
  const handleApplyFix = async () => {
    if (!auditResult?.improvement || !subject) return;
    setIsFixing(true);
    const prompt = `Rewrite this prompt to fix: "${auditResult.improvement}". Current: Hook: ${hook}, Subject: ${subject}. Return JSON with hook, subject, action, scene, twist.`;
    try {
      let result = await generateWithGemini(prompt);
      const data = extractJson(result);
      if (data.hook) setHook(data.hook);
      if (data.subject) setSubject(data.subject);
      if (data.action) setAction(data.action);
      if (data.scene) setScene(data.scene);
      if (data.twist) setTwist(data.twist);
      setAuditResult(null);
      
      // Update achievement progress
      dispatch({ type: 'INCREMENT_FIX_COUNT' });
      updateAchievementProgress('perfectionist', 1);
      
    } catch (e) {
      if (!errorMsg) setErrorMsg("Failed to apply fix.");
    } finally {
      setIsFixing(false);
    }
  };

  // Feature: Generate Caption
  const handleGenerateCaption = async () => {
    if (!finalPrompt) { setErrorMsg("Generate a prompt first."); return; }
    setIsWritingCaption(true);
    const prompt = `Write viral FB Reel caption for this: "${finalPrompt.slice(0, 150)}". 1 line, 1 question, 5 hashtags. Plain text.`;
    try {
      const result = await generateWithGemini(prompt);
      setCaptionResult(result.trim().slice(0, 300));
    } catch (e) {
      if (!errorMsg) setErrorMsg("Caption generation failed.");
    } finally {
      setIsWritingCaption(false);
    }
  };

  // Feature: Sequence Extender
  const handleExtendSequence = async () => {
    if (!subject || !action) { setErrorMsg("Create a main prompt first."); return; }
    setIsExtending(true);
    
    const jsonStructure = model === 'Veo3' 
      ? `{"part1": "0-8s prompt", "part2": "8-16s prompt"}`
      : `{"part1": "0-10s", "part2": "10-20s", "part3": "20-30s"}`;

    const modelInstructions = model === 'Veo3' 
      ? `VEO 3 CONSISTENCY PROTOCOL: Ensure absolute continuity. Part 2 MUST seamlessly bridge from the exact end-state of Part 1. Maintain identical subject descriptions, lighting, and camera trajectory. Explicitly connect the last frame of Part 1 to the first frame of Part 2.`
      : `SORA 2 CONSISTENCY PROTOCOL: Focus on fluid temporal extension. Part 2 (and Part 3) must treat the previous part's final frame as their starting point. Keep environmental physics, lighting conditions, and character details completely consistent throughout the sequence.`;

    const prompt = `
      Create a visually seamless ${model === 'Veo3' ? '2-part' : '3-part'} video sequence prompt extension.
      
      CORE ELEMENTS TO MAINTAIN:
      Subject: ${subject}
      Action/Flow: ${action}
      Scene/Environment: ${scene}
      Visual Style: ${visualStyle || 'Photorealistic'}
      
      ${modelInstructions}
      
      CRITICAL: Each subsequent part must logically and visually continue from the exact moment the previous part ends. Do not change the camera style or lighting arbitrarily. Do not re-introduce the subject.
      
      Return ONLY valid JSON: ${jsonStructure}
      Keep each part strictly under 50 words.
    `;

    try {
      const result = await generateWithGemini(prompt);
      const data = extractJson(result);
      setExtensionResult(data);
      setShowExtensionModal(true);
    } catch (e) {
      if (!errorMsg) setErrorMsg("Extension failed. Try again.");
    } finally {
      setIsExtending(false);
    }
  };

  // Load Template
  const loadTemplate = (template: PromptTemplate) => {
    dispatch({
      type: 'LOAD_TEMPLATE',
      templateId: template.id,
      payload: {
        activeTemplate: template.id,
        model: template.modelPreference !== 'Both' ? template.modelPreference as ModelType : model,
        showHook: !!template.structure.hook,
        hook: template.structure.hook || '',
        subject: template.structure.subject,
        action: template.structure.action,
        scene: template.structure.scene,
        visualStyle: template.structure.visualStyle,
        camera: template.structure.camera,
        lighting: template.structure.lighting,
        audio: template.structure.audio || '',
        dialogue: template.structure.dialogue || '',
        twist: template.structure.twist || '',
        auditResult: null,
        captionResult: '',
        extensionResult: null
      }
    });
  };

  // Construct Prompt Logic
  const constructedPrompt = useMemo(() => {
    let constructed = '';
    
    if (model === 'Veo3') {
      constructed += `(Model: Google Veo 3 | Settings: 1080p, 24fps)\n\n`;
      constructed += `**1. CONTEXT (Style)**\n${visualStyle || "Cinematic photorealism"}.\n\n`;
      constructed += `**2. SUBJECT (Anchor & Ingredients)**\n${subject}. [Ensure character consistency].\n\n`;
      
      if (showHook && hook) {
        constructed += `**3. HOOK (Action - 0-2s)**\n${hook}\n\n`;
      } else {
        constructed += `**3. ACTION (Movement)**\n${action}\n\n`;
      }

      constructed += `**4. SETTING (Environment)**\n${scene}.\n\n`;
      constructed += `**5. LIGHTING (Atmosphere)**\n${lighting || "Natural cinematic lighting"}.\n\n`;
      constructed += `**6. CAMERA (Cinematography)**\n${camera || "Steady tracking shot"}.\n\n`;

      if (twist) {
        constructed += `**7. TWIST (Narrative Shift)**\nSuddenly, ${twist}.\n\n`;
      }

      constructed += `**8. AUDIO LAYER (Native Sound)**\nSound Design: ${audio || "High-fidelity ambient noise"}.\n`;
      if (dialogue) {
        constructed += `Dialogue: "${dialogue}"\n`;
      }

      if (proMode) {
        constructed += `\n**PRO SETTINGS**\nAspect: 9:16 | Quality: High | Negative: text, watermark, blurry`;
      }
    } else {
      constructed += `[MODEL: OpenAI Sora 2 | FORMAT: Storyboard Sequence]\n\n`;
      
      constructed += `--- GLOBAL DIRECTION ---\n`;
      constructed += `Style: ${visualStyle || "Cinematic hyper-realism"}\n`;
      constructed += `Environment: ${scene || "Detailed environment"}\n`;
      constructed += `Lighting: ${lighting || "Natural lighting"}\n\n`;

      constructed += `--- STORYBOARD BEATS ---\n`;
      
      let shotNum = 1;
      let time = 0;

      if (showHook && hook) {
        constructed += `🎬 SHOT ${shotNum} [0-2s]: The Hook\n`;
        constructed += `Visual: ${hook}\n`;
        constructed += `Camera: ${camera || "Steady tracking shot"}\n\n`;
        shotNum++;
        time = 2;
      }

      constructed += `🎬 SHOT ${shotNum} [${time}-${time + 5}s]: The Anchor\n`;
      constructed += `Focus: ${subject || "Main subject"}\n`;
      constructed += `Action: ${action || "Main action"}\n`;
      if (!showHook || !hook) {
        constructed += `Camera: ${camera || "Steady tracking shot"}\n`;
      }
      constructed += `\n`;

      if (twist) {
        time += 5;
        shotNum++;
        constructed += `🎬 SHOT ${shotNum} [${time}-${time + 4}s]: The Twist\n`;
        constructed += `Reveal: Suddenly, ${twist}.\n`;
        constructed += `Camera: Dynamic shift to capture the narrative change.\n\n`;
      }

      if (proMode) {
        constructed += `--- PRO SETTINGS ---\nAspect Ratio: 9:16 | Temporal Coherence: Strict | Physics: Photorealistic`;
      }
    }
    return constructed.trim();
  }, [hook, subject, action, scene, visualStyle, camera, lighting, audio, dialogue, twist, model, showHook, proMode]);

  // Update finalPrompt
  useEffect(() => {
    dispatch({ type: 'SET_FIELD', field: 'finalPrompt', value: constructedPrompt });
  }, [constructedPrompt]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).catch(() => {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
    });
  };

  const handleVoiceTranscript = (text: string) => {
    setAiConcept(text);
  };

  const handleSelectTopic = (topic: string) => {
    setAiConcept(topic);
  };

  const handleSelectHistory = (item: GeneratedPrompt) => {
    // Load historical prompt into form
    console.log('Load history:', item);
  };

  // Keyboard Shortcuts
  useKeyboardShortcuts({
    onGenerate: handleFullAutoGenerate,
    onCopy: () => copyToClipboard(finalPrompt),
    onEnhance: handleMagicEnhance
  });

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-slate-950 text-slate-200' : 'bg-white text-slate-900'} font-sans selection:bg-blue-500/30 pb-20`}>
      
      {/* CSS for gradient border */}
      <style>{`
        .gradient-border {
          position: relative;
          background: linear-gradient(60deg, #f79533, #f37055, #ef4e7b, #a166ab, #5073b8, #1098ad, #07b39b, #6fba82);
          padding: 2px;
          border-radius: 12px;
        }
      `}</style>

      {/* Extension Modal */}
      <ExtensionModal 
        isOpen={showExtensionModal} 
        onClose={() => setShowExtensionModal(false)} 
        data={extensionResult} 
        model={model} 
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        theme={theme}
        setTheme={setTheme}
      />

      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-blue-600 to-indigo-600 p-2.5 rounded-xl shadow-lg shadow-blue-900/20">
              <Video size={20} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
                Viral Reel Architect 
                <span className="px-1.5 py-0.5 rounded text-[10px] bg-slate-800 text-slate-400 border border-slate-700">v5.0 Pro+</span>
              </h1>
              <p className="text-xs text-slate-400 flex items-center gap-1">
                <Zap size={10} className="text-cyan-400" /> 
                Gemini AI Integrated
                {isOffline && (
                  <span className="flex items-center gap-1 ml-2 text-yellow-400">
                    <WifiOff size={10} /> Offline
                  </span>
                )}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <VoiceInput onTranscript={handleVoiceTranscript} />
            
            <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800">
              <button onClick={() => setModel('Veo3')} className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-xs font-bold uppercase transition-all ${model === 'Veo3' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-300'}`}>
                <Zap size={12} fill="currentColor" />Veo 3
              </button>
              <button onClick={() => setModel('Sora2')} className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-xs font-bold uppercase transition-all ${model === 'Sora2' ? 'bg-purple-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-300'}`}>
                <Sparkles size={12} fill="currentColor" />Sora 2
              </button>
            </div>
            
            {/* Pro Mode Toggle */}
            <button 
              onClick={() => setProMode(!proMode)} 
              className={`p-2 rounded-lg border transition-all ${proMode ? 'bg-amber-500/10 border-amber-500/50 text-amber-400' : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'}`}
              title="Toggle Pro Mode (Advanced Settings)"
            >
               <Sliders size={18} />
            </button>

            <button onClick={() => setShowSettings(true)} className="p-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-all">
               <Settings size={18} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Sidebar - Categories & Achievements */}
        <div className="lg:col-span-3 space-y-6">
          <Card title="Strategy Pillars" icon={Layers}>
            <div className="space-y-1 h-[400px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
              {VIRAL_CATEGORIES.map(category => (
                <div key={category.id} className="mb-2">
                  <button onClick={() => toggleCategory(category.id)} className="w-full flex items-center justify-between p-2 rounded-lg bg-slate-800/50 hover:bg-slate-800 transition-colors text-xs font-bold uppercase tracking-wider text-slate-300">
                    <span className="flex items-center gap-2">
                      {category.icon && <category.icon size={12} className="text-blue-400" />}
                      {category.title}
                    </span>
                    {expandedCategories.includes(category.id) ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                  </button>
                  {expandedCategories.includes(category.id) && (
                    <div className="mt-1 space-y-1 ml-2 pl-2 border-l border-slate-700 bg-slate-900/30 rounded-b-lg mb-2 p-2">
                      
                      {/* Topic Input Field */}
                      <div className="mb-2">
                        <input 
                          type="text" 
                          placeholder={`Enter topic...`}
                          value={categoryInputs[category.id] || ''}
                          onChange={(e) => handleCategoryInputChange(category.id, e.target.value)}
                          className="w-full bg-slate-800 border border-slate-700 rounded text-xs text-slate-300 px-2 py-1.5 focus:outline-none focus:border-blue-500 mb-1"
                        />
                      </div>

                      <button 
                        onClick={() => handleCategoryGenerate(category.id, category.title)} 
                        disabled={generatingCategory === category.id} 
                        className="w-full text-left px-3 py-2 rounded-md text-xs font-medium border border-cyan-500/30 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 transition-all flex items-center justify-between group"
                      >
                         <span className="flex items-center gap-2">
                           {generatingCategory === category.id ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
                           {generatingCategory === category.id ? "Generating..." : "Auto-Generate"}
                         </span>
                         <ArrowRight size={10} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                      </button>

                      <div className="h-px bg-slate-800 my-2"></div>

                      {category.templates.map(t => (
                        <button key={t.id} onClick={() => loadTemplate(t)} className={`w-full text-left px-3 py-2 rounded-md text-xs border transition-all duration-200 relative overflow-hidden flex flex-col mb-1 ${activeTemplate === t.id ? 'bg-slate-700 border-blue-500/30 text-white' : 'border-transparent hover:bg-slate-800/50 text-slate-400 hover:text-slate-200'}`}>
                          <span className="font-medium truncate">{t.name}</span>
                          <span className="text-[10px] opacity-60 truncate">{t.subScenario}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              <button onClick={() => { setActiveTemplate('custom'); setSubject(''); setAction(''); setHook(''); setTwist(''); }} className="w-full text-left px-3 py-3 rounded-lg text-sm border border-dashed border-slate-700 hover:border-slate-500 text-slate-500 hover:text-slate-300 transition-all mt-6 flex items-center gap-2 justify-center">
                <span>+ Custom</span>
              </button>
            </div>
          </Card>

          {/* Achievements Card */}
          <Card title="Achievements" icon={Award}>
            <div className="space-y-2 max-h-[300px] overflow-y-auto">
              {achievements.map((achievement: Achievement) => (
                <div key={achievement.id}>
                  <AchievementBadge achievement={achievement} />
                </div>
              ))}
            </div>
          </Card>

          {/* Trending Topics */}
          <TrendingTopics onSelectTopic={handleSelectTopic} />
        </div>

        {/* Center: Builder Form */}
        <div className="lg:col-span-5 space-y-6">
          <GradientCard>
            <div className="flex justify-between items-center mb-3 relative z-10">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Wand2 size={16} className="text-amber-400" />
                AI Smart-Architect
              </h3>
              <div className="flex items-center gap-2">
                <span className="text-[10px] bg-green-500/20 text-green-300 px-2 py-0.5 rounded border border-green-500/30 flex items-center gap-1">
                  <ShieldCheck size={10} /> Brand Safe
                </span>
                <TemplateExporter 
                  template={{ name: 'Current Template', structure: { subject, action, scene, twist } }}
                  onExport={() => updateAchievementProgress('team_player', 1)}
                  onImport={(t: any) => {
                    if (t.structure) {
                      setSubject(t.structure.subject || '');
                      setAction(t.structure.action || '');
                      setScene(t.structure.scene || '');
                      setTwist(t.structure.twist || '');
                      updateAchievementProgress('team_player', 1);
                    }
                  }}
                />
              </div>
            </div>
            
            {errorMsg && (
              <div className="mb-3 flex items-center justify-between gap-2 text-xs text-red-300 bg-red-900/20 p-2 rounded border border-red-500/20">
                <div className="flex items-center gap-2"><AlertCircle size={12} />{errorMsg}</div>
                <button onClick={clearError} className="text-red-300 hover:text-red-100"><X size={12} /></button>
              </div>
            )}
            
            <div className="relative z-10">
              <div className="flex gap-2 mb-3">
                <input 
                  type="text" 
                  value={aiConcept} 
                  onChange={(e) => setAiConcept(e.target.value)} 
                  placeholder="e.g. Cyberpunk chef cooking neon noodles..." 
                  className="flex-1 bg-slate-950/80 border border-cyan-500/30 rounded-lg px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500" 
                />
                <button
                  onClick={() => setAiConcept('')}
                  className="p-3 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-400 hover:text-white transition-all"
                >
                  <X size={16} />
                </button>
              </div>
              <Button onClick={handleFullAutoGenerate} disabled={!aiConcept || isGeneratingFull} variant="free" className="w-full justify-center">
                {isGeneratingFull ? <><Loader2 size={16} className="animate-spin" />Architecting...</> : <><Sparkles size={16} />Generate Scenario</>}
              </Button>
            </div>
          </GradientCard>

          <Card title="Orchestration Layer" icon={Video} headerAction={
            <Button onClick={handleMagicEnhance} disabled={isEnhancing} variant="enhance" className="text-xs py-1 px-3" title="Rewrite to be photorealistic (Ctrl+E)">
              {isEnhancing ? <Loader2 size={12} className="animate-spin" /> : <Wand2 size={12} />}
              Enhance
            </Button>
          }>
             
             {/* REGENERATE BUTTON ROW */}
             {lastGeneratedMeta && (
               <div className="mb-3">
                 <button 
                   onClick={handleRegenerateLast}
                   disabled={isRegenerating}
                   className="w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 border border-amber-500/30 text-amber-400 py-2 rounded-lg text-xs font-bold transition-all shadow-lg shadow-amber-500/10"
                 >
                   {isRegenerating ? <Loader2 size={12} className="animate-spin" /> : <RotateCw size={12} />}
                   Regenerate "{lastGeneratedMeta.topic}" Idea
                 </button>
               </div>
             )}

             {/* HOOK TOGGLE SECTION */}
             <div className="flex items-center justify-between mb-2 pb-2 border-b border-slate-800">
               <div className="flex items-center gap-2">
                 <label className="text-xs font-semibold text-slate-300 uppercase flex items-center gap-1.5">
                   <Aperture size={12} /> 0-3s Hook
                 </label>
                 {showHook ? (
                   <span className="text-[10px] text-green-400 bg-green-900/20 px-1.5 py-0.5 rounded">Enabled</span>
                 ) : (
                   <span className="text-[10px] text-slate-500 bg-slate-800 px-1.5 py-0.5 rounded">Disabled</span>
                 )}
               </div>
               <button 
                 onClick={() => setShowHook(!showHook)}
                 className={`text-[10px] flex items-center gap-1 px-2 py-1 rounded transition-colors border ${
                   showHook 
                     ? 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white' 
                     : 'bg-blue-600 border-blue-500 text-white shadow-md'
                 }`}
               >
                 {showHook ? <Minus size={10} /> : <Plus size={10} />}
                 {showHook ? "Remove" : "Add"}
               </button>
             </div>

             {showHook && (
                <TextArea 
                  value={hook} 
                  onChange={setHook} 
                  placeholder="e.g., Extreme close-up of an eye opening..." 
                  rows={1} 
                  tip="Stop the scroll" 
                  maxLength={300}
                />
             )}

            <TextArea 
              label="Subject" 
              value={subject} 
              onChange={setSubject} 
              placeholder="e.g., A weathered sea captain..." 
              icon={Smile} 
              tip={model === 'Veo3' ? 'Use [Reference Image]' : ''} 
              maxLength={200}
            />
            
            <TextArea 
              label="Scene" 
              value={scene} 
              onChange={setScene} 
              placeholder="e.g., A neon-lit noodle shop..." 
              rows={1} 
              icon={Box} 
              maxLength={200}
            />
            
            <TextArea 
              label="Action" 
              value={action} 
              onChange={setAction} 
              placeholder="e.g., Frantically typing..." 
              icon={Play} 
              maxLength={200}
            />
            
            <TextArea 
              label="The Viral Twist" 
              value={twist} 
              onChange={setTwist} 
              placeholder="e.g., Suddenly gravity reverses..." 
              tip="Shareable moment" 
              rows={1} 
              icon={Ghost} 
              onMagicClick={handleMagicTwist} 
              magicLoading={generatingField === 'twist'}
              maxLength={150}
            />
          </Card>

          <Card title="Technical Specs" icon={Camera}>
             {proMode && (
                <div className="mb-4 p-3 bg-slate-800/50 border border-amber-500/20 rounded-lg">
                   <div className="flex items-center gap-2 text-[10px] font-bold text-amber-400 uppercase tracking-wider mb-2">
                      <Sliders size={12} /> Pro Mode Active
                   </div>
                   <div className="grid grid-cols-2 gap-2 text-xs text-slate-400">
                      <div>Aspect: 9:16</div>
                      <div>Quality: High</div>
                   </div>
                </div>
             )}
             <TextArea 
               label="Visual Style" 
               value={visualStyle} 
               onChange={setVisualStyle} 
               placeholder="e.g., Cinematic realism, 35mm film grain..." 
               rows={1} 
               maxLength={200}
             />
            <div className="grid grid-cols-2 gap-4">
              <TextArea 
                label="Camera" 
                value={camera} 
                onChange={setCamera} 
                placeholder="e.g., Slow dolly zoom..." 
                rows={1} 
                maxLength={150}
              />
              <TextArea 
                label="Lighting" 
                value={lighting} 
                onChange={setLighting} 
                placeholder="e.g., Chiaroscuro..." 
                rows={1} 
                maxLength={150}
              />
            </div>
          </Card>

          {model === 'Veo3' && (
            <Card title="Veo 3 Audio & Dialogue" icon={Mic} className="border-blue-900/30">
               <div className="flex justify-end mb-2">
                 <button 
                   onClick={handleMagicAudio} 
                   disabled={generatingField === 'audio'} 
                   className="text-xs flex items-center gap-1.5 text-blue-400 hover:text-blue-300 transition-colors bg-blue-900/20 px-2 py-1 rounded border border-blue-500/20 hover:border-blue-400"
                 >
                   {generatingField === 'audio' ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />} 
                   Generate Audio
                 </button>
               </div>
               <TextArea 
                 label="Sound Effects" 
                 value={audio} 
                 onChange={setAudio} 
                 placeholder="e.g., Distant sirens, rain..." 
                 rows={1} 
                 icon={Music} 
                 maxLength={200}
               />
              <TextArea 
                label="Dialogue" 
                value={dialogue} 
                onChange={setDialogue} 
                placeholder='e.g., "I have a bad feeling..."' 
                rows={1} 
                tip="Lip-sync" 
                maxLength={100}
              />
            </Card>
          )}

          {/* Prompt History */}
          <PromptHistory 
            history={generationHistory}
            onSelect={handleSelectHistory}
            onFavorite={addToFavorites}
            favorites={favorites}
          />
        </div>

        {/* Right: Output & Analytics */}
        <div className="lg:col-span-4 space-y-6">
          <div className="sticky top-28 space-y-6">
            
            {/* 1. Main Prompt Output */}
            <div className="bg-black border border-slate-800 rounded-xl overflow-hidden shadow-2xl relative">
              <div className="bg-slate-900 px-4 py-3 border-b border-slate-800 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-yellow-500"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-green-500"></div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider ${
                    model === 'Veo3' ? 'bg-blue-900/50 text-blue-400' : 'bg-purple-900/50 text-purple-400'
                  }`}>
                    {model} Prompt
                  </span>
                  {predictViralScore(finalPrompt) > 0 && (
                    <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                      predictViralScore(finalPrompt) >= 8 ? 'bg-green-900/50 text-green-400' :
                      predictViralScore(finalPrompt) >= 5 ? 'bg-yellow-900/50 text-yellow-400' :
                      'bg-red-900/50 text-red-400'
                    }`}>
                      Score: {predictViralScore(finalPrompt)}
                    </span>
                  )}
                </div>
              </div>
              <div className="p-5">
                <div className="font-mono text-xs text-slate-300 whitespace-pre-wrap leading-loose min-h-[300px] max-h-[500px] overflow-y-auto">
                  {finalPrompt || "Your generated prompt will appear here...\n\n💡 Tip: Enter a concept and press Ctrl+Enter to generate"}
                </div>
              </div>
              <div className="bg-slate-900 p-4 border-t border-slate-800 flex gap-2">
                <Button onClick={() => copyToClipboard(finalPrompt)} variant={model === 'Veo3' ? 'primary' : 'accent'} className="flex-1 justify-center py-3" disabled={!finalPrompt}>
                  <Copy size={16} /> Copy (Ctrl+C)
                </Button>
              </div>
            </div>

            {/* 2. Launch Pack */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
              <h4 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-2">
                <MessageSquare size={14} className="text-cyan-500" /> Launch Pack
              </h4>
              
              <div className="grid grid-cols-2 gap-2 mb-3">
                <Button 
                  onClick={handleGenerateCaption} 
                  disabled={!finalPrompt || isWritingCaption} 
                  variant="social" 
                  className="w-full justify-center"
                >
                  {isWritingCaption ? <Loader2 size={14} className="animate-spin" /> : <MessageSquare size={14} />} 
                  Captions
                </Button>
                <Button 
                  onClick={handleExtendSequence} 
                  disabled={!finalPrompt || isExtending} 
                  variant="extend" 
                  className="w-full justify-center"
                >
                  {isExtending ? <Loader2 size={14} className="animate-spin" /> : <Film size={14} />} 
                  Extend
                </Button>
              </div>

              {captionResult && (
                <div className="animate-in fade-in slide-in-from-bottom-2 mb-3">
                  <div className="text-[10px] text-slate-500 font-bold mb-1 uppercase">Generated Caption</div>
                  <textarea 
                    readOnly 
                    value={captionResult} 
                    className="w-full h-24 bg-slate-950 border border-slate-700 rounded-lg p-3 text-xs text-slate-300 resize-none focus:outline-none" 
                  />
                  <button 
                    onClick={() => copyToClipboard(captionResult)} 
                    className="mt-1 text-xs text-blue-400 hover:underline w-full text-right"
                  >
                    Copy Caption
                  </button>
                </div>
              )}
            </div>

            {/* 3. Viral Audit */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
              <h4 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-2">
                <TrendingUp size={14} className="text-rose-500" /> Viral Audit
              </h4>
              
              {!auditResult ? (
                <Button 
                  onClick={handleViralAudit} 
                  disabled={!finalPrompt || isAuditing} 
                  variant="audit" 
                  className="w-full justify-center"
                >
                  {isAuditing ? <Loader2 size={16} className="animate-spin" /> : <TrendingUp size={16} />} 
                  Analyze
                </Button>
              ) : (
                <div className="space-y-3 animate-in fade-in slide-in-from-bottom-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-300">Viral Score</span>
                    <span className={`text-lg font-bold ${
                      auditResult.score >= 8 ? 'text-green-400' : 
                      auditResult.score >= 5 ? 'text-yellow-400' : 
                      'text-red-400'
                    }`}>
                      {auditResult.score}/10
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 p-2 bg-slate-800 rounded">
                    <strong>Critique:</strong> {auditResult.critique}
                  </div>
                  <div className="text-xs text-blue-300 p-2 bg-blue-900/20 border border-blue-500/20 rounded flex flex-col gap-2">
                    <div className="flex items-start gap-2">
                      <CheckCircle2 size={14} className="shrink-0 mt-0.5" />
                      <span><strong>Fix:</strong> {auditResult.improvement}</span>
                    </div>
                    <Button 
                      onClick={handleApplyFix} 
                      disabled={isFixing} 
                      variant="fix" 
                      className="w-full justify-center text-[10px] py-1 h-7"
                    >
                      {isFixing ? <Loader2 size={12} className="animate-spin" /> : <Hammer size={12} />} 
                      Auto-Fix
                    </Button>
                  </div>
                  <button 
                    onClick={() => setAuditResult(null)} 
                    className="text-[10px] text-slate-500 underline w-full text-center"
                  >
                    Reset
                  </button>
                </div>
              )}
            </div>

            {/* Keyboard Shortcuts Help */}
            <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-3">
              <h5 className="text-[10px] font-bold text-slate-500 uppercase mb-2">Keyboard Shortcuts</h5>
              <div className="grid grid-cols-2 gap-2 text-[10px]">
                <div className="flex items-center gap-2">
                  <kbd className="px-1.5 py-0.5 bg-slate-800 rounded text-slate-400">Ctrl</kbd>
                  <span className="text-slate-400">+</span>
                  <kbd className="px-1.5 py-0.5 bg-slate-800 rounded text-slate-400">Enter</kbd>
                  <span className="text-slate-500">Generate</span>
                </div>
                <div className="flex items-center gap-2">
                  <kbd className="px-1.5 py-0.5 bg-slate-800 rounded text-slate-400">Ctrl</kbd>
                  <span className="text-slate-400">+</span>
                  <kbd className="px-1.5 py-0.5 bg-slate-800 rounded text-slate-400">C</kbd>
                  <span className="text-slate-500">Copy</span>
                </div>
                <div className="flex items-center gap-2">
                  <kbd className="px-1.5 py-0.5 bg-slate-800 rounded text-slate-400">Ctrl</kbd>
                  <span className="text-slate-400">+</span>
                  <kbd className="px-1.5 py-0.5 bg-slate-800 rounded text-slate-400">E</kbd>
                  <span className="text-slate-500">Enhance</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
