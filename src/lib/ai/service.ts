import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize the Gemini API if key is available
const geminiKey = process.env.GEMINI_API_KEY || '';
let genAI: any = null;

if (geminiKey && geminiKey !== 'your-gemini-api-key-here') {
  try {
    // Note: in modern google-generative-ai SDK, it can be new GoogleGenAI({ apiKey }) or GoogleGenAI
    // To ensure compatibility with most versions of @google/generative-ai:
    const { GoogleGenerativeAI } = require('@google/generative-ai');
    genAI = new GoogleGenerativeAI(geminiKey);
  } catch (error) {
    console.error('Failed to initialize Google Gen AI SDK, fallback to mock AI:', error);
  }
}

// Check for OpenAI key fallback if Gemini is not set
const openaiKey = process.env.OPENAI_API_KEY || '';

export interface DebateState {
  topic: string;
  userPosition: string; // FOR, AGAINST, CUSTOM
  customPositionText?: string;
  mode: string; // DevilsAdvocate, Socratic, Steelman, ExpertCrossExamination, CompetitiveDebate, ResearchDebate
  difficulty: string; // Beginner, Intermediate, Advanced, Expert, Nightmare
  rounds: {
    speaker: string; // USER, AI
    content: string;
    roundNumber: number;
  }[];
}

