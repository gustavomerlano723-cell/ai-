/**
 * 文件名称：public/scripts/main.js
 * 文件作用：前端启动入口，负责绑定事件、调接口并驱动页面状态流转。
 */

import {
  fetchFollowUpAnswer,
  fetchInterpretation,
  fetchNextQuestion
} from './services/api-service.js';
import { loadSupabaseConfig } from './services/supabase-service.js';
import {
  acceptPrivacy,
  clearNotice,
  getState,
  goBackOneStep,
  hasDraftFlow,
  markReviewReady,
  openLoadingScreen,
  pauseToHome,
  pushFollowUpMessage,
  resetFortuneFlow,
  saveAnswer,
  setCurrentQuestion,
  setCurrentView,
  setFollowUpPending,
  setQuestionPending,
  setReading,
  setSelectedModule,
  showNotice
} from './modules/state-manager.js';
import { renderApp } from './modules/renderers.js';
import { isBlank, readQuestionValue } from './utils/dom.js';

const rootElement = document.getElementById('app');
let noticeTimer = null;

/**
 * 统一触发页面重绘。
 */
function refreshView() {
  if (!rootElement) {
    console.error('无法找到应用挂载点 #app');
    return;
  }

  renderApp(rootElement, getState());
}

/**
 * 以短提示方式告知用户当前动作结果。
 * @param {string} message 需要展示的提示文案
 */
function notify(message) {
  showNotice(message);
  refreshView();

  window.clearTimeout(noticeTimer);
  noticeTimer = window.setTimeout(() => {
    clearNotice();
    refreshView();
  }, 2400);
}

/**
 * 清除浏览器端暂态信息。
 * 这里不使用本地持久化存储，同时主动清理 sessionStorage 和 Cache Storage。
 */
function clearTransientBrowserData() {
  resetFortuneFlow({ preservePrivacyAccepted: false });

  try {
    window.sessionStorage.clear();
  } catch (error) {
    // 某些浏览器隐私模式下可能禁用 sessionStorage，这里静默处理即可。
  }

  if ('caches' in window) {
    window.caches.keys().then((cacheNames) => {
      cacheNames.forEach((cacheName) => {
        window.caches.delete(cacheName);
      });
    }).catch(() => {
      // Cache Storage 不可用时不阻断页面流程。
    });
  }
}

/**
 * 拉取下一道追问。
 */
async function loadNextQuestion() {
  setCurrentView('question');
  setQuestionPending(true);
  refreshView();

  try {
    const state = getState();
    const response = await fetchNextQuestion(state.answers, state.selectedModule);

    if (response.completed) {
      markReviewReady();
    } else {
      setCurrentQuestion(response.question);
    }
  } catch (error) {
    notify(error.message || '追问加载失败，请稍后再试。');
  } finally {
    setQuestionPending(false);
    refreshView();
  }
}

/**
 * 进入命理测算流程。
 * @param {{ restart?: boolean, module?: string }} options 入口配置
 */
async function enterFortuneFlow(options = {}) {
  const currentModule = getState().selectedModule;
  
  if (options.restart) {
    resetFortuneFlow();
  }

  if (options.module) {
    setSelectedModule(options.module);
  } else if (currentModule && options.restart) {
    setSelectedModule(currentModule);
  }

  const currentState = getState();

  if (currentState.currentQuestion || currentState.isReviewReady) {
    setCurrentView('question');
    refreshView();
    return;
  }

  await loadNextQuestion();
}

/**
 * 提交当前问题答案。
 * @param {HTMLFormElement | null} formElement 当前问题所在表单
 * @param {boolean} skipCurrentQuestion 是否跳过当前问题
 */
async function submitCurrentQuestion(formElement, skipCurrentQuestion = false) {
  const currentState = getState();
  const currentQuestion = currentState.currentQuestion;

  if (!currentQuestion || currentState.questionPending) {
    return;
  }

  const answerValue = skipCurrentQuestion ? '' : readQuestionValue(formElement, currentQuestion);

  if (!skipCurrentQuestion && isBlank(answerValue)) {
    notify(currentQuestion.inputType === 'single-select' ? '请先选择一个选项。' : '请先填写当前内容。');
    return;
  }

  saveAnswer(currentQuestion, answerValue);
  await loadNextQuestion();
}

/**
 * 获取模块显示名称。
 * @param {string} moduleId 模块ID
 * @returns {string} 模块名称
 */
