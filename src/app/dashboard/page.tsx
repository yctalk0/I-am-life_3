
"use client";
// The exported code uses Tailwind CSS. Install Tailwind CSS in your dev environment to ensure all styles work.
import React, { useState, useEffect, useCallback, useRef, Suspense } from 'react';
import Link from 'next/link';
import ProtectedRoute from '@/components/ProtectedRoute';
import { getImageUrl } from '@/lib/getImageUrl';
import { scheduleNotifications, moodAffirmations, allTopics as allTopicsFromNotifications, addNotification } from '@/lib/notifications';
import ShareSheet from '@/components/share-sheet';
import { getSetting, setSetting } from '@/lib/db';
import { toDataURL } from '@/lib/toDataURL';
import { useSearchParams } from 'next/navigation';

interface AppProps {
  initialTab: string | null;
}

const App: React.FC<AppProps> = ({ initialTab }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [sessionTime, setSessionTime] = useState(0);
  const [currentMood, setCurrentMood] = useState('Neutral');
  const [activeTab, setActiveTab] = useState('auto');
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [sessionTimer, setSessionTimer] = useState<number | null>(null);
  const [formattedDate, setFormattedDate] = useState('');
  const [backgroundImage, setBackgroundImage] = useState<string | null>(null);
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [isFirstAffirmation, setIsFirstAffirmation] = useState(true);

  useEffect(() => {
    if (initialTab === 'deep') {
        setActiveTab('deep');
    }
  }, [initialTab]);

  const mirrorWorkSteps = [
{
title: 'Preparation',
subtitle: 'Setting up your space',
icon: 'fa-spa',
instructions: [
'Find a quiet, well-lit space with a mirror',
'Take a few deep breaths to center yourself',
'Stand or sit comfortably in front of the mirror'
]
},
{
title: 'Initial Connection',
subtitle: 'Building presence',
icon: 'fa-eye',
instructions: [
'Look into your own eyes in the mirror',
'Maintain gentle eye contact for 1-2 minutes',
'Notice any emotions or thoughts that arise'
]
},
{
title: 'Affirmations',
subtitle: 'Speaking your truth',
icon: 'fa-heart',
instructions: [
'Say "I love and accept myself exactly as I am"',
'Say "I am worthy of love, respect, and happiness"',
'Say "I trust in my inner wisdom and strength"'
]
},
{
title: 'Self-Dialogue',
subtitle: 'Heart-to-heart conversation',
icon: 'fa-comments',
instructions: [
'Express gratitude to yourself',
'Share your hopes and dreams',
'Offer words of encouragement'
]
},
{
title: 'Emotional Release',
subtitle: 'Processing feelings',
icon: 'fa-water',
instructions: [
'Allow any emotions to surface',
'Practice self-compassion',
'Release any judgment or criticism'
]
},
{
title: 'Closing Practice',
subtitle: 'Completing the session',
icon: 'fa-star',
instructions: [
'Place your hand on your heart',
'Take three deep breaths',
'Smile at yourself with genuine warmth'
]
}
];
const startMirrorSession = () => {
setCurrentStep(0);
setSessionTime(0);
setIsSessionActive(true);
const timer = window.setInterval(() => {
setSessionTime(prev => prev + 1);
}, 1000);
setSessionTimer(timer);
};
useEffect(() => {
return () => {
if (sessionTimer) {
clearInterval(sessionTimer);
}
};
}, [sessionTimer]);
const navigateStep = (direction: 'prev' | 'next') => {
const newStep = direction === 'next' ?
Math.min(currentStep + 1, mirrorWorkSteps.length - 1) :
Math.max(currentStep - 1, 0);
setCurrentStep(newStep);
};
const formatTime = (seconds: number): string => {
const minutes = Math.floor(seconds / 60);
const remainingSeconds = seconds % 60;
return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
};
const endSession = () => {
if (sessionTimer) {
clearInterval(sessionTimer);
}
setIsSessionActive(false);
// Show completion message
const messageElement = document.createElement('div');
messageElement.className = 'fixed top-4 left-1/2 transform -translate-x-1/2 bg-[#00ffcc] text-[#1a2634] px-6 py-3 rounded-md font-medium z-50 opacity-0 transition-opacity duration-300';
messageElement.textContent = 'Mirror work session completed! Great job!';
document.body.appendChild(messageElement);
window.setTimeout(() => messageElement.classList.add('opacity-100'), 100);
window.setTimeout(() => {
messageElement.classList.remove('opacity-100');
window.setTimeout(() => document.body.removeChild(messageElement), 300);
}, 3000);
};
const [scheduleType, setScheduleType] = useState('random');
const [selectedDays, setSelectedDays] = useState<string[]>([]);
const [startTime, setStartTime] = useState('09:00');
const [endTime, setEndTime] = useState('18:00');
const [repeatOption, setRepeatOption] = useState('daily');
const [autoTurnOn, setAutoTurnOn] = useState(false);
const [selectedTopic, setSelectedTopic] = useState('');
const [showMoreTopics, setShowMoreTopics] = useState(false);
const [showSoundModal, setShowSoundModal] = useState(false);
const [selectedCategory, setSelectedCategory] = useState('all');
const [selectedDuration, setSelectedDuration] = useState('all');
const [selectedPurpose, setSelectedPurpose] = useState('all');
const [showPlayer, setShowPlayer] = useState(false);
const [currentTrack, setCurrentTrack] = useState<any>(null);
const [isPlaying, setIsPlaying] = useState(false);
const [currentTime, setCurrentTime] = useState(0);
const [duration, setDuration] = useState(0);
const [volume, setVolume] = useState(80);
const [isLooping, setIsLooping] = useState(false);
const [timer, setTimer] = useState<number | null>(null);
const [isFavorite, setIsFavorite] = useState(false);
const [isBookmarked, setIsBookmarked] = useState(false);
const [showShareDialog, setShowShareDialog] = useState(false);
const [shareNote, setShareNote] = useState('');
const [showTemplatesModal, setShowTemplatesModal] = useState(false);
const [templateSearchQuery, setTemplateSearchQuery] = useState('');
const [templateCategory, setTemplateCategory] = useState('all');
const [showRecipientDialog, setShowRecipientDialog] = useState(false);
const [contactSearchQuery, setContactSearchQuery] = useState('');
const [selectedContacts, setSelectedContacts] = useState<string[]>([]);
const [showPlanetaryModal, setShowPlanetaryModal] = useState(false);
const [showMirrorWorkSession, setShowMirrorWorkSession] = useState(false);
const [deliveryMethod, setDeliveryMethod] = useState('push');

const soundHealingTracks = [
    {
        category: 'Singing Bowls',
        tracks: [
            { id: 'sb1', name: 'Chakra Balance', benefits: 'Align all seven chakras', duration: '15 min', image: getImageUrl('sound-healing') },
            { id: 'sb2', name: 'Deep Relaxation', benefits: 'Calm your mind and body', duration: '20 min', image: getImageUrl('sound-healing') },
        ]
    },
    {
        category: 'Tibetan Bells',
        tracks: [
            { id: 'tb1', name: 'Mindfulness Meditation', benefits: 'Enhance your focus', duration: '10 min', image: getImageUrl('sound-healing') },
        ]
    },
];
const [topicAffirmations, setTopicAffirmations] = useState<string[]>([]);
const allTopics = allTopicsFromNotifications;

useEffect(() => {
    const loadSettings = async () => {
        const storedScheduleType = await getSetting('scheduleType');
        if (storedScheduleType) {
            setScheduleType(storedScheduleType);
        }
        const storedTopic = localStorage.getItem('selectedTopic');
        if (storedTopic) {
            setSelectedTopic(storedTopic);
        }
        const storedMood = localStorage.getItem('currentMood');
        if (storedMood) {
            setCurrentMood(storedMood);
        }
    };
    loadSettings();
}, []);

useEffect(() => {
    // Set formattedDate on the client side to avoid hydration mismatch
    const today = new Date();
    const options: Intl.DateTimeFormatOptions = { weekday: 'long', month: 'long', day: 'numeric' };
    setFormattedDate(today.toLocaleDateString('en-US', options));


    const handleClickOutside = (event: MouseEvent) => {
        // Handle notification dropdown
        const notificationDropdown = document.getElementById('notification-dropdown');
        const notificationBell = document.getElementById('notification-bell');
        if (notificationDropdown && notificationBell &&
            !notificationDropdown.contains(event.target as Node) &&
            !notificationBell.contains(event.target as Node)) {
            notificationDropdown.classList.add('hidden');
        }
        // Handle schedule dropdown
        const scheduleDropdown = document.getElementById('schedule-dropdown');
        const scheduleSelector = document.getElementById('schedule-selector');
        if (scheduleDropdown && scheduleSelector &&
            !scheduleDropdown.contains(event.target as Node) &&
            !scheduleSelector.contains(event.target as Node)) {
            scheduleDropdown.classList.add('hidden');
        }
    };
    document.addEventListener('click', handleClickOutside);
    return () => {
        document.removeEventListener('click', handleClickOutside);
    };
}, []);
const toggleSelectedDay = (day: string) => {
setSelectedDays(prev =>
prev.includes(day)
? prev.filter(d => d !== day)
: [...prev, day]
);
};
// Daily affirmation
const [dailyAffirmation, setDailyAffirmation] = useState('');
// Mood options with emojis
const moods = [
{ name: 'Happy', emoji: '😊' },
{ name: 'Anxious', emoji: '😰' },
{ name: 'Sad', emoji: '😢' },
{ name: 'Overthinking', emoji: '🤔' },
{ name: 'Angry', emoji: '😠' },
{ name: 'In Love', emoji: '🥰' },
{ name: 'Neutral', emoji: '😐' },
{ name: 'Tired', emoji: '😴' },
{ name: 'Vulnerable', emoji: '🥺' },
{ name: 'Grateful', emoji: '🙏' },
{ name: 'Excited', emoji: '🤩' },
{ name: 'Confused', emoji: '😕' },
{ name: 'Inspired', emoji: '✨' },
{ name: 'Lonely', emoji: '💔' },
{ name: 'Frustrated', emoji: '😤' },
{ name: 'Confident', emoji: '💪' },
{ name: 'Joyful', emoji: '😄' },
{ name: 'Peaceful', emoji: '😌' },
{ name: 'Hopeful', emoji: '🌟' },
{ name: 'Energetic', emoji: '⚡' },
{ name: 'Calm', emoji: '🌸' },
{ name: 'Stressed', emoji: '😫' },
{ name: 'Content', emoji: '☺️' },
{ name: 'Motivated', emoji: '🔥' }
];
// Topics for affirmations
const topics = [
{ name: 'Wealth', icon: 'fa-coins', prompt: 'A golden coin with rays of light, minimalist 3D icon, subject fills 80 percent of frame, isolated on white background, centered composition, soft lighting, subtle shadows, clean design, wealth symbol, prosperity representation, financial success icon, money management, abundance visualization, economic growth imagery, investment concept' },
{ name: 'Health', icon: 'fa-heart-pulse', prompt: 'A vibrant red heart with a pulse line, minimalist 3D icon, subject fills 80 percent of frame, isolated on white background, centered composition, soft lighting, subtle shadows, clean design, health symbol, wellness representation, vitality icon, physical fitness, medical concept, healthcare imagery, wellbeing visualization' },
{ name: 'Love', icon: 'fa-heart', prompt: 'A soft pink heart with gentle glow, minimalist 3D icon, subject fills 80 percent of frame, isolated on white background, centered composition, soft lighting, subtle shadows, clean design, love symbol, relationship representation, romance icon, emotional connection, affection concept, partnership imagery, compassion visualization' },
{ name: 'Career', icon: 'fa-briefcase', prompt: 'A professional briefcase with subtle details, minimalist 3D icon, subject fills 80 percent of frame, isolated on white background, centered composition, soft lighting, subtle shadows, clean design, career symbol, professional representation, business icon, work concept, job imagery, professional growth visualization, success indicator' },
{ name: 'Confidence', icon: 'fa-bolt', prompt: 'A dynamic lightning bolt with energy waves, minimalist 3D icon, subject fills 80 percent of frame, isolated on white background, centered composition, soft lighting, subtle shadows, clean design, confidence symbol, strength representation, power icon, self-assurance concept, courage imagery, personal growth visualization, empowerment indicator' },
{ name: 'Spirituality', icon: 'fa-spa', prompt: 'A serene lotus flower with subtle glow, minimalist 3D icon, subject fills 80 percent of frame, isolated on white background, centered composition, soft lighting, subtle shadows, clean design, spirituality symbol, mindfulness representation, meditation icon, inner peace concept, zen imagery, spiritual growth visualization, enlightenment indicator' },
{ name: 'Motivation', icon: 'fa-fire', prompt: 'A vibrant flame with dynamic movement, minimalist 3D icon, subject fills 80 percent of frame, isolated on white background, centered composition, soft lighting, subtle shadows, clean design, motivation symbol, drive representation, passion icon, determination concept, ambition imagery, goal achievement visualization, inspiration indicator' },
];
const messageTemplates = [
    {
        category: 'Business',
        templates: [
            { id: 'b1', name: 'Follow-Up', description: 'Gentle follow-up after a meeting.', preview: 'Hi [Name], just following up on our chat...', image: getImageUrl('message-templates') },
            { id: 'b2', name: 'Thank You', description: 'Express gratitude to a client.', preview: 'Thank you for your business, [Name]!', image: getImageUrl('message-templates') },
        ]
    },
    {
        category: 'Personal',
        templates: [
            { id: 'p1', name: 'Happy Birthday', description: 'Warm birthday wishes.', preview: 'Happy Birthday, [Name]! Wishing you the best.', image: getImageUrl('message-templates') },
            { id: 'p2', name: 'Check-In', description: 'A friendly "how are you?".', preview: 'Hey [Name], how have you been?', image: getImageUrl('message-templates') },
        ]
    },
];

const contacts = [
    { id: '1', name: 'John Doe', phone: '123-456-7890', avatar: 'JD' },
    { id: '2', name: 'Jane Smith', phone: '098-765-4321', avatar: 'JS' },
    { id: '3', name: 'Alice Johnson', phone: '555-555-5555', avatar: 'AJ' },
];

// Deep affirm tools
const deepAffirmTools = [
{ name: 'Writing', icon: 'fa-pen-to-square' },
{ name: 'Speaking', icon: 'fa-microphone' },
{ name: 'Mirror Work', icon: 'fa-mirror' },
{ name: 'Breathing', icon: 'fa-wind' },
{ name: 'Immersion', icon: 'fa-headphones' },
];
// Custom flows
const customFlows = [
{ name: 'Health', icon: 'fa-stethoscope' },
{ name: 'Wealth', icon: 'fa-sack-dollar' },
{ name: 'Numerology', icon: 'fa-hashtag' },
{ name: 'Sound Healing', icon: 'fa-music' },
{ name: 'Chakra Meditation', icon: 'fa-om' },
{ name: 'Planetary Tracks', icon: 'fa-planet-ringed' },
];
// Streak data
const streakData = {
current: 12,
longest: 28,
total: 145
};
// Share platforms
const sharePlatforms = [
{ name: 'WhatsApp', icon: 'fa-whatsapp', color: 'bg-green-500' },
{ name: 'Twitter', icon: 'fa-twitter', color: 'bg-blue-400' },
{ name: 'Facebook', icon: 'fa-facebook-f', color: 'bg-blue-600' },
{ name: 'Email', icon: 'fa-envelope', color: 'bg-red-500' },
{ name: 'Copy Link', icon: 'fa-link', color: 'bg-gray-600' },
];

const updateAffirmation = (affirmation: string) => {
    setDailyAffirmation(affirmation);
    localStorage.setItem('dailyAffirmation', affirmation);
    addNotification({
        type: 'system',
        icon: 'fa-bell',
        iconBg: 'bg-blue-500/20',
        iconColor: 'text-blue-500',
        content: `New affirmation generated: "${affirmation}"`,
      });
};

const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null);

