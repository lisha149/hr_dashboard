import { useState, useMemo, useCallback } from "react";
import * as RechartsPrimitive from "recharts";
import rawData from "./json/Sample TNA Report.json";
import "./App.css";
import {
  RefreshCw,
  ChevronUp,
  ChevronDown,
  X,
  Users,
  Award,
  TrendingUp,
  BarChart2,
  Filter,
  Search,
  AlertCircle,
  Timer,
} from "lucide-react";

const TECH1_TOPICS = [
  { key: "Credit Appraisal Quality (14M)", short: "Credit Appraisal Quality" },
  { key: "Risk Based Pricing (14M)", short: "Risk Based Pricing" },
  {
    key: "Sectorial Exposure Management (14M)",
    short: "Sectorial Exposure Management",
  },
  { key: "Segment Specific Credit (14M)", short: "Segment Specific Credit" },
  {
    key: "Pre- & Post-Disbursement Monitoring (14M)",
    short: "Pre- & Post-Disbursement Monitoring",
  },
  {
    key: "Audit Observation Management (14M)",
    short: "Audit Observation Management",
  },
  {
    key: "Documents & Security Perfection (14M)",
    short: "Documents & Security Perfection",
  },
  { key: "AML/CFT Triggers (14M)", short: "AML/CFT" },
  {
    key: "NRB Directive/FX Circular and Internal Policies, SOPs (14M)",
    short: "NRB Directive/FX Circular and Internal Policies, SOPs",
  },
  {
    key: "Errors vs Fraud prevention and Risk Management (14M)",
    short: "Errors vs Fraud prevention and Risk Management",
  },
  { key: "EWS Detection (14M)", short: "EWS Detection" },
  {
    key: "Repayment Monitoring & Control (14M)",
    short: "Repayment Monitoring & Control",
  },
  { key: "Restructuring and Exit (14M)", short: "Restructuring and Exit" },
];

const TECH2_TOPICS = [
  { key: "Legal Tools and Recovery Pathways (14M)", short: "Legal Tools" },
  { key: "Reporting & Escalation (14M)", short: "Reporting" },
  {
    key: "CASA Growth Beyond Rate pay (14M)",
    short: "CASA Growth Beyond Rate pay",
  },
  {
    key: "Institutional Corporate Deposits (14M)",
    short: "Institutional Corporate Deposits",
  },
  {
    key: "Trend & Seasonality Analysis (14M)",
    short: "Trend & Seasonality Analysis",
  },
  {
    key: "Retention & Churn Prevention (14M)",
    short: "Retention & Churn Prevention",
  },
  { key: "Cost of Funds Optimization (14M)", short: "Cost of Funds" },
  { key: "QR/POS Merchant Strategy (14M)", short: "QR/POS Merchant Strategy" },
  { key: "Cards revolving lines (14M)", short: "Cards revolving lines" },
  {
    key: "Cross-Sale Matrix and PPP (14M)",
    short: "Cross-Sale Matrix and PPP",
  },
  { key: "Digital Usage Growth (14M)", short: "Digital Usage Growth" },
  { key: "KPI Linkages (Revenue/Retention/CLV) (14M)", short: "KPI Linkages" },
];

const SOFT_SKILLS = [
  "Leadership",
  "Communication",
  "Relationship Management",
  "Decision Making",
  "Business Mindset",
];

const EDUCATION_STREAM_FIELD = "Education Stream (Bachelor/Masters/+2,etc)";

const SERVICE_PERIOD_FILTERS = [
  { value: "All", label: "All Service Periods" },
  { value: "lt1", label: "< 1 year", min: 0, max: 1 },
  { value: "1-3", label: "1-3 years", min: 1, max: 3 },
  { value: "3-5", label: "3-5 years", min: 3, max: 5 },
  { value: "5-10", label: "5-10 years", min: 5, max: 10 },
  { value: "10plus", label: "10+ years", min: 10 },
];

const FUNCTION_PIVOT_ALIASES = {
  "CASA Growth beyond Rate Play": "CASA Growth Beyond Rate pay (14M)",
  "Cost of Funds Optimizations": "Cost of Funds Optimization (14M)",
  "Repayment Monitoring & Triggers": "Repayment Monitoring & Control (14M)",
  "Cards & Revolving Lines": "Cards revolving lines (14M)",
  "Cross-Sell Matrix & Leadflows": "Cross-Sale Matrix and PPP (14M)",
  "Digital Usage Growth (IB/MB)": "Digital Usage Growth (14M)",
  "Document & Security Perfection": "Documents & Security Perfection (14M)",
  "NRB Directive/FX Circular and Internal policies, SOPs to Branch Playbook":
    "NRB Directive/FX Circular and Internal Policies, SOPs (14M)",
  "Error vs. Fraud Prevention and Risk Management":
    "Errors vs Fraud prevention and Risk Management (14M)",
};

const RATING_COLORS = {
  Distinction: "#1f5f4a",
  Excellent: "#3d8d5d",
  "Very Good": "#407b91",
  Good: "#f3b949",
  Average: "#d96c4f",
  "Below average": "#b34533",
  "Below Average": "#b34533",
  Poor: "#7f1d1d",
};

const COLORS = [
  "#1f5f4a",
  "#789461",
  "#f3b949",
  "#407b91",
  "#d96c4f",
  "#8b6f3f",
  "#b34533",
];

function getTechRating(pct) {
  if (pct >= 90) return "Distinction";
  if (pct >= 80) return "Excellent";
  if (pct >= 70) return "Very Good";
  if (pct >= 60) return "Good";
  if (pct >= 50) return "Average";
  return "Below average";
}

function getSoftRating(avg) {
  if (avg >= 4.5) return "Excellent";
  if (avg >= 3.5) return "Good";
  if (avg >= 2.5) return "Average";
  if (avg >= 1.5) return "Below Average";
  return "Poor";
}

function getFinalRating(techPct, softAvg) {
  if (techPct >= 80 && softAvg >= 3.5) return "High Potential";
  if (techPct >= 70 && softAvg >= 3.5) return "Strong Performer";
  if (techPct < 60 && softAvg < 3.5) return "Critical Development";
  if (techPct < 60) return "Technical Training";
  if (softAvg < 3.5) return "Behavioural Coaching";
  return "Core Performer";
}

function getPotentialSegment(techPct, softAvg) {
  if (techPct >= 70 && softAvg >= 3.5) return "Ready for Growth";
  if (techPct >= 70 && softAvg < 3.5) return "Technical Expert";
  if (techPct < 70 && softAvg >= 3.5) return "Soft Skill Strength";
  return "Development Priority";
}

function getTrainingPerformanceInsight(techPct, trainingCount) {
  const trainings = Number(trainingCount) || 0;

  if (techPct >= 80 && trainings >= 45) {
    return {
      label: "High performance",
      tone: "green",
      detail: "High training exposure is translating into strong results.",
    };
  }
  if (techPct >= 80) {
    return {
      label: "Strong performer",
      tone: "green",
      detail: "Strong result; use for mentoring or advanced development.",
    };
  }
  if (techPct >= 70 && trainings < 45) {
    return {
      label: "Moderate training need",
      tone: "blue",
      detail: "Performs well and may benefit from targeted refreshers.",
    };
  }
  if (techPct >= 70) {
    return {
      label: "Stable performer",
      tone: "blue",
      detail: "Performance is acceptable; maintain current development path.",
    };
  }
  if (techPct >= 60 && trainings >= 45) {
    return {
      label: "Training not translating",
      tone: "amber",
      detail: "High training exposure but only moderate performance.",
    };
  }
  if (techPct >= 60) {
    return {
      label: "Needs focused training",
      tone: "amber",
      detail: "Moderate result; assign topic-specific capability building.",
    };
  }
  if (trainings >= 45) {
    return {
      label: "Urgent coaching",
      tone: "red",
      detail:
        "High training exposure but low performance; review effectiveness.",
    };
  }
  return {
    label: "Needs more training",
    tone: "red",
    detail: "Low performance and lower training exposure; prioritize training.",
  };
}

function getRatingFromScale(value, scale, fallback) {
  if (!Array.isArray(scale) || !scale.length) return fallback(value);

  const sortedScale = [...scale].sort((a, b) => Number(a.min) - Number(b.min));
  const match = sortedScale.find((item, index) => {
    const min = Number(item.min);
    const max = Number(item.max);
    const isLast = index === sortedScale.length - 1;
    return value >= min && (value < max || (isLast && value <= max));
  });

  return match?.label || fallback(value);
}

function RatingBadge({ rating, type = "tech" }) {
  return (
    <span
      className="px-2 py-0.5 rounded-full text-xs font-semibold text-white"
      style={{
        backgroundColor:
          type === "tech"
            ? RATING_COLORS[rating]
            : RATING_COLORS[rating] || "#1f5f4a",
      }}
    >
      {rating}
    </span>
  );
}

function TrainingInsightBadge({ insight }) {
  if (!insight) return null;
  return (
    <span
      className={`training-insight-badge training-insight-badge-${insight.tone}`}
      title={insight.detail}
    >
      <b>{insight.label}</b>
      <small>{insight.detail}</small>
    </span>
  );
}

function getParticipantMetricValue(participant, metric) {
  if (metric === "overallFit") {
    return +(
      ((participant.techPct || 0) + (participant.softPct || 0)) /
      2
    ).toFixed(1);
  }
  if (metric === "techPct") return participant.techPct;
  if (metric === "softAvg") return participant.softAvg;
  if (metric === "t1Total") return participant.t1Total;
  if (metric === "t2Total") return participant.t2Total;
  if (metric === "totalDurationMinutes")
    return participant.totalDurationMinutes;
  if (metric === "trainingInsight")
    return participant.trainingInsight?.label || "";
  if (metric === "combinedFit") return 0;
  if (metric.startsWith("soft:")) {
    return parseFloat(participant.ss[metric.replace("soft:", "")]) || 0;
  }
  if (metric.startsWith("t1:")) {
    return parseFloat(participant.t1[metric.replace("t1:", "")]) || 0;
  }
  if (metric.startsWith("t2:")) {
    return parseFloat(participant.t2[metric.replace("t2:", "")]) || 0;
  }
  return participant[metric] ?? "";
}

function formatParticipantMetric(value, option) {
  if (option.type === "percent") return `${value.toFixed(1)}%`;
  if (option.type === "minutes") return formatMinutes(value);
  if (option.type === "score5") return `${value.toFixed(2)} / 5`;
  if (option.max) return `${value.toFixed(1)} / ${option.max}`;
  return value;
}

const MASTER_CALCULATED_FIELDS = new Set([
  "t1",
  "t2",
  "ss",
  "staffId",
  "staffName",
  "t1Total",
  "t2Total",
  "technicalTotal",
  "technicalMax",
  "t1DurationMinutes",
  "t2DurationMinutes",
  "totalDurationMinutes",
  "timeUsedPct",
  "techPct",
  "softAvg",
  "softPct",
  "techRating",
  "softRating",
  "finalRating",
  "potentialSegment",
  "trainingInsight",
]);

