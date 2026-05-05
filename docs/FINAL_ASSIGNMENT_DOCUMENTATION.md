# Final Assignment Documentation: TNA HR Dashboard

## 1. Project Title

**Training Needs Assessment Dashboard for Strategic HR Decision-Making**

This project converts the Sample TNA Report data into an interactive HR analytics dashboard. The dashboard helps management understand employee competency levels, identify technical and behavioural gaps, and decide training priorities using evidence from the assessment data.

---

## 2. Dashboard Link / Running Method

To run the dashboard locally:

```bash
npm install
npm run dev
```

Then open the local Vite URL shown in the terminal, usually:

```text
http://localhost:5173/
```

To create a production build:

```bash
npm run build
```

To preview the production build:

```bash
npm run preview
```

---

## 3. Source Data Used

The dashboard uses this JSON file:

```text
src/json/Sample TNA Report.json
```

Main sections used from the report:

| Section | Purpose |
|---|---|
| Demography | Base employee profile data such as Staff ID, name, position, gender, province, cluster, branch category, service period, and training count. |
| Technical 1 | First technical assessment, with 13 topics and total score out of 182. |
| Technical 2 | Second technical assessment, with 12 topics and total score out of 168. |
| Soft Skill | Behavioural scores for Leadership, Communication, Relationship Management, Decision Making, and Business Mindset. |
| Function | Mapping of detailed technical topics into broader business capability functions. |
| Rating | Rating scale used to classify technical and soft-skill performance. |

---

## 4. What We Built

We built a React + Vite dashboard using:

| Tool / Library | Use |
|---|---|
| React | Dashboard UI and state management. |
| Vite | Fast local development and production build. |
| Recharts | Pie charts, bar charts, and visual analytics. |
| Lucide React | Icons for dashboard UI. |
| JSON data | Local data source for all dashboard calculations. |

Main source file:

```text
src/App.jsx
```

Main styling file:

```text
src/App.css
```

---

## 5. Data Preparation Process

A master participant table is created inside the dashboard.

The process is:

1. Use `Demography` as the base table because it contains the employee profile and Staff ID.
2. Join `Technical 1` using Demography `Staff ID` and Technical 1 `ID`.
3. Join `Technical 2` using Demography `Staff ID` and Technical 2 `ID`.
4. Join `Soft Skill` using `Name`, because the soft skill sheet does not contain Staff ID.
5. Calculate total technical score, technical percentage, soft skill average, soft skill percentage, and ratings.

Final participant record contains:

| Data Type | Examples |
|---|---|
| Demographic data | Name, Staff ID, Gender, Position, Province, Cluster, Branch Category. |
| Technical scores | Technical 1 total, Technical 2 total, topic scores, combined technical percentage. |
| Soft skill scores | Leadership, Communication, Relationship Management, Decision Making, Business Mindset. |
| Derived metrics | Technical rating, soft skill rating, top performer status, training need status. |

In addition to the participant-level master view, a pivot-level analytical fact table was also created because the assignment brief expects both views.

Generated file:

```text
docs/pivot_level_fact_table.csv
```

---

## 6. Main Calculations

### Technical 1 Total

Technical 1 has 13 topics. Each topic is scored out of 14.

```text
13 topics x 14 marks = 182 marks
```

### Technical 2 Total

Technical 2 has 12 topics. Each topic is scored out of 14.

```text
12 topics x 14 marks = 168 marks
```

### Combined Technical Percentage

```text
Technical Percentage = (Technical 1 Total + Technical 2 Total) / 350 x 100
```

Where:

```text
Technical 1 maximum = 182
Technical 2 maximum = 168
Total maximum = 350
```

### Soft Skill Average

The dashboard uses five soft-skill dimensions:

- Leadership
- Communication
- Relationship Management
- Decision Making
- Business Mindset

Formula:

```text
Soft Skill Average = Sum of all 5 soft skill scores / 5
```

### Soft Skill Percentage

```text
Soft Skill Percentage = Soft Skill Average / 5 x 100
```

---

## 7. Dashboard Filters

The top filter bar is global. It applies to the filtered participant list used by the dashboard.

| Filter | Field Used | Applies To |
|---|---|---|
| Search name / ID | Name, Staff ID, staffId, Email Address | KPI cards, Overview, Topics, Participants table, Master table. |
| Province | Province | KPI cards, Overview, Topics, Participants table, Master table. |
| Position | Position | KPI cards, Overview, Topics, Participants table, Master table. |
| Gender | Gender | KPI cards, Overview, Topics, Participants table, Master table. |
| Education Stream | Education Stream field | KPI cards, Overview, Topics, Participants table, Master table. |
| Cluster | Cluster | KPI cards, Overview, Topics, Participants table, Master table. |
| Branch Category | Branch Category | KPI cards, Overview, Topics, Participants table, Master table. |

