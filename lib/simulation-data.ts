export interface StrategicLever {
  id: string;
  code: string;
  name: string;
  roleTitle: string;
  summary: string;
  decisionPrompt: string;
  tradeoff: string;
  kpiLabel: string;
  baseValue: number;
  unit: string;
  impacts: {
    cashFlow: number;
    marketShare: number;
    margin: number;
    efficiency: number;
  };
}

export const STRATEGIC_LEVERS: StrategicLever[] = [
  {
    id: "finance",
    code: "01",
    name: "Finance",
    roleTitle: "CFO · Cash Waterfall & Central Bank",
    summary: "Balance department budgets, short/long loans, credit score (300–900), and lowest cash point.",
    decisionPrompt: "Allocate department budgets and watch the lowest cash dip before sales arrive.",
    tradeoff: "Over-borrowing raises interest from 3% toward 6%; dipping below zero triggers a 5% overdraft penalty.",
    kpiLabel: "Cash Flow",
    baseValue: 74,
    unit: "%",
    impacts: { cashFlow: 14, marketShare: 4, margin: 6, efficiency: 5 },
  },
  {
    id: "marketing",
    code: "02",
    name: "Marketing",
    roleTitle: "CEO · Segments & Advertising",
    summary: "Shape demand across Budget, Middle, and Premium electric car dealers.",
    decisionPrompt: "Deploy targeted advertising across active EV segments with diminishing returns after ₹20L.",
    tradeoff: "High ad spend lifts awareness quickly, but the second ₹20L brings much less than the first.",
    kpiLabel: "Brand Pull",
    baseValue: 68,
    unit: "pts",
    impacts: { cashFlow: -6, marketShare: 18, margin: -4, efficiency: 3 },
  },
  {
    id: "production",
    code: "03",
    name: "Production",
    roleTitle: "COO · Factory Lines & Quality",
    summary: "Combine 4 shared parts and 200h machine lines with overtime (up to +25%) and quality checks.",
    decisionPrompt: "Match EV output to your CEO forecast without triggering costly parts shortages.",
    tradeoff: "Overtime adds 50% wage cost and extra faults; unsold cars cost 3% per quarter to store.",
    kpiLabel: "Plant Output",
    baseValue: 82,
    unit: "%",
    impacts: { cashFlow: 4, marketShare: 9, margin: 8, efficiency: 12 },
  },
  {
    id: "pricing",
    code: "04",
    name: "Pricing",
    roleTitle: "CEO · Elasticity Curve",
    summary: "Set real rupee prices from -25% to +30% around usual segment value for 1,000 dealers.",
    decisionPrompt: "Dial in your exact rupee price against the demand expectation curve.",
    tradeoff: "Up to +10% is forgiven; pricing beyond +10% sheds Budget and Middle buyers fast.",
    kpiLabel: "Gross Margin",
    baseValue: 41,
    unit: "%",
    impacts: { cashFlow: 10, marketShare: -5, margin: 16, efficiency: 2 },
  },
  {
    id: "sales",
    code: "05",
    name: "Sales",
    roleTitle: "1,000 Dealers & Stockout Spillover",
    summary: "Fulfill orders across Budget (760), Middle (180), and Premium (60) buyer tiers.",
    decisionPrompt: "Prevent stockouts—unfilled waiting orders immediately defect to rival EV companies.",
    tradeoff: "Every unfilled order hurts your reputation and hands easy cash straight to competitors.",
    kpiLabel: "Fill Rate",
    baseValue: 63,
    unit: "%",
    impacts: { cashFlow: 12, marketShare: 14, margin: 3, efficiency: 6 },
  },
  {
    id: "resources",
    code: "06",
    name: "Resource Management",
    roleTitle: "CTO · R&D Lab & Cost Engineering",
    summary: "Upgrade Range, Safety, Smart Features (1–10) and Cost Engineering (-2% parts per level).",
    decisionPrompt: "Invest R&D budget today (max 2 levels/quarter) for improvements activating next quarter.",
    tradeoff: "Level n costs ₹4L × n; deep R&D wins Premium buyers while testing short-term cash.",
    kpiLabel: "R&D Edge",
    baseValue: 79,
    unit: "%",
    impacts: { cashFlow: 7, marketShare: 6, margin: 9, efficiency: 18 },
  },
];

