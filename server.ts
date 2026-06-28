import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// Middleware for parsing JSON and binary payloads
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Lazy initializer for Google GenAI SDK
let aiInstance: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
    return null;
  }
  if (!aiInstance) {
    aiInstance = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiInstance;
}

// In-Memory Data Store (Simulates a real city database)
interface CivicReport {
  id: string;
  category: "Potholes" | "Water Leakage" | "Streetlight Failure" | "Waste Management" | "Others";
  title: string;
  description: string;
  address: string;
  latitude: number;
  longitude: number;
  wardId: string;
  wardName: string;
  reporter: string;
  status: "Reported" | "Under Verification" | "Assigned" | "Under Repair" | "Resolved";
  upvotes: number;
  commentsCount: number;
  imageUrl: string;
  createdAt: string;
  severity: "Low" | "Medium" | "High";
  aiVerified?: boolean;
  aiConfidence?: number;
  aiAuditReason?: string;
}

interface CivicNotice {
  id: string;
  title: string;
  content: string;
  category: "Alert" | "Announcement" | "Event";
  date: string;
  urgency: "Normal" | "High" | "Emergency";
  department: string;
}

interface ProposalPoll {
  id: string;
  title: string;
  description: string;
  department: string;
  options: { [key: string]: number };
  userVoted?: string;
  totalVotes: number;
  endsAt: string;
}

// Initial Mock Datasets
let civicReports: CivicReport[] = [
  {
    id: "rep-1",
    category: "Potholes",
    title: "Hazardous Deep Pothole on main lane",
    description: "A very large pothole has formed right in the middle of the double line, causing vehicles to swerve dangerously. Needs urgent hot-mix sealing.",
    address: "Outer Ring Road, Near Silk Board Junction, Sector 2",
    latitude: 12.9172,
    longitude: 77.6228,
    wardId: "ward-12",
    wardName: "Silk Board - Madiwala",
    reporter: "Aditya Kumar",
    status: "Under Repair",
    upvotes: 42,
    commentsCount: 5,
    severity: "High",
    imageUrl: "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&q=80&w=800",
    createdAt: "2026-06-20T09:30:00Z",
    aiVerified: true,
    aiConfidence: 94,
    aiAuditReason: "Pothole detected in center lane."
  },
  {
    id: "rep-2",
    category: "Waste Management",
    title: "Overflowing Garbage Dumpster and Uncollected waste",
    description: "The municipal garbage bin hasn't been cleared for over 4 days. Waste is spilling over onto the pavement and attracting stray animals.",
    address: "2nd Main Road, Koramangala 5th Block, Beside Public Park",
    latitude: 12.9063,
    longitude: 77.5856,
    wardId: "ward-18",
    wardName: "Koramangala - HSR Layout",
    reporter: "Meera Nair",
    status: "Reported",
    upvotes: 28,
    commentsCount: 2,
    severity: "Medium",
    imageUrl: "https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&q=80&w=800",
    createdAt: "2026-06-21T14:15:00Z",
    aiVerified: true,
    aiConfidence: 91,
    aiAuditReason: "Overflowing solid waste bin."
  },
  {
    id: "rep-3",
    category: "Streetlight Failure",
    title: "Whole row of dark streetlights for 200m",
    description: "Five consecutive lampposts are offline, making the pedestrian walkway completely dark at night. Safety concern for evening commuters.",
    address: "Koramangala 4th Block, 12th Cross Alleyway",
    latitude: 12.9345,
    longitude: 77.6101,
    wardId: "ward-12",
    wardName: "Silk Board - Madiwala",
    reporter: "Rohan Shah",
    status: "Resolved",
    upvotes: 56,
    commentsCount: 9,
    severity: "High",
    imageUrl: "https://images.unsplash.com/photo-1509024644558-2f56ce76c090?auto=format&fit=crop&q=80&w=800",
    createdAt: "2026-06-18T20:10:00Z",
    aiVerified: true,
    aiConfidence: 89,
    aiAuditReason: "Broken sodium street lamp row."
  },
  {
    id: "rep-4",
    category: "Water Leakage",
    title: "Drinking water pipeline leak on sidewalk",
    description: "Water has been continuously bubbling up and running into the drain since yesterday. Large volume of clean water is being wasted.",
    address: "Indiranagar 100 Feet Road, Near Metro Station",
    latitude: 12.9714,
    longitude: 77.6412,
    wardId: "ward-24",
    wardName: "Indiranagar - HAL",
    reporter: "Priyamvada Sen",
    status: "Assigned",
    upvotes: 19,
    commentsCount: 1,
    severity: "Medium",
    imageUrl: "https://images.unsplash.com/photo-1542013936693-8848e5744430?auto=format&fit=crop&q=80&w=800",
    createdAt: "2026-06-22T08:00:00Z",
    aiVerified: true,
    aiConfidence: 95,
    aiAuditReason: "Pipeline pressure leak on walkway slab."
  }
];

let civicNotices: CivicNotice[] = [
  {
    id: "not-1",
    title: "Scheduled Water Supply Shutdown on June 24th",
    content: "Please plan accordingly. Routine maintenance of the primary filtering grid will result in a suspension of drinking water supply between 8:00 AM and 6:00 PM affecting Zones 3, 4, and 7.",
    category: "Alert",
    date: "2026-06-22",
    urgency: "High",
    department: "Municipal Water Board",
  },
  {
    id: "not-2",
    title: "Monsoon Preparedness and Tree Trimming Drive",
    content: "The Forest and Fire Safety departments are launching a combined drive to trim risky weak branches over crucial roads before the peak monsoons. Report weak trees or roots on the helpline.",
    category: "Announcement",
    date: "2026-06-21",
    urgency: "Normal",
    department: "Urban Forestry Dept",
  },
  {
    id: "not-3",
    title: "Free Healthcare & Vaccination Camp at civic health post",
    content: "Primary immunizations, diabetes screenings, blood pressure tracking, and vitamin distributions will be available free for all residents from 9 AM to 3 PM this Saturday.",
    category: "Event",
    date: "2026-06-19",
    urgency: "Normal",
    department: "Health & Public Wellness Dept",
  }
];