Important note:

Some charts may look like they only show one category after filtering. For example, if the dashboard is filtered by `Gender = Male`, then the Gender Distribution chart will show only Male because the data has already been filtered.

---

## 8. KPI Cards

The KPI cards give a quick management summary.

| KPI | Meaning |
|---|---|
| Total Participants | Number of participants after filters are applied. |
| Avg Technical Score | Average combined technical score percentage. |
| Avg Soft Skill Score | Average soft skill score percentage. |
| Top Performers | Participants with technical score of 70% or above. |
| Needs Training | Participants with technical score below 60%. |

Screenshot placeholder:

![KPI Cards](screenshots/01-kpi-cards.png)

---

## 9. Overview Tab

The Overview tab gives management-level insight.

### Strategic Guidelines for HR

This section converts dashboard findings into HR recommendations. It highlights:

- Training priority areas.
- Talent segmentation needs.
- Leadership pipeline opportunities.
- Training effectiveness concerns.

Screenshot placeholder:

![Strategic Guidelines](screenshots/02-strategic-guidelines.png)

### Technical Rating Distribution

Shows how participants are distributed across technical rating categories such as Excellent, Very Good, Good, Average, and Below Average.

### Participants by Province

Shows participant count by province. This helps HR understand geographic distribution and can support province-wise planning.

### Avg Soft Skills

Shows the average score out of 5 for each behavioural competency.

### Assessment Behaviour

Uses Duration, Correct Questions, Incorrect Questions, and Skipped Questions from Technical 1 and Technical 2.

It shows:

- Accuracy percentage.
- Time used percentage.
- Skipped question percentage.
- Average duration.
- Average skipped questions.

### Best Performers by Soft Skill

Shows the top 3 participants for each soft skill dimension. This can support leadership development, mentoring, peer learning, and succession planning.

### Avg Technical Score by Position

Compares average technical performance across positions.

### Function-wise Capability

Uses the Function sheet mapping to convert topic-level scores into broader business capability areas. This is useful for strategic HR because it shows which business capability areas need training focus.

### Gender Distribution

Shows participant distribution by gender.

Screenshot placeholder:

![Overview Charts](screenshots/03-overview-charts.png)

---

## 10. Topics Tab

The Topics tab focuses on detailed technical subject gaps.

It includes:

- Topic-wise average score across all 25 technical topics.
- Separate Technical 1 topic chart.
- Separate Technical 2 topic chart.

Formula:

```text
Topic Percentage = Average Topic Score / 14 x 100
```

Why this matters:

This tab helps HR identify exactly which technical subjects should be prioritized in the training calendar.

Screenshot placeholder:

![Topics Tab](screenshots/04-topics-tab.png)

---

## 11. Participants Tab

The Participants tab provides detailed employee-level analysis.

It includes:

- Staff ID
- Name
- Position
- Province
- Gender
- Technical 1 total
- Technical 2 total
- Technical percentage
- Technical rating
- Soft skill average
- Soft skill rating

Additional controls in this tab:

| Control | Purpose |
|---|---|
| Rows per page | Controls how many participants are shown in the table. |
| Top performers | Shows Top 10, Top 25, Top 50, or all participants. |
| Best soft skill | Sorts participants by selected soft skill dimensions. |
| Rank by subject | Sorts participants by selected technical subject or total score. |

Note:

These controls affect the Participants table only. They do not change the Overview charts.

Screenshot placeholder:

![Participants Tab](screenshots/05-participants-tab.png)

---

## 12. Master Table Tab

The Master Table shows the joined participant-level dataset.

It is useful for checking:

- Whether all source data has been combined correctly.
- One row per Staff ID.
- Gender, education, position, province, cluster, branch category, service period, and training exposure.
- Technical totals and ratings.
- Soft skill scores and ratings.
- Final rating and potential segment.
- Demographic fields and participant details.

Screenshot placeholder:

![Master Table](screenshots/06-master-table.png)

---

## 13. Required Output 2: Pivot-Level Fact Table

The assignment brief mentions that, at minimum, the data model should include a participant-level master view and a pivot-level analytical view. Therefore, the pivot-level fact table is important for the final submission.

The pivot-level fact table follows this structure:

```text
One row = one employee x one competency pivot
```

Since there are 113 participants and 25 technical competency pivots, the generated fact table contains:

```text
113 x 25 = 2,825 analytical rows
```

Generated output file:

```text
docs/pivot_level_fact_table.csv
```

Dashboard UI tab:

