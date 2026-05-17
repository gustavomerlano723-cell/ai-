/**
 * 文件名称：public/scripts/modules/state-manager.js
 * 文件作用：集中管理前端页面状态，避免逻辑散落在多个文件中。
 */

import { FLOW_ORDER } from './question-metadata.js';

export const MODULE_TYPES = {
  MEIHUA: 'meihua',
  BAZI: 'bazi',
  LIUYAO: 'liuyao',
  ZIWEI: 'ziwei',
  QIMEN: 'qimen',
  NAME: 'name',
  AGE: 'age'
};

/**
 * 创建初始状态对象。
 * @returns {object}
 */
function createInitialState() {
  return {
    currentView: 'home',
    selectedModule: null,
    answers: {},
    questionHistory: [],
    currentQuestion: null,
    isReviewReady: false,
    reading: null,
    followUpMessages: [],
    questionPending: false,
    followUpPending: false,
    loadingMessage: '',
    privacyAccepted: false,
    noticeMessage: ''
  };
}

let state = createInitialState();

/**
 * 清理某个问题之后的下游答案。
 * @param {string} questionId 当前被修改的问题 ID
 */
function clearDownstreamAnswers(questionId) {
  const currentIndex = FLOW_ORDER.indexOf(questionId);

  if (currentIndex === -1) {
    return;
  }

  const downstreamFields = FLOW_ORDER.slice(currentIndex + 1);

  downstreamFields.forEach((field) => {
    delete state.answers[field];
  });

  state.questionHistory = state.questionHistory.filter(
    (item) => !downstreamFields.includes(item.id)
  );
}

/**
 * 获取当前状态快照。
 * @returns {object}
 */
export function getState() {
  return state;
}

/**
 * 接受隐私提示。
 */
export function acceptPrivacy() {
  state.privacyAccepted = true;
}

/**
 * 设置当前主视图。
 * @param {'home' | 'question' | 'result'} viewName 视图名称
 */
export function setCurrentView(viewName) {
  state.currentView = viewName;
}

/**
 * 设置选中的命理模块。
 * @param {string} moduleId 模块 ID
 */
export function setSelectedModule(moduleId) {
  state.selectedModule = moduleId;
}

/**
 * 设置当前追问加载态。
 * @param {boolean} isPending 是否加载中
 */
export function setQuestionPending(isPending) {
  state.questionPending = isPending;
}

/**
 * 设置当前答疑加载态。
 * @param {boolean} isPending 是否加载中
 */
export function setFollowUpPending(isPending) {
  state.followUpPending = isPending;
}

/**
 * 打开或关闭全屏加载态。
 * @param {string} message 加载提示文案，传空字符串表示关闭
 */
export function openLoadingScreen(message) {
  state.loadingMessage = message;
}

/**
 * 设置当前问题并切换到追问视图。
 * @param {object | null} question 当前问题
 */
export function setCurrentQuestion(question) {
  state.currentQuestion = question;
  state.isReviewReady = false;
  state.currentView = 'question';
}

/**
 * 标记为“可提交解读”状态。
 */
export function markReviewReady() {
  state.currentQuestion = null;
  state.isReviewReady = true;
  state.currentView = 'question';
}

/**
 * 保存当前问题答案。
 * @param {object} question 当前问题对象
 * @param {string} value 用户填写的值
 */
export function saveAnswer(question, value) {
  clearDownstreamAnswers(question.id);
  state.answers[question.id] = value;
  state.questionHistory = state.questionHistory.filter((item) => item.id !== question.id);
  state.questionHistory.push(question);
  state.currentQuestion = null;
  state.isReviewReady = false;
}

/**
 * 返回上一步。
 */
export function goBackOneStep() {
  if (!state.questionHistory.length) {
    state.currentView = 'home';
    state.currentQuestion = null;
    state.isReviewReady = false;
    return;
  }

  const previousQuestion = state.questionHistory.pop();
  delete state.answers[previousQuestion.id];
  clearDownstreamAnswers(previousQuestion.id);
  state.currentQuestion = previousQuestion;
  state.isReviewReady = false;
  state.currentView = 'question';
}

/**
 * 暂停当前流程并返回首页，但保留已填写草稿。
 */
export function pauseToHome() {
  state.currentView = 'home';
}

/**
 * 写入解读结果并切换到结果页。
 * @param {object} reading 解读结果
 */
export function setReading(reading) {
  state.reading = reading;
  state.currentView = 'result';
  state.followUpMessages = [];
  state.loadingMessage = '';
  state.questionPending = false;
  state.followUpPending = false;
}

/**
 * 重置测算流程。
 * @param {{ preservePrivacyAccepted?: boolean }} options 额外配置
 */
export function resetFortuneFlow(options = {}) {
  const shouldPreservePrivacy = options.preservePrivacyAccepted !== false;
  const preservedPrivacyAccepted = shouldPreservePrivacy ? state.privacyAccepted : false;

  state = createInitialState();
  state.privacyAccepted = preservedPrivacyAccepted;
}

/**
 * 判断是否存在未完成的草稿流程。
 * @param {object} stateObj 状态对象
 * @returns {boolean}
 */
export function hasDraftFlow(stateObj) {
  return Boolean(stateObj.currentQuestion || stateObj.isReviewReady || Object.keys(stateObj.answers).length);
}

/**
 * 追加一条追问消息。
 * @param {'user' | 'assistant'} role 消息角色
 * @param {string} content 消息内容
 */
export function pushFollowUpMessage(role, content) {
  state.followUpMessages.push({
    role,
    content
  });
}

/**
 * 展示顶部提示。
 * @param {string} message 提示内容
 */
export function showNotice(message) {
  state.noticeMessage = message;
}

/**
 * 清除顶部提示。
 */
export function clearNotice() {
  state.noticeMessage = '';
}