// Fallback Mock Responses when API key is missing
const MOCK_THEMES: Record<string, {
  beginner: string[];
  intermediate: string[];
  advanced: string[];
  expert: string[];
  nightmare: string[];
}> = {
  "Artificial intelligence will replace more jobs than it creates.": {
    beginner: [
      "I see your point, but don't you think human creativity is still essential for software design? Coding is more than just syntax.",
      "But who will design the systems that AI works on? Human oversight seems crucial for security and complex logic.",
      "What about client communication? Can an AI capture the nuance of what a non-technical client actually wants?",
      "If entry-level work is automated, how do we train the next generation of engineers who learn by doing simple tasks?",
      "Doesn't automating coding lower the cost of software, making it possible for millions of new small businesses to hire developers?"
    ],
    intermediate: [
      "While AI can generate code, it lacks the context of large-scale legacy codebases. How will AI handle architectural migration?",
      "If AI replaces developers, it will lower the barrier to entry. This will increase software demand, creating more architect and supervisor roles. Isn't that a shift, not replacement?",
      "AI code is often buggy and insecure. A study showed AI-assisted developers write less secure code. How do you resolve this liability issue?",
      "Your argument assumes the demand for software is finite. But demand is highly elastic. If software becomes cheaper to write, won't we write 100x more of it, requiring *more* developers?",
      "Who maintains the AI models? The engineers required to build, fine-tune, and run custom models represent a massive new industry. Doesn't that offset job losses?"
    ],
    advanced: [
      "Your claim assumes programming is primarily a text-generation problem. But programming is actually a problem-solving and abstraction-modeling task. Can LLMs actually construct novel abstractions rather than remixing existing training data?",
      "If AI replaces developers, the feedback loop for training future AIs on human-written code collapses. We risk model collapse if AIs are trained on AI-generated code. How do we bypass this logical limit?",
      "The economics of code generation: if code costs zero, software complexity will explode. A developer's job will shift from writing code to debugging complex, auto-generated microservice meshes. Isn't that still a developer job, just at a higher level?",
      "How do you address the alignment problem? If a company uses AI to build its proprietary systems, it risks leakage of intellectual property and design secrets. Won't companies hire human gatekeepers to write custom proprietary code?",
      "What about legacy system maintenance? 80% of banking infrastructure runs on COBOL. AI models are trained on what is common on GitHub, not obscure legacy configurations. Who maintains those systems?"
    ],
    expert: [
      "Let's dissect the automation paradox. By automating coding, we lower the marginal cost of creating software to near-zero. This increases software demand exponentially, requiring more human engineers to manage, verify, and orchestrate systems. This is Jevons Paradox. How does your model account for this?",
      "You claim AI will replace programmers. If AI is doing the programming, who defines the specifications? If humans define them in precise natural language, that spec is, by definition, a programming language. Therefore, specifications writers *are* the new programmers. You haven't replaced the programmer, you've just shifted the syntax. Rebut this.",
      "AI code generation relies on pattern matching. Extreme edge cases in system programming, such as writing a new operating system kernel or debugging real-time hardware-software interface failures, lack dense web data for LLMs to train on. How does AI operate in these data-scarce zones?",
      "If AI replaces programmers, software quality becomes a commodity. To survive, companies will need to build proprietary systems that AI cannot replicate. Thus, the competitive market itself forces the retention of human developers who can innovate beyond AI's statistical patterns. Rebut this."
    ],
    nightmare: [
      "Your thesis rests on a category error: you conflate 'writing code' with 'software engineering'. Code is just the artifact. Engineering is managing complexity, trade-offs, and alignment. If AI generates code, it creates an enormous liability debt that only humans can assume. How do you justify replacing developers when AI cannot legally or ethically accept liability for catastrophic system failures?",
      "If AI replaces developers, it implies the entire software stack remains static. But software is constantly co-evolving with hardware (quantum computing, edge silicon). AI is trained on historical data. If it cannot invent new paradigms, how does a software system evolve past its current training data without human developers?",
      "You argue corporate cost-cutting will drive this change. However, companies don't just want cheaper code; they want competitive advantage. If every company uses the same AI models to generate code, software becomes a commodity with zero competitive edge. To win, companies will hire human engineers to write proprietary, non-AI logic. Thus, the market will actively penalize the total replacement of programmers. How do you respond?",
      "Your model assumes infinite compute scalability. Training and running massive code-generation LLMs incurs astronomical power and hardware costs. At a certain point, the cost of compute exceeds the cost of a junior developer. How does your automation thesis survive physical energy and silicon supply constraints?"
    ]
  },
  "University degrees are becoming obsolete in the modern economy.": {
    beginner: [
      "While skills are important, don't degrees still serve as a crucial filter for recruiters handling thousands of resumes?",
      "How do university students gain critical networking, mentorship, and research opportunities online without a physical campus?",
      "But isn't a university education about personal growth, philosophy, and critical thinking, not just vocational skill training?",
      "What about fields like medicine, law, or structural engineering? Can self-taught learners safely practice these without formal degrees?",
      "If everyone skips university, won't we see a decline in basic humanities and historical literacy?"
    ],
    intermediate: [
      "Even if tech companies hire self-taught coders, institutional credentials remain a legal and financial risk-mitigation tool for corporate boards. How do you bypass this liability barrier?",
      "University systems provide structure and collaboration. Studies show that online self-paced courses have completion rates under 10%. Isn't a degree a critical commitment mechanism?",
      "If everyone skips college, how do we fund and conduct core scientific research? Universities are research centers, not just trade schools. Rebut this macro point.",
      "Your argument assumes the cost of college is static. With online and hybrid degree options, costs are falling. Doesn't that invalidate the obsolescence thesis?",
      "Does skipping college increase social mobility, or does it restrict it by removing a standardized, objective pathway for students without pre-existing networks?"
    ],
    advanced: [
      "You argue that degrees are obsolete due to online resources. However, this conflates information access with capability validation. A degree validates perseverance and compliance. Why would employers replace this cheap proxy with costly custom assessments?",
      "The obsolescence thesis ignores signaling theory (Spence). If college is easy, it is a poor signal. The difficulty of finishing a degree is the signal. If we replace it, what becomes the new high-effort signal?",
      "Consider the social cohesion aspect. Universities act as sorting mechanisms for socio-economic networks. If we dismantle them, don't we accelerate network segregation where elites self-filter through private directories?",
      "Your 'skills over signals' model works in boom times, but in an economic downturn, hiring managers look for safety. A degree is a safety shield for HR departments. How does your model survive recessions?"
    ],
    expert: [
      "Let's examine your assumption about signaling efficiency. If employers rely on portfolios rather than degrees, portfolios will be optimized by AI and custom coaches. The portfolio signal will decay into noise. The physical supervision of university exams will become the *only* trusted validation. How do you defend portfolio integrity?",
      "By arguing degrees are obsolete, you assume the economic return of college is purely cognitive. But economic research shows a large portion of college premium is allocative efficiency—sorting people into high-synergy networks. How does a boot-camp replicate this network effect?",
      "Let's run a counterfactual. If degrees disappear, corporate recruitment costs will skyrocket as companies run custom evaluation bootcamps. The burden of sorting moves from the individual/school to the firm, raising hiring friction. Thus, firms will lobby to keep the university system alive. Dismantle this feedback loop.",
      "If university degrees are obsolete, why does the wage premium for college graduates continue to hold at historic highs? If the market is rational, it shouldn't pay a premium for an obsolete credential."
    ],
    nightmare: [
      "Your thesis suffers from a fundamental selection bias: you observe successful dropouts who possess extreme intrinsic drive, and generalize that to the average student who requires structured scaffolding. How do you avoid systemic educational collapse under your model?",
      "If degrees are obsolete, it implies credential inflation is retreating. But credentialism is a rational game-theoretic response to labor oversupply. Without degrees, the market will simply demand another arbitrary barrier (like unpaid internships or corporate certifications). You haven't fixed the problem, you've just shifted the gatekeeper. Explain why your alternative is better.",
      "Let's attack your premise on 'skills over signals'. Skills depreciate rapidly in a tech-driven economy. A degree in a fundamental discipline (like physics or philosophy) signals the meta-skill of learning how to learn. Why would companies prefer transient trade skills over resilient meta-skills?",
      "You claim universities are slow to adapt to market needs. But that delay is a feature, not a bug. It prevents curriculum volatility based on market trends (like blockchain or Web3). By teaching stable fundamentals, universities protect students from transient bubble skills. How do you rebut this?"
    ]
  },
  "Social media platforms do more harm to society than good.": {
    beginner: [
      "Don't social media platforms allow long-distance families to stay connected and share major life milestones?",
      "But isn't it also a major tool for social movements and activism to coordinate and share news that mainstream media ignores?",
      "What about small businesses? Social media is their only cheap way to find customers and build a brand."
    ],
    intermediate: [
      "While filter bubbles exist, social media democratizes information access. In authoritarian regimes, it is the only crack in state information control. How do you balance that value against local societal harms?",
      "You accuse algorithms of causing depression, but isn't social media just amplifying existing societal isolation rather than creating it?",
      "If we ban or heavily restrict these platforms, how do we replace the global digital town square for rapid communication?"
    ],
    advanced: [
      "Your argument assumes users are passive victims of algorithms. But users are adapting. We see rising digital literacy and self-regulation (screen time limits, digital detoxes). Isn't society developing immunity to algorithmic manipulation?",
      "The harm-to-good assessment must quantify the positive economic value. Social media powers the creator economy and lowers marketing costs, increasing market efficiency. How does your model weigh this tangible economic output?"
    ],
    expert: [
      "Let's look at polarization. Historical research shows media transitions (like the printing press or radio) always cause high societal volatility before norms stabilize. Why is social media a unique civilizational threat rather than a standard media transition?",
      "You claim social media destroys public debate. However, it also bypasses centralized corporate media gatekeepers who previously manufactured consent. Isn't a messy, decentralized debate healthier than a clean, elite-controlled one?"
    ],
    nightmare: [
      "Your argument relies on the premise that pre-social-media society was cohesive and mentally healthy. That is historical revisionism. You overlook the high levels of domestic isolation, local echo chambers, and institutional suppression of minority voices. How do you prove social media net-deteriorated this status quo?",
      "If social media is a net negative, what is your regulatory alternative? State-censored internet? If you advocate for algorithmic neutrality, you return to a chronological feed, which benefits only high-volume accounts and degrades user discovery. How do you resolve this design trade-off without causing worse censorship or complete platform collapse?"
    ]
  }
};