function formatProfileValue(value) {
  if (value === undefined || value === null || value === "") return "N/A";
  if (typeof value === "number" && !Number.isInteger(value)) {
    return value.toFixed(2);
  }
  return String(value);
}

function getSourceEntries(source = {}) {
  return Object.entries(source).filter(
    ([, value]) => typeof value !== "object",
  );
}

function getDemographyEntries(participant) {
  return Object.entries(participant).filter(
    ([key, value]) =>
      !MASTER_CALCULATED_FIELDS.has(key) && typeof value !== "object",
  );
}

function ProfileInfoSection({ title, entries }) {
  return (
    <details className="profile-info-section" open>
      <summary>{title}</summary>
      <div className="profile-info-grid">
        {entries.map(([key, value]) => (
          <div className="profile-info-row" key={`${title}-${key}`}>
            <span>{key}</span>
            <strong>{formatProfileValue(value)}</strong>
          </div>
        ))}
      </div>
    </details>
  );
}

function parseNumber(value) {
  if (value === "--" || value === undefined || value === null || value === "")
    return 0;
  return Number(value) || 0;
}

function matchesNumberRange(value, rangeValue, ranges) {
  if (rangeValue === "All") return true;
  const range = ranges.find((item) => item.value === rangeValue);
  if (!range) return true;

  const numericValue = parseNumber(value);
  if (range.min !== undefined && numericValue < range.min) return false;
  if (range.max !== undefined && numericValue >= range.max) return false;
  return true;
}

function parseDurationMinutes(value) {
  const match = String(value || "").match(/([\d.]+)\s*\/\s*([\d.]+)/);
  if (!match) return { used: 0, max: 120 };
  return {
    used: Number(match[1]) || 0,
    max: Number(match[2]) || 120,
  };
}

function formatMinutes(value) {
  if (!value) return "N/A";
  return `${Number(value).toFixed(value % 1 ? 1 : 0)} min`;
}

function normalizePivotName(value) {
  return value
    .toLowerCase()
    .replace(/\(14m\)|\(ib\/mb\)/g, "")
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "")
    .replace(/optimizations/g, "optimization")
    .replace(/errors/g, "error")
    .trim();
}

