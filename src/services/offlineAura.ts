// Offline / fallback answers for AURA.
// Used when the live AI backend is not reachable (static hosting such as GitHub Pages),
// when no API key is configured, or when the AI quota is exhausted.
// These answers are rule-based and general. They never claim live data.

export interface OfflineAuraContext {
  studying?: string;
  branch?: string;
  careerGoal?: string;
  skills?: string[];
  skillsToImprove?: string[];
  interests?: string[];
}

type OfflineLang = 'en' | 'hi' | 'te' | 'ta';

function normaliseLang(language?: string): OfflineLang {
  return language === 'hi' || language === 'te' || language === 'ta' ? language : 'en';
}

const OFFLINE_NOTE: Record<OfflineLang, string> = {
  en: '\n\n(Offline mode: live AI is unavailable right now, so this is a ready-made guide. Try again later for a personalised answer.)',
  hi: '\n\n(ऑफ़लाइन मोड: अभी लाइव AI उपलब्ध नहीं है, इसलिए यह पहले से तैयार मार्गदर्शन है। व्यक्तिगत उत्तर के लिए बाद में फिर कोशिश करें।)',
  te: '\n\n(ఆఫ్‌లైన్ మోడ్: ప్రస్తుతం లైవ్ AI అందుబాటులో లేదు, కాబట్టి ఇది ముందుగా సిద్ధం చేసిన మార్గదర్శకం. వ్యక్తిగత సమాధానం కోసం తర్వాత మళ్లీ ప్రయత్నించండి.)',
  ta: '\n\n(ஆஃப்லைன் முறை: தற்போது நேரடி AI கிடைக்கவில்லை, எனவே இது முன்பே தயாரிக்கப்பட்ட வழிகாட்டி. தனிப்பட்ட பதிலுக்கு பிறகு மீண்டும் முயற்சிக்கவும்.)',
};

const MENU_INTRO: Record<OfflineLang, string> = {
  en: 'I can help with: a 30-day roadmap, internships, scholarships, projects, resume, interview prep, hackathons, and free learning resources.',
  hi: 'इन विषयों में मदद मिल सकती है: 30 दिन का रोडमैप, इंटर्नशिप, स्कॉलरशिप, प्रोजेक्ट, रेज़्यूमे, इंटरव्यू की तैयारी, हैकथॉन और मुफ़्त पढ़ाई के संसाधन।',
  te: 'ఈ విషయాల్లో సహాయం అందుబాటులో ఉంది: 30 రోజుల రోడ్‌మ్యాప్, ఇంటర్న్‌షిప్‌లు, స్కాలర్‌షిప్‌లు, ప్రాజెక్టులు, రెజ్యూమె, ఇంటర్వ్యూ తయారీ, హ్యాకథాన్‌లు, ఉచిత నేర్చుకునే వనరులు.',
  ta: 'இவற்றில் உதவி கிடைக்கும்: 30 நாள் வழிகாட்டி திட்டம், இன்டர்ன்ஷிப், உதவித்தொகை, திட்டப்பணிகள், ரெஸ்யூம், நேர்காணல் தயாரிப்பு, ஹேக்கத்தான், இலவசக் கற்றல் வளங்கள்.',
};

function listOrDefault(items: string[] | undefined, fallback: string[]): string[] {
  const clean = (items ?? []).map((s) => s.trim()).filter(Boolean);
  return clean.length > 0 ? clean : fallback;
}

function has(text: string, words: string[]): boolean {
  return words.some((w) => text.includes(w));
}