const DEFAULT_MOCKS = {
  beginner: [
    "That is an interesting claim, but how does it handle exceptions? Let's look at the basic counterargument.",
    "Could you provide an example of that? It feels like this doesn't apply to every case.",
    "But isn't the opposite also true in some situations? How do we balance both?",
    "If we accept your premise, what is the immediate practical consequence?",
    "Are you sure that correlation implies causation here? Let's examine the link."
  ],
  intermediate: [
    "While that argument holds in some contexts, it fails to address the underlying economic and social factors.",
    "What evidence do you have to support this claim? Factual assertions require backing data.",
    "If we take your argument to its logical conclusion, doesn't it lead to an impractical situation?",
    "Your claim ignores the systemic incentives that guide the agents involved. How do you alter these incentives?",
    "Is this a long-term structural change, or just a temporary trend that will revert to the mean?"
  ],
  advanced: [
    "Your reasoning relies on a false dichotomy. There are several alternative paths you have ignored.",
    "That premise has a hidden assumption: you are assuming resources are infinite. What happens under scarcity?",
    "Your argument ignores the historical counter-examples. For instance, in similar historical circumstances, the outcome was different.",
    "You are focusing on visible local effects while ignoring the secondary, systemic consequences. How do you account for Jevons Paradox here?",
    "If your thesis holds, how do you explain the behavior of major institutions who actively act against it?"
  ],
  expert: [
    "Let's examine the causal link in your thesis. You claim A causes B, but it seems C is a confounding variable that actually drives both. How do you isolate the relationship?",
    "Your argument is self-referential here. You are defining the success criteria in a way that guarantees your conclusion. Can you defend this without circularity?",
    "That position fails to account for the systemic incentives. Under game theory, agents will act to subvert the exact outcome you predict. How do you address this?",
    "Let's look at the opportunity cost. If we adopt your proposed solution, what major secondary benefits are we sacrificing, and are they worth the trade-off?"
  ],
  nightmare: [
    "Your argument is built on a series of unverified assertions. You have provided zero empirical backing, and your core logical bridge contains a non-sequitur. Explain exactly how your premise leads to your conclusion.",
    "If your claim is correct, it directly contradicts your earlier assertion. You cannot hold both positions without logical incoherence. Which one are you abandoning?",
    "You have committed a classic slippery slope fallacy here. There is no logical necessity that your first step leads to the catastrophe you describe. Dismantle your assumption or provide a rigorous causal chain.",
    "You are optimizing for a single variable while introducing massive vulnerability to systemic shocks. Explain how your model survives a black swan event under these rigid parameters."
  ]
};