```text
Pivot Fact Table
```

Generation script:

```text
scripts/generate-pivot-fact-table.mjs
```

The fact table contains these fields:

| Field | Meaning |
|---|---|
| Staff ID | Unique employee identifier from Demography. |
| Name | Employee name. |
| Position | Employee position. |
| Province | Province grouping for geographic analysis. |
| Cluster | Cluster grouping for HR segmentation. |
| Branch Category | Branch category for branch-level comparison. |
| Current Branch | Employee's current branch. |
| Gender | Gender grouping. |
| Attempt | Technical 1 or Technical 2. |
| Pivot | Competency pivot name. |
| Score | Employee score in that pivot. |
| Maximum Marks | Maximum score for the pivot, which is 14. |
| Percentage | Pivot score converted into percentage. |
| Function | Broader functional area mapped from the Function sheet. |

This table is used for:

- Top 5 weak competency pivots.
- Bottom 5 strong competency pivots.
- Function-wise capability analysis.
- Heatmaps showing competency gaps by group.
- Branch, cluster, province, and branch category analysis.

Why this table matters:

The participant-level master table is good for employee-level summaries, but it is not ideal for pivot-wise analysis because all competency scores are stored across many columns. The pivot-level fact table converts those columns into a long format, making it easier to group, filter, rank, and visualize competency gaps.

Example row structure:

| Staff ID | Name | Attempt | Pivot | Score | Maximum Marks | Percentage | Function |
|---|---|---|---|---:|---:|---:|---|
| 2384 | Aarav Sharma | Technical 1 | Credit Appraisal Quality | 12 | 14 | 85.71 | Credit Portfolio Management |

Screenshot placeholder:

![Pivot Fact Table](screenshots/07-pivot-fact-table.png)

---

## 14. Final Assignment Explanation Script

Use this short script when presenting the assignment:

> This dashboard analyzes the Training Needs Assessment data of bank employees. Instead of only showing raw marks, it combines demographic information, technical assessment scores, soft skill scores, function mapping, and rating scales into one interactive HR dashboard. The purpose is to support strategic HR decision-making.
>
> We created a master participant table with one row per Staff ID. Technical 1 and Technical 2 were joined using Staff ID, and Soft Skill was joined using Name because that sheet did not contain Staff ID. After joining, we calculated combined technical percentage, soft skill percentage, technical rating, and soft skill rating.
>
> We also created the required pivot-level fact table, where one row represents one employee and one competency pivot. This long-format table has 2,825 rows and supports top weak pivot analysis, strong pivot analysis, function-wise analysis, heatmaps, and branch-level comparisons.
>
> The top filters allow management to segment the analysis by province, position, gender, education stream, cluster, branch category, or participant search. This means HR can compare different employee groups instead of making one general conclusion for everyone.
>
> The Overview tab gives executive insight through KPI cards, rating distribution, soft skill averages, assessment behaviour, function-wise capability, and strategic HR guidelines. The Topics tab identifies detailed technical training gaps. The Participants tab allows employee-level ranking, and the Master Table shows the final joined dataset.
>
> Overall, the dashboard helps HR identify who needs training, which competencies are weak, which employees may have leadership potential, and where training investment should be prioritized.

---

## 15. How To Add Screenshots

Create screenshots of the dashboard and save them in:

```text
docs/screenshots/
```

Recommended screenshot names:

| File Name | Capture This |
|---|---|
| 01-kpi-cards.png | Top KPI cards and filters. |
| 02-strategic-guidelines.png | Strategic Guidelines section. |
| 03-overview-charts.png | Overview charts. |
| 04-topics-tab.png | Topics tab charts. |
| 05-participants-tab.png | Participants table. |
| 06-master-table.png | Master Table tab. |
| 07-pivot-fact-table.png | Pivot-level fact table CSV or spreadsheet view. |

After adding screenshots, this Markdown file will automatically display them.

---

## 16. Recommended Final Assignment Structure

Use this order for the final assignment document or presentation:

1. Introduction and objective.
2. Data source explanation.
3. Data preparation and joining method.
4. Calculations and rating logic.
5. Dashboard filters and segmentation.
6. KPI summary.
7. Overview tab insights.
8. Topics tab training gap analysis.
9. Participants and Master Table explanation.
10. Pivot-level fact table explanation.
11. HR recommendations and conclusion.

---

## 17. Final Conclusion

The final dashboard transforms raw TNA assessment data into actionable HR intelligence. It supports decisions related to training needs, employee segmentation, leadership pipeline identification, technical capability development, and function-wise competency planning.

The main value of the dashboard is that it does not only report scores. It helps HR understand what action should be taken based on the evidence.