export interface ExecutiveSeat {
  seat: string;
  title: string;
  focus: string;
  brief: string;
}

export const EXECUTIVE_SEATS: ExecutiveSeat[] = [
  {
    seat: "CEO",
    title: "CEO · Market",
    focus: "Pricing · Ads · Lock",
    brief: "Chooses EV models (Budget/Middle/Premium), sets exact prices & ads, leads auctions, and locks the team plan.",
  },
  {
    seat: "CFO",
    title: "CFO · Finance",
    focus: "Budgets · Loans · Shares",
    brief: "Sets department budgets, checks the cash waterfall lowest point, manages short/long loans, and caps bids.",
  },
  {
    seat: "CTO",
    title: "CTO · R&D Lab",
    focus: "Range · Safety · Smart",
    brief: "Upgrades Range, Safety, Smart features (levels 1–10), cuts parts cost (-2%/lvl), and evaluates tech licences.",
  },
  {
    seat: "COO",
    title: "COO · Factory",
    focus: "Parts · Lines · Quality",
    brief: "Buys Batteries, Motors, Chips & Bodies off the live shared shelf, schedules 200h lines, overtime & quality checks.",
  },
];

export interface MarketShock {
  id: string;
  round: string;
  title: string;
  condition: string;
  pressure: string;
  responses: {
    label: string;
    outcome: string;
    deltaScore: number;
    curvePoints: number[];
  }[];
}

export const MARKET_SHOCKS: MarketShock[] = [
  {
    id: "supply",
    round: "Q2 · Battery Shortage Shock",
    title: "Battery Shortage (-20%)",
    condition: "Local supplier drops 20% in battery stock while prices spike from -10% to +25% on the shared shelf.",
    pressure: "Auction offers a 2,000-battery bulk lot (-30%); or buy early / import at +40%.",
    responses: [
      {
        label: "Bid Bulk Battery Lot & Tune Cost Engg",
        outcome: "Locks supply before shelf spikes; net rank climbs +11 pts",
        deltaScore: 18,
        curvePoints: [24, 38, 52, 69, 86],
      },
      {
        label: "Rely on Importer Backup (+40%)",
        outcome: "No stockout, but unit parts margin narrows sharply",
        deltaScore: 9,
        curvePoints: [24, 34, 41, 56, 65],
      },
    ],
  },
  {
    id: "recall",
    round: "Q5 · Safety Recall Shock",
    title: "Safety Matters 2×",
    condition: "Industry safety recall doubles buyer weighting on Safety while Govt opens a 100 Middle car tender.",
    pressure: "Only Level 5+ Safety qualifies for the Govt Contract auction; lowest price wins.",
    responses: [
      {
        label: "Hit Safety Lv 5 + Boost Quality Checks to 5%",
        outcome: "Cuts faults to 2 in 100 and captures prime reputation bonus",
        deltaScore: 20,
        curvePoints: [24, 42, 58, 72, 88],
      },
      {
        label: "Cut Price Without Quality Upgrade",
        outcome: "Wins short-term Budget volume but repairs & faults drag credit score",
        deltaScore: 7,
        curvePoints: [24, 36, 44, 49, 58],
      },
    ],
  },
  {
    id: "fuel",
    round: "Q6 · Fuel Prices Jump",
    title: "+25% EV Demand Boom",
    condition: "Fuel prices jump, adding 25% more EV buyers across every segment while Export Licence opens abroad.",
    pressure: "Synchronize robot lines, parts inventory, and export bids in the final 35-minute clock.",
    responses: [
      {
        label: "Scale Output + Win Export Licence",
        outcome: "Clears remaining car store with zero unsold storage cost entering Finale",
        deltaScore: 24,
        curvePoints: [24, 44, 63, 81, 96],
      },
      {
        label: "Hold Conservative Production Cap",
        outcome: "Clean balance sheet; forfeits waiting dealers to aggressive rivals",
        deltaScore: 11,
        curvePoints: [24, 37, 50, 62, 71],
      },
    ],
  },
];