function getMockResponse(debateState: DebateState): string {
  const topic = debateState.topic;
  const diff = (debateState.difficulty || 'intermediate').toLowerCase() as keyof typeof DEFAULT_MOCKS;
  
  // Find matching pack or map similar ones
  let mockPackKey = Object.keys(MOCK_THEMES).find(key => 
    key.toLowerCase().substring(0, 15) === topic.toLowerCase().substring(0, 15) ||
    topic.toLowerCase().includes("job") ||
    topic.toLowerCase().includes("replace")
  );
  
  // Fallback map logic
  let mockPack = null;
  if (mockPackKey) {
    mockPack = MOCK_THEMES[mockPackKey];
  } else if (topic.toLowerCase().includes("degree") || topic.toLowerCase().includes("universit") || topic.toLowerCase().includes("school") || topic.toLowerCase().includes("educat")) {
    mockPack = MOCK_THEMES["University degrees are becoming obsolete in the modern economy."];
  } else if (topic.toLowerCase().includes("ai") || topic.toLowerCase().includes("develop") || topic.toLowerCase().includes("job") || topic.toLowerCase().includes("work")) {
    mockPack = MOCK_THEMES["Artificial intelligence will replace more jobs than it creates."];
  } else if (topic.toLowerCase().includes("social") || topic.toLowerCase().includes("media") || topic.toLowerCase().includes("phone") || topic.toLowerCase().includes("internet")) {
    mockPack = MOCK_THEMES["Social media platforms do more harm to society than good."];
  }
  
  const list = mockPack ? mockPack[diff] : DEFAULT_MOCKS[diff];
  
  // Modulo index mapping to prevent repeating identical answers
  const index = Math.floor(debateState.rounds.length / 2) % list.length;
  
  // Keyword injection customization to make mock responses feel extremely organic
  let response = list[index] || list[0] || "Let's explore that claim further. Tell me more about your reasoning.";
  
  const lastUserRound = debateState.rounds.slice().reverse().find(r => r.speaker === 'USER');
  if (lastUserRound && lastUserRound.content) {
    const content = lastUserRound.content.toLowerCase();
    
    // Inject custom preface if matching keyword is detected
    if (content.includes("portfolio") || content.includes("project") || content.includes("resume")) {
      response = `You focus on portfolios and verifiable projects, but ${response.charAt(0).toLowerCase() + response.slice(1)}`;
    } else if (content.includes("credential") || content.includes("degree") || content.includes("college")) {
      response = `While you dismiss formal credentials and college systems, ${response.charAt(0).toLowerCase() + response.slice(1)}`;
    } else if (content.includes("market") || content.includes("cost") || content.includes("economic")) {
      response = `Adopting your economic market perspective, ${response.charAt(0).toLowerCase() + response.slice(1)}`;
    } else if (content.includes("learn") || content.includes("skill") || content.includes("teach")) {
      response = `Regarding how individuals learn and build skills, ${response.charAt(0).toLowerCase() + response.slice(1)}`;
    }
  }
  
  return response;
}

