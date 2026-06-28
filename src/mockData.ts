export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  nagarPoints: number;
  rank: "Nagrik" | "Sarthi" | "Prahari" | "Mitra";
  reportsCount: number;
  xp?: number;
  level?: number;
  streak?: number;
  badges?: string[];
}

export interface Ward {
  id: string;
  name: string;
  wardNo: number;
  corporator: string;
  zone: string;
  hygieneScore: number;
  activeIssues: number;
}

export interface IssueReport {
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
  severity: "Low" | "Medium" | "High";
  upvotes: number;
  commentsCount: number;
  imageUrl: string;
  createdAt: string;
  aiVerified: boolean;
  aiConfidence: number;
  aiAuditReason?: string;
  citizenSeverity?: "Minor" | "Moderate" | "Severe";
  aiSeverity?: "Low" | "Medium" | "High";
  confirmations?: number;
  fakes?: number;
  gpsVerified?: boolean;
  gpsStatus?: string;
  gpsDistance?: number;
  verificationLogs?: string[];
}

export interface CivicNotice {
  id: string;
  title: string;
  content: string;
  category: "Alert" | "Announcement" | "Event";
  date: string;
  urgency: "Normal" | "High" | "Emergency";
  department: string;
}

export interface CommunityPoll {
  id: string;
  title: string;
  description: string;
  department: string;
  options: { [key: string]: number };
  userVoted?: string;
  totalVotes: number;
  endsAt: string;
}

export const SEED_USERS: User[] = [
  { 
    id: "usr-1", 
    name: "Aarav Sharma", 
    email: "aarav@indiamo.org", 
    avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=200", 
    nagarPoints: 1250, 
    rank: "Mitra", 
    reportsCount: 14,
    xp: 4850,
    level: 9,
    streak: 6,
    badges: ["First Report", "Community Guardian", "Top Validator", "Super Citizen"]
  },
  { 
    id: "usr-2", 
    name: "Ananya Iyer", 
    email: "ananya@indiamo.org", 
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200", 
    nagarPoints: 840, 
    rank: "Prahari", 
    reportsCount: 8,
    xp: 2950,
    level: 6,
    streak: 3,
    badges: ["First Report", "Community Guardian", "Top Validator"]
  },
  { 
    id: "usr-3", 
    name: "Vikram Malhotra", 
    email: "vikram@indiamo.org", 
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200", 
    nagarPoints: 450, 
    rank: "Sarthi", 
    reportsCount: 4,
    xp: 1550,
    level: 4,
    streak: 2,
    badges: ["First Report", "Community Guardian"]
  },
  { 
    id: "usr-4", 
    name: "Shalini Patil", 
    email: "shalini@indiamo.org", 
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200", 
    nagarPoints: 120, 
    rank: "Nagrik", 
    reportsCount: 1,
    xp: 450,
    level: 1,
    streak: 0,
    badges: ["First Report"]
  },
  { 
    id: "usr-5", 
    name: "Devendra Hegde", 
    email: "dev@indiamo.org", 
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200", 
    nagarPoints: 310, 
    rank: "Sarthi", 
    reportsCount: 3,
    xp: 1100,
    level: 3,
    streak: 1,
    badges: ["First Report", "Community Guardian"]
  }
];

export const SEED_WARDS: Ward[] = [
  { id: "ward-12", name: "Silk Board - Madiwala", wardNo: 12, corporator: "Shri R. Prabhakar", zone: "South Bengaluru", hygieneScore: 72, activeIssues: 12 },
  { id: "ward-18", name: "Koramangala - HSR Layout", wardNo: 18, corporator: "Smt. Kavitha Reddy", zone: "South-East Bengaluru", hygieneScore: 84, activeIssues: 5 },
  { id: "ward-24", name: "Indiranagar - HAL", wardNo: 24, corporator: "Shri H.S. Venkatesh", zone: "East Bengaluru", hygieneScore: 91, activeIssues: 3 }
];