function roadmap(ctx: OfflineAuraContext, lang: OfflineLang = 'en'): string {
  const goal = ctx.careerGoal?.trim() || (lang === 'en' ? 'your target career' : '');
  const focus = listOrDefault(ctx.skillsToImprove, ['one core skill', 'one tool', 'one small project']);
  const f0 = focus[0];
  const f1 = focus[1];

  if (lang === 'hi') {
    return [
      `${goal ? goal + ' के लिए ' : ''}30 दिन की शुरुआती योजना:`,
      '',
      `सप्ताह 1: एक मुख्य कौशल चुनें (${f0})। रोज़ 45 मिनट मुफ़्त सामग्री (NPTEL, SWAYAM, freeCodeCamp, YouTube) से पढ़ें।`,
      'सप्ताह 2: अभ्यास करें। 10 छोटे सवाल या अभ्यास हल करें।',
      'सप्ताह 3: एक छोटा प्रोजेक्ट बनाएँ और छोटे README के साथ GitHub पर डालें।',
      'सप्ताह 4: एक पेज का रेज़्यूमे लिखें, प्रोजेक्ट 3 लोगों को दिखाएँ और 5 इंटर्नशिप या कार्यक्रमों में आवेदन करें।',
      '',
      'सुझाव: छोटी चीज़ें पूरी करें। एक पूरा प्रोजेक्ट पाँच अधूरे कोर्स से बेहतर है।',
    ].join('\n');
  }
  if (lang === 'te') {
    return [
      `${goal ? goal + ' కోసం ' : ''}30 రోజుల ప్రారంభ ప్రణాళిక:`,
      '',
      `వారం 1: ఒక ముఖ్య నైపుణ్యాన్ని ఎంచుకోండి (${f0}). ప్రతిరోజూ 45 నిమిషాలు ఉచిత వనరులతో (NPTEL, SWAYAM, freeCodeCamp, YouTube) నేర్చుకోండి.`,
      'వారం 2: సాధన చేయండి. 10 చిన్న ప్రశ్నలు లేదా వ్యాయామాలు పరిష్కరించండి.',
      'వారం 3: ఒక చిన్న ప్రాజెక్టు చేసి చిన్న README తో GitHub లో పెట్టండి.',
      'వారం 4: ఒక పేజీ రెజ్యూమె రాయండి, ప్రాజెక్టును 3 మందికి చూపించండి, 5 ఇంటర్న్‌షిప్‌లు లేదా కార్యక్రమాలకు దరఖాస్తు చేయండి.',
      '',
      'చిట్కా: చిన్న పనులను పూర్తి చేయండి. ఒక పూర్తయిన ప్రాజెక్టు ఐదు అసంపూర్ణ కోర్సుల కంటే మేలు.',
    ].join('\n');
  }
  if (lang === 'ta') {
    return [
      `${goal ? goal + ' க்கான ' : ''}30 நாள் தொடக்கத் திட்டம்:`,
      '',
      `வாரம் 1: ஒரு முக்கியத் திறனைத் தேர்ந்தெடுங்கள் (${f0}). தினமும் 45 நிமிடம் இலவசப் பாடங்களில் (NPTEL, SWAYAM, freeCodeCamp, YouTube) கற்றுக்கொள்ளுங்கள்.`,
      'வாரம் 2: பயிற்சி செய்யுங்கள். 10 சிறிய கேள்விகள் அல்லது பயிற்சிகளைத் தீருங்கள்.',
      'வாரம் 3: ஒரு சிறிய திட்டப்பணியை உருவாக்கி, சிறிய README உடன் GitHub-இல் வெளியிடுங்கள்.',
      'வாரம் 4: ஒரு பக்க ரெஸ்யூம் எழுதுங்கள், திட்டத்தை 3 பேரிடம் காட்டுங்கள், 5 இன்டர்ன்ஷிப் அல்லது திட்டங்களுக்கு விண்ணப்பியுங்கள்.',
      '',
      'குறிப்பு: சிறிய வேலைகளை முடியுங்கள். ஒரு முடிந்த திட்டம் ஐந்து பாதி முடிந்த படிப்புகளை விட சிறந்தது.',
    ].join('\n');
  }

  return [
    `30-day starter plan for ${goal}:`,
    '',
    `Week 1: Pick one focus skill (${f0}). Study 45 minutes a day using free material (NPTEL, SWAYAM, freeCodeCamp, YouTube).`,
    `Week 2: Practise by doing. Solve 10 small problems or exercises${f1 ? ` around ${f1}` : ''}.`,
    'Week 3: Build one small project and put it on GitHub with a short README.',
    'Week 4: Write a one-page resume, share your project with 3 people, and apply to 5 internships or programmes.',
    '',
    'Tip: finish small things. One finished project beats five half-started courses.',
  ].join('\n');
}

function internships(): string {
  return [
    'How to find internships (free):',
    '1. Use official portals: the AICTE internship portal, the National Career Service portal (ncs.gov.in), and Internshala.',
    '2. Ask your college training and placement cell and seniors for referrals.',
    '3. Email small companies and startups directly with a 5-line message and a link to your project.',
    '4. Keep a simple tracker: company, date applied, follow-up date.',
    '',
    'Always check each portal for current dates and eligibility. I cannot see live listings in offline mode.',
  ].join('\n');
}

function scholarships(): string {
  return [
    'Where to look for scholarships:',
    '1. National Scholarship Portal (scholarships.gov.in) for central and state schemes.',
    '2. Your state scholarship portal and your college scholarship office.',
    '3. Company and foundation programmes for students, searched by your course and category.',
    '',
    'Keep these ready: income certificate, marksheets, ID proof, bank details. Check official sites for current dates and eligibility.',
  ].join('\n');
}