let proposalPolls: ProposalPoll[] = [
  {
    id: "poll-1",
    title: "Transition Sector 4 Park into a fully Native Eco-Forest Park?",
    description: "The proposal aims to replace high-water ornamental lawns with native Indian shrubs, medicinal plant paths, a rainwater retention pond, and organic compost units. This reduces water demand by 70% but has fewer grass play lawns.",
    department: "Horticulture & Green Spaces",
    options: { "Strongly Support": 145, "Support with Changes": 82, "Oppose (Need open grassy lawns)": 43, "Neutral/Abstain": 12 },
    totalVotes: 282,
    endsAt: "2026-06-30T18:00:00Z",
  },
  {
    id: "poll-2",
    title: "Install pop-up multi-modular solar bins in commercial hubs?",
    description: "Installing smart solar-powered trash crushers that self-compress waste to increase capacity by 5x. They will feature public Wi-Fi spots and phone charging portals. Funded via community-corporate sponsorship.",
    department: "Solid Waste Management",
    options: { "Support (Highly Useful)": 210, "Oppose (Waste of funds)": 15, "Neutral": 32 },
    totalVotes: 257,
    endsAt: "2026-07-05T18:00:00Z",
  }
];

// ==========================================
// API ENDPOINTS
// ==========================================

// Chat Endpoint with Gemini Client or Fallback
app.post("/api/chat", async (req, res) => {
  const { message, context } = req.body;
  if (!message) {
    return res.status(400).json({ error: "Message is required." });
  }

  const ai = getGeminiClient();
  const userName = context?.user?.name || "Citizen";
  const userPoints = context?.user?.nagarPoints || 0;
  const userRank = context?.user?.rank || "Nagrik";
  const issuesSummary = context?.issues ? context.issues.map((i: any) => `- [${i.id}] ${i.category} at ${i.address}: Status: ${i.status}, Reporter: ${i.reporter}, Upvotes: ${i.upvotes}`).join("\n") : "No active issues data.";
  const wardSummary = context?.wards ? context.wards.map((w: any) => `- Ward ${w.wardNo} (${w.name}): ${w.complaints} complaints, Satisfaction: ${w.satisfaction}%, Resolution: ${w.resolvedPct}%`).join("\n") : "No ward performance data.";

  if (!ai) {
    let simulatedResponse = `Namaste, ${userName}! I am your NagarMitra Assistant (chatbotReply). Currently, I am running in **Interactive Simulation Mode** because no Gemini API Key is configured in the environment.

Based on the current city state, here is what I found:
* You have **${userPoints} NagarPoints** with rank **${userRank}**. Keep it up!
* Active Ward Performance stats:
${wardSummary.substring(0, 300)}...
* Some active civic files:
${issuesSummary.substring(0, 300)}...

**How can I assist you today?**
* **To report an issue**: Tell me what's wrong and the address. I'll guide you to the Report Tab!
* **To check status**: Point me to any report ID (e.g. rep-1), and I'll confirm its current phase.
* **To understand rewards**: We have Metro Passes, Composting Kits, and Tree Planting sponsorships starting from 150 Pts.

_Tip: Add a real **GEMINI_API_KEY** in the Secrets panel in AI Studio settings to unlock full live conversational Hinglish fluency, intelligent grievance classification, and visual audits!_`;

    return res.json({ text: simulatedResponse, simulated: true });
  }

  try {
    const systemPrompt = `You are NagarMitra AI, a highly specialized, friendly, and precise civic/municipal helper for an Indian city (chatbotReply).
You support English and Hinglish (code-switching smoothly like "Haan ji, aapki complaint process ho rahi hai") seamlessly.

Assistant capabilities you must demonstrate:
1. Help users report issues (explain how to describe, select category: Potholes, Water Leakage, Streetlight Failure, Waste Management, and address).
2. Check status of reported issues (reference the list provided below if they ask).
3. Understand rewards and how to redeem points.
4. View ward scores and performance rankings.
5. Answer questions about predictive forecasts or seasonal civic bottlenecks.
6. Understand and summarize impact metrics (like water saved, accidents prevented, waste cleared).

Here is the LIVE city context for reference:
- Current Resident User Profile:
  Name: ${userName}
  Points: ${userPoints}
  Rank: ${userRank}
- Active Grievance Files in the database:
${issuesSummary}
- Ward performance scores:
${wardSummary}

Answers must be encouraging, supportive, highly structured (using Markdown lists/bullet points), and direct. Avoid political debates. Keep responses conversational and under 150 words.`;

    const chatInstance = ai.chats.create({
      model: "gemini-3.5-flash",
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
      }
    });

    const result = await chatInstance.sendMessage({ message });
    res.json({ text: result.text || "", simulated: false });
  } catch (error: any) {
    console.error("Gemini API call failed:", error);
    res.status(500).json({ 
      error: "Failed to communicate with AI Assistant. Running in fallback mode.",
      details: error.message 
    });
  }
});

