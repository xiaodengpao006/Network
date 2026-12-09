<script setup lang="ts">
import { computed } from 'vue';
import {
  BookMarked,
  Clock,
  Stethoscope,
  Download,
  Printer,
  Target,
  Flame,
  ShieldAlert,
  CheckCircle2,
  BookOpen,
  Trophy,
  Coffee,
  Eye,
  PenLine,
  CircleX,
  HelpCircle,
  Zap,
} from 'lucide-vue-next';

const props = defineProps<{
  vm: Record<string, any>;
}>();

const wrongBookList = computed<any[]>(() => props.vm.wrongBookList || []);
const srsList = computed<any[]>(() => props.vm.srsList || []);
const stubbornWrongCount = computed<number>(() => Number(props.vm.stubbornWrongCount || 0));

function getSRSState(id: string | number) {
  if (typeof props.vm.getSRSState === 'function') {
    return props.vm.getSRSState(id) || {};
  }
  return {};
}

function safeRenderStem(text: string): string {
  if (typeof props.vm.renderStemMarkdown === 'function') {
    return props.vm.renderStemMarkdown(text || '');
  }
  return text || '';
}

function safeFormatOption(text: string): string {
  if (typeof props.vm.formatOptionHtml === 'function') {
    return props.vm.formatOptionHtml(text || '');
  }
  return text || '';
}

function safeCleanExplanation(q: any): string {
  if (typeof props.vm.cleanExplanation === 'function') {
    return props.vm.cleanExplanation(q?.explanation, q);
  }
  return q?.explanation || '';
}

function goNormalPractice() {
  props.vm.practiceMode = 'normal';
  props.vm.currentTab = 'practice';
}

function goExam() {
  props.vm.currentTab = 'exam';
}
</script>

