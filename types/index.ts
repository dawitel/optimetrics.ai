import { Icons } from "@/components/icons";
import {
  Currency,
  Interval,
  LanguagePreference,
  NotificationPreference,
  SubscriptionStatus,
} from "@prisma/client";
import { Session, User } from "better-auth/types";
import { NotificationLevel } from "@prisma/client";

export type ProjectStatus =
  | "No Domain"
  | "In Queue"
  | "Analyzing"
  | "Complete"
  | "Failed";

export type Notification = {
  id: string;
  userId: string;
  projectId: string | null;
  message: string;
  level: NotificationLevel;
  link: string | null;
  isRead: boolean;
  archived: boolean;
  createdAt: Date;
  updatedAt: Date;
  project: {
    id: string;
    name: string;
  } | null;
};

export interface Task {
  id: string;
  type: "SEO_SCRAPE" | "REVIEW_SCRAPE";
  status:
    | "IN_QUEUE"
    | "PENDING"
    | "PROCESSING"
    | "COMPLETED"
    | "FAILED"
    | "RETRY"
    | "CANCELED";
}

export interface Domain {
  id: string;
  url: string;
  tasks: Task[];
}

export interface Project {
  id: string;
  name: string;
  description?: string | null;
  isArchived: boolean;
  createdAt: Date;
  userId: string;
  domains: Domain[];
}

export interface KeywordRanking {
  id: string;
  keywordId: string;
  seoReportId: string;
  position?: number | null;
  region?: string | null;
  date: Date;
  keyword: Keyword;
}

export interface Keyword {
  id: string;
  domainId: string;
  domain: Domain;
  keyword?: string | null;
  searchVolume?: number | null;
  keywordEfficiency?: number | null;
  rankings?: {
    id: string;
    date: Date;
    createdAt: Date;
    updatedAt: Date;
    keywordId: string;
    seoReportId: string;
    position?: number | null;
    region?: string | null;
  }[];
}

export interface SeoReport {
  id: string;
  domainId: string;
  userId: string;
  reportId?: string | null;
  organicTraffic?: number | null;
  organicKeywords?: number | null;
  siteAuditScore?: number | null;
  siteAuditIssues?: number | null;
  backlinks?: number | null;
  referringDomains?: number | null;
  authorityScore?: number | null;
  pageLoadTime?: number | null;
  mobileFriendly?: boolean | null;
  data?: any;
  keywordRankings: KeywordRanking[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Review {
  id: string;
  domainId: string;
  reportId?: string | null;
  source: "TRUSTPILOT" | "GOOGLE" | "OTHER";
  externalId?: string | null;
  rating: number;
  title?: string | null;
  content?: string | null;
  authorName?: string | null;
  reviewDate?: Date | null;
  sentiment?: string | null;
  engagement?: number | null;
  data?: any | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Feedback {
  id: string;
  userId: string;
  reportId: string;
  reportType: "SEO" | "REVIEW";
  organicTrafficRating?: number | null;
  organicKeywordsRating?: number | null;
  siteAuditScoreRating?: number | null;
  backlinksRating?: number | null;
  averageRatingRating?: number | null;
  totalReviewsRating?: number | null;
  positiveSentimentRating?: number | null;
  negativeSentimentRating?: number | null;
  comments?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Report {
  id: string;
  type: "SEO" | "REVIEW";
  title: string;
  domainId: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
  domain: Domain;
  isArchived: boolean;
  seoReports: SeoReport[];
  reviews: Review[];
  Feedback?: Feedback[] | null;
}

export interface ChartDataPoint {
  date: string;
  value: number;
}

export interface ReviewAggregateData {
  reviewername: string;
  review: string;
  rating: number;
  imageUrl?: string;
}

export interface NavItem {
  title: string;
  url: string;
  disabled?: boolean;
  external?: boolean;
  shortcut?: [string, string];
  icon?: keyof typeof Icons;
  label?: string;
  description?: string;
  isActive?: boolean;
  items?: NavItem[];
}

export interface UserSession {
  user: User | null;
  session: Session | null;
}

export interface ProjectOverview {
  siteLoadSpeed: {
    amount: number;
    percentage: number;
  };
  siteEngagementScore: {
    amount: number;
    percentage: number;
  };
  aggregatedReviewScore: {
    amount: number;
    percentage: number;
  };
  seoPerformance: {
    amount: number;
    percentage: number;
  };
}

export interface DashboardOverviewData {
  data: {
    project: {
      userId: string;
      id: string;
      createdAt: Date;
      updatedAt: Date;
      name: string;
      description: string | null;
    };
    projectOverview: ProjectOverview;
    chartData: ChartDataPoint[];
    reviews: ReviewAggregateData[];
  }[];
}

export interface NavItemWithChildren extends NavItem {
  items: NavItemWithChildren[];
}

export interface NavItemWithOptionalChildren extends NavItem {
  items?: NavItemWithChildren[];
}

export interface FooterItem {
  title: string;
  items: {
    title: string;
    href: string;
    external?: boolean;
  }[];
}

export type MainNavItem = NavItemWithOptionalChildren;

export type SidebarNavItem = NavItemWithChildren;

export interface UserProfile {
  id: string;
  email: string;
  name?: string | null;
  emailVerified: boolean;
  image?: string | null;
  twoFactorEnabled: boolean;
  createdAt: Date;
  updatedAt: Date;
  status: string;
  notificationsOff: boolean;
  emailnotificationsOff: boolean;
  pushnotificationsOff: boolean;
  Subscription?: {
    id: string;
    status: SubscriptionStatus;
    interval: Interval;
    currentPeriodStart: number;
    currentPeriodEnd: number;
    cancelAtPeriodEnd: boolean;
    plan: {
      id: string;
      name: string;
    };
    price: {
      id: string;
      amount: number;
      currency: Currency;
      interval: Interval;
    };
  } | null;
  profile?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    contactNumber?: string | null;
    notificationPreference: NotificationPreference;
    languagePreference: LanguagePreference;
    country?: {
      id: string;
      name: string;
    } | null;
    city?: {
      id: string;
      name: string;
    } | null;
  } | null;
  ApiKey:
    | {
        id: string;
        userId: string;
        name: string;
        key: string;
        active: boolean;
        lastUsed?: Date;
        createdAt: Date;
        updatedAt: Date;
      }[]
    | null;
}