// Endpoint to generate personalized civic quests (Gemini-powered)
app.post("/api/generate-quest", async (req, res) => {
  const { categoryPreference, wardName } = req.body;
  const ai = getGeminiClient();

  if (!ai) {
    const simulatedQuests = [
      {
        title: `${wardName || "Silk Board"} Safety Sweep`,
        description: `Verify 3 malfunctioning streetlights in ${wardName || "Silk Board"} to restore nighttime visual coverage.`,
        category: "Verification",
        xpReward: 150,
        pointsReward: 30
      },
      {
        title: "Monsoon Pothole Lookout",
        description: "Report 1 road asphalt breakdown near your daily commute to prevent high-speed two-wheeler slips.",
        category: "Reporting",
        xpReward: 200,
        pointsReward: 50
      },
      {
        title: "Ward Solar Budget referendum",
        description: "Cast your official resident vote in the active solar-powered waste compactor budget survey.",
        category: "Referendum",
        xpReward: 100,
        pointsReward: 15
      }
    ];
    return res.json({ quests: simulatedQuests, simulated: true });
  }

  try {
    const prompt = `Generate exactly 3 personalized, actionable civic quests or missions for an Indian citizen based on:
Preference category: ${categoryPreference || "Any"}
User Ward Location: ${wardName || "Koramangala"}

Each quest must encourage citizens to report physical city bottlenecks, vote in active budget referendums, or audit nearby issues.
Format your output STRICTLY as a JSON object with a single "quests" key containing an array of objects matching this JSON schema:
{
  "quests": [
    {
      "title": "Short catchy mission name",
      "description": "Clear 1-sentence action step outlining what the user needs to do in their ward",
      "category": "Verification" | "Reporting" | "Ecology" | "Referendum",
      "xpReward": number (between 100 and 300),
      "pointsReward": number (between 15 and 60)
    }
  ]
}
Do not write any markdown blocks outside the JSON. Return only the raw JSON.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.8
      }
    });

    const text = response.text?.trim() || "";
    const parsed = JSON.parse(text);
    res.json({ quests: parsed.quests || parsed, simulated: false });
  } catch (error: any) {
    console.error("Failed to generate personalized quests via Gemini:", error);
    res.json({
      simulated: true,
      quests: [
        {
          title: "Community Guardian Audit",
          description: "Verify 3 unresolved water leakages in your local block to secure freshwater assets.",
          category: "Verification",
          xpReward: 150,
          pointsReward: 35
        },
        {
          title: "Sanitation Watch",
          description: "Report one unmanaged plastic refuse pile near the ward marketplace sector.",
          category: "Reporting",
          xpReward: 180,
          pointsReward: 40
        },
        {
          title: "Public Walkway Initiative",
          description: "Endorse or upvote 3 municipal repair reports to push them up the corporate queue.",
          category: "Referendum",
          xpReward: 120,
          pointsReward: 20
        }
      ]
    });
  }
});

// Endpoint to generate emotional/inspirational impact story for resolved issues (Gemini-powered)
app.post("/api/generate-impact-story", async (req, res) => {
  const { category, address, reporter } = req.body;
  const ai = getGeminiClient();

  if (!ai) {
    let story = "";
    if (category === "Potholes") {
      story = `Because of ${reporter || "a vigilant resident"}'s report at ${address || "Sector 4 Outer Ring Road"}, a hazardous asphalt crater has been patched. Over 150 daily two-wheeler commuters now navigate this curve safely without risk of skidding!`;
    } else if (category === "Water Leakage") {
      story = `The pipeline fracture at ${address || "HSR Layout block 3"} was quickly capped following ${reporter || "a citizen"}'s report. Approximately 35,000 liters of fresh drinking water were saved, directly securing supply for 15 families!`;
    } else if (category === "Streetlight Failure") {
      story = `Pedestrian night safety is restored at ${address || "Madiwala main cross"}! Thanks to ${reporter || "a civic champion"}, streetlighting is active again, allowing over 80 evening walkers to travel securely after sunset.`;
    } else if (category === "Waste Management") {
      story = `An unmanaged sanitation black-spot at ${address || "Indiranagar Circle"} was fully cleared. This eliminated bad odors and potential breeding grounds for mosquitoes, restoring a beautiful walking path.`;
    } else {
      story = `Thanks to the report filed at ${address || "our ward"} by ${reporter || "our resident"}, our municipal engineering team restored complete utility. This single action protects our neighborhood!`;
    }
    return res.json({ story, simulated: true });
  }

  try {
    const prompt = `Write a short, inspiring, and emotional civic impact story (2-3 sentences) in English or Hinglish about a recently resolved municipal issue:
Category: ${category || "Civic hurdle"}
Location: ${address || "local ward"}
Reporter Name: ${reporter || "NagarMitra Resident"}

Highlight how this reporter's proactive action saved resources (like liters of water, public safety, prevented injuries or vehicle damage, or created cleaner environments). Make it very community-focused, showing that real human lives were bettered by a simple report. Return only the raw story text.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: { temperature: 0.7 }
    });

    res.json({ story: response.text?.trim() || "", simulated: false });
  } catch (err) {
    res.json({
      story: `A major municipal issue of ${category || "infrastructure"} reported by ${reporter || "a resident"} at ${address || "our ward"} has been fully resolved. This direct civic participation secures safety, health, and clean surroundings for our community today!`,
      simulated: true
    });
  }
});

// Endpoint to generate random motivational civic-duty quotes (Gemini-powered)
app.get("/api/generate-motivation-quote", async (req, res) => {
  const ai = getGeminiClient();

  if (!ai) {
    const prebaked = [
      "A cleaner ward starts with a single tap. Be a proud NagarMitra today!",
      "Apna shahar, apni zimmedari. Report today and save lives tomorrow!",
      "Your quick report today is a safe walk for someone's grandparent tonight.",
      "Small reports lead to massive urban improvements. Every point counts!",
      "Potholes fixed, water saved — our city shines when citizens participate.",
      "Sunder ward, surakshit parivar. Active citizen action saves lives!",
      "A safer street begins with a single report on NagarMitra."
    ];
    const quote = prebaked[Math.floor(Math.random() * prebaked.length)];
    return res.json({ quote, simulated: true });
  }

  try {
    const prompt = `Generate a short, powerful civic duty motivational quote (1 sentence) encouraging Indian citizens to report issues, keep their city clean, or help municipal councils. It can be in English or elegant Hinglish. Keep it under 15 words.`;
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: { temperature: 0.8 }
    });
    res.json({ quote: response.text?.trim() || "A safer street begins with a single report on NagarMitra.", simulated: false });
  } catch (err) {
    res.json({ quote: "Apna shahar, apni zimmedari. Report today and save lives tomorrow!", simulated: true });
  }
});

// Issue Classification & Verification Endpoint (Gemini-powered)
app.post("/api/analyze-issue", async (req, res) => {
  const { imageBase64, description, category } = req.body;

  const finalDescription = (description && description.trim().length > 0) 
    ? description 
    : "Civic issue captured live via camera.";

  const ai = getGeminiClient();

  // If no Gemini Client is available, we perform a deterministic smart simulation
  if (!ai) {
    // Artificial mock delay
    await new Promise((resolve) => setTimeout(resolve, 2000));

    const descLower = finalDescription.toLowerCase();
    let isGenuine = true;
    let rejectionReason = "";
    let classifiedCategory: "Potholes" | "Water Leakage" | "Streetlight Failure" | "Waste Management" | "Others" = "Others";
    let detectedSeverity: "Low" | "Medium" | "High" = "Medium";
    let confidenceScore = 92;

    // Detect if looks like a selfie, fake, screenshot or unrelated
    if (descLower.includes("selfie") || descLower.includes("me at the park") || descLower.includes("screenshot") || descLower.includes("test") && descLower.length < 5) {
      isGenuine = false;
      rejectionReason = "The image or description appears to be a personal selfie, screenshot, or unrelated text. NagarMitra strictly reviews submissions for local road, sanitation, light and water grievances.";
      confidenceScore = 98;
    } else {
      // Basic classifications based on description keywords
      if (descLower.includes("pothole") || descLower.includes("road") || descLower.includes("cracks") || descLower.includes("asphalt") || descLower.includes("pavement")) {
        classifiedCategory = "Potholes";
        detectedSeverity = descLower.includes("deep") || descLower.includes("dangerous") || descLower.includes("accident") ? "High" : "Medium";
      } else if (descLower.includes("water") || descLower.includes("leak") || descLower.includes("pipe") || descLower.includes("bubble")) {
        classifiedCategory = "Water Leakage";
        detectedSeverity = descLower.includes("huge") || descLower.includes("flood") || descLower.includes("wasting") ? "Medium" : "Low";
      } else if (descLower.includes("light") || descLower.includes("dark") || descLower.includes("lamp") || descLower.includes("bulb")) {
        classifiedCategory = "Streetlight Failure";
        detectedSeverity = descLower.includes("dark street") || descLower.includes("safety") ? "High" : "Medium";
      } else if (descLower.includes("waste") || descLower.includes("garbage") || descLower.includes("trash") || descLower.includes("dump") || descLower.includes("smell")) {
        classifiedCategory = "Waste Management";
        detectedSeverity = descLower.includes("smelly") || descLower.includes("overflow") ? "High" : "Medium";
      } else {
        classifiedCategory = "Others";
        detectedSeverity = "Low";
      }
    }

    return res.json({
      isGenuineCivicIssue: isGenuine,
      rejectionReason,
      classifiedCategory,
      detectedSeverity,
      confidenceScore,
      explanation: isGenuine 
        ? `[SIMULATION] Verification successful. The visual profile aligns with municipal classifications for ${classifiedCategory}. Detected threat severity matches standard ward response levels.`
        : `[SIMULATION] Rejection: ${rejectionReason}`,
      simulated: true
    });
  }

  try {
    // Process using genuine gemini-3.5-flash
    let contents: any[] = [];
    
    // Construct rich text prompt for structural evaluation
    let textPrompt = `You are the core NagarMitra Civic AI. Your job is to strictly verify, classify, and audit user-reported civic or infrastructure issues in an Indian city context.
The user alleges this is in the category: "${category || 'Unspecified'}".
The user provided description: "${finalDescription}".

We must prevent spam like selfies, meme screenshots, random internet pictures, or unrelated graphics. Only report real municipal issues: Potholes, Water Leakage, Streetlight Failure, or Waste Management.

Analyze the user's description and the accompanying visual image (if available). Provide the breakdown in STRICT JSON format:
{
  "isGenuineCivicIssue": boolean,
  "rejectionReason": "Detailed explanation of why it was rejected, or empty if genuine",
  "classifiedCategory": "One of: 'Potholes', 'Water Leakage', 'Streetlight Failure', 'Waste Management', 'Others'",
  "detectedSeverity": "One of: 'Low', 'Medium', 'High'",
  "confidenceScore": number (representing confidence percentage between 0 and 100),
  "explanation": "A concise friendly 1-2 sentence description of what was detected"
}`;

    contents.push(textPrompt);

    if (imageBase64) {
      // Decode base64 parts
      const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, "");
      contents.push({
        inlineData: {
          mimeType: "image/jpeg",
          data: cleanBase64
        }
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents,
      config: {
        responseMimeType: "application/json"
      }
    });

    const parsedResult = JSON.parse(response.text || "{}");
    res.json({
      ...parsedResult,
      simulated: false
    });

  } catch (error: any) {
    console.error("Gemini Image Parsing error:", error);
    res.status(500).json({
      error: "Failed to evaluate structural issue validation",
      details: error.message
    });
  }
});

// Speech-to-Structured Report Endpoint using Gemini Functionality
app.post("/api/speech-to-structured-report", async (req, res) => {
  const { transcript } = req.body;
  if (!transcript || transcript.trim().length === 0) {
    return res.status(400).json({ error: "Transcript is required." });
  }

  const ai = getGeminiClient();
  if (!ai) {
    // High-fidelity fallback extraction mechanics
    await new Promise((resolve) => setTimeout(resolve, 1500));
    const transLower = transcript.toLowerCase();
    
    let category: "Potholes" | "Water Leakage" | "Streetlight Failure" | "Waste Management" | "Others" = "Others";
    let urgency: "Low" | "Medium" | "High" = "Medium";
    let title = "Voice reported civic grievance";
    let location = "Silk Board crossing, Ward 12";
    let additionalDetails = "Spoken reporting";

    // Keyword matching logic
    if (transLower.includes("pothole") || transLower.includes("road") || transLower.includes("gaddha")) {
      category = "Potholes";
      title = "Potholes reported via audio";
      urgency = transLower.includes("deep") || transLower.includes("danger") ? "High" : "Medium";
    } else if (transLower.includes("water") || transLower.includes("leak") || transLower.includes("pipe") || transLower.includes("pani")) {
      category = "Water Leakage";
      title = "Water leakage on sidewalk pipeline";
      urgency = transLower.includes("heavy") || transLower.includes("flood") ? "High" : "Medium";
    } else if (transLower.includes("light") || transLower.includes("dark") || transLower.includes("bulb") || transLower.includes("bijli")) {
      category = "Streetlight Failure";
      title = "Streetlight failure in row block";
      urgency = "High";
    } else if (transLower.includes("waste") || transLower.includes("garbage") || transLower.includes("trash") || transLower.includes("kachra")) {
      category = "Waste Management";
      title = "Overflowing garbage dump reported";
      urgency = "Medium";
    }

    // Extract potential landmarks
    if (transLower.includes("silk board")) location = "Outer Ring Road, Near Silk Board Junction, Sector 2";
    else if (transLower.includes("jp nagar")) location = "JP Nagar 3rd Phase, Near Park Main entrance";
    else if (transLower.includes("koramangala")) location = "Koramangala 4th Block, 12th Cross Alleyway";
    else if (transLower.includes("malleshwaram")) location = "Malleshwaram 15th Cross road";

    // Sub-text clues for additional details
    if (transLower.includes("night") || transLower.includes("dark")) {
      additionalDetails = "Unlit street issues, poses public safety risk after dark.";
    } else if (transLower.includes("stray") || transLower.includes("dog") || transLower.includes("smell")) {
      additionalDetails = "Strong smell, waste accumulates attracting stray animals and pests.";
    } else if (transLower.includes("accident") || transLower.includes("hurt") || transLower.includes("crash")) {
      additionalDetails = "Accident risk is highly imminent, vehicles swerving directly to dodge.";
    } else {
      additionalDetails = "Verbal grievance verified and transcribed successfully via automated civic acoustics pipeline.";
    }

    return res.json({
      category,
      title,
      description: transcript,
      urgency,
      possibleLocation: location,
      additionalDetails,
      simulated: true,
    });
  }

  try {
    const prompt = `You are a municipal translation and classification model representing India's NagarMitra Civic AI.
A citizen has registered a voice report. It may be spoken in English, Hindi/Kannada/Telugu translation, or a colloquial mix of Hinglish (e.g. mix of Hindi and English words like "bhaiya yahan bahut bada pothole hai JP nagar crossing pe, accidents ho sakte hain").

Your goal is to parse this transcript and extract key structural properties. Return a valid JSON object matching this schema exactly:
{
  "category": "One of: 'Potholes', 'Water Leakage', 'Streetlight Failure', 'Waste Management', 'Others'",
  "title": "A short, neat, action-oriented title in English summarizing the issue, up to 6 words maximum",
  "description": "A polite, grammatically clean English description summarizing and expanding the user's report",
  "urgency": "One of: 'Low', 'Medium', 'High'",
  "possibleLocation": "Detailed landmark, ward context, or address parsed/inferred from transcript (e.g. 'JP Nagar 3rd Phase crossing', or 'unspecified')",
  "additionalDetails": "Specific clues like 'poses danger at night', 'clogging water drainage system', 'smelly solid waste attracting pests', or other relevant context"
}

Provide ONLY the valid JSON content matching this structure, without any markdown backticks or explanations around it.

User Transcript: "${transcript}"`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [prompt],
      config: {
        responseMimeType: "application/json"
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json({
      category: parsed.category || "Others",
      title: parsed.title || "Voice reported civic grievance",
      description: parsed.description || transcript,
      urgency: parsed.urgency || "Medium",
      possibleLocation: parsed.possibleLocation || "Ward 12, Junction Sector",
      additionalDetails: parsed.additionalDetails || "Extracted from voice transcript",
      simulated: false
    });
  } catch (error: any) {
    console.error("speechToStructuredReport Gemini error:", error);
    res.status(500).json({ error: "Failed to parse speech with Gemini AI engine.", details: error.message });
  }
});

// Native Browser Media Recorder Pipeline voice processing
app.post("/api/audio-to-structured-report", async (req, res) => {
  const { audio, mimeType, language } = req.body;
  if (!audio) {
    return res.status(400).json({ error: "Audio base64 data is required." });
  }

  const ai = getGeminiClient();
  if (!ai) {
    // High-fidelity fallback simulated transcription and analysis
    await new Promise((resolve) => setTimeout(resolve, 1500));
    return res.json({
      transcription: "Bhaiya yahan bahut bada pothole hai ORR Silk Board main junction entrance par, please resolve jaldi. High hazard risk near primary school.",
      category: "Potholes",
      title: "Pothole Sequence Reported on Road",
      description: "Severe pothole formation on the main Outer Ring Road entrance near Silk Board junction. Extreme safety hazard for motor vehicles.",
      urgency: "High",
      possibleLocation: "Outer Ring Road, Near Silk Board Junction, Sector 2",
      additionalDetails: "Proactively processed via localized mock audio pipeline.",
      simulated: true,
    });
  }

  try {
    const prompt = `You are a municipal translation, transcription, and classification model representing India's NagarMitra Civic AI.
The user has uploaded an audio recording of their voice report.
First, transcribe and translate the user's spoken voice to clean English.
Then, parse this English transcript to extract key structural properties. Return a valid JSON object matching this schema exactly:
{
  "transcription": "The precise transcription of the verbal complaint translated to English",
  "category": "One of: 'Potholes', 'Water Leakage', 'Streetlight Failure', 'Waste Management', 'Others'",
  "title": "A short, neat, action-oriented title in English summarizing the issue, up to 6 words maximum",
  "description": "A polite, grammatically clean English description summarizing and expanding the user's report",
  "urgency": "One of: 'Low', 'Medium', 'High'",
  "possibleLocation": "Detailed landmark, ward context, or address parsed/inferred from audio (e.g. 'Silk Board Crossing' or 'unspecified')",
  "additionalDetails": "Specific clues like 'poses danger at night', 'clogging water drainage system', 'smelly solid waste attracting pests', or other relevant context"
}

Provide ONLY the valid JSON content matching this structure, without any markdown backticks or explanations around it.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        {
          inlineData: {
            data: audio,
            mimeType: mimeType || "audio/webm"
          }
        },
        prompt
      ],
      config: {
        responseMimeType: "application/json"
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json({
      transcription: parsed.transcription || "Voice complaint recorded.",
      category: parsed.category || "Others",
      title: parsed.title || "Voice reported civic grievance",
      description: parsed.description || parsed.transcription || "No description provided.",
      urgency: parsed.urgency || "Medium",
      possibleLocation: parsed.possibleLocation || "Ward 12, Silk Board crossing",
      additionalDetails: parsed.additionalDetails || "Processed via Gemini native audio pipeline",
      simulated: false
    });
  } catch (error: any) {
    console.error("speechToText audio error:", error);
    res.status(500).json({ error: "Failed to transcribe audio with Gemini AI model.", details: error.message });
  }
});

