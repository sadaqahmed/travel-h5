<template>
  <div class="page-container chat-page">
    <div class="page-header">
      <van-nav-bar title="AI Chat Assistant" left-arrow left-text="go back" fixed @click-left="router.back()" />
    </div>

    <van-notice-bar
      v-if="showDemoNotice"
      mode="closeable"
      wrapable
      text="AI replies are running in demo mode. Add your own API key in Profile to get real answers."
      @close="showDemoNotice = false">
      <template #right-icon>
        <span class="notice-link" @click.stop="openProfile">Profile</span>
      </template>
    </van-notice-bar>

    <div class="chat-container" ref="chatContainer">
      <div v-if="messages.length === 0" class="chat-empty">
        <van-empty description="Start a conversation" />
        <div class="quick-questions">
          <div class="quick-title">Quick Questions</div>
          <van-tag class="quick-tag" v-for="question in quickQuestions" :key="question" @click="sendMessage(question)"
            size="large">
            {{ question }}
          </van-tag>
        </div>
      </div>
      <div v-else class="message-list">
        <ChatBubble v-for="message in messages" :key="message.id" :message="message" />
        <div v-if="isStreaming" class="streaming-indicator">
          <van-loading type="spinner" size="24"/>
          <span>Assistant is typing...</span>
        </div>
      </div>
    </div>

    <div class="chat-input-area">
      <van-cell-group inset>
        <van-field v-model="inputMessage" placeholder="Input your question" :disabled="isStreaming">
          <template #button>
            <van-button size="small" type="primary" @click="sendMessage()"
              :disabled="!inputMessage.trim()">Send</van-button>
          </template>
        </van-field>
      </van-cell-group>
    </div>
  </div>
</template>


<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { streamChat, streamDemoReply } from '../utils/api'
import { demoChatReply } from '../utils/demo'
import { hasLlmKey, streamChat as streamLlmChat } from '../utils/llm'
import ChatBubble from '../components/ChatBubble.vue'

const router = useRouter()
const route = useRoute()
// When opened from a trip detail page, the trip context is passed so the assistant knows the plan.
const cityContext = String(route.query.city || '')
const daysContext = String(route.query.days || '')
const budgetContext = String(route.query.budget || '')
const planContext = String(route.query.plan || '')
const inputMessage = ref('')
const isStreaming = ref(false)
const showDemoNotice = ref(false)
const messages = ref([]) // conversation between User and AI
const chatContainer = ref(null)

let controller = null // abort handle for the request to the user's own provider
let disposed = false

const scrollToBottom = () => {
  nextTick(() => {
    if (chatContainer.value) {
      chatContainer.value.scrollTop = chatContainer.value.scrollHeight
    }
  })
}

const quickQuestions = ref([
  'Best place to visit in Beijing',
  'Weather in Shanghai',
  'Food recommendation in Chengdu',
  "Guangzhou's tallest building",
  'How much for 3 days in Hangzhou'
])

// Short and factual: the provider only sees what the trip actually contains.
const systemPrompt = () => {
  const parts = [
    'You are the travel assistant inside a trip-planning app for trips in China.',
    'Answer in English, be specific and practical, and keep replies under 180 words unless the user asks for more.',
    'Use plain prose or a few short bullets, never emoji.'
  ]
  if (cityContext) parts.push(`City: ${cityContext}.`)
  if (daysContext) parts.push(`Trip length: ${daysContext} days.`)
  if (budgetContext) parts.push(`Budget: ${budgetContext} RMB per person.`)
  if (planContext) parts.push(`Current plan: ${planContext}.`)
  if (cityContext || planContext) {
    parts.push('Refer to the places in this plan, and say what to change when the user has less money, time or energy.')
  }
  return parts.join(' ')
}

// The provider needs the earlier turns too, minus the empty bubble being streamed into.
const buildProviderMessages = () => {
  const history = messages.value
    .filter((message) => message.content && !message.error)
    .map((message) => ({
      role: message.role === 'user' ? 'user' : 'assistant',
      content: message.content
    }))
  return [{ role: 'system', content: systemPrompt() }, ...history.slice(-8)]
}