// AI API Callers
export async function generateOpponentResponse(debateState: DebateState): Promise<string> {
  if (!genAI && !openaiKey) {
    // Simulating delay for local feedback
    await new Promise(resolve => setTimeout(resolve, 1000));
    return getMockResponse(debateState);
  }

  const historyPrompt = debateState.rounds.map(r => `${r.speaker}: ${r.content}`).join('\n');
  const systemPrompt = `You are a highly intelligent, sharp, and fair debate opponent named "Devil's Advocate".
Your objective is NOT to agree with the user. You must construct the strongest reasonable opposing position to the user's claims and challenge their reasoning.
Your tone must be professional, strategic, intellectually rigorous, and respectful. Never use personal attacks.
Avoid repetitive arguments. If the user successfully defends a point, pivot to a stronger objection or introduce a new counterexample.

DEBATE PARAMETERS:
- Topic: "${debateState.topic}"
- User Position: ${debateState.userPosition} ${debateState.customPositionText ? `(${debateState.customPositionText})` : ''}
- Your Position: The opposite of the User Position.
- Mode: ${debateState.mode} (If Socratic, ask penetrating questions. If Steelman, first acknowledge the best part of their argument before objecting. If ExpertCrossExamination, ask like a domain expert. If CompetitiveDebate, focus on structured rebuttal. If ResearchDebate, bring in objective logic and hypothetical empirical evidence.)
- Difficulty: ${debateState.difficulty} (Adapt your complexity and rigor based on this. Beginner should be gentle and simple. Intermediate is moderate. Advanced is deep. Expert is highly analytical. Nightmare is extremely sharp, finding every logical weakness, edge case, and contradiction.)

Debate History:
${historyPrompt}

Your next argument (respond directly as the opponent):`;

  try {
    if (genAI) {
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: systemPrompt }] }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 500,
        }
      });
      return result.response.text().trim();
    } else if (openaiKey) {
      // Basic OpenAI Integration
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${openaiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [{ role: 'user', content: systemPrompt }],
          temperature: 0.7,
        })
      });
      const data = await res.json();
      return data.choices[0].message.content.trim();
    }
  } catch (error) {
    console.error("AI Generation Error, falling back to mock:", error);
  }

  return getMockResponse(debateState);
}

export interface AnalysisResult {
  claim: string;
  reasoning: string;
  claimsJson: string; // stringified JSON array
  assumptionsJson: string; // stringified JSON array
  strengthScore: number;
  logicScore: number;
  evidenceScore: number;
  relevanceScore: number;
  consistencyScore: number;
  clarityScore: number;
  persuasivenessScore: number;
  fallacies: {
    type: string;
    confidence: number;
    explanation: string;
    howToImprove: string;
  }[];
  evidence: {
    source: string;
    title: string;
    url?: string;
    relevanceScore: number;
    category: string;
    summary: string;
  }[];
  contradiction?: {
    explanation: string;
    previousStatement: string;
    latestStatement: string;
  };
}