function projects(ctx: OfflineAuraContext): string {
  const interest = listOrDefault(ctx.interests, ['your favourite topic'])[0];
  return [
    'Project ideas that look good on a resume:',
    `1. A simple tool that solves a problem around ${interest} (for example, a tracker or calculator).`,
    '2. A dashboard that visualises a public dataset (Kaggle, data.gov.in).',
    '3. A mini automation that saves you time every week.',
    '',
    'Make it count: write a clear README, add screenshots, say what problem it solves, and publish it on GitHub.',
  ].join('\n');
}

function resume(): string {
  return [
    'One-page resume checklist:',
    '1. Name, email, phone, GitHub or LinkedIn link at the top.',
    '2. Two lines about your goal.',
    '3. Projects first: what you built, what you used, what changed because of it.',
    '4. Skills, education, and any certificates.',
    '5. Use simple fonts, one page, and export as PDF.',
    '',
    'Ask one senior or mentor to review it before you apply.',
  ].join('\n');
}

function interview(): string {
  return [
    'Interview preparation in 5 steps:',
    '1. Know your own projects well. Be ready to explain every line of your resume.',
    '2. Revise basics of your branch and your chosen skill.',
    '3. Practise a 60-second introduction out loud.',
    '4. Prepare 3 questions to ask the interviewer.',
    '5. Do one mock interview with a friend.',
    '',
    'If you do not know an answer, say how you would find it. That is a good answer.',
  ].join('\n');
}

function hackathons(): string {
  return [
    'Getting started with hackathons:',
    '1. Join a team of 3 to 4 with different strengths.',
    '2. Pick a small, clear problem. A working demo beats a big idea.',
    '3. Spend the last 20 percent of the time on your demo and a 2-minute pitch.',
    '4. Find events on Devfolio, Devpost, and your college clubs.',
  ].join('\n');
}

function freeLearning(): string {
  return [
    'Free ways to learn:',
    '1. NPTEL and SWAYAM for university-level courses.',
    '2. freeCodeCamp and CS50 for programming.',
    '3. Kaggle Learn for data and AI.',
    '4. YouTube channels from your favourite teachers.',
    '',
    'Pick one course and finish it before starting another.',
  ].join('\n');
}

function skillsAdvice(ctx: OfflineAuraContext): string {
  const improve = listOrDefault(ctx.skillsToImprove, ['your most important skill']);
  return [
    `Skills to focus on next: ${improve.slice(0, 3).join(', ')}.`,
    '',
    'Method: learn for 30 minutes, practise for 30 minutes, then build something tiny with it each week. Track your progress in the Skills section so you can see it grow.',
  ].join('\n');
}

export function offlineAuraReply(
  message: string,
  ctx: OfflineAuraContext = {},
  language?: string
): string {
  const lang = normaliseLang(language);
  const q = message.toLowerCase();
  let body: string;

  if (
    has(q, ['roadmap', 'plan', 'path', 'where do i start', 'start', 'how to become', 'guide']) ||
    has(q, ['रोडमैप', 'योजना', 'రోడ్‌మ్యాప్', 'ప్రణాళిక', 'வழிகாட்டி', 'திட்டம்'])
  ) {
    body = roadmap(ctx, lang);
  } else if (has(q, ['internship', 'intern ', 'इंटर्नशिप', 'ఇంటర్న్', 'இன்டர்ன்'])) {
    body = internships();
  } else if (
    has(q, ['scholarship', 'fee', 'funding', 'financial', 'स्कॉलरशिप', 'छात्रवृत्ति', 'స్కాలర్', 'உதவித்தொகை'])
  ) {
    body = scholarships();
  } else if (has(q, ['project', 'portfolio', 'build'])) {
    body = projects(ctx);
  } else if (has(q, ['resume', 'cv'])) {
    body = resume();
  } else if (has(q, ['interview'])) {
    body = interview();
  } else if (has(q, ['hackathon', 'competition'])) {
    body = hackathons();
  } else if (has(q, ['free', 'course', 'learn', 'study', 'resource'])) {
    body = freeLearning();
  } else if (has(q, ['skill', 'improve'])) {
    body = skillsAdvice(ctx);
  } else if (has(q, ['job', 'career', 'placement'])) {
    body = [
      'To move toward a job:',
      '1. Pick one target role and read 5 job descriptions for it.',
      '2. Note the skills that appear most often and learn those first.',
      '3. Build 2 small projects that prove them.',
      '4. Apply for internships while you are still studying.',
      '',
      'Ask me for a roadmap, resume tips, internships, scholarships, or interview prep.',
    ].join('\n');
  } else {
    body = [MENU_INTRO[lang], '', roadmap(ctx, lang)].join('\n');
  }

  return body + OFFLINE_NOTE[lang];
}
