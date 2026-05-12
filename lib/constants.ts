export const PLANS = {
  free: {
    name: "Free",
    price: 0,
    interval: "month",
    features: [
      "1 active job",
      "5 invitations per month",
      "500 MB video storage",
      "3 pipeline stages",
      "1 team member",
      "EasyHire watermark",
    ],
    limits: {
      jobs: 1,
      invitations: 5,
      storageBytes: 500 * 1024 * 1024,
      teamMembers: 1,
    },
  },
  pro: {
    name: "Pro",
    price: 49,
    interval: "month",
    features: [
      "10 active jobs",
      "50 invitations per month",
      "10 GB video storage",
      "Custom pipeline stages",
      "5 team members",
      "No watermark",
      "Email support",
    ],
    limits: {
      jobs: 10,
      invitations: 50,
      storageBytes: 10 * 1024 * 1024 * 1024,
      teamMembers: 5,
    },
  },
  enterprise: {
    name: "Enterprise",
    price: null,
    interval: "month",
    features: [
      "Unlimited active jobs",
      "Unlimited invitations",
      "Custom video storage",
      "Custom pipeline stages",
      "Unlimited team members",
      "White-label branding",
      "Slack + phone support",
      "Custom domain",
      "SSO / SAML",
    ],
    limits: {
      jobs: Infinity,
      invitations: Infinity,
      storageBytes: Infinity,
      teamMembers: Infinity,
    },
  },
} as const;

export const PIPELINE_STAGES = [
  "screened",
  "reviewed",
  "shortlisted",
  "hired",
] as const;

export const SUBSCRIPTION_STATUS = {
  FREE: "free",
  PRO: "pro",
  ENTERPRISE: "enterprise",
} as const;