<template>
  <div class="wrong-book-view w-full px-3 sm:px-6 pt-4 sm:pt-5">
    <div class="max-w-[1200px] mx-auto space-y-5 pb-20 md:pb-6">
      <!-- 顶部子标签与批量工具条 -->
      <div class="flex items-center justify-between border-b border-slate-200 dark:border-zinc-800 pb-3 flex-wrap gap-2.5">
        <div class="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            @click="vm.reviewSubTab = 'wrong'"
            :class="
              vm.reviewSubTab === 'wrong'
                ? 'bg-rose-500 text-white font-bold shadow-sm'
                : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800'
            "
            class="px-3.5 sm:px-4 py-2 rounded-xl text-xs transition inline-flex items-center gap-1.5 cursor-pointer"
          >
            <BookMarked class="w-3.5 h-3.5 shrink-0" />
            <span>顽固错题本 ({{ wrongBookList.length }})</span>
          </button>
          <button
            type="button"
            @click="vm.reviewSubTab = 'srs'"
            :class="
              vm.reviewSubTab === 'srs'
                ? 'bg-blue-600 text-white font-bold shadow-sm'
                : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800'
            "
            class="px-3.5 sm:px-4 py-2 rounded-xl text-xs transition inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Clock class="w-3.5 h-3.5 shrink-0" />
            <span>艾宾浩斯到期复习 ({{ srsList.length }})</span>
          </button>
        </div>

        <div class="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            @click="vm.startAIDiagnosis?.()"
            title="AI 全科智能会诊：综合错题本、六大知识域盲区归因与考前抢分策略"
            class="px-3.5 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold transition inline-flex items-center gap-1.5 shadow-md shadow-indigo-500/20 cursor-pointer active:scale-95"
          >
            <Stethoscope class="w-3.5 h-3.5 shrink-0" />
            <span>AI 错题全科会诊</span>
          </button>

          <button
            type="button"
            @click="vm.exportWrongBookMarkdown?.()"
            :disabled="wrongBookList.length === 0"
            title="导出错题题干、答案、解析与个人笔记为 .md 文档"
            :class="
              wrongBookList.length > 0
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border-emerald-200 dark:border-emerald-800/60 shadow-xs'
                : 'bg-transparent text-slate-400 dark:text-zinc-500 border-slate-200 dark:border-white/10 opacity-60 cursor-not-allowed'
            "
            class="px-3 py-2 rounded-xl text-xs font-bold transition inline-flex items-center gap-1.5 border cursor-pointer"
          >
            <Download class="w-3.5 h-3.5 shrink-0" />
            <span>导出笔记 (.md)</span>
          </button>

          <button
            type="button"
            @click="vm.triggerA4Print?.('wrong')"
            :disabled="wrongBookList.length === 0"
            title="格式化为双栏 A4 排版并呼出系统打印或导出为 PDF"
            :class="
              wrongBookList.length > 0
                ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 border-indigo-200 dark:border-indigo-800/60 shadow-xs'
                : 'bg-transparent text-slate-400 dark:text-zinc-500 border-slate-200 dark:border-white/10 opacity-60 cursor-not-allowed'
            "
            class="px-3 py-2 rounded-xl text-xs font-bold transition inline-flex items-center gap-1.5 border cursor-pointer"
          >
            <Printer class="w-3.5 h-3.5 shrink-0" />
            <span class="hidden sm:inline">导出考前冲刺小抄 (A4 打印 / PDF)</span>
            <span class="sm:hidden">A4 打印/PDF</span>
          </button>
        </div>
      </div>

      <!-- ==================== 1. 顽固错题本列表 ==================== -->
      <div v-if="vm.reviewSubTab === 'wrong'" class="space-y-4">
        <!-- 一键实战重练操作栏 -->
        <div
          v-if="wrongBookList.length > 0"
          class="rc-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div class="space-y-0.5 min-w-0">
            <div class="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Target class="w-4 h-4 text-rose-500 shrink-0" />
              <span>错题闭环重练（连续做对 2 次自动移出）</span>
            </div>
            <p class="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
              光看解析容易产生“看懂了就会了”的错觉，必须亲手遮住答案重做 2 遍才算真掌握！
            </p>
          </div>
          <div class="flex items-center gap-2 flex-wrap shrink-0">
            <button
              type="button"
              @click="vm.startWrongPractice?.('wrong')"
              class="px-4 py-2 bg-gradient-to-r from-rose-600 to-orange-600 hover:from-rose-500 hover:to-orange-500 text-white rounded-xl text-xs font-bold shadow-md shadow-rose-500/20 transition inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Flame class="w-3.5 h-3.5 shrink-0" />
              <span>一键进入错题重练 ({{ wrongBookList.length }} 题)</span>
            </button>
            <button
              v-if="stubbornWrongCount > 0"
              type="button"
              @click="vm.startWrongPractice?.('wrong_stubborn')"
              class="px-3.5 py-2 bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 border border-amber-500/30 rounded-xl text-xs font-bold transition inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ShieldAlert class="w-3.5 h-3.5 shrink-0" />
              <span>专攻顽固错题 ({{ stubbornWrongCount }})</span>
            </button>
          </div>
        </div>

        <!-- 空态 -->
        <div
          v-if="wrongBookList.length === 0"
          class="glass-card p-10 text-center text-slate-400 flex flex-col items-center"
        >
          <div class="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mb-3">
            <CheckCircle2 class="w-6 h-6" />
          </div>
          <div class="font-semibold text-base text-slate-700 dark:text-slate-200">
            太棒了！错题本目前空空如也
          </div>
          <div class="text-xs text-slate-400 mt-1">
            做错的题目会自动收录至此，做对 2 次即可毕业自动移出
          </div>
          <div class="mt-5 flex items-center justify-center gap-2.5 flex-wrap">
            <button
              type="button"
              @click="goNormalPractice"
              class="btn-primary h-9 px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <BookOpen class="w-3.5 h-3.5" />
              <span>去章节刷题</span>
            </button>
            <button
              type="button"
              @click="goExam"
              class="btn-secondary h-9 px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Trophy class="w-3.5 h-3.5 text-amber-500" />
              <span>开始全真模考</span>
            </button>
          </div>
        </div>

        <!-- 错题卡片列表 -->
        <article
          v-for="(item, idx) in wrongBookList"
          :key="item.id"
          class="rc-card perf-auto-vis p-4 sm:p-6 space-y-4"
        >
          <div class="flex items-center justify-between flex-wrap gap-2">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2.5 py-1 bg-rose-500/10 text-rose-600 dark:text-rose-400 rounded-lg text-xs font-bold">
                错题 #{{ idx + 1 }}
              </span>
              <span class="px-2.5 py-1 bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300 rounded-lg text-xs font-bold">
                {{ item.domain }}
              </span>
              <span
                v-if="(item.user_state?.wrong_count || 0) >= 3"
                class="px-2 py-0.5 bg-rose-600 text-white rounded text-xs font-black"
              >
                顽固错题 (累计错{{ item.user_state.wrong_count }}次)
              </span>
              <span class="text-xs text-slate-500 dark:text-zinc-400 font-mono">
                连续做对: {{ item.user_state ? item.user_state.consecutive_correct : 0 }}/2
              </span>
            </div>

            <div class="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                @click="vm.repracticeSingleWrong?.(item.id)"
                class="px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition inline-flex items-center gap-1 cursor-pointer"
              >
                <Target class="w-3.5 h-3.5" />
                <span>重做此题</span>
              </button>
              <button
                type="button"
                @click="vm.toggleWrongReveal?.(item.id)"
                class="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/10 text-slate-600 dark:text-zinc-300 text-xs font-bold transition cursor-pointer"
              >
                {{ vm.wrongRevealedMap?.[item.id] ? '收起解析' : '看答案解析' }}
              </button>
              <button
                type="button"
                @click="vm.removeWrongBook?.(item.id)"
                class="text-xs text-slate-400 hover:text-rose-500 transition cursor-pointer"
              >
                手动移出
              </button>
            </div>
          </div>

          <div
            class="text-sm font-bold text-slate-900 dark:text-zinc-100 prose dark:prose-invert max-w-none break-words"
            v-html="safeRenderStem(item.title)"
          ></div>

          <!-- 默认折叠解析防剧透 -->
          <div
            v-if="vm.wrongRevealedMap?.[item.id]"
            class="wrong-reveal-box p-4 rounded-xl text-xs space-y-2 border"
          >
            <div
              v-if="item.options?.length && item.type !== 'case_fill'"
              class="space-y-1 pb-2 border-b border-slate-200/60 dark:border-white/10"
            >
              <div
                v-for="(opt, oIdx) in item.options"
                :key="oIdx"
                class="text-slate-600 dark:text-zinc-300 break-words"
              >
                {{ opt }}
              </div>
            </div>
            <div class="font-bold text-slate-700 dark:text-zinc-200">
              正确答案：
              <span class="font-mono text-emerald-600 dark:text-emerald-400 text-sm">{{ item.answer }}</span>
            </div>
            <div
              class="text-slate-600 dark:text-zinc-300 prose dark:prose-invert max-w-none break-words"
              v-html="safeRenderStem(item.explanation)"
            ></div>
            <div
              v-if="item.user_state?.note"
              class="pt-2 border-t border-slate-200 dark:border-white/10 text-amber-700 dark:text-amber-300 break-words"
            >
              <span class="font-bold">我的笔记：</span> {{ item.user_state.note }}
            </div>
          </div>
        </article>
      </div>

      <!-- ==================== 2. 艾宾浩斯 SRS 复习卡片 ==================== -->
      <div v-if="vm.reviewSubTab === 'srs'" class="space-y-4">
        <div
          v-if="srsList.length === 0"
          class="glass-card p-10 sm:p-12 text-center text-slate-400 flex flex-col items-center"
        >
          <div class="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center mb-3">
            <Coffee class="w-6 h-6" />
          </div>
          <div class="font-semibold text-base text-slate-700 dark:text-slate-200">
            今日到期复习已全部完成
          </div>
          <div class="text-xs text-slate-400 mt-1">
            系统将根据记忆衰减曲线在最佳时间点再次提醒您复习
          </div>
        </div>

        <div v-else class="space-y-4">
          <div class="rc-card p-3.5 flex items-center justify-between flex-wrap gap-2 text-xs">
            <span class="font-bold text-slate-700 dark:text-zinc-200 inline-flex items-center gap-1.5 flex-wrap">
              <Clock class="w-3.5 h-3.5 text-indigo-500 shrink-0" />
              <span>
                今日到期需复习
                <strong class="text-indigo-600 dark:text-indigo-400 font-mono text-sm mx-0.5">{{
                  srsList.length
                }}</strong>
                题：先独立作答或默想，核对答案后再评定记忆熟练度
              </span>
            </span>
            <span class="text-slate-400">抗遗忘铁律：做错题切忌点「秒杀」</span>
          </div>

          <article
            v-for="(q, sIdx) in srsList"
            :key="q.id"
            class="rc-card perf-auto-vis p-4 sm:p-6 space-y-4"
          >
            <div class="flex items-center justify-between flex-wrap gap-2">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="px-2 py-0.5 bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 rounded-md text-xs font-mono font-bold">
                  #{{ sIdx + 1 }}
                </span>
                <span class="px-2.5 py-1 bg-blue-500/10 text-blue-600 dark:text-blue-300 rounded-lg text-xs font-bold">
                  {{ q.domain }}
                </span>
                <span
                  v-if="(q.user_state?.wrong_count || 0) > 0"
                  class="px-2 py-0.5 bg-rose-500/15 text-rose-600 dark:text-rose-400 rounded text-xs font-bold"
                >
                  历史错 {{ q.user_state.wrong_count }} 次
                </span>
              </div>
              <span class="text-xs text-slate-400 font-mono">
                当前记忆间隔:
                {{ q.user_state?.interval_days != null ? Number(q.user_state.interval_days).toFixed(1) : '0.0' }}
                天
              </span>
            </div>

            <div
              class="text-sm sm:text-base font-bold text-slate-900 dark:text-zinc-100 leading-relaxed prose dark:prose-invert max-w-none break-words"
              v-html="safeRenderStem(q.title)"
            ></div>

            <!-- 交互式选项区 -->
            <div
              v-if="q.type !== 'spell' && q.type !== 'case_fill' && q._displayOptions?.length"
              class="space-y-2"
            >
              <button
                v-for="opt in q._displayOptions"
                :key="opt.displayKey"
                type="button"
                @click="vm.pickSRSOption?.(q, opt.displayKey)"
                :disabled="getSRSState(q.id).revealed"
                class="w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm transition flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default"
                :class="vm.getSRSOptionClass?.(q, opt.displayKey)"
              >
                <div class="flex items-start gap-2.5 min-w-0">
                  <kbd
                    class="px-2 py-0.5 text-xs font-mono font-bold rounded bg-slate-100 dark:bg-zinc-800 border border-slate-300 dark:border-zinc-700 text-slate-700 dark:text-zinc-300 shrink-0"
                  >
                    {{ opt.displayKey }}
                  </kbd>
                  <span class="leading-relaxed break-words" v-html="safeFormatOption(opt.text)"></span>
                </div>
                <span
                  v-if="getSRSState(q.id).revealed && opt.displayKey === (q._displayCorrectAnswer || q.answer)"
                  class="text-xs font-bold text-emerald-600 dark:text-emerald-400 shrink-0"
                >
                  ✓ 正确
                </span>
                <span
                  v-else-if="
                    getSRSState(q.id).revealed &&
                    getSRSState(q.id).pickedDisplayKey === opt.displayKey &&
                    !getSRSState(q.id).isCorrect
                  "
                  class="text-xs font-bold text-rose-600 dark:text-rose-400 shrink-0"
                >
                  ✕ 误选
                </span>
              </button>
            </div>

            <!-- 填空/拼写自测提示 -->
            <div
              v-else-if="q.options?.length"
              class="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 text-xs font-mono text-slate-600 dark:text-zinc-300 space-y-1"
            >
              <div class="font-bold text-slate-500 dark:text-zinc-400">
                先在脑中或纸上写出以下命令/词条，再点击下方核对：
              </div>
              <div v-for="(h, hi) in q.options" :key="hi" class="break-words">• {{ h }}</div>
            </div>

            <!-- 翻面自测按钮 -->
            <div v-if="!getSRSState(q.id).revealed" class="pt-1 flex items-center justify-between flex-wrap gap-2">
              <button
                type="button"
                @click="vm.revealSRSCard?.(q)"
                class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-sm inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Eye class="w-3.5 h-3.5" />
                <span>翻开答案与解析（默背自测）</span>
              </button>
              <span class="text-xs text-slate-400">直接点击上方选项也会自动判分并展开解析</span>
            </div>

            <!-- 展开后的核对解析与 4 档艾宾浩斯反馈 -->
            <div v-else class="space-y-3 pt-2 border-t border-slate-200/70 dark:border-white/10">
              <div
                v-if="getSRSState(q.id).pickedDisplayKey"
                class="px-3.5 py-2.5 rounded-xl border text-xs font-bold flex items-center justify-between flex-wrap gap-2"
                :class="
                  getSRSState(q.id).isCorrect
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                    : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
                "
              >
                <span>
                  {{
                    getSRSState(q.id).isCorrect
                      ? '自测回答正确！'
                      : '自测回答错误（你选了 ' +
                        getSRSState(q.id).pickedDisplayKey +
                        '，建议点下方「忘记/做错」强化）'
                  }}
                </span>
                <span class="font-mono">正确答案：{{ q._displayCorrectAnswer || q.answer }}</span>
              </div>

              <div class="wrong-reveal-box p-4 rounded-xl text-sm space-y-2 border">
                <div class="font-bold text-slate-700 dark:text-zinc-200 flex items-center gap-1.5">
                  <BookOpen class="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                  <span>标准答案：</span>
                  <span class="font-mono text-emerald-600 dark:text-emerald-400 text-base">
                    {{ q._displayCorrectAnswer || q.answer }}
                  </span>
                </div>
                <div
                  class="text-slate-700 dark:text-zinc-200 leading-7 prose dark:prose-invert max-w-none break-words"
                  v-html="safeRenderStem(safeCleanExplanation(q))"
                ></div>
                <div
                  v-if="q.user_state?.note"
                  class="pt-2 border-t border-slate-200 dark:border-white/10 text-amber-700 dark:text-amber-300 flex items-start gap-1.5 break-words"
                >
                  <PenLine class="w-3.5 h-3.5 shrink-0 mt-1" />
                  <span><strong>我的笔记：</strong>{{ q.user_state.note }}</span>
                </div>
              </div>

              <div class="grid grid-cols-2 md:grid-cols-4 gap-2 pt-1">
                <button
                  type="button"
                  @click="vm.submitSRS?.(q.id, 0)"
                  :class="
                    getSRSState(q.id).isCorrect === false
                      ? 'ring-2 ring-rose-500 bg-rose-600 text-white'
                      : 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-500/30'
                  "
                  class="p-2.5 rounded-xl text-xs font-bold transition inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <CircleX class="w-3.5 h-3.5 shrink-0" />
                  <span>忘记/做错 (15分钟后)</span>
                </button>
                <button
                  type="button"
                  @click="vm.submitSRS?.(q.id, 1)"
                  class="p-2.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30 rounded-xl text-xs font-bold transition inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <HelpCircle class="w-3.5 h-3.5 shrink-0" />
                  <span>犹豫/困难 (3天后)</span>
                </button>
                <button
                  type="button"
                  @click="vm.submitSRS?.(q.id, 2)"
                  :disabled="getSRSState(q.id).isCorrect === false"
                  class="p-2.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 rounded-xl text-xs font-bold transition inline-flex items-center justify-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <CheckCircle2 class="w-3.5 h-3.5 shrink-0" />
                  <span>熟悉/做对 (7-15天后)</span>
                </button>
                <button
                  type="button"
                  @click="vm.submitSRS?.(q.id, 3)"
                  :disabled="getSRSState(q.id).isCorrect === false"
                  class="p-2.5 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30 rounded-xl text-xs font-bold transition inline-flex items-center justify-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Zap class="w-3.5 h-3.5 shrink-0" />
                  <span>秒杀掌握 (30天后)</span>
                </button>
              </div>
            </div>
          </article>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.wrong-reveal-box {
  background: rgba(248, 250, 252, 0.9);
  border-color: rgba(226, 232, 240, 0.85);
}
</style>

<style>
html.dark .wrong-reveal-box {
  background: rgba(24, 24, 27, 0.72);
  border-color: rgba(255, 255, 255, 0.1);
}
</style>