// Ward Prescription generation utilizing Gemini
app.post("/api/ward-prescription", async (req, res) => {
  const { wardId, name, complaintsCount, avgResolutionTime, satisfaction, resolutionRate } = req.body;
  const ai = getGeminiClient();
  if (!ai) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return res.json({
      keyProblems: [
        `Delayed sealing of primary road cracks near ${name || "this ward"}'s junction bypass routes.`,
        "Garbage dumpster overflows and non-segregated solid waste accumulation near shopping avenues.",
        "Sidewalk water supply pressure leakage water loss occurrences."
      ],
      recommendations: [
        "Deploy quick-response pothole repair crews working nocturnal shifts during dry gaps.",
        "Enable 3 additional smart compactor garbage bins directly behind the commercial spaces.",
        "Launch an auditory hydro-sensor audit along high-pressure mains to prevent burst leaks."
      ],
      priorityActions: [
        "Cover the open pothole cluster on sector main lane within the next 48 hours.",
        "Raise garbage clearing frequency to 2x daily at key market corners."
      ],
      predictedRisks: [
        "Escalated two-wheeler hydroplane accidents under heavy precipitation down unlit detours.",
        "Runoff water stagnation causing pest breeding conditions if gutters block."
      ],
      simulated: true
    });
  }

  try {
    const prompt = `You are a municipal urban development advisor representing NagarMitra Civic AI.
Analyze these KPIs for municipal ward "${name || wardId}" (ID: ${wardId}):
- Active complaints: ${complaintsCount}
- Average resolution time: ${avgResolutionTime} days
- Citizen satisfaction score: ${satisfaction}%
- Successful resolution rate: ${resolutionRate}%

Generate a comprehensive municipal ward "Prescription" report in STRICT JSON format matching this schema:
{
  "keyProblems": ["problem 1", "problem 2", "problem 3"],
  "recommendations": ["recommendation 1", "recommendation 2", "recommendation 3"],
  "priorityActions": ["action 1", "action 2"],
  "predictedRisks": ["predicted risk 1", "predicted risk 2"]
}

Provide ONLY the raw JSON output. Do not wrap in markdown \`\`\`json blocks. Do not add explanations.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [prompt],
      config: {
        responseMimeType: "application/json"
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json({
      keyProblems: parsed.keyProblems || ["Unusual traffic bottlenecks causing bypass wear"],
      recommendations: parsed.recommendations || ["Increase active utility observation"],
      priorityActions: parsed.priorityActions || ["Seal primary potholes pre-emptively"],
      predictedRisks: parsed.predictedRisks || ["Slightly increased drainage pressure"],
      simulated: false
    });
  } catch (error: any) {
    console.error("Gemini ward prescription error:", error);
    res.status(500).json({ error: "Failed to generate ward prescription", details: error.message });
  }
});

// Predict Hotspots and risk analysis utilizing Gemini
app.post("/api/predict-hotspots", async (req, res) => {
  const { reports } = req.body;
  const ai = getGeminiClient();
  if (!ai) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return res.json({
      predictions: [
        {
          zone: "Silk Board Underpass Junction (Ward 12)",
          likelihood: "Critical",
          issueType: "Waterlogging & Potholes",
          reasoning: "Metro bypass accumulation and heavy rain clogging the storm drains with plastic bags.",
          preventiveAction: "Dredge drains and position physical water pump units before peak showers."
        },
        {
          zone: "Koramangala 5th Block Market Area (Ward 18)",
          likelihood: "High",
          issueType: "Garbage Overflow",
          reasoning: "Surge in weekend commercial vegetable market refuse dumps without matching pickup frequencies.",
          preventiveAction: "Add 2 temporary metal roll-off bins and increase afternoon clearing rounds."
        },
        {
          zone: "Indiranagar 100 Feet Road Curves (Ward 24)",
          likelihood: "Medium",
          issueType: "Streetlight blackout sequence",
          reasoning: "Aging transformer line trips regularly during wind and high-volume moisture patterns.",
          preventiveAction: "Pre-emptively inspect insulation wrapping at step-down transformer 4."
        }
      ],
      emergingRisks: [
        {
          title: "Monsoon Storm Drain Siltation",
          riskLevel: "High",
          description: "High volume monsoon downpours wash soil and building debris into the storm vents, leading to immediate street flooding."
        },
        {
          title: "Public Plaza Litter Clogs",
          riskLevel: "Medium",
          description: "Festival litter stalls municipal trucks from navigating inside narrow lanes, delaying response parameters."
        }
      ],
      generalPreventiveActions: [
        "Dredge high-risk storm water vents in south bengal wards.",
        "Pre-stage hot asphalt patch mixture drums relative to Silk Board.",
        "Ensure regional ward offices maintain open communication channels."
      ],
      simulated: true
    });
  }

  try {
    const prompt = `You are a predictive municipal data model representing NagarMitra Civic AI.
Analyze typical Indian municipal patterns (monsoons, construction, festivals) alongside historical reports.
Predict future hotspots, emerging risks, and suggest preventive actions for Wards 12, 18, and 24.

Generate a comprehensive predictive payload in STRICT JSON matching this schema:
{
  "predictions": [
    {
      "zone": "string (specific avenue/crossing)",
      "likelihood": "string (one of: 'Low', 'Medium', 'High', 'Critical')",
      "issueType": "string (category of concern)",
      "reasoning": "string (geospatial or meteorological rationale)",
      "preventiveAction": "string (what the city commissioner must do)"
    }
  ],
  "emergingRisks": [
    {
      "title": "string (risk title)",
      "riskLevel": "string (Low, Medium, High)",
      "description": "string (detailed risk description)"
    }
  ],
  "generalPreventiveActions": ["action 1", "action 2", "action 3"]
}

Provide ONLY raw valid JSON matching this schema exactly.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [prompt],
      config: {
        responseMimeType: "application/json"
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json({
      predictions: parsed.predictions || [],
      emergingRisks: parsed.emergingRisks || [],
      generalPreventiveActions: parsed.generalPreventiveActions || [],
      simulated: false
    });
  } catch (error: any) {
    console.error("Gemini predict hotspots error:", error);
    res.status(500).json({ error: "Failed to predict hotspot insights", details: error.message });
  }
});

