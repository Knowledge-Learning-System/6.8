<template>
  <div class="radar-page">
    <!-- 顶部导航 -->
    <div class="radar-header">
      <div class="header-left">
        <el-button text @click="handleBack">
          <el-icon><ArrowLeft /></el-icon>
          返回
        </el-button>
        <h1 class="radar-title">知识点掌握度分析</h1>
      </div>
      <el-select 
        v-model="selectedDimension" 
        placeholder="选择分析维度"
        class="dimension-select"
        @change="handleDimensionChange"
      >
        <el-option label="整体掌握度" value="overall" />
        <el-option label="按知识领域" value="by_domain" />
        <el-option label="按时间趋势" value="by_time" />
      </el-select>
    </div>

    <!-- 雷达图主区域 -->
    <div class="radar-content">
      <div class="radar-card">
        <div class="card-header">
          <h2 class="card-title">掌握度雷达图</h2>
          <div class="card-actions">
            <el-button size="small" @click="handleRefresh">
              <el-icon><Refresh /></el-icon>
              刷新
            </el-button>
          </div>
        </div>
        
        <div ref="chartContainer" class="chart-container" />
        
        <div class="radar-summary">
          <div class="summary-item">
            <div class="summary-label">平均掌握度</div>
            <div class="summary-value average">{{ averageMastery }}%</div>
          </div>
          <div class="summary-item">
            <div class="summary-label">最强知识点</div>
            <div class="summary-value best">{{ strongestPoint?.name || '-' }}</div>
            <div class="summary-percent">{{ strongestPoint?.mastery || 0 }}%</div>
          </div>
          <div class="summary-item">
            <div class="summary-label">最弱知识点</div>
            <div class="summary-value weakest">{{ weakestPoint?.name || '-' }}</div>
            <div class="summary-percent">{{ weakestPoint?.mastery || 0 }}%</div>
          </div>
          <div class="summary-item">
            <div class="summary-label">知识点总数</div>
            <div class="summary-value total">{{ knowledgePoints.length }}</div>
          </div>
        </div>
      </div>

      <!-- 右侧详情列表 -->
      <div class="detail-list">
        <div class="list-header">
          <h3>各知识点掌握度详情</h3>
          <el-input
            v-model="searchText"
            placeholder="搜索知识点..."
            :prefix-icon="Search"
            clearable
            class="search-input"
          />
        </div>
        
        <div class="list-content">
          <div
            v-for="point in filteredPoints"
            :key="point.id"
            class="point-item"
            :class="getPointClass(point.mastery)"
            @click="handlePointClick(point)"
          >
            <div class="point-info">
              <div class="point-name">{{ point.name }}</div>
              <div class="point-meta">
                <span class="point-domain">{{ point.domain }}</span>
              </div>
            </div>
            <div class="point-mastery">
              <div class="mastery-bar">
                <div 
                  class="mastery-fill" 
                  :class="getMasteryBarClass(point.mastery)"
                  :style="{ width: point.mastery + '%' }"
                />
              </div>
              <span class="mastery-value" :class="getMasteryValueClass(point.mastery)">
                {{ point.mastery }}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft, Refresh, Search } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'

interface KnowledgePoint {
  id: string
  name: string
  domain: string
  mastery: number
  lastLearned?: string
}

const router = useRouter()

const selectedDimension = ref('overall')
const searchText = ref('')
const chartInstance = ref<echarts.ECharts | null>(null)
const chartContainer = ref<HTMLElement | null>(null)

const knowledgePoints = ref<KnowledgePoint[]>([
  { id: 'kp1', name: '软件工程概述', domain: '基础理论', mastery: 85, lastLearned: '2024-01-15' },
  { id: 'kp2', name: '需求分析', domain: '基础理论', mastery: 72, lastLearned: '2024-01-16' },
  { id: 'kp3', name: '系统设计', domain: '设计方法', mastery: 68, lastLearned: '2024-01-17' },
  { id: 'kp4', name: '编码实践', domain: '开发实施', mastery: 90, lastLearned: '2024-01-18' },
  { id: 'kp5', name: '软件测试', domain: '质量保证', mastery: 45, lastLearned: '2024-01-19' },
  { id: 'kp6', name: '项目管理', domain: '项目管理', mastery: 60, lastLearned: '2024-01-20' },
  { id: 'kp7', name: '敏捷开发', domain: '开发方法', mastery: 78, lastLearned: '2024-01-21' },
  { id: 'kp8', name: '版本控制', domain: '开发工具', mastery: 92, lastLearned: '2024-01-22' },
])

