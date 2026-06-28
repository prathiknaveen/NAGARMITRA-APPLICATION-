import { initializeApp } from "firebase/app";
import { 
  getFirestore, 
  collection, 
  onSnapshot, 
  getDocs, 
  setDoc, 
  doc, 
  updateDoc, 
  increment,
  query,
  orderBy,
  getDoc,
  arrayUnion
} from "firebase/firestore";
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged,
  User as FirebaseUser
} from "firebase/auth";
import firebaseConfig from "../firebase-applet-config.json";
import { SEED_ISSUES, SEED_NOTICES, SEED_POLLS, IssueReport, CivicNotice, CommunityPoll, User as CivicUser } from "./mockData";

const app = initializeApp({
  apiKey: firebaseConfig.apiKey,
  authDomain: firebaseConfig.authDomain,
  projectId: firebaseConfig.projectId,
  storageBucket: firebaseConfig.storageBucket,
  messagingSenderId: firebaseConfig.messagingSenderId,
  appId: firebaseConfig.appId,
});

export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId || "(default)");
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: null,
      email: null,
      emailVerified: null,
      isAnonymous: null,
      tenantId: null,
      providerInfo: []
    },
    operationType,
    path
  };
  console.error("Firestore Error: ", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Helper to seed data to Firestore if a collection is empty
export async function seedFirestoreIfEmpty() {
  try {
    const issuesSnap = await getDocs(collection(db, "reports"));
    if (issuesSnap.empty) {
      console.log("Seeding reports to Firestore...");
      for (const issue of SEED_ISSUES) {
        await setDoc(doc(db, "reports", issue.id), issue);
      }
    }

    const noticesSnap = await getDocs(collection(db, "notices"));
    if (noticesSnap.empty) {
      console.log("Seeding notices to Firestore...");
      for (const notice of SEED_NOTICES) {
        await setDoc(doc(db, "notices", notice.id), notice);
      }
    }

    const pollsSnap = await getDocs(collection(db, "polls"));
    if (pollsSnap.empty) {
      console.log("Seeding polls to Firestore...");
      for (const poll of SEED_POLLS) {
        await setDoc(doc(db, "polls", poll.id), poll);
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, "seed-all-collections");
  }
}

// Subscribe to reports collection
export function subscribeToIssues(callback: (issues: IssueReport[]) => void) {
  const q = query(collection(db, "reports"));
  return onSnapshot(q, (snapshot) => {
    const issuesList: IssueReport[] = [];
    snapshot.forEach((doc) => {
      issuesList.push(doc.data() as IssueReport);
    });
    // Sort by date desc
    issuesList.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    callback(issuesList);
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, "reports");
  });
}

// Subscribe to notices / alerts
export function subscribeToNotices(callback: (notices: CivicNotice[]) => void) {
  const q = query(collection(db, "notices"));
  return onSnapshot(q, (snapshot) => {
    const noticesList: CivicNotice[] = [];
    snapshot.forEach((doc) => {
      noticesList.push(doc.data() as CivicNotice);
    });
    // Sort by date desc
    noticesList.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    callback(noticesList);
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, "notices");
  });
}

// Subscribe to community polls
export function subscribeToPolls(callback: (polls: CommunityPoll[]) => void) {
  const q = query(collection(db, "polls"));
  return onSnapshot(q, (snapshot) => {
    const pollsList: CommunityPoll[] = [];
    snapshot.forEach((doc) => {
      pollsList.push(doc.data() as CommunityPoll);
    });
    callback(pollsList);
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, "polls");
  });
}

// Write new issue report
export async function addIssueToFirestore(issue: IssueReport) {
  try {
    await setDoc(doc(db, "reports", issue.id), issue);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `reports/${issue.id}`);
  }
}

// Upvote an issue report
export async function upvoteIssueInFirestore(issueId: string) {
  try {
    const issueRef = doc(db, "reports", issueId);
    await updateDoc(issueRef, {
      upvotes: increment(1)
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `reports/${issueId}`);
  }
}

// Update report status
export async function updateIssueStatusInFirestore(issueId: string, status: string) {
  try {
    const issueRef = doc(db, "reports", issueId);
    await updateDoc(issueRef, {
      status: status
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `reports/${issueId}`);
  }
}

// Atomically endorse/confirm an issue report in Firestore
export async function confirmIssueInFirestore(issueId: string, logMessage: string) {
  try {
    const issueRef = doc(db, "reports", issueId);
    await updateDoc(issueRef, {
      confirmations: increment(1),
      verificationLogs: arrayUnion(logMessage)
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `reports/${issueId}`);
  }
}

// Atomically flag an issue report as spam/fake suspect in Firestore
export async function flagIssueFakeInFirestore(issueId: string, logMessage: string) {
  try {
    const issueRef = doc(db, "reports", issueId);
    await updateDoc(issueRef, {
      fakes: increment(1),
      verificationLogs: arrayUnion(logMessage)
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `reports/${issueId}`);
  }
}

// Atomically register GPS verification of proximity on a report in Firestore
export async function gpsVerifyIssueInFirestore(issueId: string, statusText: string, distance: number, logMessage: string) {
  try {
    const issueRef = doc(db, "reports", issueId);
    await updateDoc(issueRef, {
      gpsVerified: true,
      gpsStatus: statusText,
      gpsDistance: distance,
      verificationLogs: arrayUnion(logMessage)
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `reports/${issueId}`);
  }
}

// Add an entry to verification logs on a report
export async function addVerificationLogToFirestore(issueId: string, logMessage: string) {
  try {
    const issueRef = doc(db, "reports", issueId);
    await updateDoc(issueRef, {
      verificationLogs: arrayUnion(logMessage)
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `reports/${issueId}`);
  }
}

// Cast a vote in a community poll
export async function votePollInFirestore(pollId: string, option: string) {
  try {
    const pollRef = doc(db, "polls", pollId);
    await updateDoc(pollRef, {
      [`options.${option}`]: increment(1),
      totalVotes: increment(1)
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `polls/${pollId}`);
  }
}

// Fetch user profile from Firestore
export async function getUserFromFirestore(uid: string): Promise<CivicUser | null> {
  try {
    const userDoc = await getDoc(doc(db, "users", uid));
    if (userDoc.exists()) {
      return userDoc.data() as CivicUser;
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${uid}`);
    return null;
  }
}

// Create or initialize a user profile in Firestore
export async function createUserInFirestore(user: CivicUser) {
  try {
    await setDoc(doc(db, "users", user.id), user);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `users/${user.id}`);
  }
}

// Atomically adjust user points in Firestore
export async function updateUserPointsInFirestore(uid: string, pointsChange: number) {
  try {
    const userRef = doc(db, "users", uid);
    await updateDoc(userRef, {
      nagarPoints: increment(pointsChange)
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }
}

// Atomically adjust user report count in Firestore
export async function updateUserReportsCountInFirestore(uid: string, countChange: number) {
  try {
    const userRef = doc(db, "users", uid);
    await updateDoc(userRef, {
      reportsCount: increment(countChange)
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }
}

// Subscribe to a specific user's Firestore document
export function subscribeToUser(uid: string, callback: (user: CivicUser | null) => void) {
  return onSnapshot(doc(db, "users", uid), (snapshot) => {
    if (snapshot.exists()) {
      callback(snapshot.data() as CivicUser);
    } else {
      callback(null);
    }
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, `users/${uid}`);
  });
}