export interface IndustrySession {
  tag: string;
  title: string;
  guests: string;
  description: string;
  takeaway: string;
}

export const INDUSTRY_SESSIONS: IndustrySession[] = [
  {
    tag: "Session Format 01",
    title: "Guest Sessions",
    guests: "Startup Founders & Operators",
    description:
      "Hear directly from founders and executives who have navigated real capital constraints, product pivots, and market launches.",
    takeaway: "Real-world playbooks beyond textbook frameworks",
  },
  {
    tag: "Session Format 02",
    title: "Q&A Discussions",
    guests: "Interactive Floor Dialogue",
    description:
      "Challenge speakers with sharp questions drawn from the simulation—testing your assumptions on pricing, R&D delays, and cash flow.",
    takeaway: "Candid feedback on live strategic dilemmas",
  },
  {
    tag: "Session Format 03",
    title: "Panel Discussions",
    guests: "Industry Professionals",
    description:
      "Cross-industry perspectives as leaders debate EV supply bottlenecks, capital allocation, and leading teams under clock pressure.",
    takeaway: "Multi-angle exposure to modern decision-making",
  },
];

export interface CompetitionPhase {
  day: string;
  phase: string;
  title: string;
  summary: string;
  highlights: string[];
}

export const COMPETITION_ARC: CompetitionPhase[] = [
  {
    day: "Day 01",
    phase: "Q1 · Q2 · Q3 — Launch, Supply & Growth",
    title: "Company Launch (₹10 Cr) to Robot Production",
    summary:
      "Teams lock CEO, CFO, CTO & COO seats, launch with 1 crore shares at ₹10 (60% founders / 40% public), run Q1 basics, fight Q2 Battery Shortage auctions, and scale into Q3 Festival demand.",
    highlights: [
      "Q1 Start Up: buy lines, parts, build EVs, set prices & R&D",
      "Q2 Compete: long loans + 2,000-battery auction amid -20% supply",
      "Q3 Grow: market research + robot line auction & festival surge",
    ],
  },
  {
    day: "Day 02",
    phase: "Q4 · Q5 · Q6 — Crisis, Big Deals & Finale",
    title: "Rate Hikes, Govt Contracts, Recall & Export Boom",
    summary:
      "Central Bank rate hikes test balance sheets in Q4, a Q5 safety recall rewards Safety Lv 5+ for the Govt contract, and Q6 fuel spikes trigger the final export sprint before closing books.",
    highlights: [
      "Q4 Crisis: share issue/buyback + tech licence jump (+2 R&D)",
      "Q5 Big Deals: 100-car Govt contract + prime ads during safety shock",
      "Q6 Finish: export licence +25% EV buyers + Final Audit Gate",
    ],
  },
  {
    day: "Finale",
    phase: "Audit Gate -> 100-Point Championship -> Podium",
    title: "Control Room Audit, Top 3 & Prize Distribution",
    summary:
      "All 60+ companies pass deterministic 12-step reconciliation (Worth + Profit verification), judges approve final results, and the Top 3 companies take the stage.",
    highlights: [
      "100-point rubric: Share Price 35, Profit 25, Sales 15, Rep 15, Credit 10",
      "Special awards: Best CFO, Best R&D, Happiest Customers",
      "Winners announcement & prize distribution by GWD | VJIT",
    ],
  },
];