export const SEED_NOTICES: CivicNotice[] = [
  {
    id: "not-1",
    title: "Scheduled Water Supply Shutdown - Ward 12 & 45",
    content: "Routine structural maintenance of the central chlorination grid will result in complete suspension of supply on June 24th from 8:00 AM to 6:00 PM. Residents are advised to store necessary water reserve.",
    category: "Alert",
    date: "2026-06-22",
    urgency: "High",
    department: "Municipal Water Supply Board"
  },
  {
    id: "not-2",
    title: "Pre-Monsoon Tree Pruning & Safety Operations",
    content: "The Forest Dept is launching a tree trimming drive down primary school lanes to reduce breakage risks. Resident cooperation is requested during temporary electrical cuts.",
    category: "Announcement",
    date: "2026-06-21",
    urgency: "Normal",
    department: "Urban Forestry Directorate"
  },
  {
    id: "not-3",
    title: "Eco Composting Workshop & Free Seeds Distribution",
    content: "Learn how to turn kitchen refuse into rich garden mulch. Attendees will receive a smart composting tub and native Indian tomato/chili seeds package free of charge.",
    category: "Event",
    date: "2026-06-19",
    urgency: "Normal",
    department: "Solid Waste Management Cell"
  }
];

export const SEED_POLLS: CommunityPoll[] = [
  {
    id: "poll-1",
    title: "Transition Sector 4 Park into a fully Native Eco-Forest Park?",
    description: "The proposal aims to replace high-water ornamental lawns with native Indian shrubs, medicinal plant paths, a rainwater retention pond, and organic compost units. This reduces water demand by 70% but has fewer grass play lawns.",
    department: "Horticulture & Green Spaces",
    options: { "Strongly Support": 145, "Support with Changes": 82, "Oppose (Need open grassy lawns)": 43, "Neutral/Abstain": 12 },
    totalVotes: 282,
    endsAt: "2026-06-30T18:00:00Z"
  },
  {
    id: "poll-2",
    title: "Install pop-up multi-modular solar bins in commercial hubs?",
    description: "Installing smart solar-powered trash crushers that self-compress waste to increase capacity by 5x. They will feature public Wi-Fi spots and phone charging portals. Funded via community-corporate sponsorship.",
    department: "Solid Waste Management",
    options: { "Support (Highly Useful)": 210, "Oppose (Waste of funds)": 15, "Neutral": 32 },
    totalVotes: 257,
    endsAt: "2026-07-05T18:00:00Z"
  }
];

