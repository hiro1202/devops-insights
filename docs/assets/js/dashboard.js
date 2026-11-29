/* DevOps Insights — dummy data + Chart.js renderers */
(function () {
  const css = getComputedStyle(document.documentElement);
  const color = {
    cyan: css.getPropertyValue("--cyan").trim() || "#6ee7f7",
    purple: css.getPropertyValue("--purple").trim() || "#a78bfa",
    green: css.getPropertyValue("--green").trim() || "#34d399",
    red: css.getPropertyValue("--red").trim() || "#f87171",
    amber: css.getPropertyValue("--amber").trim() || "#fbbf24",
    text: css.getPropertyValue("--text").trim() || "#e2e8f0",
    textDim: css.getPropertyValue("--text-dim").trim() || "#94a3b8",
    grid: "rgba(148, 163, 184, 0.12)",
    border: css.getPropertyValue("--border").trim() || "#1e293b",
  };

  // ---------- Chart.js global defaults ----------
  if (window.Chart) {
    Chart.defaults.color = color.textDim;
    Chart.defaults.font.family =
      'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif';
    Chart.defaults.font.size = 11;
    Chart.defaults.borderColor = color.border;

    // Always draws an "SLO" text label just above the right end of any dataset
    // labeled "SLO". Charts that use this should reserve `layout.padding.top` so
    // the label has room to render outside the data area.
    Chart.register({
      id: "sloLabel",
      afterDatasetsDraw(chart) {
        const { ctx } = chart;
        chart.data.datasets.forEach((ds, i) => {
          if (ds.label !== "SLO") return;
          const meta = chart.getDatasetMeta(i);
          const points = meta && meta.data;
          if (!points || points.length === 0) return;
          const last = points[points.length - 1];
          const isSmall = chart.height < 80;
          const fontSize = isSmall ? 9 : 11;
          ctx.save();
          ctx.font = `700 ${fontSize}px ${Chart.defaults.font.family}`;
          ctx.textAlign = "right";
          ctx.textBaseline = "bottom";
          ctx.fillStyle = ds.borderColor || "rgba(248,113,113,0.95)";
          ctx.fillText("SLO", last.x - 1, last.y - 2);
          ctx.restore();
        });
      },
    });
  }

  // ---------- Dummy data helpers ----------
  const days = Array.from({ length: 30 }, (_, i) => `D${i + 1}`);
  const seeded = (seed) => {
    let s = seed;
    return () => {
      s = (s * 9301 + 49297) % 233280;
      return s / 233280;
    };
  };
  const series = (seed, base, jitter) => {
    const rnd = seeded(seed);
    return days.map((_, i) =>
      Math.max(0, Math.round(base + Math.sin(i / 3) * jitter + (rnd() - 0.5) * jitter * 1.4))
    );
  };
  // Trend from start → end with random jitter on top.
  const trend = (seed, start, end, jitter, decimals) => {
    const rnd = seeded(seed);
    const d = decimals == null ? 2 : decimals;
    return days.map((_, i) => {
      const t = i / (days.length - 1);
      const base = start + (end - start) * t;
      const v = base + (rnd() - 0.5) * jitter;
      return +v.toFixed(d);
    });
  };

  const deploys = series(11, 6, 3);
  const incidents = days.map((_, i) => (i % 9 === 4 || i % 13 === 7 ? 1 : 0));

  // ---------- Sparkline data ----------
  const sparkData = {
    // Throughput
    deploy: series(2, 6, 3),
    lead: trend(3, 17, 14, 1.5, 1),
    mttr: trend(5, 1.4, 1.2, 0.25, 2),
    pr: trend(6, 3.4, 2.8, 0.4, 2),
    // Stability
    cfr: trend(4, 4.9, 4.1, 0.6, 2),
    rework: trend(7, 4.7, 3.5, 0.7, 2),
    // Code Review
    approvalsMedian: trend(60, 1.2, 1.0, 0.15, 2),
    approvalsP95: trend(61, 2.4, 2.0, 0.25, 2),
    humanComments: trend(62, 2.4, 1.8, 0.4, 2),
    humanWait: trend(63, 1.9, 1.4, 0.35, 2),
    revertRate: trend(64, 2.6, 1.9, 0.4, 2),
    recall: trend(65, 67, 71, 1.5, 1),
    passFirst: trend(66, 73, 78, 2, 1),
    roundsMean: trend(67, 1.5, 1.32, 0.08, 2),
    rounds5: trend(68, 2.6, 1.5, 0.5, 2),
    falseAlarms: trend(69, 5, 2, 1.2, 1),
    // Reliability (SLO lines below)
    availability: trend(11, 99.91, 99.96, 0.05, 3),
    errRate: trend(12, 0.11, 0.08, 0.04, 3),
    incidentsCum: (function () {
      const arr = [];
      let total = 0;
      for (let i = 0; i < 30; i++) {
        if (i === 5 || i === 14 || i === 24) total++;
        arr.push(total);
      }
      return arr;
    })(),
    // Outcomes
    arr: trend(15, 165, 180, 3, 1),
    mrr: trend(16, 13.6, 15, 0.4, 2),
    ltv: trend(17, 72, 78, 1.4, 1),
    cac: trend(18, 13.4, 12, 0.4, 1),
    gmv: trend(19, 545, 620, 18, 0),
    nps: trend(20, 32, 38, 2, 1),
    csat: trend(21, 4.05, 4.3, 0.1, 2),
    customers: trend(22, 1760, 1842, 22, 0),
    retention: trend(23, 91.5, 93, 0.6, 1),
    churn: trend(24, 1.8, 1.4, 0.15, 2),
    dauMau: trend(25, 24.5, 28.5, 1, 1),
    // Impact
    revenue: trend(26, 225, 250, 6, 0),
    profit: trend(27, 34, 40, 1.5, 1),
    awsCost: trend(28, 540, 600, 25, 0),
    aiCost: trend(29, 3400, 4200, 180, 0),
    toolCost: trend(30, 1.26, 1.2, 0.04, 2),
    grossPerEmp: trend(31, 122, 137, 4, 0),
    salesPerLine: trend(32, 478, 520, 12, 0),
  };

  const sparkColors = {
    deploy: color.cyan,
    lead: color.green,
    cfr: color.green,
    mttr: color.green,
    pr: color.green,
    rework: color.green,
    approvalsMedian: color.green,
    approvalsP95: color.green,
    humanComments: color.green,
    humanWait: color.green,
    revertRate: color.green,
    recall: color.cyan,
    passFirst: color.cyan,
    roundsMean: color.green,
    rounds5: color.green,
    falseAlarms: color.green,
    availability: color.green,
    errRate: color.green,
    incidentsCum: color.amber,
    arr: color.cyan,
    mrr: color.cyan,
    ltv: color.cyan,
    cac: color.green,
    gmv: color.purple,
    nps: color.cyan,
    csat: color.cyan,
    customers: color.cyan,
    retention: color.green,
    churn: color.green,
    dauMau: color.cyan,
    revenue: color.cyan,
    profit: color.green,
    awsCost: color.amber,
    aiCost: color.red,
    toolCost: color.green,
    grossPerEmp: color.cyan,
    salesPerLine: color.cyan,
  };

  // SLO config — flat horizontal line drawn inside the spark.
  // yMin/yMax tuned so the SLO line sits low enough that the "SLO" label
  // above it lands in the chart's top padding rather than on the data line.
  const sparkSlo = {
    availability: { value: 99.9, yMin: 99.5, yMax: 100 },
    errRate: { value: 0.1, yMin: 0, yMax: 0.2 },
    incidentsCum: { value: 5, yMin: 0, yMax: 10 },
  };

  document.querySelectorAll("canvas[data-spark]").forEach((c) => {
    const key = c.dataset.spark;
    const stroke = sparkColors[key] || color.cyan;
    const data = sparkData[key] || series(99, 5, 2);
    const slo = sparkSlo[key];
    const h = c.height || 36;
    const grad = c.getContext("2d").createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, hexToRgba(stroke, 0.35));
    grad.addColorStop(1, hexToRgba(stroke, 0));

    const datasets = [
      {
        data,
        borderColor: stroke,
        backgroundColor: grad,
        borderWidth: 1.8,
        tension: 0.38,
        fill: true,
        pointRadius: 0,
      },
    ];
    if (slo) {
      datasets.push({
        label: "SLO",
        data: data.map(() => slo.value),
        borderColor: hexToRgba(color.red, 0.8),
        borderWidth: 1,
        borderDash: [4, 3],
        pointRadius: 0,
        fill: false,
        tension: 0,
      });
    }

    new Chart(c, {
      type: "line",
      data: { labels: data.map((_, i) => i), datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: slo ? { padding: { top: 12 } } : { padding: 0 },
        plugins: { legend: { display: false }, tooltip: { enabled: false } },
        scales: {
          x: { display: false },
          y: slo
            ? { display: false, min: slo.yMin, max: slo.yMax }
            : { display: false },
        },
        elements: { line: { capBezierPoints: true } },
      },
    });
  });

  // ---------- Latency trend (multi-line with SLO) ----------
  const latencyTrend = document.getElementById("latency-trend-chart");
  if (latencyTrend) {
    const p50 = trend(60, 112, 122, 6, 0);
    const p90 = trend(61, 350, 388, 22, 0);
    const p99 = trend(62, 790, 855, 50, 0);
    const sloLine = days.map(() => 1000);

    new Chart(latencyTrend, {
      type: "line",
      data: {
        labels: days,
        datasets: [
          {
            label: "p50",
            data: p50,
            borderColor: color.cyan,
            backgroundColor: hexToRgba(color.cyan, 0.08),
            borderWidth: 1.8,
            tension: 0.35,
            fill: false,
            pointRadius: 0,
            pointHoverRadius: 4,
          },
          {
            label: "p90",
            data: p90,
            borderColor: color.purple,
            backgroundColor: hexToRgba(color.purple, 0.08),
            borderWidth: 1.8,
            tension: 0.35,
            fill: false,
            pointRadius: 0,
            pointHoverRadius: 4,
          },
          {
            label: "p99",
            data: p99,
            borderColor: color.amber,
            backgroundColor: hexToRgba(color.amber, 0.08),
            borderWidth: 2,
            tension: 0.35,
            fill: false,
            pointRadius: 0,
            pointHoverRadius: 4,
          },
          {
            label: "SLO",
            data: sloLine,
            borderColor: hexToRgba(color.red, 0.8),
            borderWidth: 1.2,
            borderDash: [5, 4],
            pointRadius: 0,
            fill: false,
            tension: 0,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: { top: 16 } },
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "#0f172a",
            borderColor: color.border,
            borderWidth: 1,
            titleColor: color.text,
            bodyColor: color.textDim,
            padding: 10,
            callbacks: {
              label: (ctx) => `${ctx.dataset.label}: ${ctx.parsed.y}ms`,
            },
          },
        },
        scales: {
          x: {
            grid: { color: color.grid, drawTicks: false },
            ticks: { color: color.textDim, maxRotation: 0, autoSkipPadding: 16 },
            border: { display: false },
          },
          y: {
            grid: { color: color.grid, drawTicks: false },
            ticks: {
              color: color.textDim,
              padding: 8,
              callback: (v) => `${v}ms`,
            },
            border: { display: false },
            beginAtZero: true,
            suggestedMax: 1100,
          },
        },
      },
    });
  }

  // ---------- Error budget: burn-down + burn-rate ----------
  // Burn-down: staircase from 100% remaining, dropping at each incident day.
  // Ends around 26% remaining — barely meeting SLO.
  const burnDownData = (function () {
    const out = [];
    let v = 100;
    for (let i = 0; i < 30; i++) {
      if (i > 0) v -= 0.5;
      if (i === 5) v -= 20;
      if (i === 14) v -= 22;
      if (i === 24) v -= 18;
      out.push(+v.toFixed(2));
    }
    return out;
  })();

  const burnDownCanvas = document.getElementById("burn-down-chart");
  if (burnDownCanvas) {
    new Chart(burnDownCanvas, {
      type: "line",
      data: {
        labels: days,
        datasets: [
          {
            label: "残量",
            data: burnDownData,
            borderColor: color.text,
            backgroundColor: "rgba(226, 232, 240, 0.06)",
            borderWidth: 2,
            stepped: "after",
            fill: "origin",
            pointRadius: 0,
            pointHoverRadius: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: { top: 8 } },
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "#0f172a",
            borderColor: color.border,
            borderWidth: 1,
            titleColor: color.text,
            bodyColor: color.textDim,
            padding: 10,
            callbacks: {
              label: (ctx) => `${ctx.dataset.label}: ${ctx.parsed.y}%`,
            },
          },
        },
        scales: {
          x: {
            grid: { color: color.grid, drawTicks: false },
            ticks: { color: color.textDim, maxRotation: 0, autoSkipPadding: 16 },
            border: { display: false },
          },
          y: {
            grid: { color: color.grid, drawTicks: false },
            ticks: {
              color: color.textDim,
              padding: 8,
              callback: (v) => `${v}%`,
            },
            border: { display: false },
            min: 0,
            max: 100,
          },
        },
      },
    });
  }

  // Burn-rate gauge: car-speedometer style. 0–200% consumption progress.
  // Higher value = more budget consumed = worse. 100% = SLO violated.
  const burnRateCanvas = document.getElementById("burn-rate-chart");
  if (burnRateCanvas) {
    const currentValue = 35;
    const cautionAt = 50;
    const violationAt = 100;
    const gaugeMax = 200;
    const rateColor =
      currentValue >= violationAt
        ? color.red
        : currentValue >= cautionAt
        ? color.amber
        : color.green;

    new Chart(burnRateCanvas, {
      type: "doughnut",
      data: {
        datasets: [
          {
            data: [
              cautionAt,
              violationAt - cautionAt,
              gaugeMax - violationAt,
            ],
            backgroundColor: [
              hexToRgba(color.green, 0.6),
              hexToRgba(color.amber, 0.6),
              hexToRgba(color.red, 0.55),
            ],
            borderWidth: 0,
            circumference: 180,
            rotation: 270,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "60%",
        layout: { padding: { top: 14, bottom: 64, left: 28, right: 28 } },
        plugins: {
          legend: { display: false },
          tooltip: { enabled: false },
        },
      },
      plugins: [
        // Car-speedometer style tapered needle with a short tail behind pivot.
        {
          id: "gaugeNeedle",
          afterDatasetsDraw(chart) {
            const meta = chart.getDatasetMeta(0);
            const arc = meta && meta.data && meta.data[0];
            if (!arc) return;
            const { ctx } = chart;
            const cx = arc.x;
            const cy = arc.y;
            const outerR = arc.outerRadius;
            const rate = Math.min(Math.max(currentValue, 0), gaugeMax);
            const angle = Math.PI - (rate / gaugeMax) * Math.PI;

            const tipR = outerR - 6;
            const tailR = 14;
            const baseHalfW = 5;
            const perp = angle + Math.PI / 2;

            const tipX = cx + Math.cos(angle) * tipR;
            const tipY = cy - Math.sin(angle) * tipR;
            const b1X = cx + Math.cos(perp) * baseHalfW;
            const b1Y = cy - Math.sin(perp) * baseHalfW;
            const b2X = cx - Math.cos(perp) * baseHalfW;
            const b2Y = cy + Math.sin(perp) * baseHalfW;
            const tailX = cx - Math.cos(angle) * tailR;
            const tailY = cy + Math.sin(angle) * tailR;

            ctx.save();
            // Tapered kite-shaped needle (white)
            ctx.fillStyle = color.text;
            ctx.beginPath();
            ctx.moveTo(tipX, tipY);
            ctx.lineTo(b1X, b1Y);
            ctx.lineTo(tailX, tailY);
            ctx.lineTo(b2X, b2Y);
            ctx.closePath();
            ctx.fill();

            // Pivot hub
            ctx.fillStyle = color.text;
            ctx.beginPath();
            ctx.arc(cx, cy, 7, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#0f172a";
            ctx.beginPath();
            ctx.arc(cx, cy, 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          },
        },
        // Scale labels (0% / gaugeMax at endpoints) + big current % below the gauge.
        {
          id: "gaugeText",
          afterDraw(chart) {
            const meta = chart.getDatasetMeta(0);
            const arc = meta && meta.data && meta.data[0];
            if (!arc) return;
            const { ctx } = chart;
            const cx = arc.x;
            const cy = arc.y;
            const outerR = arc.outerRadius;

            ctx.save();

            // 0% / gaugeMax just outside the arc on the flat side.
            ctx.fillStyle = color.textDim;
            ctx.font = `500 11px ${Chart.defaults.font.family}`;
            ctx.textBaseline = "middle";
            ctx.textAlign = "right";
            ctx.fillText("0%", cx - outerR - 4, cy);
            ctx.textAlign = "left";
            ctx.fillText(`${gaugeMax}%`, cx + outerR + 4, cy);

            // Big current % below the pivot — never overlaps the needle.
            ctx.textAlign = "center";
            ctx.textBaseline = "alphabetic";
            ctx.fillStyle = rateColor;
            ctx.font = `700 36px ${Chart.defaults.font.family}`;
            ctx.fillText(`${currentValue}%`, cx, cy + 44);

            ctx.restore();
          },
        },
      ],
    });
  }

  // ---------- Feature adoption multi-line ----------
  const featureCanvas = document.getElementById("feature-adoption-chart");
  if (featureCanvas) {
    // 成熟プロダクトの典型パターン: 主力安定 / プラトー / 新規ホッケースティック / 旧機能衰退
    const hockeyStick = (function () {
      const rnd = seeded(52);
      const out = [];
      for (let i = 0; i < 30; i++) {
        let v;
        if (i < 14) {
          v = 8 + (rnd() - 0.5) * 1.6; // 立ち上がり前の平坦域
        } else {
          const t = (i - 14) / 15;
          v = 8 + (32 - 8) * Math.pow(t, 0.85) + (rnd() - 0.5) * 1.6;
        }
        out.push(+v.toFixed(1));
      }
      return out;
    })();

    const featureSeries = [
      { label: "機能 A (主力)", data: trend(50, 76, 78, 1.2, 1), color: color.cyan },
      { label: "機能 B (プラトー)", data: trend(51, 55, 54, 1.4, 1), color: color.purple },
      { label: "機能 C (急成長)", data: hockeyStick, color: color.green },
      { label: "機能 D (衰退)", data: trend(53, 30, 18, 1.6, 1), color: color.amber },
    ];

    new Chart(featureCanvas, {
      type: "line",
      data: {
        labels: days,
        datasets: featureSeries.map((s) => ({
          label: s.label,
          data: s.data,
          borderColor: s.color,
          backgroundColor: hexToRgba(s.color, 0.05),
          borderWidth: 2,
          tension: 0.32,
          fill: false,
          pointRadius: 0,
          pointHoverRadius: 4,
          pointHoverBackgroundColor: s.color,
        })),
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: { top: 8 } },
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "#0f172a",
            borderColor: color.border,
            borderWidth: 1,
            titleColor: color.text,
            bodyColor: color.textDim,
            padding: 10,
            callbacks: {
              label: (ctx) => `${ctx.dataset.label}: ${ctx.parsed.y}%`,
            },
          },
        },
        scales: {
          x: {
            grid: { color: color.grid, drawTicks: false },
            ticks: { color: color.textDim, maxRotation: 0, autoSkipPadding: 16 },
            border: { display: false },
          },
          y: {
            grid: { color: color.grid, drawTicks: false },
            ticks: {
              color: color.textDim,
              padding: 8,
              callback: (v) => `${v}%`,
            },
            border: { display: false },
            min: 0,
            max: 100,
          },
        },
      },
    });
  }

  // ---------- Code Review: AI 指摘への反応 (週次 100% 積み上げ) ----------
  const responseCanvas = document.getElementById("review-response-chart");
  if (responseCanvas) {
    const weeks = ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"];
    const fixed = [58, 60, 61, 63, 64, 66, 67, 69];
    const wrong = [14, 13, 13, 12, 11, 10, 10, 9];
    const intentional = [11, 11, 10, 10, 10, 9, 9, 9];
    const notMatter = weeks.map((_, i) => 100 - fixed[i] - wrong[i] - intentional[i]);
    const responseSeries = [
      { label: "修正した", data: fixed, color: color.green },
      { label: "誤りだと言った", data: wrong, color: color.red },
      { label: "意図した挙動だと言った", data: intentional, color: color.purple },
      { label: "問題ではないと判断した", data: notMatter, color: color.amber },
    ];

    new Chart(responseCanvas, {
      type: "bar",
      data: {
        labels: weeks,
        datasets: responseSeries.map((s) => ({
          label: s.label,
          data: s.data,
          backgroundColor: hexToRgba(s.color, 0.8),
          borderWidth: 0,
          barPercentage: 0.7,
        })),
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "#0f172a",
            borderColor: color.border,
            borderWidth: 1,
            titleColor: color.text,
            bodyColor: color.textDim,
            padding: 10,
            callbacks: {
              label: (ctx) => `${ctx.dataset.label}: ${ctx.parsed.y}%`,
            },
          },
        },
        scales: {
          x: {
            stacked: true,
            grid: { display: false },
            ticks: { color: color.textDim },
            border: { display: false },
          },
          y: {
            stacked: true,
            min: 0,
            max: 100,
            grid: { color: color.grid, drawTicks: false },
            ticks: { color: color.textDim, padding: 8, stepSize: 25, callback: (v) => `${v}%` },
            border: { display: false },
          },
        },
      },
    });
  }

  // ---------- Deployment + Incidents chart ----------
  const deployCanvas = document.getElementById("deploys-chart");
  if (deployCanvas) {
    const ctx = deployCanvas.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, 0, 260);
    grad.addColorStop(0, hexToRgba(color.cyan, 0.35));
    grad.addColorStop(1, hexToRgba(color.cyan, 0));

    new Chart(deployCanvas, {
      data: {
        labels: days,
        datasets: [
          {
            type: "line",
            label: "Deploys",
            data: deploys,
            borderColor: color.cyan,
            backgroundColor: grad,
            borderWidth: 2,
            tension: 0.35,
            fill: true,
            pointRadius: 0,
            pointHoverRadius: 4,
            pointHoverBackgroundColor: color.cyan,
            yAxisID: "y",
            order: 2,
          },
          {
            type: "bar",
            label: "Incidents",
            data: incidents,
            backgroundColor: hexToRgba(color.red, 0.85),
            borderRadius: 4,
            barThickness: 6,
            yAxisID: "y1",
            order: 1,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "#0f172a",
            borderColor: color.border,
            borderWidth: 1,
            titleColor: color.text,
            bodyColor: color.textDim,
            padding: 10,
            displayColors: true,
          },
        },
        scales: {
          x: {
            grid: { color: color.grid, drawTicks: false },
            ticks: {
              color: color.textDim,
              maxRotation: 0,
              autoSkipPadding: 16,
            },
            border: { display: false },
          },
          y: {
            position: "left",
            grid: { color: color.grid, drawTicks: false },
            ticks: { color: color.textDim, padding: 8 },
            border: { display: false },
            beginAtZero: true,
          },
          y1: {
            position: "right",
            grid: { display: false },
            ticks: { display: false },
            border: { display: false },
            beginAtZero: true,
            max: 4,
          },
        },
      },
    });
  }

  // ---------- SPACE radar ----------
  const radar = document.getElementById("space-radar");
  if (radar) {
    new Chart(radar, {
      type: "radar",
      data: {
        labels: [
          "Satisfaction",
          "Performance",
          "Activity",
          "Communication",
          "Efficiency",
        ],
        datasets: [
          {
            label: "Current",
            data: [4.2, 3.8, 4.5, 3.9, 4.1],
            borderColor: color.cyan,
            backgroundColor: hexToRgba(color.cyan, 0.2),
            borderWidth: 2,
            pointBackgroundColor: color.cyan,
            pointRadius: 3,
          },
          {
            label: "Previous",
            data: [3.7, 3.6, 4.1, 3.5, 3.8],
            borderColor: hexToRgba(color.purple, 0.7),
            backgroundColor: "transparent",
            borderDash: [4, 4],
            borderWidth: 1.5,
            pointRadius: 0,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          r: {
            min: 0,
            max: 5,
            grid: { color: color.grid },
            angleLines: { color: color.grid },
            pointLabels: { color: color.textDim, font: { size: 10 } },
            ticks: {
              display: false,
              stepSize: 1,
            },
          },
        },
      },
    });
  }

  // ---------- DX Core 4 bars ----------
  const dxBars = document.getElementById("dxcore-bars");
  if (dxBars) {
    new Chart(dxBars, {
      type: "bar",
      data: {
        labels: ["Diffs/Eng", "Lead Time", "Deploys", "CFR"],
        datasets: [
          {
            label: "Score (0–10)",
            data: [8.2, 7.1, 8.6, 7.8],
            backgroundColor: [
              hexToRgba(color.cyan, 0.85),
              hexToRgba(color.purple, 0.85),
              hexToRgba(color.cyan, 0.85),
              hexToRgba(color.green, 0.85),
            ],
            borderRadius: 6,
            barThickness: 22,
          },
        ],
      },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: {
            min: 0,
            max: 10,
            grid: { color: color.grid, drawTicks: false },
            ticks: { color: color.textDim, stepSize: 2 },
            border: { display: false },
          },
          y: {
            grid: { display: false },
            ticks: { color: color.text },
            border: { display: false },
          },
        },
      },
    });
  }

  // ---------- Helpers ----------
  function hexToRgba(hex, alpha) {
    const h = hex.replace("#", "");
    const r = parseInt(h.substring(0, 2), 16);
    const g = parseInt(h.substring(2, 4), 16);
    const b = parseInt(h.substring(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
})();