const handleSelection = (type: 'mood' | 'topic', value: string) => {
    if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
    }

    debounceTimeoutRef.current = setTimeout(() => {
        let newAffirmation = '';
        let topicName: string | null = null;
        let mood: string | null = null;

        if (type === 'mood') {
            setCurrentMood(value);
            setSelectedTopic('');
            localStorage.setItem('currentMood', value);
            localStorage.removeItem('selectedTopic');
            mood = value;
            const affirmations = moodAffirmations[value as keyof typeof moodAffirmations] || moodAffirmations['Neutral'];
            newAffirmation = affirmations[Math.floor(Math.random() * affirmations.length)];
            setTopicAffirmations([]);
        } else {
            setSelectedTopic(value);
            setCurrentMood('');
            localStorage.setItem('selectedTopic', value);
            localStorage.removeItem('currentMood');
            topicName = value;
            const topicData = allTopics.find(t => t.name === value);
            const affirmations = topicData?.affirmations;
            if (affirmations && affirmations.length > 0) {
                newAffirmation = affirmations[Math.floor(Math.random() * affirmations.length)];
                setTopicAffirmations(affirmations);
            }
        }

        if (newAffirmation) {
            updateAffirmation(newAffirmation);
            addNotification({
                type: 'system',
                icon: 'fa-cogs',
                iconBg: 'bg-purple-500/20',
                iconColor: 'text-purple-500',
                content: `Notification theme updated to: ${value}`,
            });

            const messageElement = document.createElement('div');
            messageElement.className = 'fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-[#00ffcc] text-[#1a2634] px-6 py-3 rounded-md font-medium z-50 opacity-0 transition-opacity duration-300';
            messageElement.textContent = `New ${value} affirmation generated!`;
            document.body.appendChild(messageElement);
            window.setTimeout(() => messageElement.classList.add('opacity-100'), 100);
            window.setTimeout(() => {
                messageElement.classList.remove('opacity-100');
                window.setTimeout(() => document.body.removeChild(messageElement), 300);
            }, 2000);

            scheduleNotifications(scheduleType, topicName, mood, newAffirmation);
            if (isFirstAffirmation) {
                setIsFirstAffirmation(false);
            }
        }
    }, 500); // 500ms debounce delay
};