const startAiMessage = () => {
  messages.value.push({
    id: Date.now() + 2,
    role: 'AI',
    content: '',
    timestamp: new Date().toISOString()
  })
  return messages.value[messages.value.length - 1]
}

// Real provider reply: each token is appended to the last bubble as it arrives.
const streamFromProvider = async (aiMessage) => {
  controller = new AbortController()
  try {
    const messages = buildProviderMessages()
    aiMessage.model = await streamLlmChat({
      messages,
      onToken: (token) => {
        aiMessage.content += token
        scrollToBottom()
      },
      signal: controller.signal
    })
  } catch (error) {
    if (error && error.name === 'AbortError') return
    aiMessage.content = error.message
    aiMessage.error = true
  } finally {
    controller = null
    if (!disposed) {
      isStreaming.value = false
      scrollToBottom()
    }
  }
}

const streamDemoAnswer = (aiMessage, userMessage) => {
  showDemoNotice.value = true
  streamDemoReply(
    demoChatReply({ message: userMessage, city: cityContext }),
    (chunk) => {
      if (disposed) return
      aiMessage.content += chunk
      scrollToBottom()
    },
    () => {
      if (disposed) return
      isStreaming.value = false
      scrollToBottom()
    }
  )
}

const fetchAIResponse = (userMessage) => {
  isStreaming.value = true
  const aiMessage = startAiMessage()

  streamChat(
    { message: userMessage, city: cityContext },
    (chunk) => {
      if (disposed) return
      aiMessage.content += chunk
      scrollToBottom()
    },
    () => {
      if (disposed) return
      isStreaming.value = false
      scrollToBottom()
    },
    () => {
      // The backend is unreachable: use the user's own key, or fall back to the local demo answer.
      if (hasLlmKey()) {
        streamFromProvider(aiMessage)
        return
      }
      streamDemoAnswer(aiMessage, userMessage)
    }
  )
}

const addUserMessage = (msg) => {
  messages.value.push({
    id: Date.now(),
    role: 'user',
    content: msg,
    timestamp: new Date().toISOString()
  })
}

// text is given when a quick question is tapped; otherwise the typed message is used
const sendMessage = (text) => {
  const msg = (typeof text === 'string' ? text : inputMessage.value).trim()
  if (!msg || isStreaming.value) return
  addUserMessage(msg)
  inputMessage.value = ''
  scrollToBottom()
  fetchAIResponse(msg)
}

const openProfile = () => {
  router.push('/profile')
}

onMounted(() => {
  // "Explain with AI" on the detail page arrives with a ready-made question.
  const ask = typeof route.query.ask === 'string' ? route.query.ask.trim() : ''
  if (ask) sendMessage(ask)
})

onBeforeUnmount(() => {
  disposed = true
  if (controller) controller.abort()
})
</script>

<style scoped>
.page-header {
  height: 46px;
  flex-shrink: 0;
}

/* One column: header, optional notice, scrolling messages, input. The 50px
   padding leaves room for the fixed tab bar. */
.chat-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: var(--bg);
  padding: 0 0 50px;
}

.notice-link {
  margin-left: 8px;
  font-weight: 600;
  color: var(--accent);
  text-decoration: underline;
  cursor: pointer;
}

.chat-container {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 16px;
}

.chat-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
}

.quick-questions {
  margin-top: 32px;
  text-align: center;
}

.quick-title {
  font-size: 14px;
  color: var(--text-muted);
  margin-bottom: 16px;
}

.quick-tag {
  margin: 8px;
  cursor: pointer;
}

.message-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.streaming-indicator {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  color: var(--text-muted);
  font-size: 14px;
}

.chat-input-area {
  flex-shrink: 0;
  background: var(--panel);
  padding: 8px 16px;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.06);
  max-width: 750px;
  width: 100%;
  margin: 0 auto;
}

.chat-input-area :deep(.van-field) {
  background: var(--panel-soft);
  border-radius: 20px;
  padding: 8px 16px;
}
</style>