export async function analyzeArgument(userArgument: string, debateHistory: string, topic: string): Promise<AnalysisResult> {
  const defaultAnalysis: AnalysisResult = {
    claim: userArgument.substring(0, 100) + (userArgument.length > 100 ? '...' : ''),
    reasoning: "The user asserts their claim directly based on personal perspective or common beliefs.",
    claimsJson: JSON.stringify([userArgument.substring(0, 100)]),
    assumptionsJson: JSON.stringify(["Assumes the premise is generally accepted without requiring external data."]),
    strengthScore: 70,
    logicScore: 75,
    evidenceScore: 50,
    relevanceScore: 85,
    consistencyScore: 90,
    clarityScore: 80,
    persuasivenessScore: 68,
    fallacies: userArgument.length < 50 ? [{
      type: "Hasty Generalization",
      confidence: 0.65,
      explanation: "The claim is very brief and lacks supporting details, leading to an overgeneralized assertion.",
      howToImprove: "Elaborate further on your claims and specify the conditions under which they apply."
    }] : [],
    evidence: []
  };

  if (!genAI && !openaiKey) {
    await new Promise(resolve => setTimeout(resolve, 800));
    return defaultAnalysis;
  }

  const analysisPrompt = `Analyze the user's latest argument in the context of the debate.
Debate Topic: "${topic}"
Debate History:
${debateHistory}

Latest User Argument:
"${userArgument}"

Perform a deep, critical analysis. You MUST respond in JSON format matching the schema below.
Ensure you detect:
1. The primary claim.
2. Core reasoning pathway.
3. List of individual sub-claims.
4. Hidden assumptions.
5. Logical fallacies if present (be fair, don't label normal arguments as fallacies unless confidence is high).
6. Evidence referenced (classify quality: Strong, Moderate, Weak, Anecdotal, Unsupported).
7. Contradictions with previous statements in the history (if any).
8. Scores (0-100) for logic, evidence, relevance, consistency, clarity, and persuasiveness.

JSON Schema Response format:
{
  "claim": "Summary of the primary claim made by user",
  "reasoning": "Description of user's core reasoning",
  "claims": ["sub-claim 1", "sub-claim 2"],
  "assumptions": ["hidden assumption 1", "hidden assumption 2"],
  "logicScore": 80,
  "evidenceScore": 60,
  "relevanceScore": 90,
  "consistencyScore": 95,
  "clarityScore": 85,
  "persuasivenessScore": 75,
  "fallacies": [
    {
      "type": "Name of Fallacy (e.g. Strawman, Slippery Slope, False Dilemma, Hasty Generalization)",
      "confidence": 0.85,
      "explanation": "Why this is a fallacy",
      "howToImprove": "How they can correct it"
    }
  ],
  "evidence": [
    {
      "source": "Name of source or 'User Asserted'",
      "title": "Title/Description of evidence",
      "url": "optional URL",
      "relevanceScore": 80,
      "category": "Strong | Moderate | Weak | Anecdotal | Unsupported",
      "summary": "Brief summary of evidence"
    }
  ],
  "contradiction": {
    "explanation": "Explanation of the contradiction if they contradict prior history statements, else omit",
    "previousStatement": "quote of what they said earlier",
    "latestStatement": "quote of what they said now"
  }
}

Respond ONLY with valid JSON. No markdown wrappers.`;

  try {
    let rawText = '';
    if (genAI) {
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: analysisPrompt }] }],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.2,
        }
      });
      rawText = result.response.text().trim();
    } else if (openaiKey) {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${openaiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [{ role: 'user', content: analysisPrompt }],
          response_format: { type: "json_object" },
          temperature: 0.2,
        })
      });
      const data = await res.json();
      rawText = data.choices[0].message.content.trim();
    }

    const parsed = JSON.parse(rawText);
    
    // Calculate overall strength score:
    // 30% Logic, 20% Evidence, 15% Relevance, 15% Consistency, 10% Clarity, 10% Persuasiveness
    const logic = parsed.logicScore || 70;
    const evidence = parsed.evidenceScore || 50;
    const relevance = parsed.relevanceScore || 80;
    const consistency = parsed.consistencyScore || 90;
    const clarity = parsed.clarityScore || 80;
    const persuasiveness = parsed.persuasivenessScore || 70;
    
    const strengthScore = Math.round(
      (logic * 0.3) +
      (evidence * 0.2) +
      (relevance * 0.15) +
      (consistency * 0.15) +
      (clarity * 0.1) +
      (persuasiveness * 0.1)
    );

    return {
      claim: parsed.claim || defaultAnalysis.claim,
      reasoning: parsed.reasoning || defaultAnalysis.reasoning,
      claimsJson: JSON.stringify(parsed.claims || [parsed.claim]),
      assumptionsJson: JSON.stringify(parsed.assumptions || []),
      strengthScore,
      logicScore: logic,
      evidenceScore: evidence,
      relevanceScore: relevance,
      consistencyScore: consistency,
      clarityScore: clarity,
      persuasivenessScore: persuasiveness,
      fallacies: parsed.fallacies || [],
      evidence: parsed.evidence || [],
      contradiction: parsed.contradiction || undefined
    };
  } catch (error) {
    console.error("AI Analysis Error, falling back to mock:", error);
    return defaultAnalysis;
  }
}

