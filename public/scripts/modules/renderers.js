/**
 * 文件名称：public/scripts/modules/renderers.js
 * 文件作用：根据当前状态渲染首页、追问页、结果页与隐私弹窗。
 * ============================================
 * 目录结构
 * ============================================
 * 1. 辅助函数
 * 2. 模块配置
 * 3. 导航栏渲染
 * 4. 首页渲染
 * 5. 追问页渲染
 * 6. 结果页渲染
 * 7. 加载页与弹窗
 * 8. 主入口函数
 * ============================================
 */

import { MODULE_FLOWS, summarizeAnswersForDisplay } from './question-metadata.js';
import { escapeHtml, formatTextBlock } from '../utils/dom.js';

/* ============================================
   1. 辅助函数
   ============================================ */

/**
 * 判断是否存在未完成的草稿流程。
 */
function hasDraftFlow(state) {
  return Boolean(state.currentQuestion || state.isReviewReady || Object.keys(state.answers).length);
}

/* ============================================
   2. 模块配置 - 辅助数据
   ============================================ */

/**
 * 命理模块配置
 */
const MODULES = [
  {
    id: 'meihua',
    name: '梅花易数',
    description: '基于时间和问题起卦，快速判断事情吉凶',
    icon: '🌸',
    tag: '核心功能',
    color: 'primary'
  },
  {
    id: 'bazi',
    name: '四柱八字',
    description: '根据出生年月日时排盘，分析人生格局',
    icon: '📅',
    tag: '热门',
    color: 'success'
  },
  {
    id: 'liuyao',
    name: '六爻占卜',
    description: '通过六爻卦象，预测具体事项发展',
    icon: '🔮',
    tag: '热门',
    color: 'warning'
  },
  {
    id: 'ziwei',
    name: '紫微斗数',
    description: '根据生辰排盘，分析十四主星与四化飞星',
    icon: '⭐',
    tag: '进阶',
    color: 'info'
  },
  {
    id: 'qimen',
    name: '奇门遁甲',
    description: '古代兵家秘术，用于决策与趋吉避凶',
    icon: '🏯',
    tag: '进阶',
    color: 'dark'
  },
  {
    id: 'name',
    name: '姓名解析',
    description: '分析姓名笔画数理与五行配置',
    icon: '✍️',
    tag: '趣味',
    color: 'pink'
  },
  {
    id: 'age',
    name: '生辰推算',
    description: '根据年龄与生肖，推算本命年与流年运势',
    icon: '🎂',
    tag: '趣味',
    color: 'orange'
  }
];

/**
 * 获取模块名称
 */
function getModuleName(moduleId) {
  return MODULES.find(m => m.id === moduleId)?.name || '梅花易数';
}

/**
 * 获取模块图标
 */
function getModuleIcon(moduleId) {
  return MODULES.find(m => m.id === moduleId)?.icon || '🔮';
}

/* ============================================
   3. 导航栏渲染
   ============================================ */

/**
 * 渲染顶部导航栏。
 * @returns {string}
 */
function renderTopbar() {
  return `
    <header class="topbar">
      <div class="brand-mark">
        <span class="brand-seal" aria-hidden="true">易</span>
        <div>
          <h1 class="brand-title">AI 命理解读</h1>
          <p class="brand-subtitle">传统命理 + 大白话解读</p>
        </div>
      </div>
      <p class="topbar-note">
        本地草稿会在退出网页后自动清除，已生成的测算记录会匿名保存到云端。
      </p>
    </header>
  `;
}

/**
 * 渲染顶部合规提示。
 * @returns {string}
 */
function renderComplianceBanner() {
  return `
    <p class="compliance-banner">
      本产品仅供娱乐，不构成任何人生指导，请勿过度迷信。
    </p>
  `;
}

/**
 * 渲染首页。
 * @param {object} state 页面状态
 * @returns {string}
 */