export const SEED_ISSUES: IssueReport[] = [
  {
    id: "rep-1",
    category: "Potholes", // mapped initially to Potholes
    title: "Deep Hazardous Pothole on main highway lane",
    description: "A major pothole has formed in the middle of the road, causing two-wheelers to slip. Extremely risky during the night time under bad visibility.",
    address: "Outer Ring Road, Near Silk Board Junction, Sector 2",
    latitude: 12.9172,
    longitude: 77.6228,
    wardId: "ward-12",
    wardName: "Silk Board - Madiwala",
    reporter: "Aditya Kumar",
    status: "Under Repair",
    severity: "High",
    upvotes: 42,
    commentsCount: 5,
    imageUrl: "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&q=80&w=800",
    createdAt: "2026-06-20T09:30:00Z",
    aiVerified: true,
    aiConfidence: 96,
    aiAuditReason: "Strong visual representation of primary road surface damage. Concrete breakdown detected.",
    confirmations: 2,
    fakes: 0,
    gpsVerified: true,
    gpsStatus: "Citizen Rohan within 42m (Verified)",
    gpsDistance: 42,
    verificationLogs: [
      "GPS proximity validated within 42m at lock time",
      "Endorsement transaction block verified by Citizen Rohan Shastry",
      "Endorsement transaction block verified by Citizen Shalini Patil"
    ]
  },
  {
    id: "rep-2",
    category: "Waste Management",
    title: "Overflowing community garbage dump and toxic stench",
    description: "Garbage sorting bins have not been cleared for 4 days. Dogs are tearing bags and waste has spilled onto public walk pathways.",
    address: "2nd Main Road, Koramangala 5th Block, Beside Civic Park",
    latitude: 12.9063,
    longitude: 77.5856,
    wardId: "ward-18",
    wardName: "Koramangala - HSR Layout",
    reporter: "Meera Nair",
    status: "Reported",
    severity: "Medium",
    upvotes: 28,
    commentsCount: 2,
    imageUrl: "https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&q=80&w=800",
    createdAt: "2026-06-21T14:15:00Z",
    aiVerified: true,
    aiConfidence: 94,
    aiAuditReason: "Clear presence of unmanaged municipal waste. High density refuse piles identified.",
    confirmations: 1,
    fakes: 0,
    gpsVerified: false,
    verificationLogs: [
      "Endorsement transaction block verified by Citizen Meera Nair"
    ]
  },
  {
    id: "rep-3",
    category: "Streetlight Failure",
    title: "Five consecutive streetlights completely dead",
    description: "The entire stretch of 12th Cross near the girls' school is in pitch darkness since last Wednesday. Major safety problem for female residents.",
    address: "Koramangala 4th Block, 12th Cross Alleyway",
    latitude: 12.9317,
    longitude: 77.6244,
    wardId: "ward-12",
    wardName: "Silk Board - Madiwala",
    reporter: "Rohan Shah",
    status: "Resolved",
    severity: "High",
    upvotes: 56,
    commentsCount: 9,
    imageUrl: "https://images.unsplash.com/photo-1509024644558-2f56ce76c090?auto=format&fit=crop&q=80&w=800",
    createdAt: "2026-06-18T20:10:00Z",
    aiVerified: true,
    aiConfidence: 99,
    aiAuditReason: "Thermal imaging simulation shows deactivated electrical nodes down the street grid.",
    confirmations: 3,
    fakes: 0,
    gpsVerified: true,
    gpsStatus: "Citizen Shalini within 12m (Verified)",
    gpsDistance: 12,
    verificationLogs: [
      "GPS proximity validated within 12m at lock time",
      "Endorsement transaction block verified by Citizen Shalini Patil",
      "Endorsement transaction block verified by Sarthi Vikram Malhotra",
      "Endorsement transaction block verified by Mitra Devendra Hegde"
    ]
  },
  {
    id: "rep-4",
    category: "Water Leakage",
    title: "High-pressure pipe burst leaking clean drinking water",
    description: "Main potable pipeline has fractured near the sidewalk. Thousands of liters of water are draining into normal gutters.",
    address: "Indiranagar 100 Feet Road, Near Metro Station",
    latitude: 12.9714,
    longitude: 77.6412,
    wardId: "ward-24",
    wardName: "Indiranagar - HAL",
    reporter: "Priyamvada Sen",
    status: "Assigned",
    severity: "Medium",
    upvotes: 19,
    commentsCount: 1,
    imageUrl: "https://images.unsplash.com/photo-1542013936693-8848e5744430?auto=format&fit=crop&q=80&w=800",
    createdAt: "2026-06-22T08:00:00Z",
    aiVerified: true,
    aiConfidence: 91,
    aiAuditReason: "Visible liquid expansion under pressure and bubbling surface indicators verified.",
    confirmations: 0,
    fakes: 0,
    gpsVerified: false,
    verificationLogs: []
  },
  {
    id: "rep-5",
    category: "Potholes",
    title: "Pothole sequence causing lane deviations",
    description: "Three consecutive pits that collect oily sewage water, located right on the curve turning into Koramangala market.",
    address: "Bannerghatta Service Lane, Koramangala Crossing",
    latitude: 12.9077,
    longitude: 77.5921,
    wardId: "ward-18",
    wardName: "Koramangala - HSR Layout",
    reporter: "Girish Kulkarni",
    status: "Reported",
    severity: "Medium",
    upvotes: 12,
    commentsCount: 0,
    imageUrl: "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&q=80&w=800",
    createdAt: "2026-06-22T10:15:00Z",
    aiVerified: true,
    aiConfidence: 89,
    aiAuditReason: "Roadbed degradation indicators are highly matched.",
    confirmations: 1,
    fakes: 1,
    gpsVerified: false,
    verificationLogs: [
      "Endorsement transaction block verified by Citizen Vikram Malhotra",
      "Warning: Flagged as False/Spam suspect by Citizen Shalini Patil"
    ]
  }
];