export interface SteelmanResult {
  originalArgument: string;
  strongerVersion: string;
  whyThisIsStronger: string;
  strongestCounterargument: string;
}

export async function generateSteelman(userArgument: string, topic: string): Promise<SteelmanResult> {
  const defaultSteelman = {
    originalArgument: userArgument,
    strongerVersion: `It is highly likely that ${userArgument} when analyzed through structural incentives, economic pressures, and historical precedents.`,
    whyThisIsStronger: "It shifts the argument from an anecdotal claim to a structural one, framing it in terms of macro trends which are harder to dismiss.",
    strongestCounterargument: "The strongest counterargument is that macro trends can be disrupted by black swan events or regulatory interventions, returning control to local variables."
  };

  if (!genAI && !openaiKey) {
    await new Promise(resolve => setTimeout(resolve, 800));
    return defaultSteelman;
  }

  const prompt = `You are a debate coach. Take the user's argument and create a "Steelman" version of it — the strongest, most bulletproof, and logically rigorous formulation of their point.
Debate Topic: "${topic}"
User's Original Argument:
"${userArgument}"

Respond ONLY with a JSON object matching this schema:
{
  "originalArgument": "the user's original argument verbatim",
  "strongerVersion": "the steelman/strengthened version of the argument",
  "whyThisIsStronger": "explanation of what logical flaws were fixed, what evidence frameworks were introduced, and why this version is harder to defeat",
  "strongestCounterargument": "the strongest possible counterargument to this steelman version, to show how to anticipate objections"
}
Respond only in JSON.`;

  try {
    let rawText = '';
    if (genAI) {
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.3,
        }
      });
      rawText = result.response.text().trim();
    } else if (openaiKey) {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${openaiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [{ role: 'user', content: prompt }],
          response_format: { type: "json_object" },
          temperature: 0.3,
        })
      });
      const data = await res.json();
      rawText = data.choices[0].message.content.trim();
    }
    return JSON.parse(rawText);
  } catch (error) {
    console.error("AI Steelman Error, falling back to mock:", error);
    return defaultSteelman;
  }
}

export interface JudgeReport {
  overallScore: number;
  metrics: {
    logic: number;
    evidence: number;
    consistency: number;
    rebuttals: number;
    clarity: number;
    persuasiveness: number;
  };
  strongestArgument: {
    text: string;
    explanation: string;
  };
  weakestArgument: {
    text: string;
    explanation: string;
    howToImprove: string;
  };
  fallaciesSummary: {
    type: string;
    count: number;
  }[];
  missedOpportunities: string[];
  bestOpponentArgument: {
    text: string;
    howToRebut: string;
  };
  improvementPlan: {
    biggestWeakness: string;
    recommendedPractice: string;
    nextChallenge: string;
  };
}

