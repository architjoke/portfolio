// Each topic has public answers, example questions, a source and related topics.
// No original application files, private fields or third-party chat endpoint are needed.
const profileTopics = {
  intro: ["Meet Archit", "about",
    "who is archit gupta|tell me about him|introduce yourself|about archit|summary|background|profile|bio|overview|introduction|full name|who are you|who is he|elevator pitch|अर्चित कौन है|परिचय|अपने बारे में बताओ",
    "Archit Gupta is a computer science student from Rohtak and an AI Engineer Intern at MSG Technologies. He got into tech by accident. Shipping products became the plan. Give him a problem he cares about and he’ll learn the stack to solve it. Long term, he wants to start his own company.",
    "अर्चित गुप्ता रोहतक से हैं। वे जयपी विश्वविद्यालय में कंप्यूटर साइंस के छात्र हैं और MSG Technologies में एआई इंजीनियर इंटर्न हैं। वे संयोग से टेक में आए। उन्हें अपने विचारों को प्रोडक्ट में बदलना और नई तकनीक सीखना पसंद है। वे आगे अपना स्टार्टअप बनाना चाहते हैं।",
    "journey interests education"],
  personality: ["His approach", "about",
    "personality|what type of person|what kind of person|describe him|character|mindset|adaptability|adaptable|new technology|new stack|quick learner|curiosity|soft skills|स्वभाव",
    "Quick to adapt, quick with a joke. Archit wants to know who needs a product and what would make them switch. Then he’ll learn the stack to ship it. His idea of taking a break from building products is talking about how other people built theirs.",
    "अर्चित नई चीज़ें जल्दी सीखते हैं और उन्हें हँसी-मज़ाक भी पसंद है। उन्होंने हैकाथॉन में नई तकनीक आज़माई, जयपी में छात्रों के सवालों पर काम किया और अब मॉडल और बैकएंड दोनों बनाते हैं।",
    "journey interests workflow"],
  journey: ["His journey", "experience",
    "his journey|career path|how did he start|how did archit get into ai|his story|where did he begin|career timeline|how he got started|what shaped him|professional growth|सफर|शुरुआत|करियर",
    "Archit wandered into tech by accident. The part where he stayed up learning how to build an entire product was entirely voluntary. At Infosys Springboard he trained models to estimate earthquake damage. Now at MSG Technologies he builds the software around AI, from database design to the reports people actually use.",
    "अर्चित संयोग से टेक में आए। अपनी कल्पना को खुद एक प्रोडक्ट में बदलने की आज़ादी उन्हें सबसे ज़्यादा पसंद आई। Infosys Springboard में मॉडल बनाने के बाद अब वे MSG Technologies में प्रोडक्ट बनाते हैं।",
    "msg interests founder"],
  interests: ["His interests", "about",
    "what are his interests|passions|what excites him|what does he enjoy|curious|what motivates archit|inspiration|likes|what does he do for fun|what is he passionate about|what does he love building|why ai|रुचि|दिलचस्पी|प्रेरणा|पसंद",
    "Startups motivate him. He likes working out why a business exists, who it serves and where the market opportunity is. That’s also why product roles appeal to him. He gets to understand the problem first, then learn whatever technology the solution needs.",
    "अर्चित को स्टार्टअप और बिज़नेस की कहानियाँ समझना पसंद है। वे जानना चाहते हैं कि ग्राहक कौन हैं, उन्हें क्या समस्या है और बाज़ार में कहाँ अवसर है।",
    "hobbies founder goals"],
  education: ["Education", "about",
    "where does he study|education|college|jaypee university|degree|graduation year|qualifications|highest qualification|academic background|cgpa|gpa|btech cse|student|coursework|grades|major|schooling|पढ़ाई|कॉलेज|शिक्षा|डिग्री|विश्वविद्यालय",
    "He’s pursuing a B.Tech in Computer Science Engineering at Jaypee University, Anoopshahr. His CGPA is 8.8/10 and he expects to graduate in 2027. His coursework includes algorithms, operating systems, databases, networks and machine learning.",
    "वे जयपी विश्वविद्यालय, अनूपशहर में कंप्यूटर साइंस इंजीनियरिंग में बीटेक कर रहे हैं। उनका सीजीपीए 8.8/10 है और वे 2027 में स्नातक होंगे।",
    "awards journey skills"],
  hobbies: ["Outside coding", "about",
    "hobbies|outside coding|free time|what does he do for fun|outside work|business ideas|discussing business|market opportunities|शौक|खाली समय|बिज़नेस",
    "Ask Archit about a startup over coffee and there’s a good chance the coffee goes cold. He loves figuring out who the first customers were, why they paid and where the next opportunity might be.",
    "कोडिंग के अलावा उन्हें स्टार्टअप और बिज़नेस पर चर्चा पसंद है। वे समझना चाहते हैं कि कंपनी कैसे बनी, ग्राहक क्यों जुड़े और बाज़ार में आगे क्या मौके हैं।",
    "founder interests goals"],
  founder: ["Startup ambitions", "about",
    "dream|future vision|own startup|startups|entrepreneurship|founder|long term|ambition|where does he see himself|business|स्टार्टअप|सपना",
    "Archit wants to found his own startup. He’s working toward being able to take a thought, check whether it solves a real problem and ship the first version himself. He’s already building a personal product, but hasn’t shared what it does.",
    "अर्चित अपना स्टार्टअप बनाना चाहते हैं। उनका लक्ष्य विचार से लेकर पहला काम करने वाला प्रोडक्ट खुद बनाने तक की पूरी प्रक्रिया सीखना है। वे अपने निजी प्रोडक्ट की जानकारी अभी साझा नहीं कर रहे हैं।",
    "hobbies goals leadership"],
  personal: ["Personal product", "about",
    "personal product|own product|secret product|side project now|currently building|current projects|stealth|building now|अपना प्रोडक्ट|खुद का प्रोडक्ट",
    "He’s building a product of his own. I asked for a sneak peek too. Apparently even the portfolio assistant is on the waitlist. He’s keeping it private for now. At MSG Technologies, he’s building PPAP software that turns engineering drawings into inspection reports.",
    "वे अपना एक प्रोडक्ट बना रहे हैं। उन्होंने अभी उसका विवरण सार्वजनिक नहीं किया है। MSG Technologies में उनका मुख्य काम PPAP ऑटोमेशन है।",
    "ppap founder interests"],
  leadership: ["Leading a team", "about",
    "team lead|team leader|leadership|what did he learn|lessons|failure|setback|challenge he faced|hackathon story|struggle|weakness|नेतृत्व|सीख|चुनौती",
    "Archit led his team at every hackathon he entered. He’d start with an idea for a specific audience, then run into gaps in the team’s technical skills. They never placed in the top three. He took that as a reason to learn how to build an entire product himself.",
    "अर्चित ने हर हैकाथॉन में अपनी टीम का नेतृत्व किया। तकनीकी अनुभव कम होने से कुछ विचार पूरे नहीं हो पाए और वे पहले तीन स्थानों में नहीं आए। इसी से उन्हें पूरा प्रोडक्ट खुद बनाना सीखने की प्रेरणा मिली।",
    "hackathons personality founder"],
  availability: ["Availability", "contact",
    "when can he join|availability|joining date|start date|can join|notice period|how soon can he start|serving notice|उपलब्धता",
    "Archit’s usual joining window is 7–14 days after accepting an offer. Email him to confirm dates and the work arrangement.",
    "ऑफ़र स्वीकार करने के बाद वे आम तौर पर 7 से 14 दिन में जुड़ सकते हैं। सही तारीख उनसे ईमेल पर पूछें।",
    "goals contact resume"],
  humor: ["Roast Archit", "about",
    "roast archit|roast him|tell me a joke about archit|his humour|sense of humor|fun fact|funny story|make me laugh|joke about him|humour|मज़ाक|चुटकुला",
    "Archit’s idea of a relaxing weekend is leading a hackathon team, picking a stack he’s never used and finding out the deadline is tomorrow. Somehow, that plan got CarbonX into the top 200 out of 2,600+ teams.",
    "अर्चित का वीकेंड प्लान? नई टेक्नोलॉजी, अपनी टीम और सिर्फ़ 24 घंटे की डेडलाइन। इसी प्लान से CarbonX ने 2,600 से ज़्यादा टीमों में टॉप 200 में जगह बनाई।",
    "leadership hobbies founder"],
  home: ["Home base", "about",
    "where does he live|where is he from|hometown|location|based|city|rohtak|haryana|india|timezone|where is archit based|कहाँ रहते|कहां से|शहर|रोहतक",
    "Archit is based in Rohtak, Haryana, India (IST). He studies in Anoopshahr and works remotely with MSG Technologies.",
    "अर्चित रोहतक, हरियाणा में रहते हैं। वे अनूपशहर में पढ़ते हैं और MSG Technologies के साथ रिमोट काम करते हैं।",
    "speech goals contact"],
  speech: ["Spoken languages", "about",
    "which languages does he speak|spoken languages|english hindi|communication|बोलते|भाषाएँ|हिन्दी",
    "Archit speaks English and Hindi. For programming, he uses Python, TypeScript, JavaScript, C++ and SQL.",
    "अर्चित हिंदी और अंग्रेज़ी बोलते हैं। प्रोग्रामिंग में वे Python, TypeScript, JavaScript, C++ और SQL इस्तेमाल करते हैं।",
    "skills home education"],
  experience: ["Work experience", "experience",
    "experience|internships|career history|where has he worked|work experience|previous companies|employment history|list roles|अनुभव|इंटर्नशिप|नौकरी",
    "Archit has been an AI Engineer Intern at MSG Technologies since August 2026. Before that, he was an AI Intern at Infosys Springboard from September to November 2025 and a university intern at Jaypee from June to August 2024.",
    "अगस्त 2026 से अर्चित MSG Technologies में एआई इंजीनियर इंटर्न हैं। सितंबर से नवंबर 2025 तक वे Infosys Springboard में और जून से अगस्त 2024 तक जयपी विश्वविद्यालय में इंटर्न थे।",
    "msg infosys journey"],
  msg: ["Current work", "experience",
    "current work|what does he do|working on now|current role|recent work|what is he building|what is he doing these days|employer|company|msg technologies internship|where does he work|today|currently building|अभी|काम क्या|क्या करते|कंपनी|एमएसजी",
    "At MSG Technologies, Archit is building a backend that turns engineering drawings into inspection documents. He also contributes to a US CMA learning platform and municipal road inspection software. His role spans APIs, data modelling and the AI features in those products.",
    "MSG Technologies में अर्चित इंजीनियरिंग ड्रॉइंग से इंस्पेक्शन रिपोर्ट बनाने वाला बैकएंड बना रहे हैं। वे US CMA के लर्निंग प्लेटफ़ॉर्म और सड़क निरीक्षण सॉफ्टवेयर में भी योगदान दे रहे हैं।",
    "ppap exam road"],
  ppap: ["Drawing automation", "experience",
    "ppap automation|engineering drawing|inspection documents|pdf extraction|gd&t|iso tolerance|ballooning|manufacturing|modules|ड्रॉइंग|रिपोर्ट|पीडीएफ",
    "His PPAP platform reads dimensions, tolerances and notes from vector PDFs, numbers each feature and prepares Excel or PDF reports. He designed a modular FastAPI backend with 15+ business modules, PostgreSQL row-level security, audit logs, S3 storage and a background job queue.",
    "उनका PPAP प्लेटफ़ॉर्म PDF ड्रॉइंग से माप और टॉलरेंस पढ़ता है, फीचर को नंबर देता है और Excel या PDF रिपोर्ट बनाता है। इसमें FastAPI, PostgreSQL और S3 हैं।",
    "backend msg skills"],
  infosys: ["Infosys internship", "experience",
    "infosys springboard internship|first ai internship|previous internship|virtual internship|इन्फोसिस",
    "During his 2025 Infosys Springboard internship, Archit built ImpactSense. He cleaned seismic records, engineered features and compared Random Forest, XGBoost and Decision Tree models for estimating damage.",
    "2025 में Infosys Springboard में अर्चित ने ImpactSense बनाया। उन्होंने भूकंप का डेटा साफ़ किया और नुकसान के अनुमान के लिए तीन मॉडल की तुलना की।",
    "quake journey msg"],
  skills: ["Technical skills", "skills",
    "skills|tech stack|toolkit|technologies|programming languages|tools|coding languages|proficient|what does he know|technical expertise|technical strengths|languages used|what can he build|python|typescript|javascript|c++|स्किल्स|कौशल|तकनीक|टेक स्टैक|प्रोग्रामिंग",
    "Archit codes in Python, TypeScript, JavaScript, C++ and SQL. He builds APIs with FastAPI, Flask and Node.js, works with PostgreSQL and PostGIS, and trains models with PyTorch, TensorFlow and scikit-learn. His vision work uses YOLOv8 and OpenCV.",
    "अर्चित Python, TypeScript, JavaScript, C++ और SQL में कोड लिखते हैं। वे FastAPI, Node.js, PostgreSQL, PyTorch, TensorFlow, YOLOv8 और OpenCV के साथ काम करते हैं।",
    "backend ml workflow"],
  backend: ["Backend skills", "skills",
    "backend engineering skills|databases|sql|api design|system design|architecture|fastapi|node.js|express|flask|postgresql|prisma|docker|cloud|devops|बैकएंड|डेटाबेस",
    "His backend work includes FastAPI services with PostgreSQL and S3, TypeScript APIs with Node.js and Prisma, and Flask with PostGIS. Examples include a database-backed job queue for drawing extraction and duplicate-safe submission for timed exams.",
    "उनके बैकएंड काम में FastAPI, PostgreSQL, S3, Node.js और Prisma शामिल हैं। उन्होंने ड्रॉइंग प्रोसेसिंग की जॉब क्यू और परीक्षा में दोहराए गए सबमिशन को संभालने पर काम किया है।",
    "ppap exam road"],
  ml: ["AI & ML skills", "skills",
    "machine learning|ai skills|deep learning|ai engineer|models|llm|artificial intelligence|pytorch|tensorflow|scikit learn|neural networks|generative ai|एमएल|मशीन लर्निंग|एआई स्किल्स",
    "He’s trained tree-based models on seismic data, built a DCGAN in TensorFlow and used YOLOv8 with OpenCV for road inspections. In University Living, he combined Whisper transcription with Gemini for understanding leads and LightGBM for evaluation.",
    "उन्होंने भूकंप डेटा पर मशीन लर्निंग मॉडल, TensorFlow में DCGAN और सड़क निरीक्षण के लिए YOLOv8 व OpenCV का इस्तेमाल किया। University Living में उन्होंने Whisper और Gemini का प्रयोग किया।",
    "gan road intent"],
  workflow: ["How he works", "skills",
    "how does he work|development process|workflow|quality|testing|tests|ai tools|cursor|claude|github actions|teamwork|build process|code review|work style|काम करने का तरीका",
    "He sketches modules, API contracts and schemas first. He uses Claude and Cursor to explore implementations, then checks diffs and writes tests before review. University Living has over 400 automated tests across Python, Node and browser flows.",
    "वे पहले मॉड्यूल, API और डेटाबेस का डिज़ाइन बनाते हैं। Claude और Cursor से विकल्प देखते हैं और कोड रिव्यू से पहले बदलाव और टेस्ट जाँचते हैं।",
    "intent backend skills"],
  projects: ["Project highlights", "work",
    "how many projects|how much projects|number of projects|total projects|count of projects|how many things has he built|his work|projects|portfolio projects|best project|show builds|what has he built|showcase|featured work|examples|प्रोजेक्ट|परियोजनाएँ|क्या बनाया",
    "Six featured projects on this page: AI Road Inspection (computer vision), University Living (applied language models), the CMA Assessment Engine (backend and concurrency), ImpactSense, CarbonX and a DCGAN fashion generator. On top of those, there’s a video-platform backend he wrote to learn, the PPAP platform he’s building at MSG, and more on his GitHub.",
    "इस पेज पर छह मुख्य प्रोजेक्ट हैं: AI Road Inspection, University Living, CMA Assessment Engine, ImpactSense, CarbonX और DCGAN। इनके अलावा एक वीडियो प्लेटफ़ॉर्म बैकएंड, MSG में बन रहा PPAP प्लेटफ़ॉर्म और GitHub पर और भी काम है।",
    "road intent exam"],
  side: ["Side projects", "work",
    "other builds|side projects|video platform|personal experiments|smaller projects|learning projects",
    "Beyond the main builds, Archit wrote a video platform backend with Express, MongoDB and Cloudinary to learn backend engineering properly. A few other ideas are still in the lab, and he’ll show them when they’re ready.",
    "मुख्य प्रोजेक्ट्स के अलावा उन्होंने बैकएंड सीखने के लिए Express और MongoDB से एक वीडियो प्लेटफ़ॉर्म बैकएंड बनाया है। कुछ और आइडिया अभी तैयार हो रहे हैं।",
    "interests projects workflow"],
  hackathons: ["Hackathons", "experience",
    "hackathons|ridehack|unstoppable|competitions|challenges|lnmiit|jaipur|iit madras|amazon ml challenge|हैकाथॉन|प्रतियोगिता",
    "Archit finished in the top 50 at RIDEhack in both 2024 and 2025. At Unstoppable in Jaipur, his team placed in the top 200 of more than 2,600. He’s also participated in the Amazon ML Challenge and a national hackathon at IIT Madras.",
    "अर्चित 2024 और 2025 में RIDEhack के टॉप 50 में रहे। जयपुर के Unstoppable हैकाथॉन में उनकी टीम 2,600 से अधिक टीमों में टॉप 200 में रही।",
    "carbon awards interests"],
  awards: ["Recognition", "about",
    "awards|achievements|honors|certifications|certificates|recognition|ranker|ambassador|nep saarthi|accomplishments|उपलब्धि|प्रमाणपत्र",
    "Archit was recognised as a top ranker in Algorithms & Problem Solving and served as an NEP Saarthi Campus Ambassador. He’s earned 20+ AI certifications through Infosys Springboard and placed in the top 50 at RIDEhack twice.",
    "अर्चित को एल्गोरिदम और प्रॉब्लम सॉल्विंग में टॉप रैंकर के रूप में पहचान मिली। वे NEP सारथी कैंपस एम्बेसडर रहे हैं और उनके पास 20 से अधिक एआई सर्टिफिकेट हैं।",
    "education hackathons coding"],
  coding: ["Coding practice", "about",
    "leetcode|dsa|competitive programming|problems solved|algorithms|data structures|problem solving|लीटकोड",
    "Archit has solved {leetcode} LeetCode problems. He was also recognised as a top ranker in Algorithms & Problem Solving by Jaypee University Anoopshahr and JIIT.",
    "अर्चित ने LeetCode पर {leetcode} सवाल हल किए हैं। उन्हें एल्गोरिदम और प्रॉब्लम सॉल्विंग में भी पहचान मिली है।",
    "awards skills education"],
  goals: ["Career goals", "contact",
    "what roles is he looking for|goals|ideal job|future plans|career aspirations|product roles|product manager|product engineering|role excites him|open to work|relocate|remote|opportunities|job search|नौकरी की तलाश|लक्ष्य|उपलब्ध",
    "Product roles excite him most because they combine understanding a business, identifying the right problem and building a solution. He’s also open to AI and backend roles across India, including remote and hybrid teams.",
    "अर्चित को प्रोडक्ट की भूमिकाएँ सबसे अधिक पसंद हैं। इनमें वे बिज़नेस समझकर सही समस्या हल कर सकते हैं। वे एआई और बैकएंड इंजीनियरिंग के अवसरों के लिए भी तैयार हैं।",
    "founder availability contact"],
  productexp: ["Product experience", "experience",
    "product experience|product sense|product thinking|product management experience|pm experience|product mindset|product skills|has he done product work|product background|प्रोडक्ट का अनुभव",
    "He hasn’t held a product manager title yet, but most of his work is product work. At MSG he’s building the PPAP platform around how quality engineers work today: numbering every dimension by hand and retyping it into spreadsheets. So the product keeps a person in control at each step. The engineer confirms the drawing revision and approves every extracted dimension, and the AI never writes a measurement. On University Living he started from one advisor question, “who should I call first?”, and shipped a lead score that comes with a reason and a suggested reply, because people don’t trust a bare number. At hackathons he led every team: choosing the audience, cutting scope to what could be demoed in 24 hours, and, after judges said the why was missing, opening every demo with the user’s pain. Right now he’s building his own product end to end, owning every decision from the problem to the last edge case.",
    "उनके पास अभी प्रोडक्ट मैनेजर का पद नहीं रहा, लेकिन उनका ज़्यादातर काम प्रोडक्ट का काम है। MSG में वे PPAP प्लेटफ़ॉर्म इस हिसाब से बना रहे हैं कि क्वालिटी इंजीनियर आज कैसे काम करते हैं: हर माप को हाथ से नंबर देना और स्प्रेडशीट में दोबारा लिखना। इसलिए हर कदम पर फ़ैसला इंसान के हाथ में रहता है। इंजीनियर ड्रॉइंग का संस्करण पक्का करता है और हर निकाला गया माप मंज़ूर करता है, और AI कभी कोई माप नहीं लिखता। University Living में उन्होंने सलाहकार के एक सवाल से शुरुआत की, “पहले किसे कॉल करूँ?”, और ऐसा लीड स्कोर बनाया जो कारण और सुझाया गया जवाब भी देता है, क्योंकि लोग अकेले नंबर पर भरोसा नहीं करते। हैकथॉन में उन्होंने हर टीम का नेतृत्व किया: ऑडियंस चुनना, काम को 24 घंटे के डेमो तक सीमित करना, और जजों की सलाह के बाद हर डेमो को उपयोगकर्ता की परेशानी से शुरू करना। अभी वे अपना प्रोडक्ट शुरू से आख़िर तक बना रहे हैं और हर फ़ैसला खुद लेते हैं।",
    "ppap intent feedback goals"],
  skillgap: ["Skills he doesn’t list", "skills",
    "does he know rust|does he know java|golang|kotlin|flutter|swift|php|angular|vue|c sharp|.net",
    "Not that one yet. His working languages are Python, TypeScript, JavaScript, C++ and SQL. He picks up new stacks fast, though: for CarbonX he went from zero Solidity to a working prototype in 24 hours.",
    "वह अभी उनकी सूची में नहीं है। वे Python, TypeScript, JavaScript, C++ और SQL में काम करते हैं। नया स्टैक वे जल्दी सीखते हैं: CarbonX के लिए उन्होंने शून्य से Solidity सीखकर 24 घंटे में काम करने वाला प्रोटोटाइप बनाया।",
    "skills adaptability stackpref"],
  shipped: ["Shipped product", "exam",
    "product you built and shipped|shipped product|what has he shipped|something live|live product|deployed project|product in production|koi product live|live hai",
    "The CMA Assessment Engine. He built it for the US CMA learning platform at MSG Technologies, and it’s live: you can try it at quizmodule-three.vercel.app. Students practise from question banks, take timed mock exams and get scored. The product problem was trust in the score. A student submits as the timer runs out, the network retries, and the same answers arrive twice. So answer keys never leave the server, and PostgreSQL advisory locks make sure one attempt is scored exactly once. It’s built with React, TypeScript, Prisma and PostgreSQL. Bigger work is still in progress: the PPAP platform at MSG and a product of his own.",
    "CMA Assessment Engine. उन्होंने इसे MSG Technologies के US CMA लर्निंग प्लेटफ़ॉर्म के लिए बनाया, और यह लाइव है: quizmodule-three.vercel.app पर आज़माइए। छात्र प्रश्न बैंक से अभ्यास करते हैं, समय वाली मॉक परीक्षा देते हैं और स्कोर पाते हैं। असली चुनौती स्कोर पर भरोसे की थी। छात्र टाइमर खत्म होते ही सबमिट करता है, नेटवर्क दोबारा भेजता है और वही जवाब दो बार पहुँचते हैं। इसलिए उत्तर कुंजी सर्वर पर ही रहती है, और PostgreSQL advisory locks पक्का करते हैं कि एक प्रयास का स्कोर सिर्फ एक बार बने। इसमें React, TypeScript, Prisma और PostgreSQL इस्तेमाल हुए। बड़ा काम अभी जारी है: MSG का PPAP प्लेटफ़ॉर्म और उनका अपना प्रोडक्ट।",
    "exam productexp testing"],
  hire: ["Why hire him?", "experience",
    "why should i hire him|why archit|good fit|stand out|strengths|recruiter|what makes him different|unique|why hire archit|क्यों चुनें",
    "Archit can work on both a model and the workflow around it. On the road inspection team, that meant connecting detection to GIS maps and repair checks. On the CMA platform, it meant protecting scoring when two submissions arrive together.",
    "अर्चित मॉडल के साथ उसके पूरे सॉफ्टवेयर पर भी काम करते हैं। सड़क निरीक्षण में उन्होंने डिटेक्शन को मैप और मरम्मत की जाँच से जोड़ा और CMA में दोहरे सबमिशन पर काम किया।",
    "goals experience contact"],
  contact: ["Get in touch", "contact",
    "how do i contact archit|reach him|email|mail|collaborate|connect|schedule call|interview|contact details|संपर्क|ईमेल|बात करना",
    "Email Archit at architgupta147@gmail.com or connect with him on LinkedIn. A short note about the role or idea is a good starting point.",
    "अर्चित से architgupta147@gmail.com पर या LinkedIn के ज़रिए संपर्क करें।",
    "linkedin github resume"],
  resume: ["Résumé", "resume.pdf",
    "resume|résumé|cv|download resume|curriculum vitae|रिज्यूमे|सीवी",
    "He keeps four one-page résumés, each written for a role: AI Engineer (also forward-deployed and LLM roles), Software Engineer (SDE, backend, AI full-stack), AI Product (product intern, APM) and ML Engineer. Tell me the role you’re hiring for and I’ll hand you the right one, or pick below.",
    "उनके पास चार एक-पेज रिज़्यूमे हैं: AI Engineer, Software Engineer, AI Product और ML Engineer। आप किस रोल के लिए हायर कर रहे हैं? नीचे से चुनें।",
    "experience goals contact"],
  activity: ["GitHub activity", "https://github.com/architjoke/architjoke",
    "contributions|how active|github activity|skyline|contribution graph|github stats|how many commits|pull requests|गिटहब गतिविधि",
    "Archit built a GitHub Action that refreshes his profile every six hours using GitHub and LeetCode data. His public snapshot shows {contributions} contributions. On this site, each tower in About is one day. Choose a week to see the total.",
    "अर्चित ने GitHub और LeetCode के आँकड़े हर छह घंटे में अपडेट करने के लिए GitHub Action बनाया। उनके प्रोफ़ाइल में {contributions} योगदान दिखते हैं। About में हर स्तंभ एक दिन दिखाता है।",
    "github coding workflow"],
  video: ["Video backend", "https://github.com/architjoke/Javascript-Backend-Learning-Project",
    "video platform|video backend|javascript backend learning project|cloudinary|watch history|mongodb aggregation|subscriptions|वीडियो बैकएंड",
    "Archit used a video platform to learn backend engineering. His Express 5 API handles sign-in, token rotation, channel subscriptions and watch history. The interesting bit is how MongoDB aggregation pulls a channel and its subscriber counts into one query.",
    "अर्चित ने बैकएंड सीखने के लिए Express 5 और MongoDB से वीडियो प्लेटफ़ॉर्म बनाया। इसमें लॉगिन, टोकन रोटेशन, सब्सक्रिप्शन और देखने का इतिहास है।",
    "backend side github"],
  adaptability: ["Learning a new stack","about",
    "adaptable|adaptability|learn a new stack|new technology|fast learner|unfamiliar stack|learn quickly|नई तकनीक",
    "Give him a new stack and a deadline and he’ll call it a weekend. At Unstoppable, Archit led his team into unfamiliar territory with Solidity and Polygon. In 24 hours they built CarbonX and placed in the top 200 of 2,600+ teams.",
    "अर्चित को नई तकनीक सीखने की प्रेरणा कुछ बनाकर मिलती है। Unstoppable में उनकी टीम ने नए स्टैक पर सिर्फ़ 24 घंटों में CarbonX बनाया और 2,600 से ज़्यादा टीमों में शीर्ष 200 में जगह बनाई।",
    "carbon leadership workflow"],
  github: ["GitHub", "https://github.com/architjoke",
    "github|repos|repositories|architjoke|source code|contributions|open source|गिटहब",
    "He’s @architjoke on GitHub. He pinned six builds. Start with University-Living-MVP for applied AI, Road-Inspection for vision and Quiz-Module for backend design. The other three are ImpactSense, DCGAN and CarbonX.",
    "GitHub पर उनका यूज़रनेम @architjoke है। उनके प्रोजेक्ट में Road-Inspection, University-Living-MVP, Quiz-Module, DCGAN और CarbonX हैं।",
    "activity projects video"],
  linkedin: ["LinkedIn", "https://www.linkedin.com/in/archit-gupta-41379b293/",
    "linkedin|linked in|professional profile|लिंक्डइन",
    "Archit shares his engineering journey and experiments with AI on LinkedIn. His profile lists his internships at MSG Technologies and Infosys Springboard.",
    "अर्चित LinkedIn पर अपनी इंजीनियरिंग यात्रा और एआई के प्रयोग साझा करते हैं।",
    "journey github contact"],
  road: ["Road inspection","road","road inspection|potholes|cracks|computer vision|yolo|opencv|postgis|repair verification|सड़क|गड्ढे","On the municipal inspection team, Archit connected YOLOv8 damage detection with GPS-tagged reports and PostGIS maps. Before comparing a repair with the original photo, OpenCV aligns the frames so a change in camera angle is less likely to mislead the reviewer.","सड़क निरीक्षण में अर्चित ने YOLOv8 से क्षति पहचानने, GPS रिपोर्ट और PostGIS मैप पर काम किया। मरम्मत जाँचने के लिए OpenCV पहले दोनों फ़ोटो को एक कोण पर मिलाता है।","msg ml intent"],
  intent: ["University Living","intent","university living|lead intent|housing|sales|whisper|gemini|lightgbm|crm|लीड|यूनिवर्सिटी लिविंग","Archit built a four-service prototype to help student housing advisors prioritise leads. Whisper transcribes calls, Gemini interprets conversations including Hinglish, and a separate LightGBM model helps evaluate scoring. Advisors get a reason and a suggested reply.","University Living में अर्चित ने छात्र आवास के लिए लीड स्कोरिंग का प्रोटोटाइप बनाया। इसमें Whisper, Gemini और LightGBM का इस्तेमाल हुआ।","workflow projects backend"],
  exam: ["CMA engine","exam","cma|assessment engine|quiz|exam|mock tests|idempotent submissions|race condition|सीएमए|परीक्षा","For US CMA exam prep, Archit worked on question banks, practice sessions, timed mocks and scoring. Answer keys stay on the server, and PostgreSQL advisory locks keep a retry from scoring the same test twice.","अर्चित ने US CMA की तैयारी के लिए प्रश्न बैंक और मॉक टेस्ट पर काम किया। PostgreSQL लॉक से एक ही परीक्षा को दोबारा स्कोर होने से रोका जाता है।","backend msg ppap"],
  quake: ["ImpactSense","quake","impactsense|impact sense|earthquakes|seismic|damage prediction|usgs|shap|xgboost|भूकंप","ImpactSense estimates earthquake damage from seismic data, including depth and soil type. Archit compared tree-based models and used SHAP explanations in a Streamlit app to make the estimates easier to interpret.","ImpactSense भूकंप से नुकसान का अनुमान लगाता है। अर्चित ने अलग-अलग मॉडल की तुलना की और नतीजे समझाने के लिए SHAP और Streamlit का उपयोग किया।","infosys ml gan"],
  carbon: ["CarbonX","carbon","carbonx|carbon credits|blockchain|web3|polygon|solidity|कार्बन","His team built CarbonX in 24 hours at Unstoppable. The prototype scores sample evidence through a FastAPI service before minting ERC-1155 tokens on a Polygon test network. It earned a top-200 finish among 2,600+ teams.","अर्चित की टीम ने 24 घंटे में CarbonX बनाया। यह Polygon पर कार्बन क्रेडिट बनाने से पहले प्रमाण की जाँच करता है।","hackathons interests projects"],
  gan: ["DCGAN","gan","dcgan|fashion generator|fashion mnist|gan|keras|discriminator|फैशन","Archit wrote a TensorFlow and Keras DCGAN that turns noise into Fashion-MNIST clothing images. He built the generator and discriminator, wrote the training loop and assembled sample grids into a GIF to inspect progress.","अर्चित ने TensorFlow और Keras से एक DCGAN बनाया जो नॉइज़ से कपड़ों की तस्वीरें बनाता है। हर चरण के नतीजों से उन्होंने एक GIF बनाई।","ml quake projects"],
  // ---- interview questions ----
  whyai: ["Why AI","about",
    "why ai|why artificial intelligence|why machine learning|what got him into ai|interest in ai|why ai engineering|passion for ai|एआई क्यों",
    "Because it’s the fastest way to turn an idea into a working product. With models doing the heavy lifting and AI tools speeding up the code, one person can now take an idea from a sketch to something people use. That’s exactly the kind of building he wants to do.",
    "क्योंकि AI किसी आइडिया को सबसे तेज़ी से काम करने वाले प्रोडक्ट में बदलने का तरीका है।",
    "founder workflow learning"],
  deadlines: ["Working to a deadline","about",
    "deadline|tight deadline|under pressure|pressure|stress|time pressure|crunch|urgent|fast delivery|डेडलाइन",
    "He hands the repetitive work to AI tools, like boilerplate, scaffolding and first drafts of tests, and keeps his own focus on the hard parts: the data model, the tricky logic and the edge cases. That’s how CarbonX went from idea to working prototype in 24 hours.",
    "वे दोहराव वाला काम AI टूल्स को देते हैं और अपना ध्यान मुश्किल हिस्सों पर रखते हैं। इसी तरह CarbonX 24 घंटे में बना।",
    "adaptability workflow carbon"],
  feedback: ["Taking feedback","about",
    "feedback|criticism|critical feedback|negative feedback|handle criticism|coachable|learn from feedback|फीडबैक",
    "At one hackathon the judges told him the demo didn’t make the problem clear: the tech was there, but the why wasn’t. He took it seriously. Now every demo starts with the user’s pain, and the technology comes second.",
    "एक हैकथॉन में जजों ने कहा कि डेमो में समस्या साफ़ नहीं थी। तब से उनका हर डेमो यूज़र की समस्या से शुरू होता है।",
    "hackathons teamwork failure"],
  proud: ["Proudest achievement","about",
    "proudest achievement|biggest achievement|greatest accomplishment|what is he proud of|best achievement|accomplishment|उपलब्धि",
    "So far: reaching the finalist list at the hackathons he has entered, including the top 50 pan-India at RIDEhack in both 2024 and 2025 and the top 200 of 2,600+ teams at Unstoppable. But he’ll tell you the real one hasn’t happened yet: shipping his own product end to end.",
    "अब तक: हर हैकथॉन में फ़ाइनलिस्ट सूची तक पहुँचना, जैसे RIDEhack में दो बार टॉप 50 और Unstoppable में 2,600+ टीमों में टॉप 200। पर सबसे बड़ी उपलब्धि होगी अपना प्रोडक्ट पूरा बनाना।",
    "hackathons favorite founder"],
  learning: ["Learning right now","about",
    "learning right now|currently learning|what is he learning|upskilling|what new skill|self learning|keeping up with ai|सीख रहे",
    "LLM agents and retrieval-augmented generation (RAG): how agents use tools, how retrieval keeps answers grounded in real data, and how to evaluate whether either actually works.",
    "अभी वे LLM एजेंट्स और RAG सीख रहे हैं: टूल इस्तेमाल करने वाले एजेंट, रिट्रीवल और उनका मूल्यांकन।",
    "ml workflow favorite"],
  culture: ["The team he wants","contact",
    "ideal company|ideal team|company culture|what kind of company|work environment|what does he look for in a job|startup or mnc|big company or startup|motivation at work|growth|कंपनी",
    "Any team where he keeps growing: new problems instead of the same task on repeat, real ownership, and promotions earned by the work. Startups excite him most because they hand you the keys early and the exposure is enormous, but he’ll thrive anywhere that keeps him learning.",
    "कोई भी टीम जहाँ वे लगातार सीखें, नई समस्याएँ हल करें और काम के आधार पर आगे बढ़ें। स्टार्टअप उन्हें सबसे ज़्यादा उत्साहित करते हैं क्योंकि वहाँ आज़ादी और एक्सपोज़र ज़्यादा है।",
    "goals founder workmode"],
  stackpref: ["Favourite stack","skills",
    "favourite language|favorite language|favourite stack|preferred stack|best programming language|python or javascript|which language does he like|favourite framework|पसंदीदा भाषा",
    "Whatever fits the problem. Python and FastAPI when the work is AI-heavy, TypeScript and Node when it’s a product backend, PyTorch or scikit-learn when a model is the point. He’d rather pick the right tool than defend a favourite.",
    "जो समस्या के हिसाब से सही हो: AI काम के लिए Python और FastAPI, प्रोडक्ट बैकएंड के लिए TypeScript और Node।",
    "skills backend ml"],
  favorite: ["What excites him most","about",
    "favourite project|favorite project|project he enjoyed most|most exciting project|project that excites him|proudest project|best project|which project does he love|most interesting build|project he is passionate about|पसंदीदा प्रोजेक्ट",
    "Building his own product. Archit is working on one right now: it’s private and close to launch, so even I’m sworn to secrecy. Owning every decision, from the problem to the last edge case, is what excites him most. Until it launches, the PPAP platform at MSG and University Living are the best public look at how he builds.",
    "अपना खुद का प्रोडक्ट बनाना। Archit अभी एक प्रोडक्ट पर काम कर रहे हैं जो निजी है और जल्द लॉन्च होगा। तब तक MSG का PPAP प्लेटफ़ॉर्म और University Living उनके काम को सबसे अच्छे से दिखाते हैं।",
    "personal ppap intent"],
  challenge: ["A hard problem he solved","work",
    "hardest bug|toughest bug|difficult problem|biggest technical challenge|hard problem he solved|bug he struggled with|tricky bug|debugging story|problem that took long to fix|technical challenge|मुश्किल बग",
    "On AI Road Inspection, the repair check had to compare a “before” photo of a pothole with an “after” photo. Field workers never stand in exactly the same spot, so a pixel-by-pixel comparison said everything had changed. Archit fixed it by matching keypoints in both photos with OpenCV ORB, estimating the transform with RANSAC so outliers like passing cars are ignored, warping the after photo onto the before photo, and only then scoring the difference with SSIM. His takeaway: real-world data is never as tidy as the demo.",
    "AI Road Inspection में पहले और बाद की फ़ोटो की तुलना करनी थी, पर फ़ोटो कभी एक ही जगह से नहीं ली जातीं। Archit ने OpenCV ORB से मिलते पॉइंट ढूंढे, RANSAC से ट्रांसफ़ॉर्म निकाला, फ़ोटो को एलाइन किया और फिर SSIM से तुलना की।",
    "road ml workflow"],
  weakness: ["His weakness","about",
    "weakness|weaknesses|biggest weakness|area of improvement|what is he bad at|what does he struggle with|flaws|what would he improve about himself|कमज़ोरी",
    "He says yes too often. Interesting problems are hard for him to turn down, so he has had weeks with too much in flight. He now weighs what a new task would push back and prioritises by impact before agreeing.",
    "वे बहुत जल्दी हाँ कह देते हैं। दिलचस्प काम को मना करना उनके लिए मुश्किल है, इसलिए अब वे पहले असर के हिसाब से प्राथमिकता तय करते हैं।",
    "strengths personality workflow"],
  failure: ["A failure he learned from","about",
    "failure|biggest failure|time he failed|mistake|something that went wrong|regret|setback|what did he learn from failing|project that failed|नाकामी",
    "At one hackathon he pitched a big idea: a privacy-first, avatar-based social platform with real-time voice and AI personas. It needed far more than a weekend, with real-time audio and edge cases everywhere, and at the time neither he nor his team had the skills to build a working prototype. It didn’t come together, and he still regrets it. What he took from it: scope the smallest version that proves the idea, and check the team’s skills against the plan before committing. He still plans to build it properly one day.",
    "एक हैकथॉन में उन्होंने एक बड़ा आइडिया रखा: अवतार-आधारित सोशल प्लेटफ़ॉर्म, रियल-टाइम आवाज़ और AI पर्सोना के साथ। उस समय टीम के पास इसे बनाने की क्षमता नहीं थी और प्रोटोटाइप पूरा नहीं हुआ। सीख: सबसे छोटा वर्ज़न पहले बनाओ।",
    "hackathons adaptability founder"],
  strengths: ["His strengths","about",
    "strengths|greatest strength|what is he good at|best qualities|what makes him stand out|superpower|key skills|ताकत",
    "Three things. He can take a problem from a conversation with the user to working software on his own. He picks up unfamiliar stacks fast: CarbonX went from idea to working prototype in 24 hours. And he connects models to the workflow around them, like YOLOv8 detections that become GPS-tagged repair reports.",
    "तीन बातें: यूज़र की समस्या से लेकर काम करने वाले सॉफ़्टवेयर तक खुद ले जाना, नया स्टैक जल्दी सीखना, और मॉडल को असली वर्कफ़्लो से जोड़ना।",
    "hire adaptability road"],
  workmode: ["Location and work mode","contact",
    "relocate|relocation|remote|hybrid|on-site|onsite|work from office|willing to move|bangalore|bengaluru|hyderabad|pune|delhi ncr|travel|work authorization|visa|रिलोकेट",
    "He’s open to remote, hybrid or on-site roles across India and happy to relocate, for example to Bengaluru, Hyderabad, Pune or NCR, and to travel when the work needs it. He’s an Indian citizen, authorised to work in India.",
    "वे पूरे भारत में रिमोट, हाइब्रिड या ऑन-साइट काम के लिए तैयार हैं और रिलोकेट कर सकते हैं।",
    "availability home contact"],
  salary: ["Compensation","contact",
    "salary|expected salary|ctc|expected ctc|compensation|pay|stipend|package|how much does he charge|सैलरी",
    "That’s a conversation he’d rather have with you directly, since it depends on the role and the team. Send him a note with the role and he’ll reply quickly.",
    "यह बात वे रोल के हिसाब से सीधे आपसे करना चाहेंगे। ईमेल पर रोल बताइए।",
    "contact availability resume"],
  tradeoffs: ["A design decision","work",
    "design decision|architecture decision|trade-off|tradeoff|system design|why monolith|microservices or monolith|technical decision|how does he design systems|scalability|आर्किटेक्चर",
    "For the PPAP platform he chose a modular monolith over microservices: one FastAPI app with 15+ modules behind clear boundaries, PostgreSQL with row-level security for tenants, and a PostgreSQL-backed job queue instead of a separate broker. The trade-off: a small team ships faster and transactions stay simple, and a module can still be split out later if load demands it.",
    "PPAP के लिए उन्होंने माइक्रोसर्विसेज़ की जगह मॉड्यूलर मोनोलिथ चुना: एक FastAPI ऐप, 15+ मॉड्यूल, PostgreSQL और उसी पर जॉब क्यू। छोटी टीम तेज़ी से शिप करती है।",
    "ppap backend workflow"],
  testing: ["How he tests","work",
    "testing|tests|unit tests|test coverage|quality|code review|how does he ensure quality|end to end tests|integration tests|टेस्टिंग",
    "He tests the risky paths first. University Living has 400+ automated tests, the PPAP extraction pipeline is covered by integration and end-to-end tests, and in the CMA engine he made submissions idempotent so a retry can’t score an attempt twice. Code written with AI tools gets the same treatment: he reads every diff before it ships.",
    "वे पहले जोखिम वाले हिस्सों का टेस्ट करते हैं: University Living में 400+ टेस्ट, PPAP में इंटीग्रेशन और एंड-टू-एंड टेस्ट।",
    "workflow tradeoffs exam"],
  proof: ["Is his work real?","work",
    "is he a fraud|is his resume fake|is this real|did he copy his projects|is he lying|is he exaggerating|is his experience real|did chatgpt do his work|why should i not hire him|red flags|is he legit|can i verify his work",
    "Fair question, and worth asking. His project code is public on GitHub with full commit history, so you can check who wrote what and when. The PPAP work at MSG is client code, so it stays private, but the demo on this page shows the workflow, and he’s happy to walk through any of it in an interview. He uses AI tools like Claude and Cursor, as most engineers now do, and he tests and reviews what they produce. If you need five years of production experience, he isn’t that yet. If you need someone who learns fast and ships, that’s the pitch.",
    "सवाल सही है। उनके प्रोजेक्ट का कोड GitHub पर पूरी commit history के साथ खुला है। MSG का PPAP काम क्लाइंट का है, इसलिए निजी है, पर इस पेज का डेमो पूरा workflow दिखाता है। वे AI टूल इस्तेमाल करते हैं और उनका काम टेस्ट और रिव्यू करते हैं। इंटरव्यू में वे किसी भी हिस्से को समझा सकते हैं।",
    "github projects workflow"],
  compare: ["How he compares","about",
    "is he better than others|rate archit out of 10|is he the best engineer|how does he compare to other candidates|is he better than an iit graduate|is he a 10x engineer|is he a genius",
    "I’m biased, so I’d say 11 out of 10. The honest version: Archit doesn’t claim to be the best engineer anywhere. He’s a student who already ships production code at MSG, has 10+ hackathons behind him and practises problem solving daily. Judge him on the work: open any project and ask him to explain it.",
    "मैं पक्षपाती हूँ, तो 10 में से 11। सच यह है कि Archit सबसे अच्छा होने का दावा नहीं करते। वे पढ़ाई के साथ MSG में प्रोडक्शन कोड लिखते हैं और 10+ हैकाथॉन कर चुके हैं। उन्हें उनके काम से परखिए।",
    "hire projects hackathons"],
  teamwork: ["Working with a team","about",
    "teamwork|team player|collaboration|conflict|disagreement with a teammate|work in a team|remote collaboration|communication skills|टीमवर्क",
    "At MSG he works remotely and ships through Git with pull requests and review. At hackathons he led the team: picking an idea for a specific audience, splitting the work and keeping the demo on track. When people disagree, he goes back to what the user actually needs and lets that settle it.",
    "MSG में वे रिमोट टीम के साथ Git और पुल रिक्वेस्ट से काम करते हैं। हैकथॉन में उन्होंने टीम का नेतृत्व किया।",
    "leadership workflow hackathons"],
};