const averageMastery = computed(() => {
  const total = knowledgePoints.value.reduce((sum, p) => sum + p.mastery, 0)
  return Math.round(total / knowledgePoints.value.length)
})

const strongestPoint = computed(() => {
  return [...knowledgePoints.value].sort((a, b) => b.mastery - a.mastery)[0]
})

const weakestPoint = computed(() => {
  return [...knowledgePoints.value].sort((a, b) => a.mastery - b.mastery)[0]
})

const filteredPoints = computed(() => {
  if (!searchText.value) return knowledgePoints.value
  return knowledgePoints.value.filter(p => 
    p.name.toLowerCase().includes(searchText.value.toLowerCase()) ||
    p.domain.toLowerCase().includes(searchText.value.toLowerCase())
  )
})

const getPointClass = (mastery: number) => {
  if (mastery >= 80) return 'point-excellent'
  if (mastery >= 60) return 'point-good'
  if (mastery >= 40) return 'point-average'
  return 'point-poor'
}

const getMasteryBarClass = (mastery: number) => {
  if (mastery >= 80) return 'bar-excellent'
  if (mastery >= 60) return 'bar-good'
  if (mastery >= 40) return 'bar-average'
  return 'bar-poor'
}

const getMasteryValueClass = (mastery: number) => {
  if (mastery >= 80) return 'value-excellent'
  if (mastery >= 60) return 'value-good'
  if (mastery >= 40) return 'value-average'
  return 'value-poor'
}

const initChart = () => {
  if (!chartContainer.value) return
  
  if (!chartInstance.value) {
    chartInstance.value = echarts.init(chartContainer.value)
  }
  
  const option: EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: (params: any) => {
        return `${params.name}<br/>掌握度：${params.value}%`
      }
    },
    radar: {
      indicator: knowledgePoints.value.map(p => ({
        name: p.name,
        max: 100
      })),
      center: ['50%', '50%'],
      radius: '65%',
      axisName: {
        color: '#606266',
        fontSize: 12,
        formatter: '{value}'
      },
      splitLine: {
        lineStyle: {
          color: ['#e4e7ed', '#e4e7ed', '#e4e7ed', '#e4e7ed', '#e4e7ed']
        }
      },
      splitArea: {
        show: true,
        areaStyle: {
          color: ['rgba(245, 247, 250, 0.8)', 'rgba(240, 245, 255, 0.8)', 
                  'rgba(245, 247, 250, 0.8)', 'rgba(240, 245, 255, 0.8)',
                  'rgba(245, 247, 250, 0.8)']
        }
      },
      axisLine: {
        lineStyle: {
          color: '#dcdfe6'
        }
      }
    },
    series: [{
      name: '知识点掌握度',
      type: 'radar',
      data: [
        {
          value: knowledgePoints.value.map(p => p.mastery),
          name: '掌握度',
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(64, 158, 255, 0.8)' },
              { offset: 1, color: 'rgba(64, 158, 255, 0.2)' }
            ])
          },
          lineStyle: {
            color: '#409eff',
            width: 2
          },
          itemStyle: {
            color: '#409eff',
            borderColor: '#fff',
            borderWidth: 2
          },
          emphasis: {
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(64, 158, 255, 0.9)' },
                { offset: 1, color: 'rgba(64, 158, 255, 0.3)' }
              ])
            }
          }
        }
      ]
    }]
  }
  
  chartInstance.value.setOption(option)
}

