/**
 * 文件名称：src/services/fortune-service.js
 * 文件作用：统一编排追问、解读与结果答疑的业务流程。
 */

import {
  FOLLOW_UP_SCHEMA,
  INTERPRETATION_SCHEMA,
  QUESTION_REWRITE_SCHEMA,
  buildFollowUpPrompt,
  buildInterpretationPrompt,
  buildQuestionRewritePrompt
} from '../templates/system-prompts.js';
import {
  buildQuestionCard,
  getCompletedQuestionCount,
  getNextQuestionId,
  getTotalQuestionCount,
  normalizeAnswers,
  summarizeAnswers
} from '../templates/question-flow.js';
import {
  isAiConfigured,
  requestStructuredOutput
} from './openai-service.js';
import { saveReadingRecord } from './reading-record-service.js';

/**
 * 获取下一道追问。
 * @param {object} params 参数对象
 * @param {object} params.answers 用户当前答案
 * @param {object} params.config 服务端配置
 * @param {string} params.module 当前命理模块
 * @returns {Promise<object>}
 */
export async function getNextQuestion({ answers, config, module = 'meihua' }) {
  const normalizedAnswers = normalizeAnswers(answers, module);
  const nextQuestionId = getNextQuestionId(normalizedAnswers, module);
  const progress = {
    current: getCompletedQuestionCount(normalizedAnswers, module),
    total: getTotalQuestionCount(normalizedAnswers, module)
  };

  if (!nextQuestionId) {
    return {
      completed: true,
      question: null,
      progress,
      summary: summarizeAnswers(normalizedAnswers, module)
    };
  }

  let questionCard = buildQuestionCard(nextQuestionId, normalizedAnswers, module);

  if (isAiConfigured(config)) {
    try {
      const prompt = buildQuestionRewritePrompt(questionCard, normalizedAnswers, module);
      const rewrittenQuestion = await requestStructuredOutput({
        config,
        systemPrompt: prompt.systemPrompt,
        userPrompt: prompt.userPrompt,
        schemaName: 'fortune_question_rewrite',
        schema: QUESTION_REWRITE_SCHEMA,
        maxOutputTokens: 300
      });

      questionCard = {
        ...questionCard,
        question: rewrittenQuestion.question || questionCard.question,
        helpText: rewrittenQuestion.helpText || questionCard.helpText
      };
    } catch (error) {
      console.warn('AI 提问润色失败，已自动回退到默认问题文案。');
    }
  }

  return {
    completed: false,
    question: questionCard,
    progress,
    summary: summarizeAnswers(normalizedAnswers, module)
  };
}

/**
 * 生成命理解读。
 * @param {object} params 参数对象
 * @param {object} params.answers 用户当前答案
 * @param {object} params.config 服务端配置
 * @param {string} params.module 当前命理模块
 * @returns {Promise<object>}
 */
export async function generateInterpretation({ answers, config, module = 'meihua' }) {
  const normalizedAnswers = normalizeAnswers(answers, module);

  if (getNextQuestionId(normalizedAnswers, module)) {
    throw new Error('信息尚未填写完整，请先完成追问。');
  }

  const prompt = buildInterpretationPrompt(normalizedAnswers, module);
  const aiReading = await requestStructuredOutput({
    config,
    systemPrompt: prompt.systemPrompt,
    userPrompt: prompt.userPrompt,
    schemaName: 'fortune_reading',
    schema: INTERPRETATION_SCHEMA,
    maxOutputTokens: 1600
  });

  const readingResult = {
    coreResult: aiReading.coreResult,
    analysis: Array.isArray(aiReading.analysis) ? aiReading.analysis : [],
    advice: Array.isArray(aiReading.advice) ? aiReading.advice : []
  };

  try {
    const recordResult = await saveReadingRecord({
      config,
      module,
      answers: normalizedAnswers,
      reading: readingResult
    });

    return {
      ...readingResult,
      recordId: recordResult.recordId,
      recordSaved: recordResult.saved
    };
  } catch (error) {
    console.warn('测算记录保存失败，已跳过落库。', error);

    return {
      ...readingResult,
      recordId: '',
      recordSaved: false
    };
  }
}

/**
 * 生成结果答疑。
 * @param {object} params 参数对象
 * @param {object} params.answers 用户当前答案
 * @param {object} params.reading 当前解读结果
 * @param {string} params.question 用户追问
 * @param {Array<{role: string, content: string}>} params.history 历史消息
 * @param {object} params.config 服务端配置
 * @param {string} params.module 当前命理模块
 * @returns {Promise<object>}
 */
export async function answerFollowUp({
  answers,
  reading,
  question,
  history,
  config,
  module = 'meihua'
}) {
  const normalizedAnswers = normalizeAnswers(answers, module);
  const safeReading = reading && typeof reading === 'object'
    ? reading
    : { coreResult: '', analysis: [], advice: [] };

  const prompt = buildFollowUpPrompt({
    answers: normalizedAnswers,
    reading: safeReading,
    question,
    history,
    module
  });

  const aiAnswer = await requestStructuredOutput({
    config,
    systemPrompt: prompt.systemPrompt,
    userPrompt: prompt.userPrompt,
    schemaName: 'fortune_follow_up',
    schema: FOLLOW_UP_SCHEMA,
    maxOutputTokens: 900
  });

  return {
    answer: aiAnswer.answer
  };
}