const handleMoodSelect = (mood: string) => {
    handleSelection('mood', mood);
};

const handleTopicSelect = (topicName: string) => {
    handleSelection('topic', topicName);
};

// Handle share
const handleShare = (platform: string) => {
// In a real app, this would implement the actual sharing functionality
console.log(`Sharing via ${platform}: "${dailyAffirmation}" ${shareNote ? `- ${shareNote}` : ''}`);
setShowShareDialog(false);
setShareNote('');
};
// Toggle contact selection
const toggleContactSelection = (contactId: string) => {
setSelectedContacts(prev =>
prev.includes(contactId)
? prev.filter(id => id !== contactId)
: [...prev, contactId]
);
};
// Filter contacts based on search query
const filteredContacts = contacts.filter(contact =>
contact.name.toLowerCase().includes(contactSearchQuery.toLowerCase()) ||
contact.phone.includes(contactSearchQuery)
);
// Filter templates based on search and category
const filteredTemplates = messageTemplates
.filter(category => templateCategory === 'all' || category.category === templateCategory)
.map(category => ({
...category,
templates: category.templates.filter(template =>
template.name.toLowerCase().includes(templateSearchQuery.toLowerCase()) ||
template.description.toLowerCase().includes(templateSearchQuery.toLowerCase())
)
}))
.filter(category => category.templates.length > 0);
// Handle schedule settings save
const handleSaveSettings = () => {
    setSetting('scheduleType', scheduleType);
    scheduleNotifications(scheduleType, selectedTopic, currentMood, dailyAffirmation);
    const messageElement = document.createElement('div');
    messageElement.className = 'fixed top-4 left-1/2 transform -translate-x-1/2 bg-[#00ffcc] text-[#1a2634] px-6 py-3 rounded-md font-medium z-50 opacity-0 transition-opacity duration-300';
    messageElement.textContent = 'Your setting has been successfully saved';
    document.body.appendChild(messageElement);
    window.setTimeout(() => messageElement.classList.add('opacity-100'), 100);
    window.setTimeout(() => {
        messageElement.classList.remove('opacity-100');
        window.setTimeout(() => document.body.removeChild(messageElement), 300);
    }, 3000);
};

useEffect(() => {
    const initializeApp = async () => {
        const lastUpdatedDate = localStorage.getItem('lastUpdateDate');
        const today = new Date().toLocaleDateString();
        let imageUrl = localStorage.getItem('backgroundImageUrl');

        if (lastUpdatedDate !== today || !imageUrl) {
            imageUrl = getImageUrl('background_images');
            if (imageUrl) {
                localStorage.setItem('backgroundImageUrl', imageUrl);
            }
            localStorage.setItem('lastUpdateDate', today);
        }

        setBackgroundImage(imageUrl);
        if (imageUrl) {
            const dataUrl = await toDataURL(imageUrl);
            setDataUrl(dataUrl);
        }
        
        const storedAffirmation = localStorage.getItem('dailyAffirmation');
        if (storedAffirmation) {
            setDailyAffirmation(storedAffirmation);
        }
        
        const storedTopic = localStorage.getItem('selectedTopic');
        const storedMood = localStorage.getItem('currentMood');

        if (storedTopic) {
            setSelectedTopic(storedTopic);
            setCurrentMood('');
        } else if (storedMood) {
            setCurrentMood(storedMood);
            setSelectedTopic('');
        }

        if (storedAffirmation) {
          scheduleNotifications(scheduleType, storedTopic, storedMood, storedAffirmation);
        }
    };

    initializeApp();
}, []);