/* ═══════════════════════════════════════════════════════════════════════════
   Full 25-Page Simulation Architecture Datasets (Slides 01 – 07)
   ═══════════════════════════════════════════════════════════════════════════ */

export interface ArchitectureSlideMeta {
  index: number;
  id: string;
  code: string;
  badge: string;
  shortTitle: string;
  telemetryTag: string;
}

export const ARCHITECTURE_SLIDES: ArchitectureSlideMeta[] = [
  {
    index: 0,
    id: "hero",
    code: "01 / 07",
    badge: "INTER-COLLEGE EVENT · GWD | VJIT",
    shortTitle: "The C-Suite Event",
    telemetryTag: "2-DAY BUSINESS SIMULATION · TEAMS OF 4 · ₹299",
  },
  {
    index: 1,
    id: "architecture",
    code: "02 / 07",
    badge: "6 CORE BUSINESS FUNCTIONS",
    shortTitle: "How the Competition Works",
    telemetryTag: "FINANCE · MARKETING · PRODUCTION · PRICING · SALES · RESOURCES",
  },
  {
    index: 2,
    id: "teams",
    code: "03 / 07",
    badge: "TEAM OF FOUR · EXECUTIVE ROLES",
    shortTitle: "CEO · CFO · CTO · COO",
    telemetryTag: "4 STUDENTS PER COMPANY · LIVE BOARDROOM DECISIONS",
  },
  {
    index: 3,
    id: "company",
    code: "04 / 07",
    badge: "PRODUCTION & RESOURCE MGMT",
    shortTitle: "Operations & R&D Lab",
    telemetryTag: "SHARED PARTS SHELF · LINES · QUALITY CONTROL",
  },
  {
    index: 4,
    id: "decisions",
    code: "05 / 07",
    badge: "PRICING, SALES & FINANCE",
    shortTitle: "Market Curve & Cash Flow",
    telemetryTag: "1,000 CUSTOMERS · DEMAND CURVE · BANK & WATERFALL",
  },
  {
    index: 5,
    id: "auction",
    code: "06 / 07",
    badge: "MARKET SHOCKS & LIVE BIDS",
    shortTitle: "Auctions & Rival Competition",
    telemetryTag: "6 QUARTERS · CHANGING MARKET CONDITIONS",
  },
  {
    index: 6,
    id: "score",
    code: "07 / 07",
    badge: "EVALUATION & PRIZES",
    shortTitle: "Winners & Prize Distribution",
    telemetryTag: "SHARE 35 · PROFIT 25 · SALES 15 · REP 15 · CREDIT 10",
  },
];

export interface EvModelSpec {
  id: "budget" | "middle" | "premium";
  name: string;
  usualPrice: string;
  launchCost: string;
  makeCost: string;
  dealers: number;
  parts: { batteries: number; motors: number; chips: number; bodies: number; hours: number };
  weights: { price: number; range: number; safety: number; rep: number; smart: number; ads: number };
}

export const EV_MODELS: EvModelSpec[] = [
  {
    id: "budget",
    name: "Budget EV",
    usualPrice: "₹1.00 Lakh",
    launchCost: "₹15 Lakh",
    makeCost: "₹56,000",
    dealers: 760,
    parts: { batteries: 1, motors: 1, chips: 1, bodies: 1, hours: 1 },
    weights: { price: 45, range: 15, safety: 10, rep: 15, smart: 5, ads: 10 },
  },
  {
    id: "middle",
    name: "Middle EV",
    usualPrice: "₹5.00 Lakh",
    launchCost: "₹50 Lakh",
    makeCost: "₹2.85 Lakh",
    dealers: 180,
    parts: { batteries: 7, motors: 2, chips: 5, bodies: 4, hours: 4 },
    weights: { price: 30, range: 20, safety: 15, rep: 15, smart: 10, ads: 10 },
  },
  {
    id: "premium",
    name: "Premium EV",
    usualPrice: "₹10.00 Lakh",
    launchCost: "₹1.00 Crore",
    makeCost: "₹5.80 Lakh",
    dealers: 60,
    parts: { batteries: 14, motors: 4, chips: 12, bodies: 8, hours: 8 },
    weights: { price: 20, range: 20, safety: 10, rep: 15, smart: 25, ads: 10 },
  },
];