function renderHomeView(state) {
  const hasDraft = hasDraftFlow(state);

  return `
    <section class="panel-scroll page-enter">
      <div class="panel-content hero-grid">
        <section>
          <p class="module-tag">AI 命理推算</p>
          <h2 class="hero-title">
            用更轻松的方式，
            <span class="text-accent">读懂这次起意。</span>
          </h2>
          <p class="hero-copy">
            这是一个面向年轻人的 AI 命理网页应用。提供七种传统命理算法，用大白话解读，不绕弯子。
          </p>
          <ul class="hero-points">
            <li>传统命理逻辑 + 大白话解释，降低理解门槛。</li>
            <li>支持逐步追问、返回修改、暂停后继续填写。</li>
            <li>移动端优先设计，适合碎片化时间快速完成测算。</li>
            <li>本地草稿即算即清，已生成的测算记录会匿名保存，避免保留无关敏感信息。</li>
          </ul>
        </section>

        <aside class="hero-side-card">
          <h3 class="module-title">当前开放模块</h3>
          <p class="module-copy">
            已开放梅花易数、四柱八字、六爻占卜、紫微斗数、奇门遁甲、姓名解析、生辰推算七种命理算法。
          </p>
          <div class="stats-grid" style="margin-top: var(--space-lg);">
            <div class="stat-card">
              <span class="stat-label">开放模块</span>
              <span class="stat-value">7 种</span>
            </div>
            <div class="stat-card">
              <span class="stat-label">交互方式</span>
              <span class="stat-value">逐步追问</span>
            </div>
            <div class="stat-card">
              <span class="stat-label">隐私策略</span>
              <span class="stat-value">退出即清除</span>
            </div>
          </div>
        </aside>
      </div>
    </section>

    <section class="module-grid page-enter">
      ${MODULES.map(module => `
        <article class="module-card">
          <span class="module-tag ${module.color}">${module.tag}</span>
          <h3 class="module-title">${module.icon} ${module.name}</h3>
          <p class="module-copy">
            ${module.description}
          </p>
          <div class="module-actions">
            ${module.id === state.selectedModule && hasDraft 
              ? `<button class="button button-primary" data-action="resume-flow">继续填写</button>
                 <button class="button button-secondary" data-action="clear-draft">重新开始</button>`
              : `<button class="button button-primary" data-action="start-flow" data-module="${module.id}">开始测算</button>`
            }
          </div>
        </article>
      `).join('')}
    </section>
  `;
}

/* ============================================
   4. 首页渲染 - 进度与摘要
   ============================================ */

/**
 * 渲染进度与已填写摘要。
 * @param {object} state 页面状态
 * @returns {string}
 */
function renderSummarySection(state) {
  const module = state.selectedModule || 'meihua';
  const summaryItems = summarizeAnswersForDisplay(state.answers, module);
  const flow = MODULE_FLOWS[module] || MODULE_FLOWS.meihua;
  
  // 计算总题数（考虑条件性问题）
  let totalCount = flow.length;
  if (flow.includes('timeDetail') && state.answers.timeMode !== 'specific') {
    totalCount -= 1;
  }
  
  // 计算已完成题数
  let completedCount = summaryItems.length;
  if (flow.includes('extraDetail') && Object.prototype.hasOwnProperty.call(state.answers, 'extraDetail')) {
    completedCount += 1;
  }
  
  const progressPercent = Math.max(8, Math.min(100, Math.round((completedCount / totalCount) * 100)));

  return `
    <div class="progress-wrap">
      <div class="progress-copy">
        <span>当前进度</span>
        <span>${completedCount}/${totalCount}</span>
      </div>
      <div class="progress-track">
        <div class="progress-fill" style="width: ${progressPercent}%"></div>
      </div>
    </div>
    ${
      summaryItems.length
        ? `
          <section class="summary-card">
            <h3 class="module-title">已填写信息</h3>
            <div class="summary-grid">
              ${summaryItems
                .map(
                  (item) => `
                    <div class="summary-item">
                      <span class="summary-label">${escapeHtml(item.label)}</span>
                      <span class="summary-value">${escapeHtml(item.value)}</span>
                    </div>
                  `
                )
                .join('')}
            </div>
          </section>
        `
        : ''
    }
  `;
}