const handleDimensionChange = () => {
  // 根据不同维度更新数据
  if (selectedDimension.value === 'by_domain') {
    // 按领域分组显示
    knowledgePoints.value = [
      { id: 'd1', name: '基础理论', domain: '领域', mastery: 78 },
      { id: 'd2', name: '设计方法', domain: '领域', mastery: 68 },
      { id: 'd3', name: '开发实施', domain: '领域', mastery: 90 },
      { id: 'd4', name: '质量保证', domain: '领域', mastery: 45 },
      { id: 'd5', name: '项目管理', domain: '领域', mastery: 60 },
    ]
  } else if (selectedDimension.value === 'by_time') {
    // 按时间趋势
    knowledgePoints.value = [
      { id: 't1', name: '第 1 周', domain: '时间', mastery: 45 },
      { id: 't2', name: '第 2 周', domain: '时间', mastery: 58 },
      { id: 't3', name: '第 3 周', domain: '时间', mastery: 65 },
      { id: 't4', name: '第 4 周', domain: '时间', mastery: 72 },
      { id: 't5', name: '第 5 周', domain: '时间', mastery: 78 },
    ]
  } else {
    // 恢复原始数据
    knowledgePoints.value = [
      { id: 'kp1', name: '软件工程概述', domain: '基础理论', mastery: 85 },
      { id: 'kp2', name: '需求分析', domain: '基础理论', mastery: 72 },
      { id: 'kp3', name: '系统设计', domain: '设计方法', mastery: 68 },
      { id: 'kp4', name: '编码实践', domain: '开发实施', mastery: 90 },
      { id: 'kp5', name: '软件测试', domain: '质量保证', mastery: 45 },
      { id: 'kp6', name: '项目管理', domain: '项目管理', mastery: 60 },
      { id: 'kp7', name: '敏捷开发', domain: '开发方法', mastery: 78 },
      { id: 'kp8', name: '版本控制', domain: '开发工具', mastery: 92 },
    ]
  }
  
  initChart()
}

const handleRefresh = () => {
  initChart()
}

const handleBack = () => {
  router.back()
}

const handlePointClick = (point: KnowledgePoint) => {
  router.push({
    path: '/knowledge-graph',
    query: { highlight: point.id }
  })
}

watch(() => filteredPoints.value, () => {
  initChart()
}, { deep: true })

onMounted(() => {
  initChart()
  
  window.addEventListener('resize', () => {
    chartInstance.value?.resize()
  })
})
</script>

<style scoped lang="css">
.radar-page {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 20px;
}

.radar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.radar-title {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.dimension-select {
  width: 180px;
}

.radar-content {
  display: grid;
  grid-template-columns: 1fr 380px;
  gap: 20px;
}

.radar-card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.chart-container {
  width: 100%;
  height: 450px;
  margin-bottom: 24px;
}

.radar-summary {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.summary-item {
  text-align: center;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
}

.summary-label {
  font-size: 13px;
  color: #606266;
  margin-bottom: 8px;
}

.summary-value {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.summary-value.average {
  color: #409eff;
}

.summary-value.best {
  color: #67c23a;
}

.summary-value.weakest {
  color: #f56c6c;
}

.summary-value.total {
  color: #e6a23c;
}

.summary-percent {
  font-size: 14px;
  color: #909399;
  margin-top: 4px;
}

/* 详情列表 */
.detail-list {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  display: flex;
  flex-direction: column;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.list-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.search-input {
  width: 200px;
}

.list-content {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 500px;
}

.point-item {
  padding: 16px;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.point-item:hover {
  border-color: #409eff;
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.15);
}

.point-excellent {
  border-left: 3px solid #67c23a;
}

.point-good {
  border-left: 3px solid #409eff;
}

.point-average {
  border-left: 3px solid #e6a23c;
}

.point-poor {
  border-left: 3px solid #f56c6c;
}

.point-info {
  margin-bottom: 12px;
}

.point-name {
  font-size: 15px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 6px;
}

.point-meta {
  display: flex;
  gap: 8px;
}

.point-domain {
  font-size: 12px;
  color: #909399;
  background: #f5f7fa;
  padding: 2px 8px;
  border-radius: 4px;
}

.point-mastery {
  display: flex;
  align-items: center;
  gap: 12px;
}

.mastery-bar {
  flex: 1;
  height: 8px;
  background: #ebeef5;
  border-radius: 4px;
  overflow: hidden;
}

.mastery-fill {
  height: 100%;
  border-radius: 4px;
  transition: width 0.3s;
}

.bar-excellent {
  background: #67c23a;
}

.bar-good {
  background: #409eff;
}

.bar-average {
  background: #e6a23c;
}

.bar-poor {
  background: #f56c6c;
}

.mastery-value {
  font-size: 14px;
  font-weight: 600;
  min-width: 45px;
  text-align: right;
}

.value-excellent {
  color: #67c23a;
}

.value-good {
  color: #409eff;
}

.value-average {
  color: #e6a23c;
}

.value-poor {
  color: #f56c6c;
}
</style>
