/**
 * NagarMitra Firebase Firestore Database Schema Bluprint
 * Highly scalable, flat structural design ready for direct deployment.
 * 
 * Collections & Documents details follow:
 */

export interface FirebaseUserSchema {
  uid: string;           // Document ID
  fullName: string;
  email: string;
  phone: string;
  homeWardId: string;    // Reference to Wards collection
  nagarPoints: number;   // Gamified civic reward credits
  avatarUrl: string;
  createdAt: string;
  rank: "Nagrik" | "Sarthi" | "Prahari" | "Mitra"; // Gamification levels
  reportsSubmittedCount: number;
  votesCastCount: number;
}

export interface FirebaseReportSchema {
  id: string;            // Document ID
  category: "Potholes" | "Water Leakage" | "Streetlight Failure" | "Waste Management" | "Others";
  title: string;
  description: string;
  imageUrl: string;      // Firebase Storage URL
  address: string;
  latitude: number;
  longitude: number;
  wardId: string;        // Reference to Wards collection
  reporterUid: string;   // Reference to Users collection
  reporterName: string;
  status: "Reported" | "Assigned" | "In Progress" | "Resolved";
  severity: "Low" | "Medium" | "High";
  upvotes: number;       // Number of local supporting votes
  upvoters: string[];    // Array of user UIDs who upvoted to prevent duplicate voting
  aiConfidenceScore: number; // Gemini validation verification score (0.0 to 1.0)
  isAiVerified: boolean;
  createdAt: string;
  updatedAt: string;
  comments: {
    commentId: string;
    uid: string;
    authorName: string;
    text: string;
    timestamp: string;
    isAdmin: boolean;
  }[];
}

export interface FirebaseWardSchema {
  id: string;            // Document ID (e.g. "ward-12")
  name: string;          // e.g. "Silk Board"
  wardNumber: number;    // e.g. 12
  corporatorName: string;
  corporatorEmail: string;
  populationEstimate: number;
  totalActiveGrievances: number;
  resolvedGrievancesCount: number;
  efficiencyRating: number; // 0 to 100 calculated from response times
  alertZones: {
    lat: number;
    lng: number;
    radius: number;      // alert boundary indicators
    type: string;
  }[];
}

export interface FirebaseValidationAuditSchema {
  id: string;            // Document ID
  reportId: string;      // Reference to Reports collection
  isFlaggedAsSpam: boolean;
  spamReason?: string;    // "Selfie", "Screenshot", "Unrelated Image", "Blurry"
  aiDetails: {
    categoryLabels: string[];
    confidence: number;
    processedTimestamp: string;
    modelName: string;    // "gemini-3.5-flash"
    visualProofUrl?: string;
  };
}

export interface FirebaseRewardStoreSchema {
  id: string;            // Document ID
  title: string;
  description: string;
  pointsCost: number;
  partnerCompany: string;
  promoCodeMock: string;
  imageUrl: string;
  stockCount: number;
  category: "Public Transit" | "Plant Trees" | "Solar Credits" | "Composting";
}

export interface FirebasePredictionSchema {
  id: string;            // Document ID
  wardId: string;        // Reference to Wards collection
  type: "Monsoon Potholes" | "Water Distress" | "Garbage Overflow Hazard";
  riskLevel: "Low" | "Medium" | "High";
  aiReasoningText: string;
  probabilityScore: number; // percentage (e.g. 88%)
  suggestedAction: string;
  forecastedDateRange: string;
  lastUpdated: string;
}

export interface FirebaseImpactMetricsSchema {
  id: "global-metrics";  // Single document for application-wide quick counter totals
  waterSavedLitres: number;
  roadsRepairedCount: number;
  wasteClearedKgs: number;
  lightsRestoredCount: number;
  activeMitrasCount: number;
  totalGrievancesResolved: number;
}