// GET all reports
app.get("/api/reports", (req, res) => {
  res.json(civicReports);
});

// POST new report
app.post("/api/reports", (req, res) => {
  const { 
    category, 
    title, 
    description, 
    address, 
    reporter, 
    severity, 
    imageUrl,
    latitude,
    longitude,
    wardId,
    wardName,
    aiVerified,
    aiConfidence,
    aiAuditReason
  } = req.body;
  
  if (!category || !title || !description || !address || !reporter || !severity) {
    return res.status(400).json({ error: "Missing required report fields" });
  }

  const newReport: CivicReport = {
    id: req.body.id || `rep-${Date.now()}`,
    category,
    title,
    description,
    address,
    reporter,
    severity,
    latitude: latitude || 12.9172 + (Math.random() - 0.5) * 0.05,
    longitude: longitude || 77.6228 + (Math.random() - 0.5) * 0.05,
    wardId: wardId || "ward-12",
    wardName: wardName || "Silk Board - Madiwala",
    status: req.body.status || "Reported",
    upvotes: req.body.upvotes || 1,
    commentsCount: req.body.commentsCount || 0,
    imageUrl: imageUrl || "https://images.unsplash.com/photo-1584824486509-112e4181ff6b?auto=format&fit=crop&q=80&w=800", // generic placeholder
    createdAt: req.body.createdAt || new Date().toISOString(),
    aiVerified: aiVerified !== undefined ? aiVerified : true,
    aiConfidence: aiConfidence || 95,
    aiAuditReason: aiAuditReason || "Verified."
  };

  civicReports.unshift(newReport);
  res.status(201).json(newReport);
});

