<template>
  <div ref="chartRef" style="width: 100%; height: 100%"></div>
</template>
<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from "vue";
import * as echarts from "echarts";

const props = defineProps<{ echarData: any[]; xAxisData?: string[] }>();
const chartRef = ref<HTMLElement | null>(null);
let chart: echarts.ECharts | null = null;
let resizeObserver: ResizeObserver | null = null;

const buildOption = (): echarts.EChartsOption => {
  const categories = props.xAxisData ?? [];
  const useZoom = categories.length > 15;
  const zoomEnd = useZoom ? Math.min(100, (15 / categories.length) * 100) : 100;
  return {
    color: ["#5470c6", "#91cc75", "#fac858", "#ee6666", "#73c0de", "#3ba272", "#fc8452", "#9a60b4", "#ea7ccc"],
    tooltip: {
      trigger: "axis",
      confine: true,
      valueFormatter: (value: any) => (value === null || value === undefined ? "-" : value),
    },
    legend: {
      type: "scroll",
      top: 4,
      left: 20,
      right: 20,
      itemWidth: 16,
      itemHeight: 8,
      textStyle: { fontSize: 12 },
    },
    grid: {
      left: 50,
      right: 24,
      top: 42,
      bottom: useZoom ? 78 : 58,
    },
    xAxis: {
      type: "category",
      data: categories,
      boundaryGap: true,
      axisTick: { alignWithLabel: true },
      axisLabel: {
        rotate: categories.length > 8 ? 35 : 0,
        fontSize: 11,
        interval: useZoom ? 0 : "auto",
        margin: 10,
      },
    },
    yAxis: {
      type: "value",
      axisLabel: { fontSize: 11 },
      splitLine: { lineStyle: { type: "dashed", color: "#e5e7eb" } },
    },
    dataZoom: useZoom
      ? [
          { type: "inside", start: 0, end: zoomEnd },
          { type: "slider", height: 16, bottom: 8, start: 0, end: zoomEnd, showDetail: false },
        ]
      : undefined,
    series: props.echarData,
  };
};

const initChart = () => {
  if (chartRef.value) {
    chart = echarts.init(chartRef.value);
    chart.setOption(buildOption());
  }
};

const resize = () => chart?.resize();

watch(
  () => [props.echarData, props.xAxisData],
  () => {
    chart?.setOption(buildOption(), true);
  },
  { deep: true },
);

onMounted(() => {
  initChart();
  window.addEventListener("resize", resize);
  if (chartRef.value && typeof ResizeObserver !== "undefined") {
    resizeObserver = new ResizeObserver(() => resize());
    resizeObserver.observe(chartRef.value);
  }
});

onBeforeUnmount(() => {
  window.removeEventListener("resize", resize);
  resizeObserver?.disconnect();
  chart?.dispose();
});
</script>