const getNewAffirmation = async () => {
    let newAffirmation: string;

    if (selectedTopic) {
        const topicData = allTopics.find(t => t.name === selectedTopic);
        if (topicData && topicData.affirmations) {
            newAffirmation = topicData.affirmations[Math.floor(Math.random() * topicData.affirmations.length)];
        } else {
            // Fallback if no affirmations are found for the topic
            newAffirmation = "A new affirmation is coming your way.";
        }
    } else if (currentMood) {
        const affirmations = moodAffirmations[currentMood as keyof typeof moodAffirmations] || moodAffirmations['Neutral'];
        newAffirmation = affirmations[Math.floor(Math.random() * affirmations.length)];
    } else {
        newAffirmation = "Select a mood or topic to get an affirmation.";
    }

    updateAffirmation(newAffirmation);
};
return (
<div className="relative bg-[#1a2634] min-h-screen pb-16 text-white">
{/* Nav Bar */}
<div className="fixed w-full top-0 z-50 bg-[#1a2634]/80 backdrop-blur-sm border-b border-gray-700">
<div className="flex justify-between items-center px-4 py-3 mt-9">
<div className="flex items-center">
<img
src="https://placehold.co/32x32.png"
alt="LIFE I AM Logo"
className="h-8 w-8 mr-2"
/>
<div className="text-lg font-semibold text-white">LIFE I AM</div>
</div>
<div className="flex items-center space-x-4">
</div>
</div>
</div>
{/* Main Content */}
{showMirrorWorkSession ? (
<div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center">
<div className="w-full h-full max-w-md p-6 relative">
{/* Close Button */}
<button
onClick={() => {
if (window.confirm('Are you sure you want to end your mirror work session?')) {
setShowMirrorWorkSession(false);
endSession();
}
}}
className="absolute top-4 right-4 text-white/60 hover:text-white"
>
<i className="fas fa-times text-xl"></i>
</button>
{/* Session Header */}
<div className="mb-8 text-center">
<h2 className="text-2xl font-bold text-white mb-2" id="session-title">
{mirrorWorkSteps[currentStep].title}
</h2>
<p className="text-white/70" id="session-subtitle">
{mirrorWorkSteps[currentStep].subtitle}
</p>
<div className="mt-4 text-[#00ffcc] font-mono text-xl" id="session-timer">
{formatTime(sessionTime)}
</div>
</div>
{/* Progress Bar */}
<div className="mb-8">
<div className="h-1 bg-white/20 rounded-full overflow-hidden">
<div
className="h-full bg-[#00ffcc]"
style={{width: `${(currentStep / (mirrorWorkSteps.length - 1)) * 100}%`}}
></div>
</div>
<div className="flex justify-between mt-2 text-sm text-white/60">
<span>Step {currentStep + 1}</span>
<span>{mirrorWorkSteps.length} Steps</span>
</div>
</div>
{/* Step Content */}
<div id="step-content" className="mb-8">
<div className="bg-[#2a3844] rounded-md p-4 mb-4">
<div className="flex items-center gap-3 mb-3">
<div className="w-10 h-10 rounded-full bg-[#00ffcc]/20 flex items-center justify-center">
<i className={`fas ${mirrorWorkSteps[currentStep].icon} text-[#00ffcc]`}></i>
</div>
<h3 className="text-white font-medium">{mirrorWorkSteps[currentStep].title}</h3>
</div>
<ul className="space-y-3 text-white/70 text-sm">
{mirrorWorkSteps[currentStep].instructions.map((instruction, index) => (
<li key={index} className="flex items-start gap-2">
<i className="fas fa-check-circle text-[#00ffcc] mt-1"></i>
<span>{instruction}</span>
</li>
))}
</ul>
</div>
</div>
{/* Navigation Buttons */}
<div className="flex space-x-4">
<button
id="prev-step-btn"
onClick={() => navigateStep('prev')}
className={`flex-1 py-3 bg-[#2a3844] text-white rounded-md font-medium hover:bg-[#2a3844]/80 !rounded-button ${
currentStep === 0 ? 'invisible' : ''
}`}
>
Previous
</button>
<button
id="next-step-btn"
onClick={() => {
if (currentStep === mirrorWorkSteps.length - 1) {
setShowMirrorWorkSession(false);
endSession();
} else {
navigateStep('next');
}
}}
className="flex-1 py-3 bg-[#00ffcc] text-[#1a2634] rounded-md font-medium hover:bg-[#00ffcc]/80 !rounded-button"
>
{currentStep === mirrorWorkSteps.length - 1 ? 'Complete' : 'Next'}
</button>
</div>
</div>
</div>
) : (
<div className="pt-24 pb-16 px-4">
{/* Date Display */}
<div className="mt-4 mb-2">
<p className="text-sm text-white">{formattedDate}</p>
</div>
{/* Daily Affirmation Card */}
<div className="bg-[#2a3844] rounded-md shadow-sm overflow-hidden mb-6 flex flex-col">
    <div className="relative h-48 overflow-hidden">
        {backgroundImage && (
            <img
                src={backgroundImage}
                alt="Daily inspiration"
                className="w-full h-full object-cover"
            />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-4">
            <h3 className="text-white font-medium text-lg">Daily Affirmation</h3>
        </div>
    </div>
    <div className="p-4 flex-grow flex flex-col">
        <p className="text-white text-lg font-medium italic mb-4">"{dailyAffirmation || "My life is filled with wonderful blessings."}"</p>
        <div className="flex justify-between items-center w-full mt-auto">
            <button
                onClick={getNewAffirmation}
                className="text-white text-sm font-medium flex items-center cursor-pointer hover:text-[#00ffcc]"
            >
                <i className="fas fa-sync-alt mr-1"></i> New Affirmation
            </button>
            <div className="flex space-x-3">
                <button
                    id="bookmark-button"
                    onClick={() => {
                        setIsBookmarked(!isBookmarked);
                        const messageElement = document.createElement('div');
                        messageElement.className = 'fixed top-4 left-1/2 transform -translate-x-1/2 bg-[#00ffcc] text-[#1a2634] px-6 py-3 rounded-md font-medium z-50 opacity-0 transition-opacity duration-300';
                        messageElement.textContent = isBookmarked ? 'Bookmark removed' : 'Affirmation bookmarked';
                        document.body.appendChild(messageElement);
                        window.setTimeout(() => messageElement.classList.add('opacity-100'), 100);
                        window.setTimeout(() => {
                            messageElement.classList.remove('opacity-100');
                            window.setTimeout(() => document.body.removeChild(messageElement), 300);
                        }, 2000);
                    }}
                    className={`w-8 h-8 rounded-full flex items-center justify-center cursor-pointer !rounded-button ${
                        isBookmarked
                            ? 'bg-[#00ffcc] text-[#1a2634] hover:bg-[#00ffcc]/80'
                            : 'bg-[#1a2634] text-white hover:bg-[#2a3844]'
                    }`}
                >
                    <i className="fas fa-bookmark"></i>
                </button>
                <button
                    id="share-button"
                    onClick={() => setShowShareDialog(true)}
                    className="w-8 h-8 rounded-full bg-[#1a2634] flex items-center justify-center text-white cursor-pointer hover:bg-[#2a3844] !rounded-button"
                >
                    <i className="fas fa-share-alt"></i>
                </button>
            </div>
        </div>
    </div>
</div>
{/* Mode Switcher */}
<div className="bg-[#2a3844] p-1 rounded-md flex mb-6">
<button
onClick={() => setActiveTab('auto')}
className={`flex-1 py-2 text-center rounded-md cursor-pointer !rounded-button ${
activeTab === 'auto'
? 'bg-[#4F46E5] text-white font-medium shadow-sm'
: 'text-white hover:bg-[#1a2634]/50'
}`}
>
Auto Affirm
</button>
<button
onClick={() => setActiveTab('deep')}
className={`flex-1 py-2 text-center rounded-md cursor-pointer !rounded-button ${
activeTab === 'deep'
? 'bg-[#4F46E5] text-white font-medium shadow-sm'
: 'text-white hover:bg-[#1a2634]/50'
}`}
>
Deep Affirm
</button>
</div>
{/* Content based on active tab */}
{activeTab === 'auto' ? (
<>
{/* Active Notification Theme */}
<div className="bg-[#2a3844] rounded-md p-4 shadow-sm mb-6">
<div className="flex items-center justify-between mb-3">
<h3 className="text-white font-medium">Active Notification Theme</h3>
<span className="text-[#00ffcc] text-sm px-2 py-0.5 rounded-full bg-[#00ffcc]/10">Active</span>
</div>
<div className="flex items-center gap-4">
<div className="w-12 h-12 rounded-full bg-[#00ffcc]/20 flex items-center justify-center">
{selectedTopic ? (
<i className={`fas ${allTopics.find(t => t.name === selectedTopic)?.icon || 'fa-star'} text-[#00ffcc] text-xl`}></i>
) : (
<span className="text-2xl">{moods.find(m => m.name === currentMood)?.emoji}</span>
)}
</div>
<div className="flex-1">
<div className="flex items-center gap-2">
<h4 className="text-white font-medium">
{selectedTopic || currentMood}
</h4>
{selectedTopic && (
<span className="text-xs text-white/40">•</span>
)}
{selectedTopic && (
<span className="text-xs text-white/40">Focus</span>
)}
</div>
<p className="text-white/60 text-sm">
{selectedTopic ? 'Receiving focus-based affirmations' : 'Receiving mood-based affirmations'}
</p>
</div>
</div>
</div>
{/* Topics Grid */}
<h3 className="text-white/90 font-medium mb-3">Choose Your Focus</h3>
<div className="grid grid-cols-4 gap-3 mb-6">
{[...topics.slice(0, 7), {
name: 'More',
icon: 'fa-ellipsis-h',
prompt: ''
}].map((topic) => (
<button
key={topic.name}
onClick={() => {
if (topic.name === 'More') {
setShowMoreTopics(prev => !prev);
} else {
handleTopicSelect(topic.name);
}
}}
className="flex flex-col items-center cursor-pointer !rounded-button"
>
<div className={`w-14 h-14 rounded-full mb-1 flex items-center justify-center ${
selectedTopic === topic.name
? 'bg-[#00ffcc] text-[#1a2634] border-2 border-[#00ffcc]/30'
: 'bg-[#2a3844] text-white/70 hover:bg-[#2a3844]/80'
}`}>
<i className={`fas ${topic.icon} text-lg`}></i>
</div>
<p className="text-xs text-white whitespace-nowrap overflow-hidden text-overflow-ellipsis">{topic.name}</p>
</button>
))}
</div>
{showMoreTopics && (
<div className="grid grid-cols-4 gap-3 mb-6">
{allTopics.filter(t => !topics.slice(0, 7).map(t2 => t2.name).includes(t.name)).map((topic) => (
<button
key={topic.name}
onClick={() => handleTopicSelect(topic.name)}
className="flex flex-col items-center cursor-pointer !rounded-button"
>
<div className={`w-14 h-14 rounded-full mb-1 flex items-center justify-center ${
selectedTopic === topic.name
? 'bg-[#00ffcc] text-[#1a2634] border-2 border-[#00ffcc]/30'
: 'bg-[#2a3844] text-white/70 hover:bg-[#2a3844]/80'
}`}>
<i className={`fas ${topic.icon} text-lg`}></i>
</div>
<p className="text-xs text-white whitespace-nowrap overflow-hidden text-overflow-ellipsis">{topic.name}</p>
</button>
))}
</div>
)}
{/* Schedule Settings */}
<div className="bg-[#2a3844] rounded-md p-4 shadow-sm mb-6">
<h3 className="text-white font-medium mb-3">Schedule Settings</h3>
<div className="mb-4">
<label className="block text-sm text-white font-bold mb-1">Frequency</label>
<div className="relative">
<select
className="w-full bg-[#1a2634] border-none rounded-md py-2 px-3 appearance-none text-white focus:outline-none focus:ring-2 focus:ring-[#00ffcc]"
onChange={(e) => setScheduleType(e.target.value)}
value={scheduleType}
>
<option value="random">Randomly (Recommended)</option>
<option value="morning">Every Morning (5:00 AM)</option>
<option value="three">Every 3 Hours (5 AM, 8 AM, 11 AM, etc.)</option>
<option value="hourly">Hourly</option>
<option value="half">Every 30 Minutes</option>
</select>
<div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
<i className="fas fa-chevron-down text-white"></i>
</div>
</div>
</div>
<div className="mb-4">
<label className="block text-sm text-white font-bold mb-1">Delivery Method</label>
<div className="flex space-x-3">
<div className="flex items-center">
<div 
onClick={() => setDeliveryMethod('push')}
className={`w-5 h-5 rounded-full flex items-center justify-center cursor-pointer ${
deliveryMethod === 'push' ? 'bg-[#00ffcc] text-[#1a2634]' : 'bg-[#2a3844] text-white/60'
}`}
>
<i className="fas fa-check text-xs"></i>
</div>
<label htmlFor="push" className="ml-2 text-sm text-white font-bold cursor-pointer">Push</label>
</div>
</div>
</div>
<button
id="save-settings-btn"
onClick={handleSaveSettings}
className="w-full bg-purple-700 text-white py-2 rounded-md font-medium cursor-pointer hover:bg-purple-800 active:bg-purple-900 transition-colors !rounded-button"
>
Save Settings
</button>
</div>
{/* Numerology Prediction Card */}
<div className="bg-[#2a3844] rounded-md overflow-hidden shadow-sm mb-6">
<div className="relative h-40">
<img
src={getImageUrl('daily-numerology', '1_daily_numerology.jpg')}
alt="Numerology"
className="w-full h-full object-cover"
/>
<div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-4">
<h3 className="text-white font-medium text-lg">Daily Numerology</h3>
</div>
</div>
<div className="p-4">
<div className="flex items-center justify-between mb-4">
<div>
<h4 className="text-white font-medium">Aditya Sharma</h4>
<p className="text-white/60 text-sm">{formattedDate}</p>
</div>
<div className="flex items-center gap-2">
<div className="flex flex-col items-center">
<span className="text-xs text-white/60">Life Path</span>
<div className="w-10 h-10 rounded-full bg-[#00ffcc]/20 flex items-center justify-center">
<span className="text-[#00ffcc] text-lg font-bold">7</span>
</div>
</div>
<div className="flex flex-col items-center">
<span className="text-xs text-white/60">Destiny</span>
<div className="w-10 h-10 rounded-full bg-[#00ffcc]/20 flex items-center justify-center">
<span className="text-[#00ffcc] text-lg font-bold">4</span>
</div>
</div>
</div>
</div>
<div className="space-y-3">
<div className="bg-[#1a2634] rounded-md p-3">
<div className="flex items-center gap-2 mb-1">
<i className="fas fa-dice text-[#00ffcc]"></i>
<h5 className="text-white font-medium">Lucky Numbers</h5>
</div>
<p className="text-white/70 text-sm">Today's lucky numbers are 3, 7, and 9. Use these numbers for important decisions or activities.</p>
</div>
<div className="bg-[#1a2634] rounded-md p-3">
<div className="flex items-center gap-2 mb-1">
<i className="fas fa-palette text-[#00ffcc]"></i>
<h5 className="text-white font-medium">Lucky Colors</h5>
</div>
<p className="text-white/70 text-sm">Wear or surround yourself with Purple and Gold today for enhanced positive energy and success.</p>
</div>
<div className="bg-[#1a2634] rounded-md p-3">
<div className="flex items-center gap-2 mb-1">
<i className="fas fa-calendar-check text-[#00ffcc]"></i>
<h5 className="text-white font-medium">Favorable Activities</h5>
</div>
<p className="text-white/70 text-sm">Perfect day for creative work, important meetings, and starting new projects. Avoid major financial decisions.</p>
</div>
<div className="bg-[#1a2634] rounded-md p-3">
<div className="flex items-center gap-2 mb-1">
<i className="fas fa-clock text-[#00ffcc]"></i>
<h5 className="text-white font-medium">Auspicious Timing</h5>
</div>
<p className="text-white/70 text-sm">Most favorable hours: 10 AM - 12 PM and 3 PM - 5 PM. Plan important tasks during these times.</p>
</div>
</div>
<button
onClick={() => {
const numerologyModal = document.createElement('div');
numerologyModal.className = 'fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center px-4';
numerologyModal.innerHTML = `
<div class="bg-[#1a2634] rounded-md w-full max-w-md max-h-[90vh] overflow-hidden">
<div className="p-4 border-b border-[#2a3844] flex justify-between items-center">
<h3 className="text-xl font-medium text-white">Your Numerology Report</h3>
<button id="close-numerology-modal" class="text-white/60 hover:text-white">
<i class="fas fa-times text-xl"></i>
</button>
</div>
<div className="p-4 overflow-y-auto max-h-[70vh]">
<!-- Birth Date Analysis -->
<div class="bg-[#2a3844] rounded-md p-4 mb-6">
<div class="flex items-center gap-3 mb-4">
<div className="w-12 h-12 rounded-full bg-purple-500/20 flex items-center justify-center">
<i className="fas fa-calendar-alt text-purple-500"></i>
</div>
<div>
<h4 className="text-white font-medium">Birth Date Analysis</h4>
<p className="text-white/60 text-sm">June 2, 2025</p>
</div>
</div>
<div className="space-y-3">
<div className="flex items-center justify-between">
<span className="text-white/70">Life Path Number</span>
<span className="text-purple-400 font-medium">7</span>
</div>
<div className="flex items-center justify-between">
<span className="text-white/70">Expression Number</span>
<span className="text-purple-400 font-medium">4</span>
</div>
<div className="flex items-center justify-between">
<span className="text-white/70">Soul Urge Number</span>
<span className="text-purple-400 font-medium">9</span>
</div>
<div className="flex items-center justify-between">
<span className="text-white/70">Personality Number</span>
<span className="text-purple-400 font-medium">5</span>
</div>
</div>
</div>
<!-- Life Path Number -->
<div className="bg-[#2a3844] rounded-md p-4 mb-6">
<h4 className="text-white font-medium mb-3">Life Path Number 7</h4>
<p className="text-white/70 text-sm mb-4">
As a Life Path 7, you are the seeker of truth and wisdom. Your analytical mind and spiritual inclination make you an excellent researcher and philosopher.
</p>
<div className="space-y-2">
<div className="bg-[#1a2634] rounded-md p-3">
<h5 className="text-purple-400 text-sm font-medium mb-2">Strengths</h5>
<ul className="text-white/70 text-sm space-y-1">
<li>• Deep analytical thinking</li>
<li>• Strong intuition</li>
<li>• Spiritual awareness</li>
<li>• Technical expertise</li>
</ul>
</div>
<div className="bg-[#1a2634] rounded-md p-3">
<h5 className="text-purple-400 text-sm font-medium mb-2">Challenges</h5>
<ul className="text-white/70 text-sm space-y-1">
<li>• Can be too perfectionist</li>
<li>• May appear distant</li>
<li>• Difficulty trusting others</li>
</ul>
</div>
</div>
</div>
<!-- Expression Number -->
<div className="bg-[#2a3844] rounded-md p-4 mb-6">
<h4 className="text-white font-medium mb-3">Expression Number 4</h4>
<p className="text-white/70 text-sm mb-4">
Your Expression Number 4 reveals your natural abilities in organization and building solid foundations. You are practical, reliable, and have a strong work ethic.
</p>
<div className="space-y-2">
<div className="bg-[#1a2634] rounded-md p-3">
<h5 className="text-purple-400 text-sm font-medium mb-2">Career Paths</h5>
<ul className="text-white/70 text-sm space-y-1">
<li>• Project Management</li>
<li>• Engineering</li>
<li>• Architecture</li>
<li>• Financial Planning</li>
</ul>
</div>
</div>
</div>
<!-- Soul Urge Number -->
<div className="bg-[#2a3844] rounded-md p-4 mb-6">
<h4 className="text-white font-medium mb-3">Soul Urge Number 9</h4>
<p className="text-white/70 text-sm mb-4">
With Soul Urge Number 9, you have a deep desire to serve humanity. You are compassionate, selfless, and naturally drawn to humanitarian causes.
</p>
<div className="bg-[#1a2634] rounded-md p-3">
<h5 className="text-purple-400 text-sm font-medium mb-2">Inner Desires</h5>
<ul className="text-white/70 text-sm space-y-1">
<li>• Making a difference in the world</li>
<li>• Helping others grow</li>
<li>• Creative expression</li>
<li>• Universal love and acceptance</li>
</ul>
</div>
</div>
<!-- Personality Number -->
<div className="bg-[#2a3844] rounded-md p-4 mb-6">
<h4 className="text-white font-medium mb-3">Personality Number 5</h4>
<p className="text-white/70 text-sm mb-4">
Your Personality Number 5 shows that you appear adventurous and adaptable to others. You have a magnetic personality that attracts diverse experiences and people.
</p>
<div className="space-y-2">
<div className="bg-[#1a2634] rounded-md p-3">
<h5 className="text-purple-400 text-sm font-medium mb-2">Social Traits</h5>
<ul className="text-white/70 text-sm space-y-1">
<li>• Versatile communicator</li>
<li>• Natural networker</li>
<li>• Freedom-loving</li>
<li>• Progressive thinker</li>
</ul>
</div>
</div>
</div>
<!-- Recommendations -->
<div className="bg-[#2a3844] rounded-md p-4">
<h4 className="text-white font-medium mb-3">Personal Recommendations</h4>
<div className="space-y-3">
<div className="bg-[#1a2634] rounded-md p-3">
<h5 className="text-purple-400 text-sm font-medium mb-2">Focus Areas</h5>
<ul className="text-white/70 text-sm space-y-1">
<li>• Balance analytical thinking with intuition</li>
<li>• Develop trust in close relationships</li>
<li>• Channel humanitarian desires into practical action</li>
<li>• Embrace change while maintaining stability</li>
</ul>
</div>
<div className="bg-[#1a2634] rounded-md p-3">
<h5 className="text-purple-400 text-sm font-medium mb-2">Lucky Elements</h5>
<div className="grid grid-cols-2 gap-3">
<div>
<p className="text-white/40 text-xs mb-1">Colors</p>
<p className="text-white/70 text-sm">Purple, Blue</p>
</div>
<div>
<p className="text-white/40 text-xs mb-1">Numbers</p>
<p className="text-white/70 text-sm">7, 4, 9</p>
</div>
<div>
<p className="text-white/40 text-xs mb-1">Days</p>
<p className="text-white/70 text-sm">Monday, Thursday</p>
</div>
<div>
<p className="text-white/40 text-xs mb-1">Stones</p>
<p className="text-white/70 text-sm">Amethyst, Sapphire</p>
</div>
</div>
</div>
<!-- Note about results -->
<div className="bg-[#1a2634] rounded-md p-3 border border-[#3a4854]/30">
<div className="flex items-start gap-2">
<i className="fas fa-info-circle text-purple-400 mt-1"></i>
<div className="space-y-2">
<p className="text-white/70 text-xs">
The numerological insights provided are based on traditional calculations and modern interpretations. Results may vary depending on the accuracy and completeness of your provided details.
</p>
<p className="text-white/50 text-xs">
From our end: While we strive to provide accurate readings, these interpretations should be used as guidance rather than definitive predictions. Your personal journey and free will play significant roles in shaping your path.
</p>
</div>
</div>
</div>
</div>
</div>
`;
document.body.appendChild(numerologyModal);
// Close modal handler
const closeBtn = numerologyModal.querySelector('#close-numerology-modal');
if (closeBtn) {
closeBtn.addEventListener('click', () => {
document.body.removeChild(numerologyModal);
});
}
// Close on outside click
numerologyModal.addEventListener('click', (e) => {
if (e.target === numerologyModal) {
document.body.removeChild(numerologyModal);
}
});
}}
className="w-full mt-4 bg-purple-700 text-white py-2 rounded-md font-medium hover:bg-purple-800 !rounded-button no-underline inline-block text-center"
>
Get Detailed Analysis
</button>
</div>
</div>
</>
) : (
<>
{/* Categories */}
<div className="space-y-6">
{/* Custom Flows */}
<div className="grid grid-cols-2 gap-4">
{/* Health Card */}
<div className="bg-[#2a3844] rounded-md overflow-hidden">
<div className="relative h-[140px]">
<img
src="https://firebasestorage.googleapis.com/v0/b/affirmation-station-tc7qu.appspot.com/o/deep-affirm%2F1_health.jpg?alt=media"
alt="Health Flow"
className="w-full h-full object-cover"
data-ai-hint="healing energy"
/>
<div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent p-4 flex flex-col justify-end">
<div className="flex items-center gap-2 mb-2">
<i className="fas fa-crown text-amber-300 text-xs"></i>
<span className="text-white/80 text-[0.6rem]">I Am Infinite • ₹249/mo</span>
</div>
<h3 className="text-white text-base font-medium mb-1">Health</h3>
<p className="text-white/70 text-[0.6rem]">Enhance your physical wellbeing</p>
</div>
</div>
<div className="p-4">
  <Link href="/health" className="w-full no-underline">
    <button className="w-full py-2 bg-[#00ffcc] text-[#1a2634] text-xs rounded-md font-medium hover:bg-[#00ffcc]/80 !rounded-button">
      Health Affirmation
    </button>
  </Link>
</div>
</div>
{/* Wealth Card */}
<div className="bg-[#2a3844] rounded-md overflow-hidden">
<div className="relative h-[140px]">
<img
src={getImageUrl('deep-affirm', '2_wealth.jpg')}
alt="Wealth Flow"
className="w-full h-full object-cover"
data-ai-hint="golden coins"
/>
<div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent p-4 flex flex-col justify-end">
<div className="flex items-center gap-2 mb-2">
<i className="fas fa-crown text-amber-300 text-xs"></i>
<span className="text-white/80 text-[0.6rem]">I Am Empowered • ₹199/mo</span>
</div>
<h3 className="text-white text-base font-medium mb-1">Wealth</h3>
<p className="text-white/70 text-[0.6rem]">Manifest abundance and prosperity</p>
</div>
</div>
<div className="p-4">
  <Link href="/wealth" className="w-full no-underline">
    <button className="w-full py-2 bg-[#00ffcc] text-[#1a2634] text-xs rounded-md font-medium hover:bg-[#00ffcc]/80 !rounded-button">
      Wealth Affirmation
    </button>
  </Link>
</div>
</div>
{/* Breathing Card */}
<div className="bg-[#2a3844] rounded-md overflow-hidden">
<div className="relative h-[140px]">
<img
src={getImageUrl('deep-affirm', '3_breathing.jpg')}
alt="Breathing Flow"
className="w-full h-full object-cover"
data-ai-hint="breathing visualization"
/>
<div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent p-4 flex flex-col justify-end">
<div className="flex items-center gap-2 mb-2">
<i className="fas fa-star text-amber-300 text-xs"></i>
<span className="text-white/80 text-[0.6rem]">I Am Free</span>
</div>
<h3 className="text-white text-base font-medium mb-1">Breathing</h3>
<p className="text-white/70 text-[0.6rem]">Master mindful breathing techniques</p>
</div>
</div>
<div className="p-4">
<Link href="/breathing" className="w-full no-underline">
<button className="w-full py-2 bg-[#00ffcc] text-[#1a2634] text-xs rounded-md font-medium hover:bg-[#00ffcc]/80 !rounded-button">
Start Exercise
</button>
</Link>
</div>
</div>
{/* Night Sound Card */}
<div className="bg-[#2a3844] rounded-md overflow-hidden">
<div className="relative h-[140px]">
<img
src={getImageUrl('deep-affirm', '4_night.jpg')}
alt="Night Sound Flow"
className="w-full h-full object-cover"
data-ai-hint="night sky"
/>
<div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent p-4 flex flex-col justify-end">
<div className="flex items-center gap-2 mb-2">
<i className="fas fa-crown text-amber-300 text-xs"></i>
<span className="text-white/80 text-[0.6rem]">I Am Empowered • ₹199/mo</span>
</div>
<h3 className="text-white text-base font-medium mb-1">Night Sound</h3>
<p className="text-white/70 text-[0.6rem]">Peaceful night ambience</p>
</div>
</div>
<div className="p-4">
  <Link href="/nightsound" className="w-full no-underline">
    <button className="w-full py-2 bg-[#00ffcc] text-[#1a2634] text-xs rounded-md font-medium hover:bg-[#00ffcc]/80 !rounded-button">
      Browse Tracks
    </button>
  </Link>
</div>
</div>
{/* Mirror Work Card */}
<div className="bg-[#2a3844] rounded-md overflow-hidden">
<div className="relative h-[140px]">
<img
src={getImageUrl('deep-affirm', '5_mirror.jpg')}
alt="Mirror Work Flow"
className="w-full h-full object-cover"
data-ai-hint="mirror reflection"
/>
<div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent p-4 flex flex-col justify-end">
<div className="flex items-center gap-2 mb-2">
<i className="fas fa-crown text-amber-300 text-xs"></i>
<span className="text-white/80 text-[0.6rem]">I Am Empowered • ₹199/mo</span>
</div>
<h3 className="text-white text-base font-medium mb-1">Mirror Work</h3>
<p className="text-white/70 text-[0.6rem]">Build self-love and confidence</p>
</div>
</div>
<div className="p-4">
<Link href="/mirrorwork" className="w-full no-underline">
<button className="w-full py-2 bg-[#00ffcc] text-[#1a2634] text-xs rounded-md font-medium hover:bg-[#00ffcc]/80 !rounded-button">
Start Exercise
</button>
</Link>
</div>
</div>
{/* Sound Healing Card */}
<div className="bg-[#2a3844] rounded-md overflow-hidden">
<div className="relative h-[140px]">
<img
src={getImageUrl('deep-affirm', '6_sound.jpg')}
alt="Sound Healing Flow"
className="w-full h-full object-cover"
data-ai-hint="sound waves"
/>
<div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent p-4 flex flex-col justify-end">
<div className="flex items-center gap-2 mb-2">
<i className="fas fa-crown text-amber-300 text-xs"></i>
<span className="text-white/80 text-[0.6rem]">I Am Empowered • ₹199/mo</span>
</div>
<h3 className="text-white text-base font-medium mb-1">Sound Healing</h3>
<p className="text-white/70 text-[0.6rem]">Heal through vibrational therapy</p>
</div>
</div>
<div className="p-4">
  <Link href="/sound" className="w-full no-underline">
    <button className="w-full py-2 bg-[#00ffcc] text-[#1a2634] text-xs rounded-md font-medium hover:bg-[#00ffcc]/80 !rounded-button">
      Browse Tracks
    </button>
  </Link>
</div>
</div>
{/* Chakra Meditation Card */}
<div className="bg-[#2a3844] rounded-md overflow-hidden">
<div className="relative h-[140px]">
<img
src={getImageUrl('deep-affirm', '7_chakra.jpg')}
alt="Chakra Meditation"
className="w-full h-full object-cover"
data-ai-hint="chakra meditation"
/>
<div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent p-4 flex flex-col justify-end">
<div className="flex items-center gap-2 mb-2">
<i className="fas fa-crown text-amber-300 text-xs"></i>
<span className="text-white/80 text-[0.6rem]">I Am Empowered • ₹199/mo</span>
</div>
<h3 className="text-white text-base font-medium mb-1">Chakra Meditation</h3>
<p className="text-white/70 text-[0.6rem]">Balance your energy centers</p>
</div>
</div>
<div className="p-4">
  <Link href="/chakra" className="w-full no-underline">
    <button className="w-full py-2 bg-[#00ffcc] text-[#1a2634] text-xs rounded-md font-medium hover:bg-[#00ffcc]/80 !rounded-button">
      Start Meditation
    </button>
  </Link>
</div>
</div>
{/* Planetary Tracks Card */}
<div className="bg-[#2a3844] rounded-md overflow-hidden">
<div className="relative h-[140px]">
<img
src={getImageUrl('deep-affirm', '8_planetory.jpg')}
alt="Planetary Tracks"
className="w-full h-full object-cover"
data-ai-hint="planetary space"
/>
<div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent p-4 flex flex-col justify-end">
<div className="flex items-center gap-2 mb-2">
<i className="fas fa-crown text-amber-300 text-xs"></i>
<span className="text-white/80 text-[0.6rem]">I Am Empowered • ₹199/mo</span>
</div>
<h3 className="text-white text-base font-medium mb-1">Planetary Tracks</h3>
<p className="text-white/70 text-[0.6rem]">Align with cosmic frequencies</p>
</div>
</div>
<div className="p-4">
<Link href="/planetary" className="w-full no-underline">
<button className="w-full py-2 bg-[#00ffcc] text-[#1a2634] text-xs rounded-md font-medium hover:bg-[#00ffcc]/80 !rounded-button">
Explore Frequencies
</button>
</Link>
</div>
</div>
{/* Send Message to Universe Card */}
<div className="bg-[#2a3844] rounded-md overflow-hidden">
<div className="relative h-[140px]">
<img
src={getImageUrl('deep-affirm', '10_send_message.jpg')}
alt="Send Message to Universe"
className="w-full h-full object-cover"
data-ai-hint="galaxy nebula"
/>
<div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent p-4 flex flex-col justify-end">
<div className="flex items-center gap-2 mb-2">
<i className="fas fa-star text-amber-300 text-xs"></i>
<span className="text-white/80 text-[0.6rem]">I Am Free</span>
</div>
<h3 className="text-white text-base font-medium mb-1">Send Message to Universe</h3>
<p className="text-white/70 text-[0.6rem]">Manifest your desires</p>
</div>
</div>
<div className="p-4">
<Link href="/send-message" className="w-full no-underline">
<button className="w-full py-2 bg-[#00ffcc] text-[#1a2634] text-xs rounded-md font-medium hover:bg-[#00ffcc]/80 !rounded-button">
Write Message
</button>
</Link>
</div>
</div>
{/* Custom Affirmation Card */}
<div className="bg-[#2a3844] rounded-md overflow-hidden">
<div className="relative h-[140px]">
<img
src={getImageUrl('deep-affirm', '9_custom.jpg')}
alt="Custom Affirmation"
className="w-full h-full object-cover"
data-ai-hint="pen writing"
/>
<div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent p-4 flex flex-col justify-end">
<div className="flex items-center gap-2 mb-2">
<i className="fas fa-star text-amber-300 text-xs"></i>
<span className="text-white/80 text-[0.6rem]">I Am Free</span>
</div>
<h3 className="text-white text-base font-medium mb-1">Custom Affirmation</h3>
<p className="text-white/70 text-[0.6rem]">Create your own powerful affirmations</p>
</div>
</div>
<div className="p-4">
<Link href="/custom-affirmation" className="w-full no-underline">
<button className="w-full py-2 bg-[#00ffcc] text-[#1a2634] text-xs rounded-md font-medium hover:bg-[#00ffcc]/80 !rounded-button">
Create New
</button>
</Link>
</div>
</div>
</div>
</div>
</>
)}
{/* Current Mood Display */}
</div>
)}
<ShareSheet
isOpen={showShareDialog}
onClose={() => setShowShareDialog(false)}
imageUrl={dataUrl || ''}
affirmationText={dailyAffirmation}
/>
{/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-[#1a2634] border-t border-[#2a3844] px-4 py-2 z-40">
        <div className="flex justify-around items-center">
          <Link href="/" className="flex flex-col items-center py-2 text-[#00ffcc] hover:text-[#00ffcc]/60 transition-colors duration-200 no-underline">
            <i className="fas fa-home text-xl mb-1"></i>
            <span className="text-xs font-bold">Home</span>
          </Link>
          <Link href="/dashboard" className="flex flex-col items-center py-2 text-white hover:text-white/60 transition-colors duration-200 no-underline">
            <i className="fas fa-chart-bar text-xl mb-1"></i>
            <span className="text-xs font-bold">Dashboard</span>
          </Link>
          <a href="#" className="flex flex-col items-center py-2 text-amber-300 hover:text-amber-300/60 transition-colors duration-200 no-underline">
            <i className="fas fa-crown text-xl mb-1 drop-shadow-[0_0_3px_rgba(251,191,36,0.7)]"></i>
            <span className="text-xs drop-shadow-[0_0_3px_rgba(251,191,36,0.7)]">Premium</span>
          </a>
          <Link href="/journey" className="flex flex-col items-center py-2 text-white hover:text-white/60 transition-colors duration-200 no-underline">
            <i className="fas fa-route text-xl mb-1"></i>
            <span className="text-xs font-bold">Journey</span>
          </Link>
          <a href="#" className="flex flex-col items-center py-2 text-white hover:text-white/60 transition-colors duration-200 no-underline">
            <i className="fas fa-users text-xl mb-1"></i>
            <span className="text-xs font-bold">Community</span>
          </a>
        </div>
      </div>
</div>
);
};

const DashboardPageWithSuspense = () => (
    <Suspense fallback={<div>Loading...</div>}>
      <DashboardPage />
    </Suspense>
);
  
export default DashboardPageWithSuspense;

const DashboardPage = () => {
    const searchParams = useSearchParams();
    const initialTab = searchParams.get('tab');
  
    return <App initialTab={initialTab} />;
};


    