// UPVOTE a report
app.post("/api/reports/:id/upvote", (req, res) => {
  const { id } = req.params;
  const report = civicReports.find(r => r.id === id);
  if (!report) {
    return res.status(404).json({ error: "Report not found" });
  }
  report.upvotes += 1;
  res.json(report);
});

async function triggerSmsWebhookNotification(
  reportId: string, 
  category: string, 
  title: string, 
  oldStatus: string, 
  newStatus: string
) {
  console.log(`[ALERT TRIGGER] Initiating SMS/WhatsApp alert dispatch sequence...`);
  console.log(`[ALERT TRACE] Status update: "${oldStatus}" -> "${newStatus}" for [${reportId}] - "${title}"`);
  
  const webhookUrl = process.env.NOTIFICATION_WEBHOOK_URL;
  const twilioSid = process.env.TWILIO_ACCOUNT_SID;
  const twilioAuthToken = process.env.TWILIO_AUTH_TOKEN;
  const twilioFrom = process.env.TWILIO_PHONE_NUMBER;
  const recipientPhone = process.env.CITIZEN_RECIPIENT_PHONE || "+919876543210";
  
  const alertMessage = `NagarMitra Status Alert! 🚨 Your report [${reportId}] - "${title}" (${category}) has been updated from "${oldStatus}" to "${newStatus}". Thank you for keeping our ward safe!`;

  let twilioDispatched = false;
  let webhookDispatched = false;

  if (twilioSid && twilioAuthToken && twilioFrom) {
    try {
      const authHeader = "Basic " + Buffer.from(`${twilioSid}:${twilioAuthToken}`).toString("base64");
      const twilioUrl = `https://api.twilio.com/2010-04-01/Accounts/${twilioSid}/Messages.json`;
      
      const params = new URLSearchParams();
      params.append("To", recipientPhone);
      params.append("From", twilioFrom);
      params.append("Body", alertMessage);

      const response = await fetch(twilioUrl, {
        method: "POST",
        headers: {
          "Authorization": authHeader,
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: params.toString()
      });

      if (response.ok) {
        console.log(`[TWILIO SUCCESS] Real SMS successfully queued via Twilio to ${recipientPhone}`);
        twilioDispatched = true;
      } else {
        const errorText = await response.text();
        console.warn(`[TWILIO ERROR] API responded with error status ${response.status}: ${errorText}`);
      }
    } catch (err: any) {
      console.error(`[TWILIO EXCEPTION] Exception during Twilio REST call:`, err.message);
    }
  }

  if (webhookUrl) {
    try {
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event: "status_changed",
          reportId,
          category,
          title,
          oldStatus,
          newStatus,
          message: alertMessage,
          timestamp: new Date().toISOString()
        })
      });
      if (response.ok) {
        console.log(`[WEBHOOK SUCCESS] Dispatched webhook event successfully to ${webhookUrl}`);
        webhookDispatched = true;
      }
    } catch (err: any) {
      console.error(`[WEBHOOK EXCEPTION] Failed to dispatch payload to ${webhookUrl}:`, err.message);
    }
  }

  return {
    alertMessage,
    twilioDispatched,
    webhookDispatched,
    simulated: !twilioDispatched && !webhookDispatched
  };
}