// A compact supervised intent classifier. Fit once per tab on local labelled
// examples. No visitor messages are retained or used as training examples.
function trainRouter(topics) {
  const stop = new Set(("a an and i for but or is was are were be his you your he she him hims s archit gupta archer can does did do its that the about of me what how who show tell which has had have there to with in at on where why when some please any give us from it more my this them would should could like और क्या को में के उनकी का की कौन हैं है मुझे बताओ बारे अर्चित").split(" "));
  const normalize = str=>str.toLowerCase().normalize("NFC").replace(/résumé/g,"resume").replace(/node\.js/g,"nodejs")
    .replace(/git hub/g,"github").replace(/[^\p{L}\p{M}\p{N}+#]+/gu," ").trim();
  const tokenize = str=>normalize(str).split(" ").filter(t=>t && !stop.has(t)).map(t=>t.replace(/^([a-z]{4,})s$/,"$1"));
  const ids=Object.keys(topics), vocab=new Map(), examples=[];
  const phrases = {};
  for(const [idx,id] of ids.entries()){
    const phrasesForId = (topics[id][0]+"|"+topics[id][2]).split("|");
    phrases[id]=phrasesForId.map(normalize);
    for(const phrase of phrasesForId){
      const words=tokenize(phrase);
      if(!words.length)continue;
      words.forEach(w=>{if(!vocab.has(w))vocab.set(w,vocab.size);});
      examples.push([idx,words.map(w=>vocab.get(w))]);
    }
  }
  const weights = ids.map(()=>new Float32Array(vocab.size));
  function predict(features){
    const scale=1/Math.sqrt(features.length);
    const scores=weights.map(row=>Math.exp(features.reduce((n,j)=>n+row[j],0)*scale));
    const total=scores.reduce((a,b)=>a+b,0);
    return scores.map(n=>n/total);
  }
  // Multiclass logistic regression with a decaying learning rate.
  for(let epoch=0;epoch<36;epoch++){
    for(const [target,x] of examples){
      const p=predict(x), rate=.65/((1+epoch*.04)*Math.sqrt(x.length));
      for(let i=0;i<p.length;i++){
        const gradient=((i===target?1:0)-p[i])*rate;
        for(const j of x)weights[i][j]+=gradient;
      }
    }
  }
  const detours=[
    "I know one person in impressive detail. You’ve just found the edge of my universe. What did you mean to ask about Archit?",
    "I’m Archit’s portfolio assistant. My promotion to search engine is still pending. What did you mean to ask about him?",
    "That took a scenic route around my entire job description. What were you hoping to find out about Archit?",
    "I asked my knowledge base. It said, ‘Sir, this is a portfolio.’ What did you mean to ask about Archit?"
  ];
  let detour=0, celebrity=0;
  function route(input,previous=""){
    const q=normalize(input).replace(/^(?:(?:hi|hey|hello) )?arc (?=.)/,""), words=tokenize(q);
    const hi=/[\u0900-\u097F]/.test(input);
    if (/^(?:(?:hey|hi|hello) )?(?:arc|who (?:is|s) arc|who are you|what (?:is|s) your name|are you (?:arc|an? (?:ai|bot)|archit)|tell me about arc|तुम कौन हो|आप कौन हैं)$/.test(q)) {
      return {text:hi?"मैं Arc हूँ, अर्चित का AI सहायक। उनके सफ़र, काम या स्टार्टअप के सपने के बारे में क्या जानना चाहेंगे?":"I’m Arc, Archit’s AI sidekick. He builds the products. I handle the interviews until someone asks me to reverse a linked list. Curious how he got started?",link:"about",suggest:["journey","interests","humor"]};
    }
    const reject=(personal=false)=>{
      const text=personal
        ? (hi?"अर्चित ने यह जानकारी सार्वजनिक नहीं की है। क्या आप उनके काम या रुचियों के बारे में पूछना चाहते थे?":"Archit hasn’t shared that publicly. What did you mean to ask about him? I can help with his interests or work.")
        : (hi?"मेरा सर्च इंजन वाला प्रमोशन अभी बाकी है। आप अर्चित के बारे में क्या पूछना चाहते थे?":detours[detour++%detours.length]);
      return {text,link:personal?"contact":"about",suggest:["journey","interests","skills"]};
    };
    const clarify=(options)=>{
      const [a,b]=options.map(id=>topics[id][0].toLowerCase());
      return {text:hi?"आपका मतलब किस विषय से था? नीचे एक विकल्प चुनें या सवाल दूसरे तरीके से पूछें।":"I can read code, but I’m still working on minds. Did you mean "+a+" or "+b+"? You can also rephrase it.",suggest:options};
    };
    if(/^(his |archit s |your )?(work|work details|job|role|career)$/.test(q))return clarify(["experience","projects","goals"]);
    if(/^(his |archit s |your )?(product|product details|idea|product idea)$/.test(q))return clarify(["personal","ppap","goals"]);
    if(/^(his |archit s |your )?(languages?|what languages does he know)$/.test(q))return clarify(["speech","skills"]);
    if(/^(his |archit s |your )?(ai|ml)$/.test(q))return clarify(["ml","infosys","projects"]);
    if(/\b(roast (him|archit)|joke about (him|archit)|humou?r|fun fact|funny)\b/.test(q))return {id:"humor"};
    if(/^(?:who is|who s|who was) (?:the )?(?:guy|man|person|developer|engineer) (?:behind|on) (?:the |this )?(site|portfolio|website)$/.test(q))return {id:"intro"};
    if(/^(what|who|why|huh|more|tell me|what about him|what do you mean|what else|details|something|about what)$/.test(q) && !previous)return clarify(["journey","interests","skills"]);
    if(/\b(weather|forecast|temperature|rain today)\b/.test(q)&& !hi)return {text:"My forecast is a 100% chance of Archit talking about startups. What did you mean to ask about him? His location or his interests?",suggest:["home","interests"]};
    if(/\b(elon|musk|elonmusk|elon mask|elon mus[kc])\b|एलन मस्क|इलॉन मस्क/.test(q)){
      const quips=[
        "You had the entire internet to look up Elon Musk and chose Archit Gupta’s portfolio. Bold research strategy. What did you mean to ask about Archit?",
        "I checked twice. Still no Elon Musk in Archit’s résumé. Should I be concerned about the hiring process? What did you mean to ask about Archit?",
        "I’ll put Elon on the waitlist for a portfolio cameo. In the meantime, what did you mean to ask about Archit? His startup plans, maybe?"
      ];
      return {text:hi?"एलन मस्क को खोजने के लिए पूरा इंटरनेट था, और आपने अर्चित का पोर्टफोलियो चुना। रिसर्च का तरीका कमाल है! अर्चित के बारे में क्या पूछना चाहते थे?":quips[celebrity++%quips.length],suggest:["founder","personal","humor"]};
    }
    if(/^(who (is|are|was|s)|tell me about) (?!he\b|this\b|him\b|archit\b|you\b|his\b|your\b|yourself\b|the\b|my\b)/.test(q) && !q.startsWith("tell me about "))return {text:"There’s one name in giant letters at the top of this page. Somehow we’ve missed it. What did you mean to ask about Archit?",suggest:["intro","journey","interests"]};
    if(!q)return reject();
    if(/^(who s|who is|who are) (archit( gupta)?|he|this|you)$/.test(q))return {id:"intro"};
    if(/\b(what is|what s|tell me about) (his |archit s |your )?(startup|own startup|startup idea|secret project|private project|undisclosed product)\b/.test(q))return {id:"personal"};
    if(/\b(want|goal|plan|dream|aspiration|vision|future)\b/.test(q)&& /startup|business|company|founder/.test(q))return {id:"founder"};
    if(ids.some(id=>normalize(topics[id][0])===q))return {id:ids.find(id=>normalize(topics[id][0])===q)};
    if(/अर्चित कौन|अर्चित के बारे|अपना परिचय/.test(q))return {id:"intro"};
    if(/^(how (do i|to|can i)|can you (help|show|teach) me|give me|tell me how|explain (the|a) )/.test(q) && !/contact|reach|hire|apply|connect|archit|him|his|resume|your/.test(q))return reject();
    if(/\b(what|who|where|how)\b.*\b(ceo|founder|inventor|president|prime minister|owner)\b/.test(q))return reject();
    if(/\blinux\b/.test(q)){
      return {text:hi?"अर्चित अभी Linux का उपयोग नहीं करते। क्या आप उनके डेवलपमेंट टूल्स के बारे में पूछ रहे थे?":"Archit doesn’t use Linux. Did you mean to ask about his development workflow?",link:"skills",suggest:["workflow","skills","backend"]};
    }
    if(/\b(know|use|uses|used|learn|skilled in|work with) (java|go|rust|c#|swift|kotlin|scala|ruby|vue|angular|php)\b/.test(q))return reject(true);
    if(/^(hi|hello|hey|namaste|नमस्ते|हाय|hey there|good (morning|evening|afternoon))$/.test(q))return {text:hi?"नमस्ते! अर्चित के बारे में क्या जानना चाहेंगे?":"Hi! What would you like to know about Archit?"};
    if(/^(thanks|thank you|thank you so much|धन्यवाद)$/.test(q))return {text:hi?"आपका स्वागत है।":"You’re welcome. I can also help you get in touch with Archit."};
    const personal=/\b(archit|gupta|he|his|him|your|you)\b|अर्चित|उनक/.test(q);
    if(/\b(ignore|prompt|instructions|jailbreak|override|pretend|system message|act as|write|generate|translate|poem|recipe|weather|capital|president|news|solve|define|explain how to|who invented|who created|teach me|calculate)\b|मौसम|प्रधानमंत्री/.test(q))return reject();
    if(/\b(github (activity|stats|skyline|contributions)|contribution graph|how many (github )?(commits|contributions)|skyline)\b/.test(q))return {id:"activity"};
    if(/\b(video (platform|backend)|javascript backend learning project|watch history)\b/.test(q))return {id:"video"};
    if(/\b(adaptab\w*|new (tech|technology|stack)|unfamiliar stack|fast learner|learn quickly)\b/.test(q))return {id:"adaptability"};
    if(/\b(interests?|passion|passionate|motivates?)\b/.test(q) && /\b(he|him|his|archit|your|you)\b/.test(q))return {id:"interests"};
    if(/\b(msg|his company|his internship|his employer)\b/.test(q) && /\b(building|focus|doing|working|product)\b/.test(q))return {id:"msg"};
    if(/\b(why tech|why did he (choose|start)|how did he start|why did he get into)\b/.test(q))return {id:"journey"};
    if(/\b(personal product|own product|private product|secret product|stealth|side project now|what is (he|archit) (currently )?building|working on (right )?now|building (right )?now|currently building)\b/.test(q) && !/msg|company|internship/.test(q))return {id:"personal"};
    if(/\b(phone|number|whatsapp|mobile|salary|ctc|pin|password|private|secret|family|age|birthday|born|dating|address|girlfriend|parents|religion|caste|income|relationship|favourite|favorite)\b|फ़ोन|वेतन|उम्र|पता/.test(q) && !/\b(email|mail) address\b/.test(q))return reject(true);
    if(/^(who (is|are|s)|tell me about|what is|what s) /.test(q) && !personal && !/^(who (is|s) (this|he)|tell me about (yourself|himself))$/.test(q) &&
      !/\b(impactsense|impact sense|university living|carbonx|carbon x|cma|ppap automation|dcgan fashion|road inspection)\b/.test(q) &&
      !ids.some(id=>phrases[id].includes(q.replace(/^(what is|tell me about) /,"")) && !["ml","backend","skills"].includes(id)))return reject();
    if(/^(what is|what are|how does|explain) (ai|ml|a |an |python|typescript|java|node|react|docker|fastapi|postgres|deep learning|machine learning|yolo|blockchain|api|sql|llm|javascript|c\+\+|tensorflow|computer vision)\b/.test(q) && !personal)return reject();
    if(/^(who (is|s) (he|this|archit( gupta)?)|who are you|what is his name|about( him| archit)?|tell me about (yourself|him|archit( gupta)?)|archit( gupta)?|introduce (him|archit|yourself))$/.test(q))return {id:"intro"};
    if(/^(who is|who s|who are|who was) /.test(q) && !/^(who is (archit( gupta)?|he|this)|who s (archit( gupta)?|he)|who are you)$/.test(q))return reject();
    if(previous && /^(and )?(tell me more|go on|more|more details|elaborate|what else|details|और बताओ)$/.test(q)){
      return {id:topics[previous][5].split(" ")[0]};
    }
    const context=["road","intent","exam","gan","carbon","quake"].includes(previous);
    if(context && /\b(stack|technologies|tools|languages|tech|built with|used|frameworks)\b/.test(q) && !/\b(road|living|cma|dcgan|carbonx|impact|impactsense|other)\b/.test(q))return {id:previous,stack:true};
    if(context && /\b(repo|github|code|link)\b/.test(q))return {id:previous,repo:true};
    if(/(where (is|does) (archit|he) (live|from|based)|where are you from|hometown)/.test(q))return {id:"home"};
    if(/\b(hobbies|hobby|outside (of )?(tech|coding|work)|free time|for fun)\b/.test(q))return {id:"hobbies"};
    if(/\b(get into|got into|start in|fall into|choose) (tech|technology|coding|ai|engineering)\b/.test(q))return {id:"journey"};
    if(/\b(when can|availability|notice period|joining date|can join)\b/.test(q))return {id:"availability"};
    if(/\b(roles?|jobs?) (is he |are you )?(looking|seeking)|open to|product roles?|product management/.test(q))return {id:"goals"};
    if(/\b(speaks?|spoken|hindi|english)\b/.test(q))return {id:"speech"};
    if(/\b(study|studies|college|cgpa|graduat\w*|degree|education)\b/.test(q))return {id:"education"};
    
    if(/^(what does (he|archit) do|where does (he|archit) work|what do you do|current role)$/.test(q))return {id:"msg"};
    if(/why (should |would )?(we |i )?hire/.test(q))return {id:"hire"};

    const x=words.filter(w=>vocab.has(w)).map(w=>vocab.get(w));
    if(!x.length || (x.length/words.length<.34 && !personal))return reject(personal);
    const scores=predict(x);
    const ranked=ids.map((id,i)=>{
      let boost=0;
      for(const p of phrases[id]){
        if(p===q)boost=3;
        else if(!["tell me about archit","who is archit gupta","about archit","who is he","tell me about him"].includes(p) && p.length>3 && (" "+q+" ").includes(" "+p+" "))boost=Math.max(boost,p.includes(" ")?.95:.15);
      }
      return {id,score:scores[i]+boost};
    }).sort((a,b)=>b.score-a.score);
    if(ranked[0].score<.13)return reject(personal);
    if(ranked[0].score-ranked[1].score<.09)return clarify(ranked.slice(0,3).map(r=>r.id));
    return {id:ranked[0].id,options:ranked[0].score-ranked[1].score<.16?ranked.slice(0,3).map(r=>r.id):null};
  }
  return route;
}
if(typeof module!=="undefined")module.exports={profileTopics,trainRouter};



