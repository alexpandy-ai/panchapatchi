import { bi, type Bilingual } from "../utils/bilingual";

/**
 * Draft task lines for பஞ்சபட்சி மரபுக் குறிப்புகள்.
 * Kept apart from the schedule so a line can be corrected without touching Jamam or Antharam logic.
 */
export const ACTIVITY_TASK_ORDER = ["அரசு", "ஊண்", "நடை", "துயில்", "சாவு"] as const;

export type ActivityTaskGroup = (typeof ACTIVITY_TASK_ORDER)[number];

export interface ActivityTask {
  id: string;
  activity: ActivityTaskGroup;
  label: Bilingual;
}

function task(id: string, activity: ActivityTaskGroup, ta: string, en: string): ActivityTask {
  return { id, activity, label: bi(ta, en) };
}

export const ACTIVITY_TASKS: readonly ActivityTask[] = [
  task("rule-ask-money", "அரசு", "பணம் கேட்டல்", "Asking for money"),
  task("rule-lend-money", "அரசு", "பணம் கடன் கொடுத்தல்", "Lending money"),
  task("rule-race", "அரசு", "ஓட்டம் அல்லது போட்டி சார்ந்த பணி", "Race or competition related work"),
  task("rule-court", "அரசு", "நீதிமன்ற வாதம்", "Court arguments"),
  task("rule-police", "அரசு", "காவல் நிலைய வாதம்", "Police station arguments"),
  task(
    "rule-election",
    "அரசு",
    "தேர்தல் வேட்புமனு மற்றும் வெளியிடுவதற்கு முன் கையெழுத்து",
    "Election nominations and signing before publishing it",
  ),
  task("rule-dominate", "அரசு", "ஆதிக்கம் செய்யும் செயல்கள்", "Dominating activities"),
  task("rule-winning", "அரசு", "வெற்றி சார்ந்த செயல்கள்", "Winning related activities or process"),

  task("eat-start", "ஊண்", "ஒரு பணியைத் தொடங்குதல்", "Starting a task"),
  task("eat-buy-own", "ஊண்", "சொந்தப் பயன்பாட்டிற்கு வாங்குதல்", "Buying for personal or own use"),
  task("eat-sow", "ஊண்", "விதை விதைத்தல்", "Sowing seed"),
  task("eat-apply-loan", "ஊண்", "கடன் விண்ணப்பித்தல்", "Apply for a loan"),
  task("eat-house", "ஊண்", "வீடு தொடங்குதல் மற்றும் கட்டுமானப் பணிகள்", "House starting and building works"),
  task("eat-construction", "ஊண்", "கட்டுமானம் தொடங்குதல்", "Construction starting"),
  task(
    "eat-naming",
    "ஊண்",
    "குழந்தைக்குப் பெயரிடுதல் மற்றும் பெயரிடும் பணிகள்",
    "Naming a child or any naming works",
  ),
  task("eat-marriage", "ஊண்", "திருமண நேரம்", "Marriage time"),
  task("eat-bank", "ஊண்", "வங்கிக் கணக்கு தொடங்குதல்", "Bank account opening"),
  task(
    "eat-buy-all",
    "ஊண்",
    "சொந்தப் பயன்பாட்டிற்கான அனைத்து வாங்குதல் பணிகள்",
    "All buying related works for personal use",
  ),

  task("walk-move", "நடை", "நகர்வு சார்ந்த பணிகள்", "Moving related works"),
  task("walk-transfer", "நடை", "இடமாற்றம் சார்ந்த பணிகள்", "Transferring related works"),
  task("walk-brokerage", "நடை", "தரகு", "Brokerage"),
  task("walk-stock-broking", "நடை", "பங்கு தரகு", "Stock broking"),
  task("walk-trade", "நடை", "வாங்குதல் மற்றும் விற்றல்", "Buying and selling related works"),
  task("walk-lottery", "நடை", "லாட்டரி", "Lottery"),
  task("walk-touting", "நடை", "டவுட்டிங்", "Touting"),

  task("sleep-clean", "துயில்", "சுத்தம் செய்தல்", "Cleaning"),
  task("sleep-files", "துயில்", "பழைய கோப்புகளை மாற்றுதல்", "Replacing old files"),
  task("sleep-pranayama", "துயில்", "பிராணாயாமம்", "Pranayama"),
  task("sleep-exercise", "துயில்", "உடற்பயிற்சி", "Exercise"),
  task("sleep-receive-money", "துயில்", "பணம் பெறுதல்", "Receiving money"),
  task("sleep-receive-loan", "துயில்", "கடன் பெறுதல்", "Receiving a loan"),

  task("die-swim", "சாவு", "நீச்சல்", "Swimming"),
  task("die-bath", "சாவு", "குளியல்", "Bathing"),
  task("die-sanitation", "சாவு", "துப்புரவுப் பணி", "Sanitation work"),
  task("die-temple", "சாவு", "கோவில் செல்லுதல்", "Visiting a temple"),
  task("die-volunteer", "சாவு", "கோவில் தொண்டு", "Temple volunteer work"),
  task("die-farm", "சாவு", "விவசாய நிலத்தைச் சுத்தம் செய்தல்", "Cleaning agricultural land"),
  task("die-elders", "சாவு", "பெரியோர் அறிவுரை அல்லது ஆசி பெறுதல்", "Seeking elders' advice or blessings"),
  task("die-kuladeivam", "சாவு", "குலதெய்வக் கோவில் செல்லுதல்", "Going to the kuladeivam temple"),
  task("die-repay", "சாவு", "கடன் திருப்பிச் செலுத்துதல்", "Repaying a loan"),
  task("die-medicine", "சாவு", "மருந்து உட்கொள்ளுதல்", "Consuming medicine"),
  task("die-surgery", "சாவு", "சிறு அறுவைச் சிகிச்சை", "Minor surgery"),
];