// UPDATE report status (municipal simulation feature)
app.post("/api/reports/:id/status", async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const report = civicReports.find(r => r.id === id);
  if (!report) {
    return res.status(404).json({ error: "Report not found" });
  }
  
  const oldStatus = report.status;
  if (status) {
    report.status = status;
  }

  let alertResult = null;
  if (status && oldStatus !== status) {
    alertResult = await triggerSmsWebhookNotification(id, report.category, report.title, oldStatus, status);
  }

  res.json({
    ...report,
    alertNotification: alertResult
  });
});

// GET Notices/Alerts
app.get("/api/notices", (req, res) => {
  res.json(civicNotices);
});

// GET Polls
app.get("/api/polls", (req, res) => {
  res.json(proposalPolls);
});

// VOTE in a poll
app.post("/api/polls/:id/vote", (req, res) => {
  const { id } = req.params;
  const { option } = req.body;
  const poll = proposalPolls.find(p => p.id === id);
  
  if (!poll) {
    return res.status(404).json({ error: "Poll not found" });
  }
  if (!option || poll.options[option] === undefined) {
    return res.status(400).json({ error: "Invalid poll option selected" });
  }

  poll.options[option] += 1;
  poll.totalVotes += 1;
  poll.userVoted = option;

  res.json(poll);
});