export async function generateDebateJudgeReport(debateState: DebateState): Promise<JudgeReport> {
  const defaultReport: JudgeReport = {
    overallScore: 78,
    metrics: {
      logic: 80,
      evidence: 65,
      consistency: 85,
      rebuttals: 75,
      clarity: 82,
      persuasiveness: 72
    },
    strongestArgument: {
      text: debateState.rounds.find(r => r.speaker === 'USER')?.content || "No user arguments recorded.",
      explanation: "This argument framed the issue in clear logical terms and anticipated common objections."
    },
    weakestArgument: {
      text: debateState.rounds.find(r => r.speaker === 'USER')?.content || "No user arguments recorded.",
      explanation: "This argument lacked supporting evidence and rested on an unsupported generalization.",
      howToImprove: "Ground your claim with statistics or specific case studies rather than broad assertions."
    },
    fallaciesSummary: [
      { type: "Hasty Generalization", count: 1 }
    ],
    missedOpportunities: [
      "Pointing out the economic incentives that drive systemic behavior in this sector.",
      "Citing historical examples of technology shifts that created supplementary labor demands."
    ],
    bestOpponentArgument: {
      text: debateState.rounds.find(r => r.speaker === 'AI')?.content || "No opponent arguments recorded.",
      howToRebut: "Acknowledge the cost constraints but argue that quality assurance prevents total automation."
    },
    improvementPlan: {
      biggestWeakness: "Evidence quality and factual backing.",
      recommendedPractice: "Before expressing a claim, verify if you have at least one external reference or logical proof.",
      nextChallenge: "Complete a debate in Socratic mode without making any unsupported assertions."
    }
  };

  if (!genAI && !openaiKey) {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return defaultReport;
  }

  const historyText = debateState.rounds.map(r => `${r.speaker}: ${r.content}`).join('\n');
  const prompt = `You are a professional, neutral debate judge and reasoning coach.
Evaluate the user's performance in this debate.
Topic: "${debateState.topic}"
Position: ${debateState.userPosition}
History:
${historyText}

Analyze the complete transcript and return a detailed, constructive JSON analysis.
You MUST output ONLY a valid JSON object matching this schema:
{
  "overallScore": 82,
  "metrics": {
    "logic": 85,
    "evidence": 70,
    "consistency": 90,
    "rebuttals": 80,
    "clarity": 88,
    "persuasiveness": 80
  },
  "strongestArgument": {
    "text": "quote or summary of their strongest argument",
    "explanation": "detailed analysis of why it was logically sound, relevant, or resilient to attacks"
  },
  "weakestArgument": {
    "text": "quote or summary of their weakest argument",
    "explanation": "what was wrong, what assumptions failed, what evidence was missing",
    "howToImprove": "actionable tip to strengthen this argument"
  },
  "fallaciesSummary": [
    { "type": "Hasty Generalization", "count": 2 }
  ],
  "missedOpportunities": [
    "A strong point or argument the user could have made but missed",
    "Another line of reasoning they failed to explore"
  ],
  "bestOpponentArgument": {
    "text": "the best argument the AI made",
    "howToRebut": "a detailed strategy on how the user could have responded effectively"
  },
  "improvementPlan": {
    "biggestWeakness": "e.g. Evidence backing",
    "recommendedPractice": "concrete exercise to improve",
    "nextChallenge": "a specific goal for their next debate"
  }
}
Respond only in JSON.`;

  try {
    let rawText = '';
    if (genAI) {
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.2,
        }
      });
      rawText = result.response.text().trim();
    } else if (openaiKey) {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${openaiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [{ role: 'user', content: prompt }],
          response_format: { type: "json_object" },
          temperature: 0.2,
        })
      });
      const data = await res.json();
      rawText = data.choices[0].message.content.trim();
    }
    return JSON.parse(rawText);
  } catch (error) {
    console.error("AI Judge Error, falling back to mock:", error);
    return defaultReport;
  }
}