/**
 * 渲染单选题。
 * @param {object} question 当前问题配置
 * @param {string} selectedValue 当前已选值
 * @returns {string}
 */
function renderSingleSelect(question, selectedValue) {
  return `
    <div class="choice-grid">
      ${question.options
        .map(
          (option) => `
            <label>
              <input
                class="choice-input"
                type="radio"
                name="questionValue"
                value="${escapeHtml(option.value)}"
                ${selectedValue === option.value ? 'checked' : ''}
              />
              <span class="choice-card">
                <span class="choice-title">${escapeHtml(option.label)}</span>
                <span class="choice-description">${escapeHtml(option.description || '')}</span>
              </span>
            </label>
          `
        )
        .join('')}
    </div>
  `;
}

/**
 * 渲染输入类问题。
 * @param {object} question 当前问题配置
 * @param {string} currentValue 当前已填值
 * @returns {string}
 */
function renderTextInput(question, currentValue) {
  if (question.inputType === 'textarea') {
    return `
      <label>
        <span class="field-label">${escapeHtml(question.label)}</span>
        <textarea
          class="field-control"
          name="questionValue"
          placeholder="${escapeHtml(question.placeholder || '')}"
        >${escapeHtml(currentValue || '')}</textarea>
      </label>
    `;
  }

  return `
    <label>
      <span class="field-label">${escapeHtml(question.label)}</span>
      <input
        class="field-control"
        type="text"
        name="questionValue"
        value="${escapeHtml(currentValue || '')}"
        placeholder="${escapeHtml(question.placeholder || '')}"
      />
    </label>
  `;
}

/**
 * 渲染追问中间态。
 * @returns {string}
 */
function renderPendingQuestion() {
  return `
    <section class="empty-state">
      <h3 class="question-title">正在整理下一步追问</h3>
      <p class="question-help">会尽量少问废话，把问题收得更准一点。</p>
    </section>
  `;
}

/**
 * 渲染追问表单。
 * @param {object} state 页面状态
 * @returns {string}
 */
function renderQuestionForm(state) {
  const question = state.currentQuestion;
  const currentValue = state.answers[question.id] || '';

  return `
    <form id="question-form" class="form-card">
      <div>
        <h3 class="question-title">${escapeHtml(question.question)}</h3>
        <p class="question-help">${escapeHtml(question.helpText || '')}</p>
      </div>

      ${
        question.inputType === 'single-select'
          ? renderSingleSelect(question, currentValue)
          : renderTextInput(question, currentValue)
      }

      <div class="form-actions">
        <button class="button button-secondary" type="button" data-action="pause-flow">返回首页</button>
        <button class="button button-ghost" type="button" data-action="go-back">上一步</button>
        ${question.allowSkip ? '<button class="button button-text" type="button" data-action="skip-question">跳过这步</button>' : ''}
        <button class="button button-primary" type="submit">下一步</button>
      </div>
    </form>
  `;
}

/**
 * 渲染提交解读前的确认区。
 * @param {object} state 页面状态
 * @returns {string}
 */
function renderReviewState(state) {
  const moduleName = MODULES.find(m => m.id === state.selectedModule)?.name || '命理';
  
  return `
    <section class="review-state">
      <div>
        <h3 class="question-title">信息已收齐，可以获取${moduleName}解读了</h3>
        <p class="question-help">结果会先给核心判断，再给简化解析和可落地建议。</p>
      </div>
      <div class="result-actions">
        <button class="button button-secondary" type="button" data-action="pause-flow">返回首页</button>
        <button class="button button-ghost" type="button" data-action="go-back">上一步</button>
        <button class="button button-primary" type="button" data-action="generate-reading">获取解读</button>
      </div>
    </section>
  `;
}