export const IMPACT_METRICS = {
  waterSavedLitres: 142000,
  roadsImprovedCount: 384,
  wasteClearedKgs: 12850,
  lightsRestoredCount: 812,
  citizensBenefited: 45000
};

export const MOTIVATIONAL_QUOTES = [
  "Civic responsibility is not a spectator sport. Be a NagarMitra today!",
  "A cleaner, safer street begins with a single photograph.",
  "Your phone has the power to light up dark alleys. Report broken streetlights.",
  "Every liter of municipal water saved is water securing our children's future.",
  "Democracy is a daily conversation. Let's make the dialogue constructive."
];

export const REWARD_ITEMS = [
  {
    id: "rew-1",
    title: "10 Namma Metro Transit Credits",
    description: "Get 10 free rides on the city metro. Redeemable directly on your smartcard via mobile application.",
    pointsCost: 400,
    partnerCompany: "Metro Rail Corporation Ltd",
    promoCodeMock: "METRO-MITRA-948",
    imageUrl: "https://images.unsplash.com/photo-1541417904950-b855846fe074?auto=format&fit=crop&q=80&w=400",
    category: "Public Transit"
  },
  {
    id: "rew-2",
    title: "Plant a Native Banyan Tree",
    description: "We will plant and nurture a native Banyan tree in your name in the Sector 4 Greenbelt. Includes GPS tag updates.",
    pointsCost: 600,
    partnerCompany: "Green India Eco Foundation",
    promoCodeMock: "TREE-PLANT-BANYAN-11",
    imageUrl: "https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&q=80&w=400",
    category: "Plant Trees"
  },
  {
    id: "rew-3",
    title: "Premium Smart Organic Composter Pit",
    description: "A compact smell-free organic compost grid that fits neatly in standard modular apartment balconies.",
    pointsCost: 800,
    partnerCompany: "Swachh Bharat Solutions Group",
    promoCodeMock: "COMPOST-HERO-SW",
    imageUrl: "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&q=80&w=400",
    category: "Composting"
  },
  {
    id: "rew-4",
    title: "Solar Water Heater Subsidy Shield",
    description: "An extra 15% discount voucher on state grid authorized solar heating panel integrations.",
    pointsCost: 500,
    partnerCompany: "Ministry of Renewable Energy Org",
    promoCodeMock: "SOLAR-RENEW-2200",
    imageUrl: "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&q=80&w=400",
    category: "Solar Credits"
  }
];

export const PREDICTIVE_REPORTS = [
  {
    id: "pred-1",
    wardId: "ward-12",
    wardName: "Silk Board - Madiwala",
    type: "Monsoon Potholes" as const,
    riskLevel: "High" as const,
    aiReasoningText: "Unfinished Metro construction adjacent to dense transport bottlenecks. Combined with high expected rainfall (predicted 340mm), asphalt wash-away probability is extremely high.",
    probabilityScore: 91,
    suggestedAction: "Pre-emptively spray cold-mix asphalt overlay on ORR service roads before June 28th.",
    forecastedDateRange: "June 25 - July 10"
  },
  {
    id: "pred-2",
    wardId: "ward-18",
    wardName: "Koramangala - HSR Layout",
    type: "Garbage Overflow Hazard" as const,
    riskLevel: "Medium" as const,
    aiReasoningText: "Koramangala Market sees a 35% footfall increase during upcoming festival holidays. Current waste collection frequency (1x daily) is estimated to leave a 1.2-ton backlog daily.",
    probabilityScore: 74,
    suggestedAction: "Deploy and position 2 extra high-capacity smart compactor dumpsters directly behind the temple street.",
    forecastedDateRange: "June 26 - June 29"
  },
  {
    id: "pred-3",
    wardId: "ward-24",
    wardName: "Indiranagar - HAL",
    type: "Water Distress" as const,
    riskLevel: "Low" as const,
    aiReasoningText: "Due to successful rainwater rejuvenation pits installed last winter in 14 public schools, groundwater recharge levels have improved by 18cm, preventing standard seasonal dry spell drops.",
    probabilityScore: 23,
    suggestedAction: "Continue standard secondary water lines monitoring, no structural intervention needed.",
    forecastedDateRange: "July 01 - July 20"
  }
];