// Add a public health & utilities search
app.get("/api/utilities", (req, res) => {
  const query = req.query.query?.toString().toLowerCase() || "";
  const utilities = [
    { name: "Sector 4 Civic Maternity Home", type: "Health Clinic", distance: "0.8 km", status: "Open", phone: "080-2345678" },
    { name: "Silk Board Eco Garden Waste Depot", type: "Compost & E-Waste", distance: "1.2 km", status: "Open", phone: "080-9876543" },
    { name: "JP Nagar Municipal Ward Office (Zone 8)", type: "Administrative", distance: "1.5 km", status: "Closed", phone: "080-7654321" },
    { name: "Outer Ring Road Smart Public Toilet", type: "Restroom", distance: "0.4 km", status: "Open", phone: "N/A" },
    { name: "Municipal Primary School & Playground", type: "Education", distance: "2.1 km", status: "Closed", phone: "080-4561237" },
  ];

  const filtered = utilities.filter(u => 
    u.name.toLowerCase().includes(query) || u.type.toLowerCase().includes(query)
  );
  res.json(filtered);
});

// ==========================================
// VITE OR STATIC SERVING MIDDLEWARE
// ==========================================

async function start() {
  if (process.env.NODE_ENV !== "production") {
    // Setup Vite for development
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[NagarMitra Server] listening on http://0.0.0.0:${PORT}`);
  });
}

start();
