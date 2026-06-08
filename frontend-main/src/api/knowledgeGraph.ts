import request from './request'
import { mockGetKnowledgeGraph, mockGetLearningPath, mockGetRecommendation, mockSearchQA, mockMarkAsMastered } from './mock-knowledgeGraph'
import type { KnowledgeGraphData, KnowledgePointDetail, LearningPathItem, RecommendationItem, QASearchResult } from '@/types/knowledgeGraph'

// 使用 Mock 数据（开发环境）
const USE_MOCK = true

export const getKnowledgeGraph = (courseId: number) => {
  if (USE_MOCK) {
    return mockGetKnowledgeGraph(courseId)
  }
  return request.get<KnowledgeGraphData, KnowledgeGraphData>(`/knowledge-graph/${courseId}`)
}

export const getKnowledgePointDetail = (id: string) => {
  if (USE_MOCK) {
    return Promise.resolve({
      id,
      name: '知识点名称',
      description: '知识点描述',
      courseId: 1,
    })
  }
  return request.get<KnowledgePointDetail, KnowledgePointDetail>(`/knowledge-point/${id}`)
}

export const getLearningPath = (courseId: number) => {
  if (USE_MOCK) {
    return mockGetLearningPath(courseId)
  }
  return request.get<LearningPathItem[], LearningPathItem[]>(`/courses/${courseId}/learning-path`)
}

export const getPrerequisites = (kpId: string) => {
  if (USE_MOCK) {
    return Promise.resolve([])
  }
  return request.get<KnowledgePointDetail[], KnowledgePointDetail[]>(`/knowledge-point/${kpId}/prerequisites`)
}

export const getRecommendation = (courseId: number) => {
  if (USE_MOCK) {
    return mockGetRecommendation(courseId)
  }
  return request.get<RecommendationItem[], RecommendationItem[]>(`/courses/${courseId}/recommendation`)
}

export const searchQA = (query: string) => {
  if (USE_MOCK) {
    return mockSearchQA(query)
  }
  return request.post<QASearchResult[], QASearchResult[]>('/qa/search', { query })
}

export const markAsMastered = (kpId: string) => {
  if (USE_MOCK) {
    return mockMarkAsMastered(kpId)
  }
  return request.post<void, void>(`/knowledge-point/${kpId}/master`)
}
