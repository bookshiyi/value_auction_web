<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

// 预设的讨论问题
const discussionQuestions = [
  '你最满意的拍品是哪个？',
  '你最遗憾错过了哪些拍品？',
  '你认为哪些词条的价值被低估或高估了？',
  '有没有哪些是本来你觉得很重要但最终没有拍到的？',
  '拍到的这些价值观，对你来说意味着什么？',
]

// 返回汇总页面
function goBack() {
  router.push('/summary')
}
</script>

<template>
  <div class="discussion-stage">
    <div class="header">
      <h1>讨论互动</h1>
    </div>

    <div class="questions-list">
      <div v-for="(question, index) in discussionQuestions" :key="index" class="question-item">
        <span class="question-number">{{ index + 1 }}.</span>
        <span class="question-text">{{ question }}</span>
      </div>
    </div>

    <div class="actions">
      <button class="btn btn-secondary" @click="goBack">返回汇总</button>
    </div>
  </div>
</template>

<style scoped>
.discussion-stage {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 24px;
  padding-bottom: 120px;
}

.header {
  text-align: center;
  margin-bottom: 32px;
}

h1 {
  font-size: 4vw;
  color: var(--color-heading);
  margin-bottom: 8px;
}

.subtitle {
  font-size: 1.2vw;
  color: var(--color-text);
  opacity: 0.8;
}

.questions-list {
  /* max-width: 900px; */
  margin: 0 auto 32px auto;
}

.question-item {
  display: flex;
  align-items: flex-start;
  padding: 20px;
  margin-bottom: 16px;
  background: var(--color-background-soft);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  line-height: 1.6;
}

.question-number {
  font-size: 30px;
  font-weight: 700;
  color: var(--color-primary);
  margin-right: 16px;
  min-width: 30px;
}

.question-text {
  font-size: 26px;
  color: var(--color-text);
  flex: 1;
}

.actions {
  display: flex;
  justify-content: center;
  margin-top: 32px;
}

.btn {
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-secondary {
  background: var(--color-background-soft);
  color: var(--color-text);
  border: 1px solid var(--color-border);
}

.btn-secondary:hover {
  background: var(--color-background);
}

@media (max-width: 768px) {
  h1 {
    font-size: 6vw;
  }

  .subtitle {
    font-size: 3vw;
  }

  .question-item {
    padding: 16px;
    margin-bottom: 12px;
  }

  .question-number {
    font-size: 18px;
    margin-right: 12px;
    min-width: 25px;
  }

  .question-text {
    font-size: 15px;
  }
}
</style>