/* ============================================
   5. 追问页渲染
   ============================================ */

/**
 * 渲染追问页。
 * @param {object} state 页面状态
 * @returns {string}
 */
function renderQuestionView(state) {
  const shouldRenderPendingState =
    state.questionPending || (!state.currentQuestion && !state.isReviewReady);
  const moduleName = getModuleName(state.selectedModule);
  const moduleIcon = getModuleIcon(state.selectedModule);

  return `
    <section class="panel-scroll page-enter">
      <div class="panel-content content-grid two-columns">
        <section class="form-card">
          <div>
            <p class="module-tag">${moduleIcon} ${moduleName}追问</p>
            <h2 class="section-title">逐步补全这次测算信息</h2>
            <p class="section-subtitle">支持暂停、返回和修改，尽量少问废话，尽量问到点上。</p>
          </div>
          ${renderSummarySection(state)}
        </section>

        <section class="summary-card">
          ${
            shouldRenderPendingState
              ? renderPendingQuestion()
              : state.isReviewReady
                ? renderReviewState(state)
                : renderQuestionForm(state)
          }
        </section>
      </div>
    </section>
  `;
}

/* ============================================
   6. 结果页渲染
   ============================================ */

/**
 * 渲染追问消息列表（用于结果页上方）。
 * @param {Array<{role: string, content: string}>} messages 消息列表
 * @returns {string}
 */
function renderFollowUpMessages(messages) {
  if (!messages || !messages.length) {
    return '';
  }

  return `
    <div class="followup-messages">
      ${messages
        .map(
          (message) => `
            <div class="followup-bubble ${message.role === 'user' ? 'followup-bubble-user' : 'followup-bubble-assistant'}">
              <p>${formatTextBlock(message.content)}</p>
            </div>
          `
        )
        .join('')}
    </div>
  `;
}

/**
 * 渲染解读结果页。
 * @param {object} state 页面状态
 * @returns {string}
 */
function renderResultView(state) {
  const reading = state.reading;
  const moduleName = getModuleName(state.selectedModule);
  const moduleIcon = getModuleIcon(state.selectedModule);

  return `
    <section class="panel-scroll page-enter">
      <div class="panel-content content-grid">
        <div class="result-highlight">
          <h3>${moduleIcon} ${moduleName} · 核心结果</h3>
          <p>${formatTextBlock(reading.coreResult || '')}</p>
        </div>

        <section class="analysis-grid">
          ${(reading.analysis || [])
            .map(
              (item) => `
                <article class="analysis-item">
                  <h4>${escapeHtml(item.title || '')}</h4>
                  <p>${formatTextBlock(item.content || '')}</p>
                </article>
              `
            )
            .join('')}
        </section>

        <article class="result-card">
          <h3>个性化建议</h3>
          <ul class="advice-list">
            ${(reading.advice || [])
              .map((item) => `<li>${escapeHtml(item)}</li>`)
              .join('')}
          </ul>
        </article>

        <article class="chat-card">
          <h3>结果答疑</h3>
          <p class="section-subtitle" style="margin-bottom: var(--space-md);">
            如果你想继续问解读内容、时机判断或怎么理解结果，可以直接追问。
          </p>

          <div class="chat-stream">
            ${
              state.followUpMessages.length
                ? state.followUpMessages
                    .map(
                      (message) => `
                        <div class="chat-bubble ${message.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-assistant'}">
                          <span class="chat-label">${message.role === 'user' ? '你' : `${moduleName}助手`}</span>
                          <p>${formatTextBlock(message.content)}</p>
                        </div>
                      `
                    )
                    .join('')
                : `
                  <div class="placeholder-list">
                    <p>你可以这样问：</p>
                    <p>"为什么会得出这个结果？"</p>
                    <p>"我接下来最该注意什么？"</p>
                    <p>"如果我想推进，时机该怎么把握？"</p>
                  </div>
                `
            }
          </div>

          <form id="follow-up-form" class="form-card">
            <label>
              <span class="field-label">继续提问</span>
              <textarea
                class="field-control"
                name="followUpQuestion"
                placeholder="请输入你想继续追问的问题"
              ></textarea>
            </label>
            <div class="result-actions">
              <button class="button button-secondary" type="button" data-action="back-home">返回首页</button>
              <button class="button button-ghost" type="button" data-action="restart-flow">重新测算</button>
              <button class="button button-primary" type="submit" ${state.followUpPending ? 'disabled' : ''}>
                ${state.followUpPending ? '答疑中...' : '继续提问'}
              </button>
            </div>
          </form>
        </article>
      </div>
    </section>
  `;
}

