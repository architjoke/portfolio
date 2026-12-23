// Each topic has public answers, example questions, a source and related topics.
// Some interview stories include a short, localised follow-up lesson at index 6.
// No original application files, private fields or third-party chat endpoint are needed.
const profileTopics = {
  intro: ["Meet Archit", "about",
    "who is archit gupta|tell me about him|introduce yourself|about archit|summary|background|profile|bio|overview|introduction|full name|who are you|who is he|elevator pitch|अर्चित कौन है|परिचय|अपने बारे में बताओ",
    "Archit Gupta is an AI engineer and product builder based in Rohtak, India. He builds inspection software at MSG Technologies while completing his computer science degree at Jaypee University. What sets him apart is range: he can take a real problem from the first sketch to a product people can use.",
    "अर्चित गुप्ता रोहतक के एआई इंजीनियर और प्रोडक्ट बिल्डर हैं। वे जयपी विश्वविद्यालय में कंप्यूटर साइंस की पढ़ाई के साथ MSG Technologies में निरीक्षण सॉफ्टवेयर बना रहे हैं। उनकी खासियत यह है कि वे किसी असली समस्या को समझकर उसे काम करने वाले प्रोडक्ट तक पहुँचाते हैं।",
    "shipped home journey goals"],
  personality: ["His approach", "about",
    "personality|what type of person|what kind of person|describe him|character|mindset|adaptability|adaptable|new technology|new stack|quick learner|curiosity|soft skills|स्वभाव",
    "Archit is curious, adaptable and easy to work with. He starts by asking who needs a product and what would make them choose it, then learns whatever technology it takes to deliver it. You get an engineer who thinks about the customer as well as the code.",
    "अर्चित जिज्ञासु हैं, जल्दी सीखते हैं और उनके साथ काम करना आसान है। वे पहले समझते हैं कि प्रोडक्ट किसके लिए है और लोग उसे क्यों चुनेंगे। फिर उसे बनाने के लिए ज़रूरी तकनीक सीखते हैं। यानी आपको ऐसा इंजीनियर मिलता है जो कोड के साथ ग्राहक के बारे में भी सोचता है।",
    "journey interests workflow"],
  journey: ["His journey", "experience",
    "his journey|career path|how did he start|how did archit get into ai|his story|where did he begin|career timeline|how he got started|what shaped him|professional growth|सफर|शुरुआत|करियर",
    "Archit discovered technology almost by chance and stayed because he loved building complete products. At Infosys Springboard he trained models that estimate earthquake damage. Today, at MSG Technologies, he builds the software around AI, from database design to the reports people actually use.",
    "अर्चित संयोग से टेक में आए और पूरा प्रोडक्ट खुद बनाने की खुशी ने उन्हें यहीं रोक लिया। Infosys Springboard में उन्होंने भूकंप के नुकसान का अनुमान लगाने वाले मॉडल बनाए। आज MSG Technologies में वे डेटाबेस डिज़ाइन से लेकर अंतिम रिपोर्ट तक, एआई से जुड़ा सॉफ्टवेयर बनाते हैं।",
    "msg interests founder"],
  interests: ["His interests", "about",
    "what are his interests|passions|what excites him|what does he enjoy|curious|what motivates archit|inspiration|likes|what does he do for fun|what is he passionate about|what does he love building|why ai|रुचि|दिलचस्पी|प्रेरणा|पसंद",
    "Archit is motivated by startups and the problems behind them: why a business exists, whom it serves and where the opportunity lies. That curiosity makes him a stronger engineer, because he understands the problem before he chooses the technology.",
    "अर्चित को स्टार्टअप और उनके पीछे की समस्याएँ समझना पसंद है: ग्राहक कौन हैं, उन्हें क्या चाहिए और बाज़ार में अवसर कहाँ है। यही आदत उन्हें बेहतर इंजीनियर बनाती है, क्योंकि वे तकनीक चुनने से पहले समस्या समझते हैं।",
    "hobbies founder goals"],
  education: ["Education", "about",
    "where does he study|education|college|jaypee university|degree|graduation year|qualifications|highest qualification|academic background|cgpa|gpa|btech cse|student|coursework|grades|major|schooling|पढ़ाई|कॉलेज|शिक्षा|डिग्री|विश्वविद्यालय",
    "He’s pursuing a B.Tech in Computer Science Engineering at Jaypee University, Anoopshahr. His CGPA is 8.8/10 and he expects to graduate in 2027. His coursework includes algorithms, operating systems, databases, networks and machine learning.",
    "वे जयपी विश्वविद्यालय, अनूपशहर में कंप्यूटर साइंस इंजीनियरिंग में बीटेक कर रहे हैं। उनका सीजीपीए 8.8/10 है और वे 2027 में स्नातक होंगे।",
    "awards journey skills"],
  hobbies: ["Outside coding", "about",
    "hobbies|outside coding|free time|what does he do for fun|outside work|business ideas|discussing business|market opportunities|शौक|खाली समय|बिज़नेस",
    "Outside work, Archit enjoys studying startups: who the first customers were, why they paid and where the next opportunity might be. It’s a hobby that feeds directly into how he builds. If you enjoy talking about products, you’ll have a lot to discuss.",
    "काम के अलावा अर्चित को स्टार्टअप और बिज़नेस को समझना पसंद है: पहले ग्राहक कौन थे, वे क्यों जुड़े और आगे कहाँ मौका है। यह शौक उनके काम में भी झलकता है। अगर आपको भी प्रोडक्ट पर बात करना पसंद है, तो उनसे अच्छी चर्चा होगी।",
    "founder interests goals"],
  founder: ["Startup ambitions", "about",
    "dream|future vision|own startup|startups|entrepreneurship|founder|long term|ambition|where does he see himself|business|स्टार्टअप|सपना",
    "Archit hopes to found his own startup, and he’s preparing for it seriously. He is learning to take an idea, test whether it solves a real problem and ship the first version himself. For a team, that means someone who already thinks like an owner. His own product is under way and remains private for now.",
    "अर्चित अपना स्टार्टअप बनाना चाहते हैं और इसकी तैयारी गंभीरता से कर रहे हैं। वे सीख रहे हैं कि किसी विचार को परखकर उसका पहला काम करने वाला प्रोडक्ट खुद कैसे बनाया जाए। किसी टीम के लिए इसका मतलब है ऐसा साथी जो काम को अपना मानता है। उनके अपने प्रोडक्ट की जानकारी अभी निजी है।",
    "hobbies goals leadership"],
  personal: ["Personal product", "about",
    "personal product|own product|secret product|side project now|currently building|current projects|stealth|building now|अपना प्रोडक्ट|खुद का प्रोडक्ट",
    "Archit is building a product of his own, and its details are private for now. What I can gladly show you is his PPAP work at MSG Technologies, where an engineering drawing becomes a report an engineer can review.",
    "अर्चित अपना एक प्रोडक्ट बना रहे हैं, जिसकी जानकारी अभी निजी है। मैं आपको MSG Technologies में उनका PPAP काम ज़रूर दिखा सकता हूँ, जिसमें इंजीनियरिंग ड्रॉइंग से ऐसी रिपोर्ट बनती है जिसे इंजीनियर जाँच सकता है।",
    "ppap shipped founder"],
  leadership: ["Leading a team", "about",
    "team lead|team leader|leadership|what did he learn|lessons|failure|setback|challenge he faced|hackathon story|struggle|weakness|नेतृत्व|सीख|चुनौती",
    "Archit has led hackathon teams and made the top 50 at RIDEhack twice. For CarbonX the team had 24 hours and an unfamiliar stack. He learned Solidity to help get a working prototype in front of the judges. His lesson was to pick a specific user and one thing the demo has to prove.",
    "अर्चित ने हैकथॉन में अपनी टीमों को लीड किया है और RIDEhack में दो बार टॉप 50 में रहे। CarbonX के लिए उनके पास 24 घंटे थे। उन्होंने Solidity सीखकर काम करने वाला प्रोटोटाइप बनाया। अब वे तय करते हैं कि डेमो किसके लिए है और उससे क्या साबित करना है।",
    "carbon feedback teamwork"],
  availability: ["Availability", "contact",
    "when can he join|availability|joining date|start date|can join|notice period|how soon can he start|serving notice|उपलब्धता",
    "Archit can usually join within 7–14 days of accepting an offer. He’ll confirm the exact start date directly with you.",
    "ऑफ़र स्वीकार करने के बाद अर्चित आम तौर पर 7–14 दिनों में काम शुरू कर सकते हैं। सही तारीख़ वे आपसे सीधे तय करेंगे।",
    "workmode interview contact"],
  humor: ["Roast Archit", "about",
    "roast archit|roast him|tell me a joke about archit|his humour|sense of humor|fun fact|funny story|make me laugh|joke about him|humour|मज़ाक|चुटकुला",
    "Here’s a true and rather cheerful one. Archit’s idea of a relaxing weekend is leading a hackathon team with a new stack and a 24-hour deadline. That weekend took CarbonX into the top 200 of 2,600+ teams.",
    "एक सच्ची और मज़ेदार बात बताता हूँ। अर्चित के लिए आराम वाला वीकेंड मतलब नई तकनीक, अपनी टीम और 24 घंटे की डेडलाइन। ऐसे ही एक वीकेंड ने CarbonX को 2,600 से ज़्यादा टीमों में टॉप 200 तक पहुँचाया।",
    "leadership hobbies founder"],
  home: ["Home base", "about",
    "where does he live|where is he from|hometown|location|based|city|rohtak|haryana|india|timezone|where is archit based|कहाँ रहते|कहां से|शहर|रोहतक",
    "Archit is based in Rohtak, Haryana, India, on India Standard Time (UTC+5:30). He works remotely for MSG Technologies. His university campus is in Anoopshahr.",
    "अर्चित रोहतक, हरियाणा, भारत में रहते हैं। वे भारतीय मानक समय (IST) पर MSG Technologies के लिए रिमोट काम करते हैं। उनकी यूनिवर्सिटी अनूपशहर में है।",
    "workmode availability education interview"],
  speech: ["Spoken languages", "about",
    "which languages does he speak|spoken languages|english hindi|communication|बोलते|भाषाएँ|हिन्दी",
    "Archit speaks English and Hindi. For programming, he uses Python, TypeScript, JavaScript, C++ and SQL.",
    "अर्चित हिंदी और अंग्रेज़ी बोलते हैं। प्रोग्रामिंग में वे Python, TypeScript, JavaScript, C++ और SQL इस्तेमाल करते हैं।",
    "skills home education"],
  experience: ["Work experience", "experience",
    "experience|internships|career history|where has he worked|work experience|previous companies|employment history|list roles|अनुभव|इंटर्नशिप|नौकरी",
    "Archit has been an AI Engineer Intern at MSG Technologies since August 2026. Before that, he did a one-month university internship at Jaypee from April to May 2026, and was a virtual AI Intern at Infosys Springboard from September to November 2025.",
    "अगस्त 2026 से अर्चित MSG Technologies में एआई इंजीनियर इंटर्न हैं। उससे पहले, अप्रैल से मई 2026 में उन्होंने जयपी विश्वविद्यालय में एक महीने की इंटर्नशिप की, और सितंबर से नवंबर 2025 तक वे Infosys Springboard में वर्चुअल एआई इंटर्न थे।",
    "msg infosys journey"],
  msg: ["Current work", "experience",
    "current work|what does he do|working on now|current role|recent work|what is he building|what is he doing these days|employer|company|msg technologies internship|where does he work|today|currently building|अभी|काम क्या|क्या करते|कंपनी|एमएसजी",
    "Archit works remotely as an AI Engineer Intern at MSG Technologies. He’s building a PPAP platform that turns engineering drawings into inspection reports. He’s also fixed bugs and added features to a live product, and built a project independently that helped win a client.",
    "अर्चित MSG Technologies में AI Engineer Intern के तौर पर रिमोट काम करते हैं। वे इंजीनियरिंग ड्रॉइंग से निरीक्षण रिपोर्ट बनाने वाला PPAP प्लेटफ़ॉर्म बना रहे हैं। उन्होंने एक लाइव प्रोडक्ट में सुधार भी किए और अपने दम पर एक प्रोजेक्ट बनाया जिससे टीम को क्लाइंट मिला।",
    "ppap ownership shipped road"],
  ppap: ["Drawing automation", "experience",
    "ppap automation|engineering drawing|inspection documents|pdf extraction|gd&t|iso tolerance|ballooning|manufacturing|modules|ड्रॉइंग|रिपोर्ट|पीडीएफ",
    "His PPAP platform reads dimensions, tolerances and notes from vector PDFs, numbers each feature and prepares Excel or PDF reports. He designed a modular FastAPI backend with 15+ business modules, PostgreSQL row-level security, audit logs, S3 storage and a background job queue.",
    "उनका PPAP प्लेटफ़ॉर्म वेक्टर PDF ड्रॉइंग से माप, टॉलरेंस और नोट्स पढ़ता है, हर फीचर को नंबर देता है और Excel या PDF रिपोर्ट तैयार करता है। उन्होंने 15 से ज़्यादा बिज़नेस मॉड्यूल वाला FastAPI बैकएंड डिज़ाइन किया, जिसमें PostgreSQL सुरक्षा, ऑडिट लॉग, S3 स्टोरेज और जॉब क्यू हैं।",
    "backend msg skills"],
  infosys: ["Infosys internship", "experience",
    "infosys springboard internship|first ai internship|previous internship|virtual internship|इन्फोसिस",
    "During his 2025 Infosys Springboard internship, Archit built ImpactSense. He cleaned seismic records, engineered features and compared Random Forest, XGBoost and Decision Tree models for estimating damage.",
    "2025 में Infosys Springboard की इंटर्नशिप में अर्चित ने ImpactSense बनाया। उन्होंने भूकंप का डेटा साफ़ किया, ज़रूरी फीचर तैयार किए और नुकसान के अनुमान के लिए Random Forest, XGBoost और Decision Tree मॉडल की तुलना की।",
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
    "Beyond his main projects, Archit wrote a video platform backend with Express, MongoDB and Cloudinary to learn backend engineering thoroughly. He has a few more ideas in progress and will share them when they’re ready.",
    "मुख्य प्रोजेक्ट्स के अलावा उन्होंने बैकएंड अच्छी तरह सीखने के लिए Express, MongoDB और Cloudinary से एक वीडियो प्लेटफ़ॉर्म बैकएंड बनाया है। कुछ और विचारों पर काम चल रहा है, जिन्हें वे तैयार होने पर साझा करेंगे।",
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
    "AI Engineer is Archit’s first choice. He likes building a product from the first idea and learning whatever a feature needs. He also wants a voice in product and business decisions, especially which problem the team should solve next.",
    "अर्चित की पहली पसंद AI Engineer की भूमिका है। उन्हें किसी विचार से पूरा प्रोडक्ट बनाना और ज़रूरत के हिसाब से नई तकनीक सीखना पसंद है। वे प्रोडक्ट और बिज़नेस के फैसलों में भी हिस्सा लेना चाहते हैं, खासकर अगली समस्या चुनने में।",
    "hire culture productexp workmode"],
  productexp: ["Product experience", "intent",
    "product experience|product sense|product thinking|product management experience|pm experience|product mindset|product skills|has he done product work|product background|प्रोडक्ट का अनुभव",
    "Archit wants to help decide what to build and why. His University Living prototype began with one question an advisor faces every morning. Which student should I call first? The prototype explains the score and suggests a reply. He hasn’t held a formal product manager title.",
    "अर्चित इस फैसले में शामिल होना चाहते हैं कि क्या बनाया जाए और क्यों। University Living में उनका शुरुआती सवाल था कि सलाहकार सबसे पहले किस छात्र को कॉल करे। प्रोटोटाइप स्कोर के कारण और एक सुझाया हुआ जवाब दिखाता है। उन्होंने अभी औपचारिक प्रोडक्ट मैनेजर की भूमिका नहीं निभाई है।",
    "intent ppap culture goals"],
  skillgap: ["Skills he doesn’t list", "skills",
    "does he know rust|does he know java|golang|kotlin|flutter|swift|php|angular|vue|c sharp|.net",
    "I can’t confirm experience with that particular tool, and I’d rather be accurate. His documented languages include Python, TypeScript, JavaScript, C++ and SQL. He also learns quickly: for CarbonX, he picked up Solidity during a 24-hour hackathon.",
    "उस तकनीक का अनुभव मैं पक्का नहीं कह सकता, और आपको सही जानकारी देना ज़रूरी है। वे Python, TypeScript, JavaScript, C++ और SQL इस्तेमाल करते हैं। वे जल्दी सीखते भी हैं: CarbonX के लिए उन्होंने 24 घंटे के हैकथॉन में Solidity सीखी।",
    "skills adaptability interview"],
  shipped: ["Shipped product", "exam",
    "product you built and shipped|shipped product|what has he shipped|something live|live product|deployed project|product in production|koi product live|live hai",
    "Archit built the CMA Assessment Engine at MSG Technologies. Imagine submitting an exam just as the timer expires and the network retries. His backend uses PostgreSQL advisory locks to keep one attempt from being scored twice. The answer key stays on the server.",
    "अर्चित ने MSG Technologies में CMA परीक्षा इंजन बनाया। टाइमर खत्म होते ही नेटवर्क एक ही उत्तर दो बार भेज सकता है। PostgreSQL के एडवाइज़री लॉक एक ही प्रयास को दो बार स्कोर होने से रोकते हैं। उत्तर कुंजी सर्वर पर रहती है।",
    "exam testing tradeoffs"],
  hire: ["Why hire him?", "experience",
    "why should i hire him|why archit|good fit|stand out|strengths|recruiter|what makes him different|unique|why hire archit|क्यों चुनें",
    "Because Archit combines technical range with ownership. At MSG Technologies, he built a project from scratch on his own that helped the team win a client. He learns the technology a problem calls for, takes responsibility for the result, and gives the same care to small bugs on a live product.",
    "क्योंकि अर्चित तकनीकी क्षमता के साथ काम की पूरी ज़िम्मेदारी भी लेते हैं। MSG Technologies में उन्होंने अकेले शुरुआत से एक प्रोजेक्ट बनाया, जिससे टीम को नया क्लाइंट जीतने में मदद मिली। वे ज़रूरत के हिसाब से नई तकनीक सीखते हैं और लाइव प्रोडक्ट की छोटी दिक्कतों पर भी उतना ही ध्यान देते हैं।",
    "ownership adaptability productexp interview"],
  contact: ["Get in touch", "contact",
    "how do i contact archit|reach him|email|mail|collaborate|connect|schedule call|interview|contact details|संपर्क|ईमेल|बात करना",
    "You’re welcome to email Archit at architgupta147@gmail.com or connect with him on LinkedIn. A short note about the role or idea is a good starting point.",
    "आप अर्चित से architgupta147@gmail.com पर या LinkedIn के ज़रिए संपर्क कर सकते हैं। भूमिका या विचार के बारे में एक छोटा संदेश अच्छी शुरुआत होगी।",
    "linkedin github resume"],
  resume: ["Résumé", "resume.pdf",
    "resume|résumé|cv|download resume|curriculum vitae|रिज्यूमे|सीवी",
    "Archit keeps four one-page résumés, each written for a specific role: AI Engineer (also forward-deployed and LLM roles), Software Engineer (SDE, backend, AI full-stack), AI Product (product intern, APM) and ML Engineer. Please tell me the role you’re hiring for and I’ll share the right one, or pick below.",
    "उनके पास चार एक-पेज रिज़्यूमे हैं: AI Engineer, Software Engineer, AI Product और ML Engineer। कृपया बताइए कि आप किस भूमिका के लिए हायर कर रहे हैं, या नीचे से चुनिए।",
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
  adaptability: ["Learning a new stack", "about",
    "adaptable|adaptability|learn a new stack|new technology|fast learner|unfamiliar stack|learn quickly|नई तकनीक",
    "When a feature needs an unfamiliar stack, Archit learns it by building that feature. For CarbonX, he picked up Solidity during a 24-hour hackathon. His team finished with a working prototype and placed in the top 200 of 2,600+ teams.",
    "किसी फीचर के लिए नई तकनीक चाहिए तो अर्चित उसे बनाते हुए सीखते हैं। CarbonX के लिए उन्होंने 24 घंटे के हैकथॉन में Solidity सीखी। टीम ने काम करने वाला प्रोटोटाइप बनाया और 2,600 से अधिक टीमों में शीर्ष 200 में जगह बनाई।",
    "carbon deadlines workflow"],
  github: ["GitHub", "https://github.com/architjoke",
    "github|repos|repositories|architjoke|source code|contributions|open source|गिटहब",
    "He’s @architjoke on GitHub. He pinned six builds. Start with University-Living-MVP for applied AI, Road-Inspection for vision and Quiz-Module for backend design. The other three are ImpactSense, DCGAN and CarbonX.",
    "GitHub पर उनका यूज़रनेम @architjoke है और वहाँ छह प्रोजेक्ट पिन हैं। एआई के लिए University-Living-MVP, कंप्यूटर विज़न के लिए Road-Inspection और बैकएंड के लिए Quiz-Module से शुरुआत कीजिए। बाकी तीन ImpactSense, DCGAN और CarbonX हैं।",
    "activity projects video"],
  linkedin: ["LinkedIn", "https://www.linkedin.com/in/archit-gupta-41379b293/",
    "linkedin|linked in|professional profile|लिंक्डइन",
    "Archit shares his engineering journey and experiments with AI on LinkedIn. His profile lists his internships at MSG Technologies and Infosys Springboard.",
    "अर्चित LinkedIn पर अपनी इंजीनियरिंग यात्रा और एआई के प्रयोग साझा करते हैं।",
    "journey github contact"],
  road: ["Road inspection","road","road inspection|potholes|cracks|computer vision|yolo|opencv|postgis|repair verification|सड़क|गड्ढे","On the municipal inspection team, Archit connected YOLOv8 damage detection with GPS-tagged reports and PostGIS maps. Before comparing a repair with the original photo, OpenCV aligns the frames so a change in camera angle is less likely to mislead the reviewer.","सड़क निरीक्षण में अर्चित ने YOLOv8 से क्षति पहचानने, GPS रिपोर्ट और PostGIS मैप पर काम किया। मरम्मत जाँचने के लिए OpenCV पहले दोनों फ़ोटो को एक कोण पर मिलाता है।","msg ml intent"],
  intent: ["University Living","intent","university living|lead intent|housing|sales|whisper|gemini|lightgbm|crm|लीड|यूनिवर्सिटी लिविंग","Archit built a four-service prototype to help student housing advisors prioritise leads. Whisper transcribes calls, Gemini interprets conversations including Hinglish, and a separate LightGBM model helps evaluate scoring. Advisors get a reason and a suggested reply.","University Living में अर्चित ने छात्र आवास सलाहकारों के लिए ऐसा प्रोटोटाइप बनाया जो बताता है कि पहले किस छात्र से बात करनी चाहिए। Whisper कॉल को टेक्स्ट में बदलता है, Gemini हिंग्लिश समेत बातचीत समझता है और LightGBM स्कोरिंग परखने में मदद करता है। सलाहकार को कारण और सुझाया हुआ जवाब भी मिलता है।","workflow projects backend"],
  exam: ["CMA engine","exam","cma|assessment engine|quiz|exam|mock tests|idempotent submissions|race condition|सीएमए|परीक्षा","For US CMA exam prep, Archit worked on question banks, practice sessions, timed mocks and scoring. Answer keys stay on the server, and PostgreSQL advisory locks keep a retry from scoring the same test twice.","US CMA परीक्षा की तैयारी के लिए अर्चित ने प्रश्न बैंक, अभ्यास, समयबद्ध मॉक टेस्ट और स्कोरिंग पर काम किया। उत्तर कुंजी सर्वर पर रहती है और PostgreSQL लॉक एक ही परीक्षा को दो बार स्कोर होने से रोकते हैं।","backend msg ppap"],
  quake: ["ImpactSense","quake","impactsense|impact sense|earthquakes|seismic|damage prediction|usgs|shap|xgboost|भूकंप","ImpactSense estimates earthquake damage from seismic data, including depth and soil type. Archit compared tree-based models and used SHAP explanations in a Streamlit app to make the estimates easier to interpret.","ImpactSense भूकंप से नुकसान का अनुमान लगाता है। अर्चित ने अलग-अलग मॉडल की तुलना की और नतीजे समझाने के लिए SHAP और Streamlit का उपयोग किया।","infosys ml gan"],
  carbon: ["CarbonX","carbon","carbonx|carbon credits|blockchain|web3|polygon|solidity|कार्बन","His team built CarbonX in 24 hours at Unstoppable. The prototype scores sample evidence through a FastAPI service before minting ERC-1155 tokens on a Polygon test network. It earned a top-200 finish among 2,600+ teams.","अर्चित की टीम ने Unstoppable हैकथॉन में 24 घंटे में CarbonX बनाया। यह प्रोटोटाइप पहले नमूना प्रमाण को स्कोर करता है, फिर Polygon टेस्ट नेटवर्क पर टोकन बनाता है। 2,600 से ज़्यादा टीमों में यह टॉप 200 में रहा।","hackathons interests projects"],
  gan: ["DCGAN","gan","dcgan|fashion generator|fashion mnist|gan|keras|discriminator|फैशन","Archit wrote a TensorFlow and Keras DCGAN that turns noise into Fashion-MNIST clothing images. He built the generator and discriminator, wrote the training loop and assembled sample grids into a GIF to inspect progress.","अर्चित ने TensorFlow और Keras से एक DCGAN बनाया जो नॉइज़ से Fashion-MNIST जैसे कपड़ों की तस्वीरें बनाता है। उन्होंने जनरेटर, डिस्क्रिमिनेटर और ट्रेनिंग लूप खुद लिखे और प्रगति दिखाने के लिए नतीजों की GIF बनाई।","ml quake projects"],
  // ---- interview questions ----
  whyai: ["Why AI","about",
    "why ai|why artificial intelligence|why machine learning|what got him into ai|interest in ai|why ai engineering|passion for ai|एआई क्यों",
    "Because AI is the fastest way he has found to turn an idea into a working product. With capable models and AI-assisted coding, one person can take an idea from a sketch to something people use. That is exactly the kind of building Archit wants to do.",
    "क्योंकि एआई किसी विचार को काम करने वाले प्रोडक्ट में बदलने का सबसे तेज़ तरीका है। अच्छे मॉडल और एआई टूल्स की मदद से एक व्यक्ति भी स्केच से ऐसा प्रोडक्ट बना सकता है जिसे लोग इस्तेमाल करें। अर्चित यही करना चाहते हैं।",
    "founder workflow learning"],
  deadlines: ["Working to a deadline", "about",
    "deadline|tight deadline|under pressure|pressure|stress|time pressure|crunch|urgent|fast delivery|डेडलाइन",
    "In a 24-hour hackathon, Archit underestimated the time he’d need to learn a new stack and use AI coding tools effectively. The team got the prototype running, but it still had bugs at the deadline. He’s since learned that stack. The lesson he took away was to get the hardest part working early and leave time to test it.",
    "24 घंटे के एक हैकथॉन में अर्चित ने नई तकनीक सीखने और एआई कोडिंग टूल सही ढंग से इस्तेमाल करने का समय कम आँका। प्रोटोटाइप चल गया, लेकिन समय खत्म होने तक कुछ बग रह गए। अब वे उस तकनीक में सहज हैं। उनकी सीख थी कि कठिन हिस्सा पहले बनाएँ और टेस्ट के लिए समय रखें।",
    "adaptability failure testing",
    {
      "en": "He’d learn the riskiest part of the stack before committing to the full scope. He’s since learned the stack and become comfortable using AI coding tools. He’d leave time to test what they produce.",
      "hi": "वे काम तय करने से पहले नई तकनीक का सबसे कठिन हिस्सा आज़माएँगे। अब वे उस तकनीक और एआई कोडिंग टूल में सहज हैं। वे कोड की जाँच के लिए भी समय रखेंगे।",
      "hinglish": "Ab woh scope decide karne se pehle stack ka sabse risky part try karenge. Ab unhe stack aur AI coding tools dono ki practice hai. Generated code test karne ke liye bhi time rakhenge."
    }],
  feedback: ["Taking feedback", "about",
    "feedback|criticism|critical feedback|negative feedback|handle criticism|coachable|learn from feedback|फीडबैक",
    "At a hackathon, Archit pitched an idea for Gen Z. The judges didn’t see why someone would want it. Saying it would appeal to younger users didn’t bridge that gap. His takeaway was to show a specific moment when someone would use it, so the audience can see the value for themselves.",
    "एक हैकथॉन में अर्चित ने युवाओं के लिए एक विचार पेश किया। जजों को समझ नहीं आया कि कोई इसे क्यों इस्तेमाल करेगा। सिर्फ़ यह कहना कि युवाओं को पसंद आएगा, काफ़ी नहीं था। उनकी सीख थी कि एक असली स्थिति दिखाएँ जिसमें किसी को इसकी ज़रूरत पड़े।",
    "productexp teamwork leadership",
    {
      "en": "He’d start the pitch by showing a young user facing a specific problem. That gives a judge outside the target audience a reason to care, too.",
      "hi": "वे पहले किसी युवा की एक ठोस समस्या दिखाएँगे। इससे उस वर्ग के बाहर के जज भी समझ पाएँगे कि समाधान क्यों काम का है।",
      "hinglish": "Woh pitch ki shuruaat ek young user ki real problem se karenge. Isse target audience ke bahar ke judges ko bhi idea ki value samajh aayegi."
    }],
  proud: ["Proudest achievement","about",
    "proudest achievement|biggest achievement|greatest accomplishment|what is he proud of|best achievement|accomplishment|उपलब्धि",
    "Archit is proud of reaching the top 50 across India at RIDEhack in both 2024 and 2025, and the top 200 of 2,600+ teams at Unstoppable. The milestone he’s working toward now is shipping his own product end to end.",
    "अर्चित को RIDEhack में 2024 और 2025, दोनों बार पूरे भारत में टॉप 50 और Unstoppable में 2,600 से ज़्यादा टीमों में टॉप 200 तक पहुँचने पर गर्व है। अब उनका अगला लक्ष्य अपना प्रोडक्ट शुरू से अंत तक खुद बनाकर लॉन्च करना है।",
    "hackathons favorite founder"],
  learning: ["Learning right now","about",
    "learning right now|currently learning|what is he learning|upskilling|what new skill|self learning|keeping up with ai|सीख रहे",
    "Archit is currently studying LLM agents and retrieval-augmented generation (RAG): how agents use tools, how retrieval keeps answers grounded in real data, and how to evaluate whether either actually works.",
    "अर्चित अभी LLM एजेंट्स और RAG सीख रहे हैं: एजेंट टूल कैसे इस्तेमाल करते हैं, रिट्रीवल जवाबों को असली डेटा से कैसे जोड़े रखता है और दोनों का सही मूल्यांकन कैसे किया जाए।",
    "ml workflow favorite"],
  culture: ["The team he wants", "contact",
    "ideal company|ideal team|company culture|what kind of company|work environment|what does he look for in a job|startup or mnc|big company or startup|motivation at work|growth|कंपनी",
    "Archit wants a team that gives people a chance to try unfamiliar work and takes their ideas seriously, regardless of seniority. He likes being in the room when the team decides who a feature is for and whether it’s worth building.",
    "अर्चित ऐसी टीम चाहते हैं जहाँ सभी को नया काम सीखने का मौका मिले और हर किसी के सुझाव पर बराबर ध्यान दिया जाए। उन्हें यह तय करने में हिस्सा लेना पसंद है कि फीचर किसके लिए है और उसे बनाना कितना ज़रूरी है।",
    "teamwork goals productexp"],
  stackpref: ["Favourite stack","skills",
    "favourite language|favorite language|favourite stack|preferred stack|best programming language|python or javascript|which language does he like|favourite framework|पसंदीदा भाषा",
    "Archit chooses what fits the problem: Python and FastAPI for AI-heavy work, TypeScript and Node for product backends, and PyTorch or scikit-learn when the model is central. You get the right tool for the job rather than a personal favourite.",
    "अर्चित समस्या के हिसाब से तकनीक चुनते हैं: एआई काम के लिए Python और FastAPI, प्रोडक्ट बैकएंड के लिए TypeScript और Node, और मॉडल मुख्य हो तो PyTorch या scikit-learn। उनके लिए पसंद से ज़्यादा सही चुनाव मायने रखता है।",
    "skills backend ml"],
  favorite: ["What excites him most","about",
    "favourite project|favorite project|project he enjoyed most|most exciting project|project that excites him|proudest project|best project|which project does he love|most interesting build|project he is passionate about|पसंदीदा प्रोजेक्ट",
    "Building his own product. Archit is working on one now that is private and close to launch. Owning every decision, from the problem to the last edge case, is what excites him most. Until then, the PPAP platform at MSG and University Living are the best public examples of how he builds.",
    "अपना खुद का प्रोडक्ट बनाना। अर्चित अभी एक प्रोडक्ट पर काम कर रहे हैं जो निजी है और लॉन्च के करीब है। समस्या से लेकर आखिरी बारीकी तक हर फैसला खुद लेना उन्हें सबसे ज़्यादा उत्साहित करता है। तब तक MSG का PPAP प्लेटफ़ॉर्म और University Living उनके काम के सबसे अच्छे उदाहरण हैं।",
    "personal ppap intent"],
  challenge: ["A hard problem he solved","work",
    "hardest bug|toughest bug|difficult problem|biggest technical challenge|hard problem he solved|bug he struggled with|tricky bug|debugging story|problem that took long to fix|technical challenge|मुश्किल बग",
    "On AI Road Inspection, the repair check had to compare a “before” photo of a pothole with an “after” photo. Field workers never stand in exactly the same spot, so a pixel-by-pixel comparison said everything had changed. Archit fixed it by matching keypoints in both photos with OpenCV ORB, estimating the transform with RANSAC so outliers like passing cars are ignored, warping the after photo onto the before photo, and only then scoring the difference with SSIM. His takeaway: real-world data is never as tidy as the demo.",
    "AI Road Inspection में गड्ढे की पहले और बाद की फ़ोटो की तुलना करनी थी, पर फ़ोटो कभी बिल्कुल एक ही जगह से नहीं ली जातीं। इसलिए सीधी तुलना में सब कुछ बदला हुआ लगता था। अर्चित ने OpenCV ORB से मिलते हुए पॉइंट ढूँढे, RANSAC से गलत मिलान हटाए, दोनों फ़ोटो को एक कोण पर लाए और फिर SSIM से अंतर मापा। उनकी सीख: असली दुनिया का डेटा डेमो जितना साफ़ नहीं होता।",
    "road ml workflow"],
  weakness: ["His weakness","about",
    "weakness|weaknesses|biggest weakness|area of improvement|what is he bad at|what does he struggle with|flaws|what would he improve about himself|कमज़ोरी",
    "Archit has been candid about this one: he finds it hard to turn down interesting problems, so he has had weeks with too much in progress. He now considers what a new task would delay and prioritises by impact before agreeing.",
    "अर्चित इस बारे में खुलकर बताते हैं: दिलचस्प काम को मना करना उनके लिए मुश्किल रहा है, इसलिए कुछ हफ़्तों में काम ज़्यादा हो गया। अब हाँ कहने से पहले वे देखते हैं कि नया काम किस चीज़ को पीछे करेगा और असर के हिसाब से प्राथमिकता तय करते हैं।",
    "strengths personality workflow"],
  failure: ["A failure he learned from", "about",
    "failure|biggest failure|time he failed|mistake|something that went wrong|regret|setback|what did he learn from failing|project that failed|नाकामी",
    "Archit’s mistake was assuming that spreading requests across several AI services would make a prototype ready for production. He still hit rate limits. He rebuilt the workflow to make fewer model calls. It now runs with a single integration.",
    "अर्चित ने सोचा था कि कई एआई सेवाओं में अनुरोध बाँटने से प्रोटोटाइप प्रोडक्शन का लोड संभाल लेगा। फिर भी कॉल की सीमा आड़े आई। उन्होंने डिज़ाइन बदलकर मॉडल कॉल घटाईं। अब एक ही इंटीग्रेशन से काम चलता है।",
    "redesign deadlines testing",
    {
      "en": "He’d check the number of model calls per task before adding another service. If a rule can handle the step reliably, he’d keep it in code.",
      "hi": "वे नई सेवा जोड़ने से पहले देखेंगे कि एक काम में कितनी मॉडल कॉल लगती हैं। तय नियम से काम हो तो उसे कोड में ही रखेंगे।",
      "hinglish": "Nayi service jodne se pehle woh dekhenge ki ek task mein kitni model calls lagti hain. Agar clear rule se kaam ho jaaye toh use code mein rakhenge."
    }],
  strengths: ["His strengths", "about",
    "strengths|greatest strength|what is he good at|best qualities|what makes him stand out|superpower|key skills|ताकत",
    "Archit’s greatest strength is taking a blank page to a working product. He learns a new stack when the problem demands it and always asks how the product will help the business. The proof: at MSG, a project he built independently helped the team win a client.",
    "अर्चित की सबसे बड़ी ताकत है शून्य से काम करने वाला प्रोडक्ट बनाना। वे ज़रूरत पड़ने पर नई तकनीक सीखते हैं और हमेशा सोचते हैं कि प्रोडक्ट से बिज़नेस को क्या लाभ होगा। इसका प्रमाण: MSG में उनके अकेले बनाए प्रोजेक्ट ने टीम को क्लाइंट दिलाने में मदद की।",
    "ownership adaptability productexp"],
  workmode: ["Location and work mode", "contact",
    "relocate|relocation|remote|hybrid|on-site|onsite|work from office|willing to move|bangalore|bengaluru|hyderabad|pune|delhi ncr|travel|work authorization|visa|रिलोकेट",
    "Across India, Archit is open to remote, hybrid and on-site roles. He can relocate within India. For teams outside India, he’s available only for remote work from India.",
    "भारत में अर्चित रिमोट, हाइब्रिड और ऑफिस से काम करने के लिए तैयार हैं। वे भारत में किसी दूसरे शहर में भी जा सकते हैं। भारत के बाहर की टीमों के लिए वे सिर्फ़ भारत से रिमोट काम करेंगे।",
    "availability home interview"],
  salary: ["Compensation","contact",
    "salary|expected salary|ctc|expected ctc|compensation|pay|stipend|package|how much does he charge|सैलरी",
    "Archit prefers to discuss compensation with you directly, since it depends on the role and the team. Please send him a short note about the role to begin the conversation.",
    "वेतन की बात अर्चित सीधे आपसे करना पसंद करेंगे, क्योंकि यह भूमिका और टीम पर निर्भर करती है। कृपया ईमेल में भूमिका के बारे में बताकर बातचीत शुरू कीजिए।",
    "contact availability resume"],
  tradeoffs: ["A design decision", "work",
    "design decision|architecture decision|trade-off|tradeoff|system design|why monolith|microservices or monolith|technical decision|how does he design systems|scalability|आर्किटेक्चर",
    "For PPAP, Archit chose one FastAPI application with 15+ modules and a PostgreSQL job queue. That keeps related updates in one transaction and gives the team fewer services to run. The trade-off is that a busy module can’t scale independently until the team splits it out.",
    "PPAP में अर्चित ने 15 से ज़्यादा मॉड्यूल वाला एक FastAPI ऐप और PostgreSQL जॉब क्यू चुना। इससे जुड़े अपडेट एक ही ट्रांज़ैक्शन में किए जा सकते हैं और कम सेवाएँ संभालनी पड़ती हैं। किसी एक मॉड्यूल को अलग से स्केल करने के लिए पहले उसे अलग करना होगा।",
    "ppap redesign backend"],
  testing: ["How he tests","work",
    "testing|tests|unit tests|test coverage|quality|code review|how does he ensure quality|end to end tests|integration tests|टेस्टिंग",
    "He tests the risky paths first. University Living has 400+ automated tests, the PPAP extraction pipeline is covered by integration and end-to-end tests, and in the CMA engine he made submissions idempotent so a retry can’t score an attempt twice. Code written with AI tools gets the same treatment: he reads every diff before it ships.",
    "अर्चित पहले सबसे जोखिम वाले हिस्सों का टेस्ट करते हैं। University Living में 400 से ज़्यादा ऑटोमेटेड टेस्ट हैं और PPAP में इंटीग्रेशन व एंड-टू-एंड टेस्ट। CMA इंजन में दोबारा भेजा गया उत्तर दो बार स्कोर नहीं होता। एआई टूल से लिखे कोड का हर बदलाव भी वे खुद पढ़ते हैं।",
    "workflow tradeoffs exam"],
  proof: ["Is his work real?", "work",
    "is he a fraud|is his resume fake|is this real|did he copy his projects|is he lying|is he exaggerating|is his experience real|did chatgpt do his work|why should i not hire him|red flags|is he legit|can i verify his work",
    "You can check his public repositories and commit history. For a concrete example, open the CMA project and ask how he handles network retries. The PPAP demo uses fictional data to show the workflow. The client code stays private.",
    "उनके सार्वजनिक GitHub प्रोजेक्ट और कमिट देख सकते हैं। CMA में नेटवर्क दोबारा उत्तर भेजे तो क्या होता है, उनसे पूछिए। PPAP डेमो में काल्पनिक डेटा है। ग्राहक का कोड निजी है।",
    "github exam ppap"],
  compare: ["How he compares", "exam",
    "is he better than others|rate archit out of 10|is he the best engineer|how does he compare to other candidates|is he better than an iit graduate|is he a 10x engineer|is he a genius",
    "His strongest evidence is a product decision you can examine. For timed CMA exams, he protected the score against duplicate submissions when the network retries. Ask him where the lock belongs and what happens if two requests arrive together.",
    "उनका काम परखने के लिए CMA परीक्षा का उदाहरण देखिए। उन्होंने एक ही प्रयास दो बार जमा होने पर दोबारा स्कोर बनने से रोका। उनसे पूछिए कि दो अनुरोध साथ आएँ तो क्या होगा।",
    "shipped testing tradeoffs"],
  teamwork: ["Working with a team", "about",
    "teamwork|team player|collaboration|conflict|disagreement with a teammate|work in a team|remote collaboration|communication skills|टीमवर्क",
    "When teammates challenged one of his ideas, Archit asked them to walk him through their reasoning first. He narrowed the disagreement down to the part they saw differently, explained why he’d proposed it, and worked with them until they agreed on the next step.",
    "जब टीम के साथी उनके विचार से असहमत हुए, अर्चित ने पहले उनका तर्क सुना। फिर उन्होंने समझा कि किस बात पर मतभेद है, अपने सुझाव की वजह बताई और मिलकर अगला कदम तय किया।",
    "feedback leadership culture",
    {
      "en": "He’d ask his teammate to explain the concern before defending his idea. Once both people can name the point they disagree on, it’s easier to agree on a next step.",
      "hi": "वे अपना पक्ष रखने से पहले साथी की चिंता समझेंगे। मतभेद की असली वजह पता चलने पर अगला कदम मिलकर तय करना आसान होता है।",
      "hinglish": "Pehle teammate ki concern samjhenge. Jab disagreement ka exact point clear ho jaye toh milkar next step decide karna aasaan hota hai."
    }],
  interview: ["Arrange an interview", "contact",
    "schedule a call|interview slot|arrange interview|call tomorrow|calendar|meet him|book a meeting|interview availability|interview kab|इंटरव्यू का समय",
    "Email Archit with the role, the interview format and two possible times with a time zone. He’s on India Standard Time (UTC+5:30). He’ll need to confirm a slot himself. I can’t see his calendar or book a call.",
    "अर्चित को ईमेल में भूमिका, इंटरव्यू का तरीका और समय क्षेत्र के साथ दो संभावित समय भेजें। वे भारतीय मानक समय (IST) पर हैं। समय की पुष्टि वे खुद करेंगे। मैं उनका कैलेंडर नहीं देख सकता और कॉल बुक नहीं कर सकता।",
    "contact availability workmode resume"],
  redesign: ["Reducing AI calls", "skills",
    "rate limits|api calls|model calls|inference cost|workflow redesign|provider limits|reduce dependencies|fewer model requests|एपीआई कॉल|रेट लिमिट",
    "He asks which steps actually need a model. A predictable check can run in ordinary code. That principle helped him rethink a prototype that used several external AI services. After the redesign, it needed just one integration and far fewer model calls.",
    "अर्चित पहले देखते हैं कि किस चरण में मॉडल ज़रूरी है। तय नियम वाली जाँच सामान्य कोड से हो सकती है। इसी सोच से उन्होंने कई एआई सेवाओं पर निर्भर प्रोटोटाइप का डिज़ाइन बदला। अब एक ही इंटीग्रेशन और बहुत कम मॉडल कॉल से काम चलता है।",
    "tradeoffs testing failure",
    {
      "en": "He’d check whether the design still works under load before adding another provider. Reducing requests addressed the limit at its source.",
      "hi": "वे नया प्रदाता जोड़ने से पहले देखेंगे कि बढ़ते लोड में डिज़ाइन काम करता है या नहीं। कम अनुरोध करने से मूल समस्या हल हुई।",
      "hinglish": "Naya provider jodne se pehle woh load mein design test karenge. Requests kam karne se rate limit ki asli problem solve hui."
    }],
  ownership: ["What he owned", "experience",
    "ownership|personal contribution|his own role|individual contribution|his responsibility|what part did he build|own contribution|khud kya kiya|उनका योगदान",
    "At MSG Technologies, Archit independently built a project from scratch that helped win a client and opened up opportunities for follow-on work. He also fixed bugs and shipped small features on a live product. For a technical example he can discuss, ask about timed exams and scoring in the CMA Assessment Engine.",
    "MSG Technologies में अर्चित ने अपने दम पर एक प्रोजेक्ट शुरू से बनाया। इससे टीम को नया क्लाइंट मिला और आगे साथ काम करने की संभावनाएँ बनीं। उन्होंने लाइव प्रोडक्ट में बग ठीक किए और छोटे फीचर भी जोड़े। तकनीकी उदाहरण के लिए उनसे CMA परीक्षा की स्कोरिंग के बारे में पूछ सकते हैं।",
    "shipped msg tradeoffs teamwork"],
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
    "That’s outside what I can help with, though I know Archit’s work very well. What would you like to know about him?",
    "I’m Archit’s portfolio assistant, so I focus on his work. What would you like to know about him?",
    "I don’t have information on that. I’d be glad to share Archit’s projects or experience. Which would you prefer?",
    "That isn’t something I can answer well. May I tell you about Archit’s projects instead?"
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
        : (hi?"इस विषय में मैं मदद नहीं कर पाऊँगा। अर्चित के काम के बारे में क्या जानना चाहेंगे?":detours[detour++%detours.length]);
      return {text,link:personal?"contact":"about",suggest:["journey","interests","skills"]};
    };
    const clarify=(options)=>{
      const [a,b]=options.map(id=>topics[id][0].toLowerCase());
      return {text:hi?"आपका मतलब किस विषय से था? नीचे एक विकल्प चुनें या सवाल दूसरे तरीके से पूछें।":"I’d like to be sure I understood. Did you mean "+a+" or "+b+"? You can also rephrase it.",suggest:options};
    };
    if(/^(his |archit s |your )?(work|work details|job|role|career)$/.test(q))return clarify(["experience","projects","goals"]);
    if(/^(his |archit s |your )?(product|product details|idea|product idea)$/.test(q))return clarify(["personal","ppap","goals"]);
    if(/^(his |archit s |your )?(languages?|what languages does he know)$/.test(q))return clarify(["speech","skills"]);
    if(/^(his |archit s |your )?(ai|ml)$/.test(q))return clarify(["ml","infosys","projects"]);
    if(/\b(roast (him|archit)|joke about (him|archit)|humou?r|fun fact|funny)\b/.test(q))return {id:"humor"};
    if(/^(?:who is|who s|who was) (?:the )?(?:guy|man|person|developer|engineer) (?:behind|on) (?:the |this )?(site|portfolio|website)$/.test(q))return {id:"intro"};
    if(/^(what|who|why|huh|more|tell me|what about him|what do you mean|what else|details|something|about what)$/.test(q) && !previous)return clarify(["journey","interests","skills"]);
    if(/\b(weather|forecast|temperature|rain today)\b/.test(q)&& !hi)return {text:"I don’t have weather information. Would you like to know where Archit is based or what interests him?",suggest:["home","interests"]};
    if(/\b(elon|musk|elonmusk|elon mask|elon mus[kc])\b|एलन मस्क|इलॉन मस्क/.test(q)){
      const quips=[
        "I don’t have information about Elon Musk, but I know Archit’s work well. What would you like to know about him?",
        "Elon Musk is outside this portfolio. May I tell you about Archit’s projects instead?",
        "I can’t speak about Elon Musk, though I can share Archit’s own startup plans. Would you like to hear them?"
      ];
      return {text:hi?"मेरे पास एलन मस्क की जानकारी नहीं है, पर अर्चित के काम के बारे में ज़रूर बता सकता हूँ। क्या जानना चाहेंगे?":quips[celebrity++%quips.length],suggest:["founder","personal","humor"]};
    }
    if(/^(who (is|are|was|s)|tell me about) (?!he\b|this\b|him\b|archit\b|you\b|his\b|your\b|yourself\b|the\b|my\b)/.test(q) && !q.startsWith("tell me about "))return {text:"I don’t have information about that person, but I know Archit’s work well. What would you like to know about him?",suggest:["intro","journey","interests"]};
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