function getModuleDisplayName(moduleId) {
  const moduleNames = {
    meihua: '梅花易数',
    bazi: '四柱八字',
    liuyao: '六爻占卜',
    ziwei: '紫微斗数',
    qimen: '奇门遁甲',
    name: '姓名解析',
    age: '生辰推算'
  };
  return moduleNames[moduleId] || '命理';
}

/**
 * 生成命理解读。
 */
async function generateReading() {
  const state = getState();
  const moduleName = getModuleDisplayName(state.selectedModule);
  
  openLoadingScreen(`正在结合${moduleName}知识生成解读，请稍候...`);
  refreshView();

  try {
    const reading = await fetchInterpretation(state.answers, state.selectedModule);
    setReading(reading);

    if (reading.recordSaved === false) {
      notify('解读已生成，但测算记录暂未保存到云端。');
    }
  } catch (error) {
    notify(error.message || '解读生成失败，请稍后再试。');
  } finally {
    openLoadingScreen('');
    refreshView();
  }
}

/**
 * 提交结果追问。
 * @param {HTMLFormElement | null} formElement 追问表单
 */
async function submitFollowUpQuestion(formElement) {
  const currentState = getState();

  if (currentState.followUpPending) {
    return;
  }

  const questionField = formElement?.querySelector('[name="followUpQuestion"]');
  const userQuestion = questionField?.value?.trim() || '';

  if (!userQuestion) {
    notify('请输入想继续追问的问题。');
    return;
  }

  pushFollowUpMessage('user', userQuestion);
  setFollowUpPending(true);
  refreshView();
  questionField.value = '';

  try {
    const answerPayload = await fetchFollowUpAnswer({
      answers: currentState.answers,
      reading: currentState.reading,
      question: userQuestion,
      history: getState().followUpMessages,
      module: currentState.selectedModule
    });

    pushFollowUpMessage('assistant', answerPayload.answer);
  } catch (error) {
    notify(error.message || '答疑失败，请稍后再试。');
  } finally {
    setFollowUpPending(false);
    refreshView();
  }
}

/**
 * 根据按钮动作执行对应逻辑。
 * @param {string} action 动作标识
 * @param {string} moduleId 模块ID（可选）
 */
async function handleAction(action, moduleId = null) {
  switch (action) {
    case 'accept-privacy':
      acceptPrivacy();
      refreshView();
      return;

    case 'start-flow':
      await enterFortuneFlow({ module: moduleId });
      return;

    case 'resume-flow':
      await enterFortuneFlow();
      return;

    case 'restart-flow':
      await enterFortuneFlow({ restart: true });
      return;

    case 'clear-draft':
      resetFortuneFlow();
      refreshView();
      return;

    case 'pause-flow':
      pauseToHome();
      refreshView();
      return;

    case 'go-back':
      goBackOneStep();
      refreshView();
      return;

    case 'skip-question': {
      const questionForm = rootElement.querySelector('#question-form');
      await submitCurrentQuestion(questionForm, true);
      return;
    }

    case 'generate-reading':
      await generateReading();
      return;

    case 'back-home':
      resetFortuneFlow();
      refreshView();
      return;

    case 'coming-soon':
      notify('该板块将在后期迭代上线。');
      return;

    default:
      return;
  }
}

/**
 * 绑定页面交互事件。
 */
function bindEvents() {
  rootElement.addEventListener('click', async (event) => {
    const actionTarget = event.target.closest('[data-action]');

    if (!actionTarget) {
      return;
    }

    const action = actionTarget.dataset.action;
    const moduleId = actionTarget.dataset.module;

    if (!getState().privacyAccepted && action !== 'accept-privacy') {
      return;
    }

    await handleAction(action, moduleId);
  });

  rootElement.addEventListener('submit', async (event) => {
    const formElement = event.target;

    if (!(formElement instanceof HTMLFormElement)) {
      return;
    }

    event.preventDefault();

    if (!getState().privacyAccepted) {
      return;
    }

    if (formElement.id === 'question-form') {
      await submitCurrentQuestion(formElement, false);
      return;
    }

    if (formElement.id === 'follow-up-form') {
      await submitFollowUpQuestion(formElement);
    }
  });

  // 当用户离开网页时，主动清除所有暂态信息。
  window.addEventListener('pagehide', clearTransientBrowserData);
  window.addEventListener('beforeunload', clearTransientBrowserData);
}

bindEvents();

// 页面启动时优先拉取公开运行配置，保证后续如需访问 Supabase 时可直接复用。
loadSupabaseConfig().catch((error) => {
  console.warn('Supabase 公开配置加载失败：', error);
});

refreshView();