export interface QuarterScheduleItem {
  q: string;
  day: string;
  title: string;
  time: string;
  newTools: string;
  auction: string;
  newsShock: string;
  lotType: "battery" | "robot" | "tech" | "govt" | "export";
}

export const SIX_QUARTERS: QuarterScheduleItem[] = [
  {
    q: "Q1",
    day: "Day 1",
    title: "Start Up",
    time: "12:00 PM",
    newTools: "Machines, parts, pricing, ads, R&D, short loans",
    auction: "None · Learn the live shelf & dashboard",
    newsShock: "Clean launch: ₹10 Cr cash, 750 credit, 50/100 rep",
    lotType: "battery",
  },
  {
    q: "Q2",
    day: "Day 1",
    title: "Compete",
    time: "2:00 PM",
    newTools: "Long loans unlocked (paid in 4 quarters)",
    auction: "2,000 Batteries bulk lot (-30% start price)",
    newsShock: "Battery Shortage: local supplier shelf cut by 20%",
    lotType: "battery",
  },
  {
    q: "Q3",
    day: "Day 1",
    title: "Grow",
    time: "3:00 PM",
    newTools: "Market Research Reports (market averages, ₹5L)",
    auction: "Robot Production Line (400 hrs/qtr, half faults)",
    newsShock: "Festival Season: +20% Budget & Middle buyers",
    lotType: "robot",
  },
  {
    q: "Q4",
    day: "Day 2",
    title: "Crisis",
    time: "9:30 AM",
    newTools: "Sell new shares (-5%) or buyback shares",
    auction: "Technology Licence (instant +2 R&D levels)",
    newsShock: "Central Bank Hikes Rates: 10% fewer buyers",
    lotType: "tech",
  },
  {
    q: "Q5",
    day: "Day 2",
    title: "Big Deals",
    time: "10:30 AM",
    newTools: "Government Contracts (requires Safety Lv 5+)",
    auction: "100 Middle-Car Contract + Prime Ad Slots (2×)",
    newsShock: "Safety Recall: safety weight doubles across buyers",
    lotType: "govt",
  },
  {
    q: "Q6",
    day: "Day 2",
    title: "Finish",
    time: "11:30 AM",
    newTools: "International Export orders unlocked",
    auction: "Export Licence (sell unsold cars overseas)",
    newsShock: "Fuel Prices Jump: +25% surge in EV buyers!",
    lotType: "export",
  },
];

export const ENGINE_12_STEPS = [
  "01 Lock Plans & Backup DB",
  "02 Verify Factory Parts & Hours",
  "03 Build Cars & Roll Faults",
  "04 Pay Wages, R&D & Upkeep",
  "05 Score Every EV Across Tiers",
  "06 Share 1,000 Dealer Orders",
  "07 Collect Sales & Fault Repairs",
  "08 Close Accounts (3% Store, 25% Tax)",
  "09 Update Customer Reputation",
  "10 Central Bank Loan & Credit Review",
  "11 Stock Exchange Share Repricing",
  "12 Rank Score & Hold at Audit Gate",
];

export const SCORE_WEIGHTS = [
  { label: "Share Price", pts: 35, detail: "vs highest company price" },
  { label: "Total Profit", pts: 25, detail: "cumulative across Q1–Q6" },
  { label: "Total Sales", pts: 15, detail: "total revenue market share" },
  { label: "Reputation", pts: 15, detail: "0–100 score from dealers" },
  { label: "Financial Health", pts: 10, detail: "ending Central Bank score" },
];