/* ============================================
   7. 加载页与弹窗
   ============================================ */

/**
 * 渲染解读生成中的加载页。
 * @param {object} state 页面状态
 * @returns {string}
 */
function renderLoadingView(state) {
  const moduleName = getModuleName(state.selectedModule);
  
  return `
    <section class="panel-scroll page-enter">
      <div class="panel-content loading-screen">
        <div class="bagua-loader" aria-hidden="true">
          <span class="loader-core">${moduleName}</span>
        </div>
        <div class="cloud-row" aria-hidden="true">
          <span class="cloud-shape"></span>
          <span class="cloud-shape cloud-delay"></span>
        </div>
        <div>
          <h2 class="section-title">正在生成解读</h2>
          <p class="section-subtitle">${escapeHtml(state.loadingMessage || '请稍候...')}</p>
        </div>
      </div>
    </section>
  `;
}

/**
 * 渲染隐私提示弹窗。
 * @param {object} state 页面状态
 * @returns {string}
 */
function renderPrivacyModal(state) {
  if (state.privacyAccepted) {
    return '';
  }

  return `
    <div class="modal-mask">
      <section class="modal-card">
        <div class="panel-content">
          <h2>隐私提示</h2>
          <p>你填写的信息会用于本次推算，浏览器本地草稿会在退出网页后自动清除。</p>
          <p>当前版本会匿名保存已生成的测算记录，请勿输入与测算无关的敏感信息。</p>
          <div class="module-actions">
            <button class="button button-primary" type="button" data-action="accept-privacy">我知道了</button>
          </div>
        </div>
      </section>
    </div>
  `;
}

/**
 * 渲染底部说明。
 * @returns {string}
 */
function renderFooterNote() {
  return `
    <footer class="footer-note">
      <strong>说明：</strong>
      本产品仅供娱乐，不构成任何人生指导。浏览器本地草稿会在关闭或退出网页后自动清除，已生成的测算记录会匿名保存。
    </footer>
  `;
}

/**
 * 根据当前状态选择页面主体内容。
 * @param {object} state 页面状态
 * @returns {string}
 */
function renderMainContent(state) {
  if (state.loadingMessage) {
    return renderLoadingView(state);
  }

  if (state.currentView === 'question') {
    return renderQuestionView(state);
  }

  if (state.currentView === 'result' && state.reading) {
    return renderResultView(state);
  }

  return renderHomeView(state);
}

/**
 * 统一渲染整个应用。
 * @param {HTMLElement} rootRoot 挂载节点
 * @param {object} state 页面状态
 */
export function renderApp(rootRoot, state) {
  rootRoot.innerHTML = `
    <div class="site-shell">
      <div class="page-container">
        ${state.noticeMessage ? `<div class="notice-toast">${escapeHtml(state.noticeMessage)}</div>` : ''}
        ${renderTopbar()}
        ${renderComplianceBanner()}
        <main class="page-main">
          ${renderMainContent(state)}
        </main>
        ${renderFooterNote()}
      </div>
      ${renderPrivacyModal(state)}
    </div>
  `;
}