export default function Dashboard() {
  const [data] = useState(rawData);
  const [loading] = useState(false);

  const [filterProvince, setFilterProvince] = useState("All");
  const [filterPosition, setFilterPosition] = useState("All");
  const [filterGender, setFilterGender] = useState("All");
  const [filterEducationStream, setFilterEducationStream] = useState("All");
  const [filterCluster, setFilterCluster] = useState("All");
  const [filterBranchCategory, setFilterBranchCategory] = useState("All");
  const [filterServicePeriod, setFilterServicePeriod] = useState("All");
  const [searchName, setSearchName] = useState("");
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedParticipant, setSelectedParticipant] = useState(null);
  const [rowsPerPage, setRowsPerPage] = useState(50);
  const [topperLimit, setTopperLimit] = useState("all");
  const [participantMetric, setParticipantMetric] = useState("none");
  const [softSkillFilters, setSoftSkillFilters] = useState([]);

  const [sortField, setSortField] = useState("Name");
  const [sortDir, setSortDir] = useState("asc");
  const [tablePage, setTablePage] = useState(1);

  const ratingScales = useMemo(
    () => ({
      technical: data?.Rating?.technicalRating || [],
      softSkill: data?.Rating?.softSkillRating || [],
    }),
    [data],
  );

  const parsed = useMemo(() => {
    if (!data) return null;

    const demoData = data["Demography"] || [];
    const t1Data = data["Technical 1"] || [];
    const t2Data = data["Technical 2"] || [];
    const ssData = data["Soft Skill"] || [];

    const t1ByStaffId = new Map(t1Data.map((row) => [String(row.ID), row]));
    const t2ByStaffId = new Map(t2Data.map((row) => [String(row.ID), row]));
    const t1ByName = new Map(t1Data.map((row) => [row.Name, row]));
    const t2ByName = new Map(t2Data.map((row) => [row.Name, row]));
    const softSkillByName = new Map(ssData.map((row) => [row.Name, row]));

    const merged = demoData.map((d) => {
      const name = d["Name"];
      const staffId = String(d["Staff ID"] || "");

      const t1 = t1ByStaffId.get(staffId) || t1ByName.get(name) || {};
      const t2 = t2ByStaffId.get(staffId) || t2ByName.get(name) || {};
      const ss = softSkillByName.get(name) || {};

      const t1Total = parseFloat(t1["Total (182M)"]) || 0;
      const t2Total = parseFloat(t2["Total (168M)"]) || 0;
      const technicalTotal = t1Total + t2Total;
      const t1Duration = parseDurationMinutes(t1.Duration);
      const t2Duration = parseDurationMinutes(t2.Duration);
      const totalDuration = t1Duration.used + t2Duration.used;
      const totalDurationMax = t1Duration.max + t2Duration.max;

      const techPct = (technicalTotal / 350) * 100;

      const softScores = SOFT_SKILLS.map((s) => parseFloat(ss[s]) || 0);
      const softAvg = softScores.reduce((a, b) => a + b, 0) / softScores.length;
      const softPct = (softAvg / 5) * 100;

      return {
        ...d,
        staffId,
        staffName: name,
        t1,
        t2,
        ss,
        t1Total,
        t2Total,
        technicalTotal,
        technicalMax: 350,
        t1DurationMinutes: t1Duration.used,
        t2DurationMinutes: t2Duration.used,
        totalDurationMinutes: totalDuration,
        timeUsedPct: totalDurationMax
          ? +((totalDuration / totalDurationMax) * 100).toFixed(1)
          : 0,
        techPct,
        softAvg,
        softPct,
        techRating: getRatingFromScale(
          techPct,
          ratingScales.technical,
          getTechRating,
        ),
        softRating: getRatingFromScale(softPct, ratingScales.softSkill, () =>
          getSoftRating(softAvg),
        ),
        finalRating: getFinalRating(techPct, softAvg),
        potentialSegment: getPotentialSegment(techPct, softAvg),
        trainingInsight: getTrainingPerformanceInsight(
          techPct,
          d["No. of Training Received"],
        ),
      };
    });

    return { merged };
  }, [data, ratingScales]);

  const filtered = useMemo(() => {
    if (!parsed) return [];
    return parsed.merged.filter((p) => {
      if (filterProvince !== "All" && p["Province"] !== filterProvince)
        return false;
      if (filterPosition !== "All" && p["Position"] !== filterPosition)
        return false;
      if (filterGender !== "All" && p["Gender"] !== filterGender) return false;
      if (
        filterEducationStream !== "All" &&
        p[EDUCATION_STREAM_FIELD] !== filterEducationStream
      )
        return false;
      if (filterCluster !== "All" && p["Cluster"] !== filterCluster)
        return false;
      if (
        filterBranchCategory !== "All" &&
        p["Branch Category"] !== filterBranchCategory
      )
        return false;
      if (
        !matchesNumberRange(
          p["Service Period"],
          filterServicePeriod,
          SERVICE_PERIOD_FILTERS,
        )
      )
        return false;
      if (
        searchName &&
        ![p["Name"], p["Staff ID"], p.staffId, p["Email Address"]]
          .filter(Boolean)
          .some((value) =>
            String(value).toLowerCase().includes(searchName.toLowerCase()),
          )
      )
        return false;
      return true;
    });
  }, [
    parsed,
    filterProvince,
    filterPosition,
    filterGender,
    filterEducationStream,
    filterCluster,
    filterBranchCategory,
    filterServicePeriod,
    searchName,
  ]);

  const kpis = useMemo(() => {
    if (!filtered.length) return null;
    const avgTech =
      filtered.reduce((s, p) => s + p.techPct, 0) / filtered.length;
    const avgSoft =
      filtered.reduce((s, p) => s + p.softPct, 0) / filtered.length;
    return {
      total: filtered.length,
      avgTech,
      avgSoft,
      topPerformers: filtered.filter((p) => p.techPct >= 70).length,
      needsTraining: filtered.filter((p) => p.techPct < 60).length,
    };
  }, [filtered]);

  const provinceChart = useMemo(() => {
    const map = {};
    filtered.forEach((p) => {
      const prov = (p["Province"] || "Unknown").replace(" Province", "");
      if (!map[prov]) map[prov] = { province: prov, count: 0, total: 0 };
      map[prov].count++;
      map[prov].total += p.techPct;
    });
    return Object.values(map)
      .map((v) => ({ ...v, avgTech: +(v.total / v.count).toFixed(1) }))
      .sort((a, b) => b.count - a.count);
  }, [filtered]);

  const topicChart = useMemo(() => {
    const allTopics = [...TECH1_TOPICS, ...TECH2_TOPICS];
    return allTopics
      .map((t) => {
        let sum = 0,
          cnt = 0;
        filtered.forEach((p) => {
          const src = TECH1_TOPICS.includes(t) ? p.t1 : p.t2;
          const v = parseFloat(src[t.key]);
          if (!isNaN(v)) {
            sum += v;
            cnt++;
          }
        });
        const avg = cnt > 0 ? sum / cnt : 0;
        return {
          topic: t.short,
          avg: +avg.toFixed(2),
          pct: +((avg / 14) * 100).toFixed(1),
        };
      })
      .sort((a, b) => a.pct - b.pct);
  }, [filtered]);

  const ratingDist = useMemo(() => {
    const map = {};
    filtered.forEach((p) => {
      map[p.techRating] = (map[p.techRating] || 0) + 1;
    });
    const ratingOrder = ratingScales.technical.length
      ? [...ratingScales.technical]
          .sort((a, b) => Number(b.min) - Number(a.min))
          .map((item) => item.label)
      : [
          "Distinction",
          "Excellent",
          "Very Good",
          "Good",
          "Average",
          "Below average",
        ];

    return ratingOrder
      .filter((r) => map[r])
      .map((r) => ({ name: r, value: map[r], color: RATING_COLORS[r] }));
  }, [filtered, ratingScales]);

  const softSkillChart = useMemo(() => {
    return SOFT_SKILLS.map((skill) => {
      const avg =
        filtered.reduce((s, p) => s + (parseFloat(p.ss[skill]) || 0), 0) /
        (filtered.length || 1);
      return { skill, avg: +avg.toFixed(2), fullMark: 5 };
    });
  }, [filtered]);

  const assessmentBehaviorChart = useMemo(() => {
    return [
      { label: "Technical 1", key: "t1", totalQuestions: 130 },
      { label: "Technical 2", key: "t2", totalQuestions: 120 },
    ].map(({ label, key, totalQuestions }) => {
      const aggregate = filtered.reduce(
        (acc, participant) => {
          const source = participant[key] || {};
          const duration = parseDurationMinutes(source.Duration);
          const correct = parseNumber(source["Correct Questions"]);
          const incorrect = parseNumber(source["Incorrect Questions"]);
          const skipped = parseNumber(source["Skipped Questions"]);
          const attempted = correct + incorrect;

          acc.usedMinutes += duration.used;
          acc.maxMinutes += duration.max;
          acc.correct += correct;
          acc.incorrect += incorrect;
          acc.skipped += skipped;
          acc.attempted += attempted;
          acc.totalQuestions += totalQuestions;
          return acc;
        },
        {
          usedMinutes: 0,
          maxMinutes: 0,
          correct: 0,
          incorrect: 0,
          skipped: 0,
          attempted: 0,
          totalQuestions: 0,
        },
      );

      return {
        label,
        avgDuration: filtered.length
          ? +(aggregate.usedMinutes / filtered.length).toFixed(1)
          : 0,
        timeUsedPct: aggregate.maxMinutes
          ? +((aggregate.usedMinutes / aggregate.maxMinutes) * 100).toFixed(1)
          : 0,
        accuracyPct: aggregate.attempted
          ? +((aggregate.correct / aggregate.attempted) * 100).toFixed(1)
          : 0,
        skippedPct: aggregate.totalQuestions
          ? +((aggregate.skipped / aggregate.totalQuestions) * 100).toFixed(1)
          : 0,
        avgSkipped: filtered.length
          ? +(aggregate.skipped / filtered.length).toFixed(1)
          : 0,
      };
    });
  }, [filtered]);

  const softSkillLeaders = useMemo(() => {
    return SOFT_SKILLS.map((skill) => {
      const leaders = [...filtered]
        .map((participant) => ({
          name: participant.Name,
          position: participant.Position,
          province: (participant.Province || "").replace(" Province", ""),
          score: parseFloat(participant.ss[skill]) || 0,
          techPct: participant.techPct,
        }))
        .sort((a, b) => b.score - a.score || b.techPct - a.techPct)
        .slice(0, 3);

      return {
        skill,
        leaders,
      };
    });
  }, [filtered]);

  const fastestFinishers = useMemo(() => {
    return [...filtered]
      .filter((participant) => participant.totalDurationMinutes > 0)
      .sort(
        (a, b) =>
          a.totalDurationMinutes - b.totalDurationMinutes ||
          b.technicalTotal - a.technicalTotal,
      )
      .slice(0, 5);
  }, [filtered]);

  const positionChart = useMemo(() => {
    const map = {};
    filtered.forEach((p) => {
      const pos = p["Position"] || "Unknown";
      if (!map[pos]) map[pos] = { position: pos, count: 0, total: 0 };
      map[pos].count++;
      map[pos].total += p.techPct;
    });
    return Object.values(map)
      .map((v) => ({ ...v, avgTech: +(v.total / v.count).toFixed(1) }))
      .sort((a, b) => b.avgTech - a.avgTech);
  }, [filtered]);

  const functionByPivot = useMemo(() => {
    if (!data?.Function?.length) return [];

    const allTopics = [...TECH1_TOPICS, ...TECH2_TOPICS];
    const topicByNormalizedName = new Map(
      allTopics.map((topic) => [normalizePivotName(topic.key), topic]),
    );

    let currentFunction = "";
    const functionMap = {};

    data.Function.forEach((row) => {
      const functionName = row.Function || row.function;
      const pivotName = row.Pivot || row.pivot;

      currentFunction = functionName || currentFunction;
      if (!currentFunction || !pivotName) return;

      const mappedKey =
        FUNCTION_PIVOT_ALIASES[pivotName] ||
        topicByNormalizedName.get(normalizePivotName(pivotName))?.key;

      if (!mappedKey) return;
      if (!functionMap[currentFunction]) functionMap[currentFunction] = [];
      functionMap[currentFunction].push(mappedKey);
    });

    return functionMap;
  }, [data]);

  const functionChart = useMemo(() => {
    return Object.entries(functionByPivot)
      .map(([name, topicKeys]) => {
        let score = 0;
        let max = 0;

        filtered.forEach((participant) => {
          topicKeys.forEach((key) => {
            const source =
              participant.t1[key] !== undefined
                ? participant.t1
                : participant.t2;
            const value = parseFloat(source[key]);
            if (!isNaN(value)) {
              score += value;
              max += 14;
            }
          });
        });

        return {
          functionName: name.replace(/\s+/g, " ").trim(),
          avgPct: max ? +((score / max) * 100).toFixed(1) : 0,
          topicCount: topicKeys.length,
        };
      })
      .sort((a, b) => a.avgPct - b.avgPct);
  }, [functionByPivot, filtered]);

  const strategicGuidelines = useMemo(() => {
    if (!filtered.length || !topicChart.length || !functionChart.length)
      return [];

    const highPotentialParticipants = filtered.filter(
      (participant) => participant.techPct >= 80 && participant.softAvg >= 3.5,
    );
    const technicalCoachingParticipants = filtered.filter(
      (participant) => participant.techPct < 60,
    );
    const leadershipCoachingParticipants = filtered.filter(
      (participant) => participant.techPct >= 70 && participant.softAvg < 3.5,
    );
    const trainingMismatchParticipants = filtered.filter(
      (participant) =>
        Number(participant["No. of Training Received"]) >= 45 &&
        participant.techPct < 70,
    );

    const namesForHover = (participants) =>
      participants.map(
        (participant) =>
          `${participant["Name"]} (${participant.techPct.toFixed(1)}% tech, ${participant.softAvg.toFixed(2)} soft)`,
      );

    return [
      {
        title: "Training priority",
        text: `Start with ${functionChart[0].functionName}, especially ${topicChart[0].topic}, because these are the weakest mapped capability areas.`,
      },
      {
        title: "Talent segmentation",
        text: `${technicalCoachingParticipants.length} participant(s) need technical coaching, while ${leadershipCoachingParticipants.length} technically strong participant(s) need behavioural or leadership support.`,
        hoverTitle: "Participants behind this recommendation",
        names: namesForHover([
          ...technicalCoachingParticipants,
          ...leadershipCoachingParticipants,
        ]),
      },
      {
        title: "Leadership pipeline",
        text: `${highPotentialParticipants.length} participant(s) combine strong technical and soft-skill results and can be reviewed for grooming or succession conversations.`,
        hoverTitle: "High-potential participants",
        names: namesForHover(highPotentialParticipants),
      },
      {
        title: "Training effectiveness",
        text: `${trainingMismatchParticipants.length} participant(s) have high training exposure but below-strong technical outcomes, so HR should review whether training content is translating into capability.`,
        hoverTitle: "Training-effectiveness review list",
        names: namesForHover(trainingMismatchParticipants),
      },
    ];
  }, [filtered, topicChart, functionChart]);

  const participantMetricOptions = useMemo(
    () => [
      { value: "none", label: "No subject ranking", type: "none" },
      {
        value: "overallFit",
        label: "Overall Tech + Soft Skill",
        type: "percent",
      },
      { value: "techPct", label: "Overall Technical %", type: "percent" },
      {
        value: "totalDurationMinutes",
        label: "Fastest Completion",
        type: "minutes",
      },
      { value: "t1Total", label: "Technical 1 Total", type: "score", max: 182 },
      { value: "t2Total", label: "Technical 2 Total", type: "score", max: 168 },
      ...TECH1_TOPICS.map((topic) => ({
        value: `t1:${topic.key}`,
        label: `Technical 1 · ${topic.short}`,
        type: "score",
        max: 14,
      })),
      ...TECH2_TOPICS.map((topic) => ({
        value: `t2:${topic.key}`,
        label: `Technical 2 · ${topic.short}`,
        type: "score",
        max: 14,
      })),
    ],
    [],
  );

  const selectedMetric =
    participantMetricOptions.find(
      (option) => option.value === participantMetric,
    ) || participantMetricOptions[0];
  const getParticipantMetricSortDir = useCallback(
    (value, isWeakView) => {
      const option = participantMetricOptions.find(
        (item) => item.value === value,
      );
      if (option?.type === "minutes") return isWeakView ? "desc" : "asc";
      return isWeakView ? "asc" : "desc";
    },
    [participantMetricOptions],
  );
  const hasParticipantMetric = participantMetric !== "none";
  const softSkillColumns = softSkillFilters.map((skill) => ({
    skill,
    metric: `soft:${skill}`,
    label: skill,
    type: "score5",
  }));
  const hasSoftSkillMetric = softSkillFilters.length > 0;
  const canShowCombinedFit =
    hasParticipantMetric &&
    hasSoftSkillMetric &&
    selectedMetric.type !== "minutes";

  const getSelectedSoftSkillAverage = useCallback(
    (participant) => {
      if (!softSkillFilters.length) return 0;

      const total = softSkillFilters.reduce(
        (sum, skill) => sum + (parseFloat(participant.ss[skill]) || 0),
        0,
      );
      return total / softSkillFilters.length;
    },
    [softSkillFilters],
  );

  const getCombinedFitScore = useCallback(
    (participant) => {
      if (!hasParticipantMetric || !hasSoftSkillMetric) return 0;
      if (participantMetric === "overallFit") {
        return getParticipantMetricValue(participant, participantMetric);
      }

      const subjectValue = getParticipantMetricValue(
        participant,
        participantMetric,
      );
      const subjectPct = selectedMetric.max
        ? (subjectValue / selectedMetric.max) * 100
        : selectedMetric.type === "percent"
          ? subjectValue
          : 0;
      const softPct = (getSelectedSoftSkillAverage(participant) / 5) * 100;

      return +(((subjectPct || 0) + softPct) / 2).toFixed(1);
    },
    [
      getSelectedSoftSkillAverage,
      hasParticipantMetric,
      hasSoftSkillMetric,
      participantMetric,
      selectedMetric,
    ],
  );

  const sortedTable = useMemo(() => {
    return [...filtered].sort((a, b) => {
      const va =
        sortField === "combinedFit"
          ? getCombinedFitScore(a)
          : sortField === "softGroup"
            ? getSelectedSoftSkillAverage(a)
            : getParticipantMetricValue(a, sortField);
      const vb =
        sortField === "combinedFit"
          ? getCombinedFitScore(b)
          : sortField === "softGroup"
            ? getSelectedSoftSkillAverage(b)
            : getParticipantMetricValue(b, sortField);
      let result;

      if (typeof va === "string") {
        result =
          sortDir === "asc" ? va.localeCompare(vb) : vb.localeCompare(va);
      } else {
        result = sortDir === "asc" ? va - vb : vb - va;
      }

      if (result !== 0) return result;

      if (
        hasParticipantMetric &&
        hasSoftSkillMetric &&
        sortField === participantMetric
      ) {
        return getSelectedSoftSkillAverage(b) - getSelectedSoftSkillAverage(a);
      }

      if (
        hasParticipantMetric &&
        hasSoftSkillMetric &&
        (sortField === "softGroup" || sortField.startsWith("soft:"))
      ) {
        return (
          getParticipantMetricValue(b, participantMetric) -
          getParticipantMetricValue(a, participantMetric)
        );
      }

      return 0;
    });
  }, [
    filtered,
    sortField,
    sortDir,
    hasParticipantMetric,
    hasSoftSkillMetric,
    participantMetric,
    getSelectedSoftSkillAverage,
    getCombinedFitScore,
  ]);

  const displayTable = useMemo(() => {
    if (activeTab !== "participants" || topperLimit === "all") {
      return sortedTable;
    }

    const [, limit = "0"] = topperLimit.split(":");
    return sortedTable.slice(0, Number(limit));
  }, [activeTab, sortedTable, topperLimit]);

  const pivotFactRows = useMemo(() => {
    const pivotToFunction = new Map();
    Object.entries(functionByPivot).forEach(([functionName, topicKeys]) => {
      topicKeys.forEach((topicKey) => {
        pivotToFunction.set(topicKey, functionName.replace(/\s+/g, " ").trim());
      });
    });

    return filtered.flatMap((participant) => {
      const base = {
        staffId: participant["Staff ID"],
        name: participant["Name"],
        position: participant["Position"],
        province: participant["Province"],
        cluster: participant["Cluster"],
        branchCategory: participant["Branch Category"],
        currentBranch: participant["Current Branch"],
        gender: participant["Gender"],
      };

      const buildRows = (attempt, source, topics) =>
        topics.map((topic) => {
          const score = parseFloat(source[topic.key]) || 0;
          return {
            ...base,
            attempt,
            pivot: topic.short,
            score,
            maxMarks: 14,
            percentage: +((score / 14) * 100).toFixed(2),
            functionName: pivotToFunction.get(topic.key) || "Unmapped",
          };
        });

      return [
        ...buildRows("Technical 1", participant.t1, TECH1_TOPICS),
        ...buildRows("Technical 2", participant.t2, TECH2_TOPICS),
      ];
    });
  }, [filtered, functionByPivot]);

  const participantTotalPages = Math.max(
    1,
    Math.ceil(displayTable.length / rowsPerPage),
  );
  const pivotTotalPages = Math.max(
    1,
    Math.ceil(pivotFactRows.length / rowsPerPage),
  );
  const totalPages =
    activeTab === "pivot" ? pivotTotalPages : participantTotalPages;
  const tableRows = displayTable.slice(
    (tablePage - 1) * rowsPerPage,
    tablePage * rowsPerPage,
  );
  const activeFilterCount =
    [
      filterProvince,
      filterPosition,
      filterGender,
      filterEducationStream,
      filterCluster,
      filterBranchCategory,
      filterServicePeriod,
    ].filter((value) => value !== "All").length + (searchName ? 1 : 0);
  const pivotTableRows = pivotFactRows.slice(
    (tablePage - 1) * rowsPerPage,
    tablePage * rowsPerPage,
  );

  const masterColumns = [
    { label: "Staff ID", field: "Staff ID" },
    { label: "Name", field: "Name" },
    { label: "Gender", field: "Gender" },
    { label: "Education", field: EDUCATION_STREAM_FIELD },
    { label: "Position", field: "Position" },
    { label: "Province", field: "Province" },
    { label: "Cluster", field: "Cluster" },
    { label: "Branch Category", field: "Branch Category" },
    { label: "Service Period", field: "Service Period" },
    { label: "Trainings", field: "No. of Training Received" },
    { label: "Tech 1", field: "t1Total" },
    { label: "Tech 2", field: "t2Total" },
    { label: "Technical Total", field: "technicalTotal" },
    { label: "Tech %", field: "techPct" },
    { label: "Time", field: "totalDurationMinutes" },
    ...SOFT_SKILLS.map((skill) => ({
      label: skill,
      field: `soft:${skill}`,
    })),
    { label: "Soft Avg", field: "softAvg" },
    { label: "Final Rating", field: "finalRating" },
    { label: "Potential Segment", field: "potentialSegment" },
    { label: "Training Insight", field: "trainingInsight" },
  ];

  const pivotColumns = [
    { label: "Staff ID", field: "staffId" },
    { label: "Name", field: "name" },
    { label: "Position", field: "position" },
    { label: "Province", field: "province" },
    { label: "Cluster", field: "cluster" },
    { label: "Branch Category", field: "branchCategory" },
    { label: "Current Branch", field: "currentBranch" },
    { label: "Gender", field: "gender" },
    { label: "Attempt", field: "attempt" },
    { label: "Pivot", field: "pivot" },
    { label: "Score", field: "score" },
    { label: "Max", field: "maxMarks" },
    { label: "Percentage", field: "percentage" },
    { label: "Function", field: "functionName" },
  ];

  const participantColumns = [
    { label: "Staff ID", field: "Staff ID" },
    { label: "Name", field: "Name" },
    { label: "Position", field: "Position" },
    { label: "Province", field: "Province" },
    { label: "Gender", field: "Gender" },
    { label: "Tech 1", field: "t1Total" },
    { label: "Tech 2", field: "t2Total" },
    { label: "Tech %", field: "techPct" },
    { label: "Time", field: "totalDurationMinutes" },
    ...(hasParticipantMetric
      ? [
          ...(canShowCombinedFit
            ? [{ label: "Subject + Skill Fit", field: "combinedFit" }]
            : []),
          { label: selectedMetric.label, field: participantMetric },
        ]
      : []),
    ...(hasSoftSkillMetric
      ? [
          {
            label: "Selected soft avg",
            field: "softGroup",
          },
          ...softSkillColumns.map((column) => ({
            label: column.label,
            field: column.metric,
          })),
        ]
      : []),
    { label: "Tech Rating", field: "techRating" },
    { label: "Soft Avg", field: "softAvg" },
    { label: "Soft Rating", field: "softRating" },
    { label: "Training Insight", field: "trainingInsight" },
  ];

  const provinces = useMemo(
    () =>
      parsed
        ? [
            "All",
            ...new Set(parsed.merged.map((p) => p["Province"]).filter(Boolean)),
          ]
        : [],
    [parsed],
  );
  const positions = useMemo(
    () =>
      parsed
        ? [
            "All",
            ...new Set(parsed.merged.map((p) => p["Position"]).filter(Boolean)),
          ]
        : [],
    [parsed],
  );
  const clusters = useMemo(
    () =>
      parsed
        ? [
            "All",
            ...new Set(parsed.merged.map((p) => p["Cluster"]).filter(Boolean)),
          ]
        : [],
    [parsed],
  );
  const educationStreams = useMemo(
    () =>
      parsed
        ? [
            "All",
            ...new Set(
              parsed.merged
                .map((p) => p[EDUCATION_STREAM_FIELD])
                .filter(Boolean),
            ),
          ]
        : [],
    [parsed],
  );
  const branchCategories = useMemo(
    () =>
      parsed
        ? [
            "All",
            ...new Set(
              parsed.merged.map((p) => p["Branch Category"]).filter(Boolean),
            ),
          ]
        : [],
    [parsed],
  );

  function toggleSort(field) {
    if (sortField === field) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortField(field);
      setSortDir(
        field === "Name" || field === "totalDurationMinutes" ? "asc" : "desc",
      );
    }
    setTablePage(1);
  }

  function handleParticipantMetricChange(value) {
    const isWeakView = topperLimit.startsWith("weak:");
    const metricOption = participantMetricOptions.find(
      (option) => option.value === value,
    );
    setParticipantMetric(value);
    if (value === "none") {
      if (softSkillFilters.length) {
        setSortField("softGroup");
        setSortDir(isWeakView ? "asc" : "desc");
      } else {
        setSortField(topperLimit === "all" ? "Name" : "techPct");
        setSortDir(topperLimit === "all" ? "asc" : isWeakView ? "asc" : "desc");
      }
    } else if (softSkillFilters.length && metricOption?.type !== "minutes") {
      setSortField("combinedFit");
      setSortDir(isWeakView ? "asc" : "desc");
    } else {
      setSortField(value);
      setSortDir(getParticipantMetricSortDir(value, isWeakView));
    }
    setTablePage(1);
  }

  function handleTopperLimitChange(value) {
    setTopperLimit(value);

    if (value === "all") {
      setTablePage(1);
      return;
    }

    const isWeakView = value.startsWith("weak:");
    if (
      participantMetric !== "none" &&
      softSkillFilters.length &&
      selectedMetric.type !== "minutes"
    ) {
      setSortField("combinedFit");
      setSortDir(isWeakView ? "asc" : "desc");
    } else if (participantMetric !== "none") {
      setSortField(participantMetric);
      setSortDir(getParticipantMetricSortDir(participantMetric, isWeakView));
    } else if (softSkillFilters.length) {
      setSortField("softGroup");
      setSortDir(isWeakView ? "asc" : "desc");
    } else {
      setSortField("techPct");
      setSortDir(isWeakView ? "asc" : "desc");
    }
    setTablePage(1);
  }

  function handleSoftSkillBestFilter(skill) {
    if (skill === "All") {
      setSoftSkillFilters([]);
      if (participantMetric === "none") {
        setSortField("Name");
        setSortDir("asc");
      } else {
        setSortField(participantMetric);
        setSortDir(getParticipantMetricSortDir(participantMetric, false));
      }
      setTablePage(1);
      return;
    }

    setSoftSkillFilters((current) => {
      const next = current.includes(skill)
        ? current.filter((item) => item !== skill)
        : [...current, skill];
      const isWeakView = topperLimit.startsWith("weak:");

      if (
        participantMetric !== "none" &&
        next.length &&
        selectedMetric.type !== "minutes"
      ) {
        setSortField("combinedFit");
        setSortDir(isWeakView ? "asc" : "desc");
      } else if (participantMetric !== "none") {
        setSortField(participantMetric);
        setSortDir(getParticipantMetricSortDir(participantMetric, isWeakView));
      } else {
        setSortField(
          next.length
            ? "softGroup"
            : topperLimit === "all"
              ? "Name"
              : "techPct",
        );
        setSortDir(
          next.length
            ? isWeakView
              ? "asc"
              : "desc"
            : topperLimit === "all"
              ? "asc"
              : isWeakView
                ? "asc"
                : "desc",
        );
      }

      return next;
    });

    setTablePage(1);
  }

  const SortIcon = ({ field }) =>
    sortField === field ? (
      sortDir === "asc" ? (
        <ChevronUp className="w-3 h-3 text-indigo-500" />
      ) : (
        <ChevronDown className="w-3 h-3 text-indigo-500" />
      )
    ) : (
      <ChevronUp className="w-3 h-3 opacity-30" />
    );

  function formatMasterTableCell(participant, field) {
    if (field === "Province") {
      return (participant[field] || "").replace(" Province", "");
    }
    if (field === "Service Period") {
      return `${Number(participant[field] || 0).toFixed(1)} yrs`;
    }
    if (field === "t1Total") return `${participant.t1Total} / 182`;
    if (field === "t2Total") return `${participant.t2Total} / 168`;
    if (field === "technicalTotal")
      return `${participant.technicalTotal} / 350`;
    if (field === "techPct") return `${participant.techPct.toFixed(1)}%`;
    if (field === "totalDurationMinutes")
      return `${formatMinutes(participant.totalDurationMinutes)} total`;
    if (field === "softAvg") return `${participant.softAvg.toFixed(2)} / 5`;
    if (field === "trainingInsight")
      return participant.trainingInsight?.label || "";
    if (field.startsWith("soft:")) {
      return (
        parseFloat(participant.ss[field.replace("soft:", "")]) || 0
      ).toFixed(1);
    }
    return participant[field] ?? "";
  }

  function formatPivotTableCell(row, field) {
    if (field === "province")
      return (row[field] || "").replace(" Province", "");
    if (field === "score") return Number(row[field] || 0).toFixed(1);
    if (field === "percentage") return `${Number(row[field] || 0).toFixed(1)}%`;
    return row[field] ?? "";
  }

  const dashboardInsights = useMemo(() => {
    if (!topicChart.length || !provinceChart.length || !positionChart.length)
      return null;

    return {
      weakestTopic: topicChart[0],
      strongestTopic: topicChart[topicChart.length - 1],
      weakestFunction: functionChart[0],
      topProvince: provinceChart.reduce((best, current) =>
        current.avgTech > best.avgTech ? current : best,
      ),
      strongestPosition: positionChart[0],
    };
  }, [topicChart, functionChart, provinceChart, positionChart]);

  if (loading)
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4">
        <RefreshCw className="w-10 h-10 text-indigo-500 animate-spin" />
        <p className="text-gray-500 text-sm">Loading TNA report data...</p>
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-screen-2xl mx-auto flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center">
            <BarChart2 className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">TNA Dashboard</h1>
            <p className="text-xs text-gray-500">
              Training Needs Assessment Report — Dec 2024
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <section className="dashboard-hero">
          {dashboardInsights && (
            <div className="hero-insights">
              <button
                type="button"
                className="insight-chip"
                onClick={() => setActiveTab("topics")}
              >
                <span>Weakest topic</span>
                <strong>{dashboardInsights.weakestTopic.topic}</strong>
                <small>{dashboardInsights.weakestTopic.pct}% avg</small>
              </button>
              <button
                type="button"
                className="insight-chip"
                onClick={() => setActiveTab("overview")}
              >
                <span>Highest-risk function</span>
                <strong>
                  {dashboardInsights.weakestFunction?.functionName}
                </strong>
                <small>{dashboardInsights.weakestFunction?.avgPct}% avg</small>
              </button>
              <button
                type="button"
                className="insight-chip"
                onClick={() => setActiveTab("participants")}
              >
                <span>Strongest role</span>
                <strong>{dashboardInsights.strongestPosition.position}</strong>
                <small>
                  {dashboardInsights.strongestPosition.avgTech}% avg
                </small>
              </button>
            </div>
          )}
        </section>

        {/* Filters */}
        <div className="bg-white rounded-2xl border border-gray-200 p-4">
          <div className="flex flex-wrap gap-3 items-center">
            <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
              <Filter className="w-4 h-4" /> Filters:
            </div>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search name, ID..."
                value={searchName}
                onChange={(e) => {
                  setSearchName(e.target.value);
                  setTablePage(1);
                }}
                className="pl-9 pr-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 w-44"
              />
            </div>
            <select
              value={filterProvince}
              onChange={(e) => {
                setFilterProvince(e.target.value);
                setTablePage(1);
              }}
              className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {provinces.map((p) => (
                <option key={p} value={p}>
                  {p === "All" ? "All Provinces" : p.replace(" Province", "")}
                </option>
              ))}
            </select>
            <select
              value={filterPosition}
              onChange={(e) => {
                setFilterPosition(e.target.value);
                setTablePage(1);
              }}
              className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {positions.map((p) => (
                <option key={p} value={p}>
                  {p === "All" ? "All Positions" : p}
                </option>
              ))}
            </select>
            <select
              value={filterGender}
              onChange={(e) => {
                setFilterGender(e.target.value);
                setTablePage(1);
              }}
              className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="All">All Genders</option>
              <option>Male</option>
              <option>Female</option>
            </select>
            <select
              value={filterEducationStream}
              onChange={(e) => {
                setFilterEducationStream(e.target.value);
                setTablePage(1);
              }}
              className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {educationStreams.map((stream) => (
                <option key={stream} value={stream}>
                  {stream === "All" ? "All Education Streams" : stream}
                </option>
              ))}
            </select>
            <select
              value={filterCluster}
              onChange={(e) => {
                setFilterCluster(e.target.value);
                setTablePage(1);
              }}
              className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {clusters.map((cluster) => (
                <option key={cluster} value={cluster}>
                  {cluster === "All" ? "All Clusters" : cluster}
                </option>
              ))}
            </select>
            <select
              value={filterBranchCategory}
              onChange={(e) => {
                setFilterBranchCategory(e.target.value);
                setTablePage(1);
              }}
              className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {branchCategories.map((category) => (
                <option key={category} value={category}>
                  {category === "All" ? "All Branch Categories" : category}
                </option>
              ))}
            </select>
            <select
              value={filterServicePeriod}
              onChange={(e) => {
                setFilterServicePeriod(e.target.value);
                setTablePage(1);
              }}
              className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {SERVICE_PERIOD_FILTERS.map((range) => (
                <option key={range.value} value={range.value}>
                  {range.label}
                </option>
              ))}
            </select>
            {(filterProvince !== "All" ||
              filterPosition !== "All" ||
              filterGender !== "All" ||
              filterEducationStream !== "All" ||
              filterCluster !== "All" ||
              filterBranchCategory !== "All" ||
              filterServicePeriod !== "All" ||
              searchName) && (
              <button
                onClick={() => {
                  setFilterProvince("All");
                  setFilterPosition("All");
                  setFilterGender("All");
                  setFilterEducationStream("All");
                  setFilterCluster("All");
                  setFilterBranchCategory("All");
                  setFilterServicePeriod("All");
                  setSearchName("");
                  setTablePage(1);
                }}
                className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1"
              >
                <X className="w-3 h-3" /> Clear
              </button>
            )}
            <span className="ml-auto text-xs text-gray-400">
              {filtered.length} of {parsed?.merged.length} participants
            </span>
          </div>
        </div>

        {/* KPI Cards */}
        {kpis && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {[
              {
                label: "Total Participants",
                value: kpis.total,
                icon: <Users className="w-5 h-5" />,
                color: "bg-indigo-50 text-indigo-600",
                sub: "filtered",
              },
              {
                label: "Avg Technical Score",
                value: `${kpis.avgTech.toFixed(1)}%`,
                icon: <BarChart2 className="w-5 h-5" />,
                color: "bg-blue-50 text-blue-600",
                sub: getRatingFromScale(
                  kpis.avgTech,
                  ratingScales.technical,
                  getTechRating,
                ),
              },
              {
                label: "Avg Soft Skill Score",
                value: `${kpis.avgSoft.toFixed(1)}%`,
                icon: <TrendingUp className="w-5 h-5" />,
                color: "bg-purple-50 text-purple-600",
                sub: getRatingFromScale(
                  kpis.avgSoft,
                  ratingScales.softSkill,
                  () => getSoftRating((kpis.avgSoft / 100) * 5),
                ),
              },
              {
                label: "Top Performers",
                value: kpis.topPerformers,
                icon: <Award className="w-5 h-5" />,
                color: "bg-green-50 text-green-600",
                sub: "≥70% tech score",
              },
              {
                label: "Needs Training",
                value: kpis.needsTraining,
                icon: <AlertCircle className="w-5 h-5" />,
                color: "bg-red-50 text-red-600",
                sub: "<60% tech score",
              },
            ].map((k, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border border-gray-200 p-4 flex flex-col gap-2"
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center ${k.color}`}
                >
                  {k.icon}
                </div>
                <div className="text-2xl font-bold text-gray-900">
                  {k.value}
                </div>
                <div className="text-xs font-medium text-gray-600">
                  {k.label}
                </div>
                <div className="text-xs text-gray-400">{k.sub}</div>
              </div>
            ))}
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-fit">
          {["overview", "topics", "participants", "master", "pivot"].map(
            (tab) => (
              <button
                key={tab}
                onClick={() => {
                  setActiveTab(tab);
                  setTablePage(1);
                }}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors capitalize ${activeTab === tab ? "bg-white text-indigo-600 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
              >
                {tab === "master"
                  ? "Master Table"
                  : tab === "pivot"
                    ? "Pivot Fact Table"
                    : tab}
              </button>
            ),
          )}
        </div>

        {/* Overview Tab */}
        {activeTab === "overview" && (
          <>
            <div className="strategic-guidelines bg-white rounded-2xl border border-gray-200 p-5">
              <div>
                <span className="eyebrow">Deputy CEO-HR view</span>
                <h3 className="font-semibold text-gray-800">
                  Strategic Guidelines for the HR Vertical
                </h3>
                <p className="text-xs text-gray-400">
                  Evidence-based actions from the filtered assessment data
                </p>
              </div>
              <div className="guideline-grid">
                {strategicGuidelines.map((guideline) => (
                  <article
                    key={guideline.title}
                    tabIndex={guideline.names?.length ? 0 : undefined}
                  >
                    <strong>{guideline.title}</strong>
                    <p>{guideline.text}</p>
                    {guideline.names?.length > 0 && (
                      <div className="guideline-tooltip" role="tooltip">
                        <b>{guideline.hoverTitle}</b>
                        <ul>
                          {guideline.names.slice(0, 8).map((name) => (
                            <li key={name}>{name}</li>
                          ))}
                        </ul>
                        {guideline.names.length > 8 && (
                          <span>+{guideline.names.length - 8} more</span>
                        )}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              <div className="bg-white rounded-2xl border border-gray-200 p-5">
                <h3 className="font-semibold text-gray-800 mb-4">
                  Technical Rating Distribution
                </h3>
                <RechartsPrimitive.ResponsiveContainer
                  width="100%"
                  height={220}
                >
                  <RechartsPrimitive.PieChart>
                    <RechartsPrimitive.Pie
                      data={ratingDist}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={90}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {ratingDist.map((entry, i) => (
                        <RechartsPrimitive.Cell key={i} fill={entry.color} />
                      ))}
                    </RechartsPrimitive.Pie>
                    <RechartsPrimitive.Legend
                      iconType="circle"
                      iconSize={8}
                      formatter={(v) => (
                        <span className="text-xs text-gray-600">{v}</span>
                      )}
                    />
                    <RechartsPrimitive.Tooltip />
                  </RechartsPrimitive.PieChart>
                </RechartsPrimitive.ResponsiveContainer>
              </div>

              <div className="bg-white rounded-2xl border border-gray-200 p-5">
                <h3 className="font-semibold text-gray-800 mb-4">
                  Participants by Province
                </h3>
                <RechartsPrimitive.ResponsiveContainer
                  width="100%"
                  height={220}
                >
                  <RechartsPrimitive.BarChart
                    data={provinceChart}
                    layout="vertical"
                    margin={{ left: 10, right: 20 }}
                  >
                    <RechartsPrimitive.CartesianGrid
                      strokeDasharray="3 3"
                      horizontal={false}
                    />
                    <RechartsPrimitive.XAxis
                      type="number"
                      tick={{ fontSize: 11 }}
                    />
                    <RechartsPrimitive.YAxis
                      type="category"
                      dataKey="province"
                      tick={{ fontSize: 10 }}
                      width={90}
                    />
                    <RechartsPrimitive.Bar
                      dataKey="count"
                      fill="#6366f1"
                      radius={[0, 4, 4, 0]}
                      name="Count"
                    />
                    <RechartsPrimitive.Tooltip />
                  </RechartsPrimitive.BarChart>
                </RechartsPrimitive.ResponsiveContainer>
              </div>

              <div className="bg-white rounded-2xl border border-gray-200 p-5">
                <h3 className="font-semibold text-gray-800 mb-4">
                  Avg Soft Skills (out of 5)
                </h3>
                <RechartsPrimitive.ResponsiveContainer
                  width="100%"
                  height={220}
                >
                  <RechartsPrimitive.BarChart
                    data={softSkillChart}
                    layout="vertical"
                    margin={{ left: 20, right: 34, top: 6, bottom: 6 }}
                  >
                    <RechartsPrimitive.CartesianGrid
                      strokeDasharray="3 3"
                      horizontal={false}
                    />
                    <RechartsPrimitive.XAxis
                      type="number"
                      domain={[0, 5]}
                      tick={{ fontSize: 10 }}
                    />
                    <RechartsPrimitive.YAxis
                      type="category"
                      dataKey="skill"
                      width={140}
                      tick={{ fontSize: 10 }}
                    />
                    <RechartsPrimitive.Bar
                      dataKey="avg"
                      name="Average"
                      fill="#1f5f4a"
                      radius={[0, 8, 8, 0]}
                      label={{
                        position: "right",
                        formatter: (value) => value.toFixed(2),
                        fontSize: 11,
                        fill: "#26352c",
                      }}
                    />
                    <RechartsPrimitive.ReferenceLine
                      x={3.5}
                      stroke="#f3b949"
                      strokeDasharray="4 4"
                      label={{
                        value: "Good 3.5",
                        position: "top",
                        fontSize: 10,
                        fill: "#8b6f3f",
                      }}
                    />
                    <RechartsPrimitive.Tooltip />
                  </RechartsPrimitive.BarChart>
                </RechartsPrimitive.ResponsiveContainer>
              </div>

              <div className="bg-white rounded-2xl border border-gray-200 p-5 lg:col-span-2 xl:col-span-3">
                <h3 className="font-semibold text-gray-800 mb-1">
                  Assessment Behaviour
                </h3>
                <p className="text-xs text-gray-400 mb-4">
                  Uses Duration, Correct, Incorrect, and Skipped Questions from
                  both technical exams
                </p>
                <div className="assessment-summary">
                  {assessmentBehaviorChart.map((exam) => (
                    <article key={exam.label}>
                      <span>{exam.label}</span>
                      <strong>{exam.accuracyPct}%</strong>
                      <small>
                        Accuracy · {exam.avgDuration} min avg ·{" "}
                        {exam.avgSkipped} skipped avg
                      </small>
                    </article>
                  ))}
                </div>
                <RechartsPrimitive.ResponsiveContainer
                  width="100%"
                  height={240}
                >
                  <RechartsPrimitive.BarChart
                    data={assessmentBehaviorChart}
                    margin={{ left: 0, right: 16, top: 12, bottom: 0 }}
                  >
                    <RechartsPrimitive.CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                    />
                    <RechartsPrimitive.XAxis
                      dataKey="label"
                      tick={{ fontSize: 11 }}
                    />
                    <RechartsPrimitive.YAxis
                      domain={[0, 100]}
                      tick={{ fontSize: 10 }}
                      unit="%"
                    />
                    <RechartsPrimitive.Legend
                      iconType="circle"
                      iconSize={8}
                      formatter={(value) => (
                        <span className="text-xs text-gray-600">{value}</span>
                      )}
                    />
                    <RechartsPrimitive.Bar
                      dataKey="accuracyPct"
                      name="Accuracy"
                      fill="#1f5f4a"
                      radius={[8, 8, 0, 0]}
                    />
                    <RechartsPrimitive.Bar
                      dataKey="timeUsedPct"
                      name="Time Used"
                      fill="#407b91"
                      radius={[8, 8, 0, 0]}
                    />
                    <RechartsPrimitive.Bar
                      dataKey="skippedPct"
                      name="Skipped"
                      fill="#d96c4f"
                      radius={[8, 8, 0, 0]}
                    />
                    <RechartsPrimitive.Tooltip />
                  </RechartsPrimitive.BarChart>
                </RechartsPrimitive.ResponsiveContainer>
              </div>

              <div className="bg-white rounded-2xl border border-gray-200 p-5 lg:col-span-2 xl:col-span-3">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div>
                    <h3 className="font-semibold text-gray-800 mb-1">
                      Fastest Finishers with Marks
                    </h3>
                    <p className="text-xs text-gray-400">
                      Ranked by lowest combined Technical 1 + Technical 2
                      duration, with higher marks used as the tie-breaker
                    </p>
                  </div>
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-blue-50 text-blue-600">
                    <Timer className="w-5 h-5" />
                  </div>
                </div>
                <div className="fastest-leader-grid">
                  {fastestFinishers.map((participant, index) => (
                    <article key={participant.staffId || participant.Name}>
                      <div className="leader-row">
                        <span>{index + 1}</span>
                        <div>
                          <strong>{participant.Name}</strong>
                          <small>
                            {participant.Position} ·{" "}
                            {(participant.Province || "Unknown").replace(
                              " Province",
                              "",
                            )}
                          </small>
                        </div>
                        <b>{formatMinutes(participant.totalDurationMinutes)}</b>
                      </div>
                      <div className="fastest-marks">
                        <span>{participant.technicalTotal} / 350</span>
                        <strong>{participant.techPct.toFixed(1)}%</strong>
                      </div>
                    </article>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-200 p-5 lg:col-span-2 xl:col-span-3">
                <h3 className="font-semibold text-gray-800 mb-1">
                  Best Performers by Soft Skill
                </h3>
                <p className="text-xs text-gray-400 mb-4">
                  Top 3 participants per soft-skill dimension, tie-broken by
                  technical score
                </p>
                <div className="soft-leader-grid">
                  {softSkillLeaders.map(({ skill, leaders }) => (
                    <article key={skill}>
                      <h4>{skill}</h4>
                      {leaders.map((leader, index) => (
                        <div
                          className="leader-row"
                          key={`${skill}-${leader.name}`}
                        >
                          <span>{index + 1}</span>
                          <div>
                            <strong>{leader.name}</strong>
                            <small>
                              {leader.position} · {leader.province || "Unknown"}
                            </small>
                          </div>
                          <b>{leader.score.toFixed(1)}</b>
                        </div>
                      ))}
                    </article>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-200 p-5 lg:col-span-2 xl:col-span-3">
                <h3 className="font-semibold text-gray-800 mb-4">
                  Avg Technical Score by Position
                </h3>
                <RechartsPrimitive.ResponsiveContainer
                  width="100%"
                  height={220}
                >
                  <RechartsPrimitive.BarChart
                    data={positionChart}
                    margin={{ left: 0, right: 20, bottom: 30 }}
                  >
                    <RechartsPrimitive.CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                    />
                    <RechartsPrimitive.XAxis
                      dataKey="position"
                      tick={{ fontSize: 10 }}
                      angle={-20}
                      textAnchor="end"
                      interval={0}
                    />
                    <RechartsPrimitive.YAxis
                      domain={[0, 100]}
                      tick={{ fontSize: 11 }}
                      unit="%"
                    />
                    <RechartsPrimitive.Bar
                      dataKey="avgTech"
                      name="Avg Tech %"
                      radius={[4, 4, 0, 0]}
                    >
                      {positionChart.map((_, i) => (
                        <RechartsPrimitive.Cell
                          key={i}
                          fill={COLORS[i % COLORS.length]}
                        />
                      ))}
                    </RechartsPrimitive.Bar>
                    <RechartsPrimitive.Tooltip />
                  </RechartsPrimitive.BarChart>
                </RechartsPrimitive.ResponsiveContainer>
              </div>

              <div className="bg-white rounded-2xl border border-gray-200 p-5 lg:col-span-2">
                <h3 className="font-semibold text-gray-800 mb-1">
                  Function-wise Capability
                </h3>
                <p className="text-xs text-gray-400 mb-4">
                  Aggregated from the Function sheet mapping across all 25
                  pivots
                </p>
                <RechartsPrimitive.ResponsiveContainer
                  width="100%"
                  height={260}
                >
                  <RechartsPrimitive.BarChart
                    data={functionChart}
                    layout="vertical"
                    margin={{ left: 18, right: 36, top: 6, bottom: 6 }}
                  >
                    <RechartsPrimitive.CartesianGrid
                      strokeDasharray="3 3"
                      horizontal={false}
                    />
                    <RechartsPrimitive.XAxis
                      type="number"
                      domain={[0, 100]}
                      tick={{ fontSize: 10 }}
                      unit="%"
                    />
                    <RechartsPrimitive.YAxis
                      type="category"
                      dataKey="functionName"
                      width={190}
                      tick={{ fontSize: 10 }}
                    />
                    <RechartsPrimitive.Bar
                      dataKey="avgPct"
                      name="Avg Score"
                      radius={[0, 8, 8, 0]}
                    >
                      {functionChart.map((entry, i) => (
                        <RechartsPrimitive.Cell
                          key={entry.functionName}
                          fill={
                            i === 0
                              ? "#d96c4f"
                              : entry.avgPct >= 75
                                ? "#1f5f4a"
                                : "#407b91"
                          }
                        />
                      ))}
                    </RechartsPrimitive.Bar>
                    <RechartsPrimitive.ReferenceLine
                      x={60}
                      stroke="#d96c4f"
                      strokeDasharray="4 4"
                      label={{
                        value: "Risk line 60%",
                        position: "top",
                        fontSize: 10,
                        fill: "#b34533",
                      }}
                    />
                    <RechartsPrimitive.Tooltip />
                  </RechartsPrimitive.BarChart>
                </RechartsPrimitive.ResponsiveContainer>
              </div>

              <div className="bg-white rounded-2xl border border-gray-200 p-5 lg:col-span-2 xl:col-span-1">
                <h3 className="font-semibold text-gray-800 mb-4">
                  Gender Distribution
                </h3>
                {(() => {
                  const gMap = {};
                  filtered.forEach((p) => {
                    const g = p["Gender"] || "Unknown";
                    gMap[g] = (gMap[g] || 0) + 1;
                  });
                  const gData = Object.entries(gMap).map(([name, value]) => ({
                    name,
                    value,
                  }));
                  return (
                    <RechartsPrimitive.ResponsiveContainer
                      width="100%"
                      height={220}
                    >
                      <RechartsPrimitive.PieChart>
                        <RechartsPrimitive.Pie
                          data={gData}
                          cx="50%"
                          cy="50%"
                          outerRadius={90}
                          dataKey="value"
                          label={({ name, percent }) =>
                            `${name} ${(percent * 100).toFixed(0)}%`
                          }
                          labelLine={false}
                        >
                          {gData.map((_, i) => (
                            <RechartsPrimitive.Cell
                              key={i}
                              fill={["#ae208d", "#2320d4"][i % 2]}
                            />
                          ))}
                        </RechartsPrimitive.Pie>
                        <RechartsPrimitive.Tooltip />
                      </RechartsPrimitive.PieChart>
                    </RechartsPrimitive.ResponsiveContainer>
                  );
                })()}
              </div>
            </div>
          </>
        )}

        {/* Topics Tab */}
        {activeTab === "topics" && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-gray-200 p-5">
              <h3 className="font-semibold text-gray-800 mb-1">
                Topic-wise Average Score (% of 14M)
              </h3>
              <p className="text-xs text-gray-400 mb-4">
                Sorted lowest → highest — identify training gaps
              </p>
              <RechartsPrimitive.ResponsiveContainer width="100%" height={420}>
                <RechartsPrimitive.BarChart
                  data={topicChart}
                  layout="vertical"
                  margin={{ left: 10, right: 40 }}
                >
                  <RechartsPrimitive.CartesianGrid
                    strokeDasharray="3 3"
                    horizontal={false}
                  />
                  <RechartsPrimitive.XAxis
                    type="number"
                    domain={[0, 100]}
                    tick={{ fontSize: 11 }}
                    unit="%"
                  />
                  <RechartsPrimitive.YAxis
                    type="category"
                    dataKey="topic"
                    tick={{ fontSize: 10 }}
                    width={130}
                  />
                  <RechartsPrimitive.Bar
                    dataKey="pct"
                    name="Score %"
                    radius={[0, 4, 4, 0]}
                  >
                    {topicChart.map((entry, i) => (
                      <RechartsPrimitive.Cell
                        key={i}
                        fill={
                          entry.pct < 60
                            ? "#ef4444"
                            : entry.pct < 75
                              ? "#f59e0b"
                              : "#22c55e"
                        }
                      />
                    ))}
                  </RechartsPrimitive.Bar>
                  <RechartsPrimitive.ReferenceLine
                    x={60}
                    stroke="#ef4444"
                    strokeDasharray="4 4"
                    label={{
                      value: "60%",
                      position: "top",
                      fontSize: 10,
                      fill: "#ef4444",
                    }}
                  />
                  <RechartsPrimitive.ReferenceLine
                    x={75}
                    stroke="#22c55e"
                    strokeDasharray="4 4"
                    label={{
                      value: "75%",
                      position: "top",
                      fontSize: 10,
                      fill: "#22c55e",
                    }}
                  />
                  <RechartsPrimitive.Tooltip />
                </RechartsPrimitive.BarChart>
              </RechartsPrimitive.ResponsiveContainer>
              <div className="flex gap-4 mt-3 text-xs">
                <span className="flex items-center gap-1">
                  <span className="w-3 h-3 rounded-sm bg-red-500 inline-block" />{" "}
                  Below 60% (Needs Training)
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-3 h-3 rounded-sm bg-amber-500 inline-block" />{" "}
                  60–75% (Average)
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-3 h-3 rounded-sm bg-green-500 inline-block" />{" "}
                  Above 75% (Good)
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {[
                {
                  title: "Technical 1 — Credit & Risk Topics",
                  topics: TECH1_TOPICS,
                  src: "t1",
                },
                {
                  title: "Technical 2 — Deposits & Ancillary Topics",
                  topics: TECH2_TOPICS,
                  src: "t2",
                },
              ].map(({ title, topics, src }) => {
                const chartData = topics.map((t) => {
                  let sum = 0,
                    cnt = 0;
                  filtered.forEach((p) => {
                    const v = parseFloat(p[src][t.key]);
                    if (!isNaN(v)) {
                      sum += v;
                      cnt++;
                    }
                  });
                  return {
                    topic: t.short,
                    avg: cnt > 0 ? +(sum / cnt).toFixed(2) : 0,
                  };
                });
                return (
                  <div
                    key={title}
                    className="bg-white rounded-2xl border border-gray-200 p-5"
                  >
                    <h3 className="font-semibold text-gray-800 mb-4 text-sm">
                      {title}
                    </h3>
                    <RechartsPrimitive.ResponsiveContainer
                      width="100%"
                      height={380}
                    >
                      <RechartsPrimitive.BarChart
                        data={chartData}
                        margin={{ left: 0, right: 12, top: 10, bottom: 130 }}
                      >
                        <RechartsPrimitive.CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                        />
                        <RechartsPrimitive.XAxis
                          dataKey="topic"
                          tick={{ fontSize: 9 }}
                          angle={-45}
                          textAnchor="end"
                          interval={0}
                          height={120}
                        />
                        <RechartsPrimitive.YAxis
                          domain={[0, 14]}
                          tick={{ fontSize: 10 }}
                        />
                        <RechartsPrimitive.Bar
                          dataKey="avg"
                          name="Avg Score"
                          fill="#6366f1"
                          radius={[4, 4, 0, 0]}
                        />
                        <RechartsPrimitive.ReferenceLine
                          y={8.4}
                          stroke="#ef4444"
                          strokeDasharray="4 4"
                          label={{
                            value: "60%",
                            position: "right",
                            fontSize: 9,
                            fill: "#ef4444",
                          }}
                        />
                        <RechartsPrimitive.Tooltip />
                      </RechartsPrimitive.BarChart>
                    </RechartsPrimitive.ResponsiveContainer>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Participants Tab */}
        {activeTab === "participants" && (
          <div className="participant-table-card bg-white rounded-2xl border border-gray-200 overflow-hidden">
            <div className="participant-table-head">
              <div>
                <h3 className="font-semibold text-gray-800">
                  Participant Details
                </h3>
                <p className="text-xs text-gray-400">
                  Showing {displayTable.length} of {filtered.length} filtered
                  records
                  {topperLimit !== "all" &&
                    filtered.length < Number(topperLimit.split(":")[1] || 0) &&
                    activeFilterCount > 0 &&
                    ` · only ${filtered.length} match the active filters`}
                </p>
              </div>
              <div className="participant-controls">
                <label className="control-search">
                  <span>Search table</span>
                  <div className="participant-search">
                    <Search className="w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search name or Staff ID..."
                      value={searchName}
                      onChange={(e) => {
                        setSearchName(e.target.value);
                        setTablePage(1);
                      }}
                      className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </label>
                <label className="control-show">
                  <span>Rows per page</span>
                  <select
                    value={rowsPerPage}
                    onChange={(e) => {
                      setRowsPerPage(Number(e.target.value));
                      setTablePage(1);
                    }}
                    className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="50">50</option>
                    <option value="100">100</option>
                    <option value="140">140</option>
                  </select>
                </label>
                <label className="control-topper">
                  <span>Performance view</span>
                  <select
                    value={topperLimit}
                    onChange={(e) => handleTopperLimitChange(e.target.value)}
                    className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="top:3">Top 3</option>
                    <option value="top:10">Top 10</option>
                    <option value="top:25">Top 25</option>
                    <option value="weak:3">Bottom 3</option>
                    <option value="weak:10">Bottom 10</option>
                    <option value="weak:25">Bottom 25</option>
                    <option value="all">All</option>
                  </select>
                </label>
                <label className="control-soft">
                  <span>Best soft skill</span>
                  <div className="soft-skill-filter">
                    <button
                      type="button"
                      className={!hasSoftSkillMetric ? "active" : ""}
                      onClick={() => handleSoftSkillBestFilter("All")}
                    >
                      None
                    </button>
                    {SOFT_SKILLS.map((skill) => (
                      <button
                        type="button"
                        key={skill}
                        className={
                          softSkillFilters.includes(skill) ? "active" : ""
                        }
                        onClick={() => handleSoftSkillBestFilter(skill)}
                      >
                        {skill}
                      </button>
                    ))}
                  </div>
                </label>
                <label className="control-subject">
                  <span>Rank by subject</span>
                  <select
                    value={participantMetric}
                    onChange={(e) => {
                      handleParticipantMetricChange(e.target.value);
                    }}
                    className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {participantMetricOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    {[...participantColumns].map((col) => (
                      <th
                        key={col.field}
                        onClick={() => toggleSort(col.field)}
                        className="px-4 py-3 text-left text-xs font-semibold text-gray-600 cursor-pointer hover:bg-gray-100 whitespace-nowrap select-none"
                      >
                        <div className="flex items-center gap-1">
                          {col.label}
                          <SortIcon field={col.field} />
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {tableRows.map((p, i) => (
                    <tr
                      key={i}
                      onClick={() => setSelectedParticipant(p)}
                      className="hover:bg-gray-50 transition-colors"
                      title="Click to inspect participant"
                    >
                      <td className="px-4 py-3 text-gray-700 font-mono whitespace-nowrap">
                        {p["Staff ID"]}
                      </td>
                      <td className="px-4 py-3 font-medium text-gray-900 whitespace-nowrap">
                        {p["Name"]}
                      </td>
                      <td className="px-4 py-3 text-gray-600 whitespace-nowrap text-xs">
                        {p["Position"]}
                      </td>
                      <td className="px-4 py-3 text-gray-600 whitespace-nowrap text-xs">
                        {(p["Province"] || "").replace(" Province", "")}
                      </td>
                      <td className="px-4 py-3 text-gray-600">{p["Gender"]}</td>
                      <td className="px-4 py-3 text-gray-700 font-mono">
                        {p.t1Total} / 182
                      </td>
                      <td className="px-4 py-3 text-gray-700 font-mono">
                        {p.t2Total} / 168
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-gray-200 rounded-full h-1.5">
                            <div
                              className="h-1.5 rounded-full"
                              style={{
                                width: `${Math.min(p.techPct, 100)}%`,
                                backgroundColor: RATING_COLORS[p.techRating],
                              }}
                            />
                          </div>
                          <span className="text-xs font-mono text-gray-700">
                            {p.techPct.toFixed(1)}%
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-700 font-mono">
                        {formatMinutes(p.totalDurationMinutes)}
                      </td>
                      {hasParticipantMetric && (
                        <>
                          {canShowCombinedFit && (
                            <td className="px-4 py-3 text-gray-700 font-mono selected-score">
                              {getCombinedFitScore(p).toFixed(1)}%
                            </td>
                          )}
                          <td className="px-4 py-3 text-gray-700 font-mono selected-score">
                            {formatParticipantMetric(
                              getParticipantMetricValue(p, participantMetric),
                              selectedMetric,
                            )}
                          </td>
                        </>
                      )}
                      {hasSoftSkillMetric && (
                        <td className="px-4 py-3 text-gray-700 font-mono selected-score">
                          {formatParticipantMetric(
                            getSelectedSoftSkillAverage(p),
                            {
                              type: "score5",
                            },
                          )}
                        </td>
                      )}
                      {softSkillColumns.map((column) => (
                        <td
                          key={column.metric}
                          className="px-4 py-3 text-gray-700 font-mono selected-score"
                        >
                          {formatParticipantMetric(
                            getParticipantMetricValue(p, column.metric),
                            column,
                          )}
                        </td>
                      ))}
                      <td className="px-4 py-3">
                        <RatingBadge rating={p.techRating} />
                      </td>
                      <td className="px-4 py-3 text-gray-700 font-mono">
                        {p.softAvg.toFixed(2)} / 5
                      </td>
                      <td className="px-4 py-3">
                        <RatingBadge rating={p.softRating} type="soft" />
                      </td>
                      <td className="px-4 py-3">
                        <TrainingInsightBadge insight={p.trainingInsight} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {totalPages > 1 && (
              <div className="p-4 border-t border-gray-100 flex items-center justify-between">
                <span className="text-xs text-gray-400">
                  Page {tablePage} of {totalPages}
                </span>
                <div className="flex gap-2">
                  <button
                    disabled={tablePage === 1}
                    onClick={() => setTablePage((p) => p - 1)}
                    className="px-3 py-1 text-xs border border-gray-300 rounded-lg disabled:opacity-40 hover:bg-gray-50"
                  >
                    Prev
                  </button>
                  <button
                    disabled={tablePage === totalPages}
                    onClick={() => setTablePage((p) => p + 1)}
                    className="px-3 py-1 text-xs border border-gray-300 rounded-lg disabled:opacity-40 hover:bg-gray-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Master Table Tab */}
        {activeTab === "master" && (
          <div className="participant-table-card bg-white rounded-2xl border border-gray-200 overflow-hidden">
            <div className="participant-table-head master-table-head">
              <div>
                <h3 className="font-semibold text-gray-800">
                  Staff ID Master Table
                </h3>
                <p className="text-xs text-gray-400">
                  One row per Staff ID · {filtered.length} filtered master
                  records
                </p>
              </div>
              <div className="master-table-note">
                <strong>Joined sources</strong>
                <span>
                  Demography + Technical 1 + Technical 2 + Soft Skill, with
                  calculated totals and ratings.
                </span>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    {masterColumns.map((col) => (
                      <th
                        key={col.field}
                        onClick={() => toggleSort(col.field)}
                        className="px-4 py-3 text-left text-xs font-semibold text-gray-600 cursor-pointer hover:bg-gray-100 whitespace-nowrap select-none"
                      >
                        <div className="flex items-center gap-1">
                          {col.label}
                          <SortIcon field={col.field} />
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {tableRows.map((p, i) => (
                    <tr
                      key={i}
                      onClick={() => setSelectedParticipant(p)}
                      className="hover:bg-gray-50 transition-colors"
                      title="Click to inspect full master profile"
                    >
                      {masterColumns.map((col) => (
                        <td
                          key={col.field}
                          className={`px-4 py-3 whitespace-nowrap ${
                            col.field === "Name"
                              ? "font-medium text-gray-900"
                              : col.field === "finalRating" ||
                                  col.field === "potentialSegment"
                                ? "text-gray-700 text-xs font-semibold"
                                : col.field.startsWith("soft:") ||
                                    [
                                      "Staff ID",
                                      "Service Period",
                                      "No. of Training Received",
                                      "t1Total",
                                      "t2Total",
                                      "technicalTotal",
                                      "techPct",
                                      "softAvg",
                                    ].includes(col.field)
                                  ? "text-gray-700 font-mono"
                                  : "text-gray-600 text-xs"
                          }`}
                        >
                          {formatMasterTableCell(p, col.field)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {totalPages > 1 && (
              <div className="p-4 border-t border-gray-100 flex items-center justify-between">
                <span className="text-xs text-gray-400">
                  Page {tablePage} of {totalPages}
                </span>
                <div className="flex gap-2">
                  <button
                    disabled={tablePage === 1}
                    onClick={() => setTablePage((p) => p - 1)}
                    className="px-3 py-1 text-xs border border-gray-300 rounded-lg disabled:opacity-40 hover:bg-gray-50"
                  >
                    Prev
                  </button>
                  <button
                    disabled={tablePage === totalPages}
                    onClick={() => setTablePage((p) => p + 1)}
                    className="px-3 py-1 text-xs border border-gray-300 rounded-lg disabled:opacity-40 hover:bg-gray-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Pivot Fact Table Tab */}
        {activeTab === "pivot" && (
          <div className="participant-table-card bg-white rounded-2xl border border-gray-200 overflow-hidden">
            <div className="participant-table-head master-table-head">
              <div>
                <h3 className="font-semibold text-gray-800">
                  Pivot-Level Fact Table
                </h3>
                <p className="text-xs text-gray-400">
                  One row per employee x competency pivot ·{" "}
                  {pivotFactRows.length} filtered fact rows
                </p>
              </div>
              <div className="master-table-note">
                <strong>Required Output 2</strong>
                <span>
                  Supports top weak pivots, strong pivots, function risk,
                  heatmaps, and branch-level analysis.
                </span>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    {pivotColumns.map((col) => (
                      <th
                        key={col.field}
                        className="px-4 py-3 text-left text-xs font-semibold text-gray-600 whitespace-nowrap"
                      >
                        {col.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {pivotTableRows.map((row, i) => (
                    <tr key={`${row.staffId}-${row.attempt}-${row.pivot}-${i}`}>
                      {pivotColumns.map((col) => (
                        <td
                          key={col.field}
                          className={`px-4 py-3 whitespace-nowrap ${
                            col.field === "pivot" ||
                            col.field === "functionName"
                              ? "text-gray-800 text-xs font-medium"
                              : [
                                    "staffId",
                                    "score",
                                    "maxMarks",
                                    "percentage",
                                  ].includes(col.field)
                                ? "text-gray-700 font-mono"
                                : "text-gray-600 text-xs"
                          }`}
                        >
                          {formatPivotTableCell(row, col.field)}
                        </td>
                      ))}
                    </tr>
                  ))}
                  {!pivotFactRows.length && (
                    <tr>
                      <td
                        colSpan={pivotColumns.length}
                        className="px-4 py-8 text-center text-sm text-gray-400"
                      >
                        No pivot fact rows match the current filters. Clear
                        filters to show all 2,825 rows.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            {totalPages > 1 && (
              <div className="p-4 border-t border-gray-100 flex items-center justify-between">
                <span className="text-xs text-gray-400">
                  Page {tablePage} of {totalPages}
                </span>
                <div className="flex gap-2">
                  <button
                    disabled={tablePage === 1}
                    onClick={() => setTablePage((p) => p - 1)}
                    className="px-3 py-1 text-xs border border-gray-300 rounded-lg disabled:opacity-40 hover:bg-gray-50"
                  >
                    Prev
                  </button>
                  <button
                    disabled={tablePage === totalPages}
                    onClick={() => setTablePage((p) => p + 1)}
                    className="px-3 py-1 text-xs border border-gray-300 rounded-lg disabled:opacity-40 hover:bg-gray-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {selectedParticipant && (
        <div
          className="participant-overlay"
          onClick={() => setSelectedParticipant(null)}
        >
          <aside
            className="participant-panel"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="panel-close"
              onClick={() => setSelectedParticipant(null)}
              aria-label="Close participant details"
            >
              <X className="w-4 h-4" />
            </button>
            <span className="eyebrow">Participant profile</span>
            <h2>{selectedParticipant["Name"]}</h2>
            <p>
              Staff ID {selectedParticipant["Staff ID"]} ·{" "}
              {selectedParticipant["Position"]} ·{" "}
              {(selectedParticipant["Province"] || "").replace(" Province", "")}
            </p>
            <div className="profile-grid">
              <div>
                <span>Technical score</span>
                <strong>{selectedParticipant.techPct.toFixed(1)}%</strong>
                <RatingBadge rating={selectedParticipant.techRating} />
              </div>
              <div>
                <span>Soft skill avg</span>
                <strong>{selectedParticipant.softAvg.toFixed(2)} / 5</strong>
                <RatingBadge
                  rating={selectedParticipant.softRating}
                  type="soft"
                />
              </div>
              <div>
                <span>Technical 1</span>
                <strong>{selectedParticipant.t1Total} / 182</strong>
              </div>
              <div>
                <span>Technical 2</span>
                <strong>{selectedParticipant.t2Total} / 168</strong>
              </div>
              <div>
                <span>Total time</span>
                <strong>
                  {formatMinutes(selectedParticipant.totalDurationMinutes)}
                </strong>
              </div>
            </div>
            <div className="skill-list">
              <h3>Soft skill breakdown</h3>
              {SOFT_SKILLS.map((skill) => {
                const value = parseFloat(selectedParticipant.ss[skill]) || 0;
                return (
                  <div className="skill-row" key={skill}>
                    <span>{skill}</span>
                    <div>
                      <i style={{ width: `${(value / 5) * 100}%` }} />
                    </div>
                    <strong>{value.toFixed(1)}</strong>
                  </div>
                );
              })}
            </div>
            <div className="profile-full-data">
              <ProfileInfoSection
                title="Demography"
                entries={getDemographyEntries(selectedParticipant)}
              />
              <ProfileInfoSection
                title="Technical 1"
                entries={getSourceEntries(selectedParticipant.t1)}
              />
              <ProfileInfoSection
                title="Technical 2"
                entries={getSourceEntries(selectedParticipant.t2)}
              />
              <ProfileInfoSection
                title="Soft Skill"
                entries={getSourceEntries(selectedParticipant.ss)}
              />
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
