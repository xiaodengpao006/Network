<script lang="ts">
import { defineComponent, type PropType } from 'vue';
import { createLegacyVmBridge } from '@/utils/legacyBridge';

export default defineComponent({
  name: 'CalcView',
  props: {
    vm: {
      type: Object as PropType<Record<string, any>>,
      required: true,
    },
  },
  setup(props): Record<string, any> {
    return createLegacyVmBridge(props.vm);
  },
});
</script>

<template>
  <div class="calc-view w-full px-3 sm:px-6 pt-4 sm:pt-5">
    <div class="max-w-[1440px] mx-auto space-y-6 pb-28 md:pb-24">
          <!-- 演练场紧凑标题栏 -->
          <div class="bg-white dark:bg-slate-900 rounded-xl px-4 py-3 text-slate-900 dark:text-white border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-2.5">
            <div class="flex items-center gap-2.5 flex-wrap">
              <span class="px-2 py-0.5 rounded bg-indigo-50 dark:bg-slate-800 text-indigo-700 dark:text-slate-300 font-semibold text-[11px] border border-indigo-200/70 dark:border-slate-700">专项演练</span>
              <h2 class="text-[15px] font-bold tracking-tight text-slate-900 dark:text-white">进制换算与子网划分演练</h2>
            </div>
            <div class="flex items-center gap-2 shrink-0 flex-wrap">
              <button @click="genCalcQuiz" class="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition cursor-pointer">
                <lucide-icon name="target" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 随机出 1 道计算题自测
              </button>
              <button @click="jumpToKnowledgeArticle('radix-conversion')" class="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-semibold transition border border-slate-200 dark:border-slate-700 cursor-pointer">
                8421 换算要点
              </button>
              <button @click="jumpToKnowledgeArticle('subnet-mask-quick')" class="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-semibold transition border border-slate-200 dark:border-slate-700 cursor-pointer">
                子网速算参考
              </button>
            </div>
          </div>

          <!-- 随机计算题自测卡片 -->
          <div v-if="calcQuiz" class="obsidian-surface text-slate-100 p-5 space-y-3">
            <div class="relative z-10 flex items-center justify-between gap-2 flex-wrap">
              <span class="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-bold"><lucide-icon name="target" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 计算实战自测 · {{ calcQuiz.cat }}</span>
              <div class="flex items-center gap-2 text-xs">
                <span v-if="calcQuizStreak > 0" class="text-emerald-400 font-bold"><lucide-icon name="flame" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 连对 {{ calcQuizStreak }}</span>
                <button @click="genCalcQuiz" class="text-indigo-300 hover:underline cursor-pointer">换一题</button>
                <button @click="calcQuiz = null" class="text-slate-400 hover:text-white cursor-pointer inline-flex items-center"><lucide-icon name="x" class="w-3.5 h-3.5"></lucide-icon></button>
              </div>
            </div>
            <div class="relative z-10 text-sm font-bold leading-relaxed">{{ calcQuiz.prompt }}</div>
            <div class="relative z-10 flex items-center gap-2 flex-wrap">
              <input v-model="calcQuizInput" @keyup.enter="submitCalcQuiz" type="text" placeholder="输入纯数字答案"
                class="w-40 px-3 py-1.5 rounded-xl bg-white/[0.08] border border-white/15 font-mono text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-indigo-400">
              <span class="text-xs text-slate-400 font-mono">{{ calcQuiz.unit }}</span>
              <button @click="submitCalcQuiz" class="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1"><lucide-icon name="check" class="w-3.5 h-3.5"></lucide-icon> 提交核对</button>
            </div>
            <div v-if="calcQuizResult" :class="calcQuizResult.ok ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300' : 'bg-rose-500/15 border-rose-500/40 text-rose-300'"
              class="relative z-10 p-3 rounded-xl border text-xs space-y-1 font-mono">
              <div class="font-bold">{{ calcQuizResult.ok ?'完全正确！':'答案有误，正确答案是：'+ calcQuiz.answer +' '+ calcQuiz.unit }}</div>
              <div class="text-slate-300">推导过程：{{ calcQuiz.explain }}</div>
            </div>
          </div>

          <!-- 计算与公式 4 合 1 分段工作台切换条 -->
          <div class="inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-slate-200/60 dark:bg-slate-800/75 border border-slate-300/40 dark:border-white/[0.06]">
            <button type="button" v-for="st in [
              {k:'calc', icon:'calculator', l:'子网/进制计算器'},
              {k:'variant', icon:'dice-5', l:'动态随机算题'},
              {k:'coach', icon:'graduation-cap', l:'分步手把手教练'},
              {k:'formula', icon:'book-open', l:'五步公式墙与闯关'}
            ]" :key="st.k"
              @click="calcSubTab = st.k"
              :class="calcSubTab === st.k ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 font-semibold shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'"
              class="px-3.5 py-1.5 rounded-xl text-xs transition cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5">
              <lucide-icon :name="st.icon" class="w-3.5 h-3.5"></lucide-icon>
              <span>{{ st.l }}</span>
            </button>
          </div>

          <!-- 上层左右两大工具 -->
          <div v-show="calcSubTab === 'calc'" class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <!-- 1. 子网掩码与 CIDR 计算器 -->
            <div class="exam-paper-card p-5 flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/10 mb-4">
                  <div class="flex items-center gap-2">
                    <div class="w-8 h-8 rounded-lg bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-zinc-200 flex items-center justify-center font-bold text-xs border border-slate-200 dark:border-white/10">网</div>
                    <div>
                      <h3 class="font-bold text-slate-800 dark:text-zinc-100 text-sm">子网掩码与 CIDR 计算工具</h3>
                      <p class="text-xs text-slate-500 dark:text-zinc-400">支持 VLSM 块大小实时推导与网络/广播/范围计算</p>
                    </div>
                  </div>
                  <span class="text-xs font-medium px-2 py-0.5 bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300 border border-slate-200 dark:border-white/10 rounded whitespace-nowrap shrink-0">离线可用</span>
                </div>

                <div class="space-y-3.5 text-xs">
                  <div>
                    <label class="block font-bold text-slate-700 dark:text-zinc-200 mb-1">目标 IP 地址</label>
                    <input v-model="calcIP" type="text" placeholder="例如: 192.168.10.138"
                      class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0e121a] font-mono text-sm text-slate-800 dark:text-zinc-100 font-bold focus:ring-2 focus:ring-indigo-500 focus:outline-none">
                  </div>

                  <div>
                    <label class="block font-bold text-slate-700 dark:text-zinc-200 mb-1">子网掩码前缀 (CIDR Prefix)</label>
                    <div class="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
                      <button v-for="p in [24, 25, 26, 27, 28, 29, 30]" :key="p"
                        @click="calcPrefix = p; executeSubnetCalc()"
                        :class="calcPrefix === p ? 'bg-indigo-600 text-white font-black shadow-xs' : 'bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/10 text-slate-700 dark:text-zinc-200 font-semibold'"
                        class="py-2 rounded-lg text-xs font-mono transition text-center cursor-pointer">
                        /{{ p }}
                      </button>
                    </div>
                  </div>

                  <div class="flex gap-2 pt-1">
                    <button @click="executeSubnetCalc" class="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition flex items-center justify-center gap-1.5 shadow-sm cursor-pointer">
                      立即计算 & 步骤推导
                    </button>
                    <button @click="calcIP = '172.16.20.100'; calcPrefix = 27; executeSubnetCalc()" class="px-3 py-2.5 bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/10 text-slate-700 dark:text-zinc-200 rounded-xl font-bold transition whitespace-nowrap cursor-pointer">
                      示例 /27
                    </button>
                  </div>
                </div>

                <!-- 计算结果展示区 -->
                <div v-if="calcSubnetResult" class="mt-4 pt-4 border-t border-slate-100 dark:border-white/10 space-y-3 text-xs">
                  <div class="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono">
                    <div class="p-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10 rounded-xl">
                      <div class="text-xs text-slate-500 dark:text-zinc-400 font-sans">子网掩码 (Mask)</div>
                      <div class="font-bold text-indigo-700 dark:text-indigo-300 mt-0.5 truncate">{{ calcSubnetResult.mask }}</div>
                    </div>
                    <div class="p-2.5 bg-amber-50 dark:bg-amber-500/10 border border-amber-200/70 dark:border-amber-500/25 rounded-xl">
                      <div class="text-xs text-amber-700 dark:text-amber-300 font-sans">块大小 (Block Size)</div>
                      <div class="font-extrabold text-amber-800 dark:text-amber-200 mt-0.5">{{ calcSubnetResult.block_size }} (步长)</div>
                    </div>
                    <div class="p-2.5 bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200/70 dark:border-indigo-500/25 rounded-xl">
                      <div class="text-xs text-indigo-600 dark:text-indigo-300 font-sans">可用主机数</div>
                      <div class="font-extrabold text-indigo-800 dark:text-indigo-200 mt-0.5">{{ calcSubnetResult.usable_hosts }} 台 (总共{{ calcSubnetResult.total_hosts }})</div>
                    </div>
                    <div class="p-2.5 bg-blue-50 dark:bg-blue-500/10 border border-blue-200/70 dark:border-blue-500/25 rounded-xl col-span-1 sm:col-span-1">
                      <div class="text-xs text-blue-600 dark:text-blue-300 font-sans">网络地址 (Net ID)</div>
                      <div class="font-bold text-blue-900 dark:text-blue-200 mt-0.5 truncate">{{ calcSubnetResult.network_address }}</div>
                    </div>
                    <div class="p-2.5 bg-purple-50 dark:bg-purple-500/10 border border-purple-200/70 dark:border-purple-500/25 rounded-xl col-span-1 sm:col-span-2">
                      <div class="text-xs text-purple-600 dark:text-purple-300 font-sans">广播地址 (Broadcast)</div>
                      <div class="font-bold text-purple-900 dark:text-purple-200 mt-0.5 truncate">{{ calcSubnetResult.broadcast_address }}</div>
                    </div>
                  </div>

                  <div class="p-2.5 bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-200/70 dark:border-emerald-500/25 rounded-xl">
                    <div class="text-xs text-emerald-700 dark:text-emerald-300 font-sans font-bold">有效可用主机 IP 范围</div>
                    <div class="font-mono font-bold text-emerald-800 dark:text-emerald-200 mt-0.5 text-sm">
                      {{ calcSubnetResult.first_usable_host }} ~ {{ calcSubnetResult.last_usable_host }}
                    </div>
                  </div>

                  <!-- 步骤解析 -->
                  <div v-if="calcSubnetResult.step_by_step_tips || calcSubnetResult.step_by_step" class="p-3.5 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 rounded-xl font-mono text-sm leading-relaxed border border-slate-200/80 dark:border-slate-800">
                    <template v-if="calcSubnetResult.step_by_step_tips">
                      <div v-for="(tip, tIdx) in calcSubnetResult.step_by_step_tips" :key="tIdx" class="mb-1.5 last:mb-0">{{ tip }}</div>
                    </template>
                    <template v-else>
                      <div class="whitespace-pre-line">{{ calcSubnetResult.step_by_step }}</div>
                    </template>
                  </div>
                </div>
              </div>
            </div>

            <!-- 2. 8421 二进制与十六进制换算器 -->
            <div class="exam-paper-card p-5 flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/10 mb-4">
                  <div class="flex items-center gap-2">
                    <div class="w-8 h-8 rounded-lg bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-zinc-200 flex items-center justify-center font-bold text-xs border border-slate-200 dark:border-white/10">进</div>
                    <div>
                      <h3 class="font-bold text-slate-800 dark:text-zinc-100 text-sm">8421 二进制与十六进制换算</h3>
                      <p class="text-xs text-slate-500 dark:text-zinc-400">Wireshark 协议分析、ToS、IPv4 字节转 Hex</p>
                    </div>
                  </div>
                  <span class="text-xs font-medium px-2 py-0.5 bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300 border border-slate-200 dark:border-white/10 rounded">8421 权重标尺</span>
                </div>

                <div class="space-y-3.5 text-xs">
                  <div>
                    <label class="block font-bold text-slate-700 dark:text-zinc-200 mb-1">输入十进制数值 (0 ~ 255)</label>
                    <div class="flex gap-2">
                      <input v-model.number="calcDecimal" type="number" min="0" max="255" placeholder="例如: 218"
                        class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0e121a] font-mono text-sm text-slate-800 dark:text-zinc-100 font-bold focus:ring-2 focus:ring-indigo-500 focus:outline-none">
                      <button @click="executeRadixCalc" class="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition whitespace-nowrap shadow-sm cursor-pointer">
                        换算
                      </button>
                    </div>
                  </div>

                  <div>
                    <label class="block text-xs font-bold text-slate-500 dark:text-zinc-400 mb-1">软考高频常考数值一键载入：</label>
                    <div class="flex flex-wrap gap-1.5">
                      <button v-for="val in [128, 192, 224, 240, 248, 252, 218, 172]" :key="val"
                        @click="calcDecimal = val; executeRadixCalc()"
                        class="px-2.5 py-1 bg-slate-100 dark:bg-white/[0.06] hover:bg-indigo-50 dark:hover:bg-indigo-500/20 text-slate-700 dark:text-zinc-200 hover:text-indigo-700 dark:hover:text-indigo-300 rounded-lg text-xs font-mono font-semibold transition cursor-pointer">
                        {{ val }}
                      </button>
                    </div>
                  </div>
                </div>

                <!-- 换算结果展示区 -->
                <div v-if="calcRadixResult" class="mt-4 pt-4 border-t border-slate-100 dark:border-white/10 space-y-3 text-xs">
                  <div class="grid grid-cols-3 gap-2 font-mono text-center">
                    <div class="p-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10 rounded-xl">
                      <div class="text-xs text-slate-500 dark:text-zinc-400 font-sans">十进制 (Dec)</div>
                      <div class="font-black text-slate-800 dark:text-zinc-100 text-base mt-0.5">{{ calcRadixResult.decimal }}</div>
                    </div>
                    <div class="p-2.5 bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200/70 dark:border-indigo-500/25 rounded-xl">
                      <div class="text-xs text-indigo-600 dark:text-indigo-300 font-sans">二进制 (8位 Bin)</div>
                      <div class="font-black text-indigo-700 dark:text-indigo-200 text-base mt-0.5">{{ calcRadixResult.binary }}</div>
                    </div>
                    <div class="p-2.5 bg-purple-50 dark:bg-purple-500/10 border border-purple-200/70 dark:border-purple-500/25 rounded-xl">
                      <div class="text-xs text-purple-600 dark:text-purple-300 font-sans">十六进制 (Hex)</div>
                      <div class="font-black text-purple-700 dark:text-purple-200 text-base mt-0.5">0x{{ calcRadixResult.hex }}</div>
                    </div>
                  </div>

                  <!-- 8421 权重标尺卡片 -->
                  <div>
                    <div class="text-xs font-bold text-slate-600 dark:text-zinc-300 mb-1.5 flex items-center justify-between">
                      <span>8位二进制权值分解表 (128-64-32-16-8-4-2-1)：</span>
                      <span class="text-indigo-600 dark:text-indigo-400 font-mono">求和 = {{ calcRadixResult.decimal }}</span>
                    </div>
                    <div class="grid grid-cols-8 gap-1 font-mono text-center">
                      <div v-for="item in calcRadixResult.breakdown_8421" :key="item.bit_value"
                        :class="item.is_set ? 'bg-indigo-600 text-white font-black shadow-xs' : 'bg-slate-100 dark:bg-white/[0.06] text-slate-500 dark:text-zinc-400'"
                        class="p-2 rounded-lg transition">
                        <div class="text-xs opacity-80">{{ item.bit_value }}</div>
                        <div class="text-sm font-black">{{ item.is_set ? '1' : '0' }}</div>
                      </div>
                    </div>
                  </div>

                  <!-- 半字节 4位 分组与十六进制映射 -->
                  <div class="p-3 bg-indigo-50/70 dark:bg-indigo-500/10 border border-indigo-200/60 dark:border-indigo-500/25 rounded-xl text-slate-800 dark:text-zinc-200 leading-relaxed text-sm">
                    <span class="font-bold">4位一组转 Hex 秘籍：</span>
                    高4位 <code class="font-mono font-bold bg-white dark:bg-zinc-900 px-1.5 py-0.5 rounded">{{ calcRadixResult.binary.slice(0, 4) }}</code> 对应 16进制的 <strong class="font-mono text-indigo-700 dark:text-indigo-300">{{ calcRadixResult.hex[0] }}</strong>，低4位 <code class="font-mono font-bold bg-white dark:bg-zinc-900 px-1.5 py-0.5 rounded">{{ calcRadixResult.binary.slice(4, 8) }}</code> 对应 16进制的 <strong class="font-mono text-indigo-700 dark:text-indigo-300">{{ calcRadixResult.hex[1] }}</strong>。合并为 <strong class="font-mono text-indigo-700 dark:text-indigo-300">0x{{ calcRadixResult.hex }}</strong>。
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 下层：软考试题口算即时自测场 (随机对战题) -->
          <div class="exam-paper-card p-5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 dark:border-white/10 gap-2 mb-4">
              <div class="flex items-center gap-2">
                <span class="w-8 h-8 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-300 flex items-center justify-center font-bold text-sm">测</span>
                <div>
                  <h3 class="font-extrabold text-slate-800 dark:text-zinc-100 text-sm">软考真题心算即时自测场</h3>
                  <p class="text-xs text-slate-500 dark:text-zinc-400">随机生成网段与掩码，不列竖式，用“块大小法”进行心算测试</p>
                </div>
              </div>
              <button @click="generateRandomSubnetQuiz" class="px-3 py-1.5 bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/10 text-slate-700 dark:text-zinc-200 rounded-lg text-xs font-bold transition flex items-center gap-1 self-start sm:self-auto cursor-pointer">
                换一道随机题目
              </button>
            </div>

            <div class="space-y-4">
              <div class="p-4 bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10 rounded-xl text-sm">
                <div class="text-slate-500 dark:text-zinc-400 font-bold mb-1">【软考模拟心算实战】</div>
                <div class="text-slate-800 dark:text-zinc-100 font-medium leading-relaxed">
                  已知某单位主机的 IP 地址为：
                  <span class="font-mono font-black text-indigo-600 dark:text-indigo-300 bg-white dark:bg-zinc-900 px-2 py-0.5 rounded-md border border-indigo-200 dark:border-indigo-500/35 text-sm">
                    {{ quizSubnetIP }} / {{ quizSubnetPrefix }}
                  </span>
                  ，请在 15 秒内心算出该主机所在的<strong>网络地址</strong>与<strong>广播地址</strong>：
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label class="block font-bold text-slate-700 dark:text-zinc-200 mb-1">心算的网络地址 (Network ID)</label>
                  <input v-model="userQuizNet" type="text" :placeholder="(quizSubnetIP || '').split('.').slice(0,3).join('.') + '.?'"
                    class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#0e121a] font-mono text-sm text-slate-800 dark:text-zinc-100 font-bold focus:ring-2 focus:ring-indigo-500 focus:outline-none">
                </div>
                <div>
                  <label class="block font-bold text-slate-700 dark:text-zinc-200 mb-1">心算的广播地址 (Broadcast ID)</label>
                  <input v-model="userQuizBcast" type="text" :placeholder="(quizSubnetIP || '').split('.').slice(0,3).join('.') + '.?'"
                    class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#0e121a] font-mono text-sm text-slate-800 dark:text-zinc-100 font-bold focus:ring-2 focus:ring-indigo-500 focus:outline-none">
                </div>
              </div>

              <div class="flex items-center gap-3">
                <button @click="verifySubnetQuiz" class="px-6 py-2.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold transition shadow-xs flex items-center gap-1.5 cursor-pointer">
                  提交核对答案
                </button>
                <button @click="userQuizNet = quizExpectedNet; userQuizBcast = quizExpectedBcast; verifySubnetQuiz()" class="px-3 py-2 text-slate-500 dark:text-zinc-400 hover:text-slate-700 dark:hover:text-zinc-200 text-xs font-medium cursor-pointer">
                  查看答案与心算过程
                </button>
              </div>

              <!-- 自测判定结果与讲解 -->
              <div v-if="quizCheckResult" class="p-4 rounded-xl border text-xs space-y-2 transition"
                :class="quizCheckResult.isAllCorrect ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900' : 'bg-rose-50/80 border-rose-200 text-rose-900'">
                <div class="flex items-center gap-2 font-bold text-sm">
                  <span>{{ quizCheckResult.isAllCorrect ?'恭喜你！完全正确！':'答案有误，请注意块大小计算：'}}</span>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono">
                  <div>网络地址 正确答案: <span class="font-bold underline">{{ quizCheckResult.expectedNet }}</span></div>
                  <div>广播地址 正确答案: <span class="font-bold underline">{{ quizCheckResult.expectedBcast }}</span></div>
                </div>
                <div class="text-xs leading-relaxed pt-2 border-t border-current/20 font-sans">
                  <strong>推导过程：</strong>{{ quizCheckResult.explanation }}
                </div>
              </div>
            </div>
          </div>

          <!-- 3. 名师考点动态变式刷题引擎 (参数动态生成·杜绝背答案) -->
          <div v-show="calcSubTab === 'variant'" class="bg-white dark:bg-white/[0.03] rounded-xl border border-slate-200 dark:border-white/10 p-6 shadow-xs space-y-5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">
              <div>
                <div class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 font-bold text-xs border border-indigo-500/25 mb-1">
                  名师独创 · 动态变式参数引擎
                </div>
                <h3 class="font-bold text-slate-900 dark:text-zinc-100 text-base flex items-center gap-2 flex-wrap">
                  <span>软考核心算法与计算题 · 杜绝死记硬背选项</span>
                  <span class="text-xs px-2 py-0.5 rounded bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30 font-semibold">真题考点不变·参数动态生成</span>
                </h3>
                <p class="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">针对历年上午场高频计算难点，题干数值实时随机化生成，全面考查公式原理推导，攻克“考场换个数字就不会”的通病。</p>
              </div>
              <button @click="fetchDynamicVariant(variantType)" :disabled="isVariantLoading"
                class="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs shrink-0 cursor-pointer">
                <span><lucide-icon name="dice-5" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon></span> {{ isVariantLoading ? '生成新题中...' : '换一组新参数 (随机变式)' }}
              </button>
            </div>

            <!-- 12 大软考必考计算题型 + 全科随机轮巡 -->
            <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
              <button v-for="vt in variantTypeOptions" :key="vt.k"
                @click="fetchDynamicVariant(vt.k)"
                :class="variantType === vt.k
                  ? 'bg-indigo-600 text-white shadow-sm font-bold ring-2 ring-indigo-400/40 border-indigo-500'
                  : 'bg-slate-50 dark:bg-white/[0.04] hover:bg-slate-100 dark:hover:bg-white/[0.08] text-slate-700 dark:text-zinc-200 border-slate-200 dark:border-white/10 font-medium'"
                class="p-2.5 rounded-xl border text-left transition flex items-center gap-2 text-xs cursor-pointer">
                <lucide-icon :name="vt.icon" class="w-4 h-4 shrink-0"></lucide-icon>
                <div class="min-w-0">
                  <div class="font-bold truncate">{{ vt.label }}</div>
                  <div class="text-xs opacity-75 truncate">{{ vt.desc }}</div>
                </div>
              </button>
            </div>

            <!-- 动态题目渲染卡片 -->
            <div v-if="dynamicQuestion" class="bg-slate-50/70 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 rounded-xl p-5 space-y-4">
              <div class="flex items-center justify-between flex-wrap gap-2">
                <span class="px-2.5 py-1 rounded-md text-xs font-bold bg-indigo-100 dark:bg-indigo-500/20 text-indigo-800 dark:text-indigo-300">
                  {{ getVariantTypeLabel(dynamicQuestion.type) }}
                </span>
                <span class="text-xs font-mono text-slate-500 dark:text-zinc-400">
                  考点公式: <strong class="text-slate-800 dark:text-zinc-100 font-bold bg-white dark:bg-slate-900/80 px-2 py-0.5 rounded border border-slate-200 dark:border-white/10">{{ dynamicQuestion.formula_used }}</strong>
                </span>
              </div>

              <div class="text-sm font-bold text-slate-900 dark:text-zinc-100 leading-relaxed bg-white dark:bg-slate-900/70 p-4 rounded-xl border border-slate-200 dark:border-white/10 shadow-2xs">
                {{ dynamicQuestion.title }}
              </div>

              <!-- 选项按钮 -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <button v-for="(opt, idx) in dynamicQuestion.options" :key="idx"
                  @click="selectVariantOption(getVariantOptKey(opt, idx))"
                  :disabled="variantSubmitted"
                  :class="[
                    variantSubmitted && getVariantOptKey(opt, idx) === dynamicQuestion.answer ? 'bg-emerald-500 text-white border-emerald-600 font-bold' : '',
                    variantSubmitted && variantUserAnswer === getVariantOptKey(opt, idx) && getVariantOptKey(opt, idx) !== dynamicQuestion.answer ? 'bg-rose-500 text-white border-rose-600 font-bold' : '',
                    !variantSubmitted ? 'bg-white dark:bg-white/[0.04] hover:bg-slate-100 dark:hover:bg-white/[0.08] text-slate-800 dark:text-zinc-200 border-slate-200 dark:border-white/10 cursor-pointer shadow-2xs' : 'bg-white dark:bg-white/[0.02] text-slate-400 dark:text-zinc-500 border-slate-200 dark:border-white/10'
                  ]"
                  class="p-3.5 rounded-xl border text-left text-xs transition flex items-center gap-3">
                  <span class="w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs shrink-0"
                    :class="variantSubmitted && getVariantOptKey(opt, idx) === dynamicQuestion.answer ? 'bg-white text-emerald-600' : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-zinc-200'">
                    {{ getVariantOptKey(opt, idx) }}
                  </span>
                  <span class="font-mono font-medium">{{ getVariantOptText(opt) }}</span>
                </button>
              </div>

              <!-- 解题与公式推导面板 (回答后展示) -->
              <div v-if="variantSubmitted" class="p-4 rounded-xl border text-xs space-y-3 transition"
                :class="variantUserAnswer === dynamicQuestion.answer ? 'bg-emerald-50/90 dark:bg-emerald-950/35 border-emerald-300 dark:border-emerald-500/30 text-emerald-950 dark:text-emerald-100' : 'bg-amber-50/90 dark:bg-amber-950/35 border-amber-300 dark:border-amber-500/30 text-amber-950 dark:text-amber-100'">
                <div class="flex items-center justify-between gap-2 flex-wrap">
                  <div class="font-bold text-sm flex items-center gap-2">
                    <span>{{ variantUserAnswer === dynamicQuestion.answer ?'恭喜！回答完全正确！':'很遗憾选错了，标准正确答案是'+ dynamicQuestion.answer }}</span>
                  </div>
                  <button @click="fetchDynamicVariant(variantType)" class="px-3 py-1 bg-white dark:bg-white/10 hover:bg-slate-50 dark:hover:bg-white/20 border border-current/20 rounded-lg text-xs font-bold transition cursor-pointer">
                    再练一题 <lucide-icon name="dice-5" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> </button>
                </div>

                <div class="pt-2 border-t border-current/20 space-y-2.5">
                  <!--  错因精准诊断（直指选错的那一步！） -->
                  <div v-if="variantUserAnswer !== dynamicQuestion.answer && dynamicQuestion.distractor_reasons && dynamicQuestion.distractor_reasons[variantUserAnswer]"
                    class="p-3 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-800 dark:text-rose-200 leading-relaxed">
                    <strong><lucide-icon name="target" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 错因精准诊断（你为什么选到 {{ variantUserAnswer }}）：</strong>{{ dynamicQuestion.distractor_reasons[variantUserAnswer] }}
                  </div>

                  <!--  连对升阶提示 -->
                  <div v-if="variantUserAnswer === dynamicQuestion.answer && variantStreak >= 2"
                    class="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-800 dark:text-emerald-200 flex items-center justify-between gap-2 flex-wrap">
                    <span><lucide-icon name="trophy" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon><strong>已连续答对 {{ variantStreak }} 道！</strong>这类公式你基本稳了，建议换下一类高频公式巩固：</span>
                    <button @click="switchNextVariantType" class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer whitespace-nowrap">切换下一题型 →</button>
                  </div>

                  <!--  防假懂自适应退回扫盲卡 -->
                  <div v-if="variantUserAnswer !== dynamicQuestion.answer && adaptiveFormulaHint"
                    class="p-3 rounded-xl bg-slate-100/80 dark:bg-white/[0.05] border-l-2 border-indigo-400 space-y-1 text-slate-700 dark:text-zinc-200">
                    <div class="font-bold text-indigo-700 dark:text-indigo-300"><lucide-icon name="sprout" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 先退回 30 秒扫盲（看懂前提再做下一题）</div>
                    <div><strong>前置知识：</strong>{{ adaptiveFormulaHint.prereq }}</div>
                    <div><strong>为什么这样算：</strong>{{ adaptiveFormulaHint.whyNeed }}</div>
                    <div class="text-rose-700 dark:text-rose-300"><strong>避坑提醒：</strong>{{ adaptiveFormulaHint.trap }}</div>
                  </div>

                  <div class="flex items-center gap-1.5 flex-wrap text-xs">
                    <span class="px-2 py-0.5 rounded-full bg-slate-200/70 dark:bg-white/10 text-slate-700 dark:text-zinc-200 font-bold">① 题干抓已知数</span>
                    <span>→</span>
                    <span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300 font-bold">② 单位陷阱预警</span>
                    <span>→</span>
                    <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-bold">③ 人话原理</span>
                    <span>→</span>
                    <span class="px-2 py-0.5 rounded-full bg-slate-200/70 dark:bg-white/10 text-slate-700 dark:text-zinc-200 font-bold">④ 分步代入演算</span>
                  </div>
                  <div><strong class="font-bold">【核心考点公式】：</strong><code class="px-2 py-0.5 rounded bg-white dark:bg-slate-900 font-mono font-bold text-indigo-700 dark:text-indigo-300">{{ dynamicQuestion.formula_used }}</code></div>
                  <div>
                    <strong class="font-bold text-sm">【名师四步拆解与保姆级演练】：</strong>
                    <div class="mt-1.5 p-4 bg-white dark:bg-slate-950/75 rounded-xl font-sans text-sm text-slate-800 dark:text-zinc-200 leading-7 prose dark:prose-invert max-w-none border border-slate-200 dark:border-white/10"
                      v-html="renderStemMarkdown(dynamicQuestion.explanation)"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 算术分步教练（手把手拆解每一步中文推导） -->
          <div v-show="calcSubTab === 'coach'" id="math-coach-panel" v-resizable="'math-coach'" class="rc-card p-5 sm:p-6 space-y-5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-white/10">
              <div>
                <h3 class="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span><lucide-icon name="graduation-cap" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon></span> 软考高频算术题「手把手分步教练」
                </h3>
                <p class="text-xs text-slate-400 mt-0.5">改一改题目数字，立刻看懂第 1 步先算啥、第 2 步为啥这么代</p>
              </div>
              <div class="flex items-center gap-1.5 flex-wrap text-xs">
                <button v-for="t in [{k:'hamming',l:'海明码校验'},{k:'pipeline',l:'CPU流水线'},{k:'cache',l:'Cache命中率'},{k:'shannon',l:'香农/dB换算'},{k:'minframe',l:'最小帧长/时延'},{k:'reliability',l:'可靠性串并联'}]" :key="t.k"
                  @click="mathCoachTab = t.k"
                  :class="mathCoachTab === t.k ? 'bg-indigo-600 text-white font-bold shadow-xs' : 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300'"
                  class="px-3 py-1.5 rounded-lg transition cursor-pointer">
                  {{ t.l }}
                </button>
              </div>
            </div>

            <!-- 1. 海明码校验位分步教练 -->
            <div v-if="mathCoachTab === 'hamming'" class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div class="lg:col-span-4 space-y-3 text-xs">
                <label class="block font-bold text-slate-700 dark:text-zinc-200">输入数据位数 k（常见考题：4 / 8 / 16 / 32）</label>
                <input v-model.number="coachK" type="number" min="1" max="128" class="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono text-sm">
                <div class="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-700 dark:text-indigo-300 leading-relaxed">
                  <strong><lucide-icon name="lightbulb" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 白话原理：</strong>r 个校验位共有 2^r 种编码，必须能指出“k 个数据位错 + r 个校验位错 + 1 种全对”。
                </div>
              </div>
              <div class="lg:col-span-8 p-4 rounded-xl obsidian-surface text-slate-200 font-mono text-xs space-y-2 border border-white/10">
                <div class="text-indigo-300 font-bold">【分步试算过程：寻找最小的 r 满足 2^r ≥ {{ coachK }} + r + 1】</div>
                <div v-for="st in hammingSteps.rows" :key="st.r" :class="st.ok ? 'text-emerald-400 font-bold' : 'text-slate-400'">
                  当 r = {{ st.r }} 时：左边 2^{{ st.r }} = {{ st.left }}，右边 {{ coachK }} + {{ st.r }} + 1 = {{ st.right }} → {{ st.ok ?'满足！(取此最小 r)':'不够，继续加大 r'}}
                </div>
                <div class="pt-2 border-t border-white/10 text-amber-300">
                  结论：{{ coachK }} 位数据至少需要 <strong>{{ hammingSteps.ans }}</strong> 位标准海明校验码（码距 d=3，可纠错 1 位<strong>或</strong>仅检错 2 位；若需同时纠 1 检 2 须再加 1 位全局偶校验位）。
                </div>
                <!-- 动态海明码位分布图 -->
                <div class="pt-2">
                  <div class="text-slate-400 mb-1.5">动态位序分布图（橙色=2^n 校验位 P，蓝色=数据位 D）：</div>
                  <div class="flex flex-wrap gap-1">
                    <div v-for="slot in hammingSteps.slots" :key="slot.pos"
                      :class="slot.isCheck ? 'bg-amber-500/25 border-amber-400 text-amber-300 animate-pulse' : 'bg-indigo-500/20 border-indigo-400/50 text-indigo-200'"
                      class="px-1.5 py-1 rounded border text-center min-w-[34px]">
                      <div class="font-bold">{{ slot.label }}</div>
                      <div class="text-xs opacity-70">{{ slot.pos }}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 2. CPU 流水线分步教练 -->
            <div v-if="mathCoachTab === 'pipeline'" class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div class="lg:col-span-5 space-y-3 text-xs">
                <div>
                  <label class="block font-bold text-slate-700 dark:text-zinc-200 mb-1">各阶段耗时（英文逗号分隔，单位 ns）</label>
                  <input v-model="coachPipeStages" type="text" placeholder="如: 2, 2, 1" class="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono">
                </div>
                <div>
                  <label class="block font-bold text-slate-700 dark:text-zinc-200 mb-1">连续执行指令条数 n</label>
                  <input v-model.number="coachPipeN" type="number" min="1" max="10000" class="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono">
                </div>
              </div>
              <div class="lg:col-span-7 p-4 rounded-xl obsidian-surface text-slate-200 font-mono text-xs space-y-2 border border-white/10">
                <div class="text-indigo-300 font-bold">【三步秒杀 CPU 流水线】</div>
                <div>第 1 步（找瓶颈）：流水线周期 Δt = 最长一段耗时 = <strong class="text-amber-300">{{ pipelineStepResult.dt }} ns</strong></div>
                <div>第 2 步（算首条）：第 1 条指令走完全部段耗时 = {{ pipelineStepResult.sumStr }} = <strong class="text-sky-300">{{ pipelineStepResult.firstSum }} ns</strong></div>
                <div>第 3 步（加余下）：剩余 {{ Math.max(0, coachPipeN - 1) }} 条每拍出 1 条 → {{ pipelineStepResult.firstSum }} + ({{ coachPipeN }} - 1) × {{ pipelineStepResult.dt }} = <strong class="text-emerald-400">{{ pipelineStepResult.total }} ns</strong></div>
                <div class="pt-1 text-slate-400">实际吞吐率 = {{ coachPipeN }} / {{ pipelineStepResult.total }} = {{ pipelineStepResult.tp }} 条/ns；理论最大吞吐率 = 1 / {{ pipelineStepResult.dt }}。</div>
                <!-- 动态流水线时空甘特图 (SVG) -->
                <svg viewBox="0 0 420 112" class="w-full h-28 bg-black/40 rounded-lg border border-white/10 mt-2">
                  <text x="8" y="16" fill="#94a3b8" font-size="10">指令时空图 (琥珀色=瓶颈段 Δt={{ pipelineStepResult.dt }}ns)</text>
                  <g v-for="row in [0,1,2]" :key="row">
                    <text x="8" :y="38 + row * 24" fill="#cbd5e1" font-size="10">指令{{ row + 1 }}</text>
                    <g v-for="(st, sIdx) in pipelineStepResult.stages.slice(0, 5)" :key="sIdx">
                      <rect :x="56 + (row * pipelineStepResult.dt * 12) + (sIdx * 36)" :y="26 + row * 24"
                        width="32" height="16" rx="4"
                        :fill="st === pipelineStepResult.dt ? '#f59e0b' : '#6366f1'" opacity="0.85">
                        <animate attributeName="opacity" values="0.55;1;0.55" dur="2.2s" :begin="(row * 0.3 + sIdx * 0.15) + 's'" repeatCount="indefinite" />
                      </rect>
                      <text :x="72 + (row * pipelineStepResult.dt * 12) + (sIdx * 36)" :y="37 + row * 24"
                        text-anchor="middle" fill="#ffffff" font-size="9" font-weight="bold">{{ st }}ns</text>
                    </g>
                  </g>
                </svg>
              </div>
            </div>

            <!-- 3. Cache 命中率分步教练 -->
            <div v-if="mathCoachTab === 'cache'" class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div class="lg:col-span-5 grid grid-cols-3 gap-2 text-xs">
                <div>
                  <label class="block font-bold mb-1">命中率 h(%)</label>
                  <input v-model.number="coachHit" type="number" min="0" max="100" class="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono">
                </div>
                <div>
                  <label class="block font-bold mb-1">Cache(ns)</label>
                  <input v-model.number="coachTc" type="number" min="1" class="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono">
                </div>
                <div>
                  <label class="block font-bold mb-1">主存(ns)</label>
                  <input v-model.number="coachTm" type="number" min="1" class="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono">
                </div>
              </div>
              <div class="lg:col-span-7 p-4 rounded-xl obsidian-surface text-slate-200 font-mono text-xs space-y-2 border border-white/10">
                <div class="text-indigo-300 font-bold">【加权平均访存时间（并行同时访问 Cache 与主存）】</div>
                <div>第 1 步（命中部分）：{{ coachHit }}% × {{ coachTc }}ns = <strong class="text-sky-300">{{ cacheStepResult.hitPart }} ns</strong></div>
                <div>第 2 步（未命中部分）：(1 - {{ coachHit }}%) × {{ coachTm }}ns = <strong class="text-amber-300">{{ cacheStepResult.missPart }} ns</strong></div>
                <div>第 3 步（相加）：平均访存周期 = <strong class="text-emerald-400">{{ cacheStepResult.total }} ns</strong> <span class="text-slate-400">（若为串行先查 Cache 未命中再查主存，则 t = t_c + (1-h)t_m = {{ +(Number(coachTc) + cacheStepResult.missPart).toFixed(2) }} ns）</span></div>
                <!-- 动态 Cache 命中分流图 (SVG) -->
                <svg viewBox="0 0 420 88" class="w-full h-24 bg-black/40 rounded-lg border border-white/10 mt-2">
                  <rect x="12" y="28" width="56" height="30" rx="6" fill="#4f46e5" />
                  <text x="40" y="47" text-anchor="middle" fill="#fff" font-size="11" font-weight="bold">CPU</text>
                  <path id="cachePathHit" d="M 68 38 L 220 20" stroke="#10b981" stroke-width="2" fill="none" stroke-dasharray="4 3" />
                  <path id="cachePathMiss" d="M 68 48 L 220 68" stroke="#f59e0b" stroke-width="2" fill="none" stroke-dasharray="4 3" />
                  <circle r="4" fill="#34d399"><animateMotion dur="1.2s" repeatCount="indefinite"><mpath href="#cachePathHit" /></animateMotion></circle>
                  <circle r="4" fill="#fbbf24"><animateMotion dur="2.6s" repeatCount="indefinite"><mpath href="#cachePathMiss" /></animateMotion></circle>
                  <rect x="220" y="8" width="185" height="24" rx="6" fill="#064e3b" stroke="#10b981" />
                  <text x="312" y="24" text-anchor="middle" fill="#6ee7b7" font-size="10">命中 {{ coachHit }}% → Cache ({{ coachTc }}ns)</text>
                  <rect x="220" y="54" width="185" height="24" rx="6" fill="#451a03" stroke="#f59e0b" />
                  <text x="312" y="70" text-anchor="middle" fill="#fcd34d" font-size="10">未命中 {{ 100 - coachHit }}% → 主存 ({{ coachTm }}ns)</text>
                </svg>
              </div>
            </div>

            <!-- 4. 香农定理与 dB 换算教练 -->
            <div v-if="mathCoachTab === 'shannon'" class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div class="lg:col-span-5 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label class="block font-bold mb-1">信道带宽 W (MHz)</label>
                  <input v-model.number="coachBwMhz" type="number" min="0.1" step="0.5" class="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono">
                </div>
                <div>
                  <label class="block font-bold mb-1">信噪比 (dB)</label>
                  <input v-model.number="coachSnrDb" type="number" min="-20" max="60" step="1" class="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono">
                </div>
              </div>
              <div class="lg:col-span-7 p-4 rounded-xl obsidian-surface text-slate-200 font-mono text-xs space-y-2 border border-white/10">
                <div class="text-indigo-300 font-bold">【香农定理三步推导（教程标准符号 C = W·log₂(1 + S/N)）】</div>
                <div>第 1 步（dB 转比值 S/N）：S/N = 10^({{ coachSnrDb }}/10) = <strong class="text-amber-300">{{ shannonStepResult.sn }}</strong></div>
                <div>第 2 步（求对数项）：log₂(1 + {{ shannonStepResult.sn }}) ≈ <strong class="text-sky-300">{{ shannonStepResult.logVal }}</strong></div>
                <div>第 3 步（乘以带宽 W）：C = {{ coachBwMhz }} MHz × {{ shannonStepResult.logVal }} ≈ <strong class="text-emerald-400">{{ shannonStepResult.cap }} Mbps</strong></div>
                <!-- 动态信噪比容量对比柱状图 (SVG) -->
                <svg viewBox="0 0 420 84" class="w-full h-22 bg-black/40 rounded-lg border border-white/10 mt-2">
                  <g v-for="(dbOpt, i) in [10, 20, 30, 40]" :key="dbOpt">
                    <rect :x="24 + i * 98" :y="64 - (dbOpt * 1.15)" width="54" :height="dbOpt * 1.15" rx="4"
                      :fill="Number(coachSnrDb) === dbOpt ? '#10b981' : '#334155'" />
                    <text :x="51 + i * 98" y="77" text-anchor="middle" fill="#cbd5e1" font-size="10">{{ dbOpt }}dB</text>
                    <text :x="51 + i * 98" :y="58 - (dbOpt * 1.15)" text-anchor="middle" fill="#93c5fd" font-size="9">
                      ×{{ Math.log2(1 + Math.pow(10, dbOpt / 10)).toFixed(1) }}
                    </text>
                  </g>
                </svg>
              </div>
            </div>

            <!-- 5. 以太网最小帧长与传播时延教练 -->
            <div v-if="mathCoachTab === 'minframe'" class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div class="lg:col-span-5 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label class="block font-bold mb-1">链路距离 S (km)</label>
                  <input v-model.number="coachDistKm" type="number" min="0.1" step="0.5" class="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono">
                </div>
                <div>
                  <label class="block font-bold mb-1">链路速率 R (Mbps)</label>
                  <input v-model.number="coachRateMbps" type="number" min="1" class="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono">
                </div>
              </div>
              <div class="lg:col-span-7 p-4 rounded-xl obsidian-surface text-slate-200 font-mono text-xs space-y-2 border border-white/10">
                <div class="text-indigo-300 font-bold">【CSMA/CD 最小帧长推导（信号速度 v = 2×10⁸ m/s）】</div>
                <div>第 1 步（单程传播时延 τ）：τ = ({{ coachDistKm }}×1000m) / (2×10⁸m/s) = <strong class="text-sky-300">{{ minFrameStepResult.tauUs }} μs</strong></div>
                <div>第 2 步（往返争用期 2τ）：2τ = <strong class="text-amber-300">{{ minFrameStepResult.rttUs }} μs</strong></div>
                <div>第 3 步（最小帧长 bit→Byte）：2τ×R = {{ minFrameStepResult.bits }} bit ÷ 8 = <strong class="text-emerald-400">{{ minFrameStepResult.bytes }} 字节</strong></div>
                <!-- 动态碰撞信号往返动画 (SVG) -->
                <svg viewBox="0 0 420 72" class="w-full h-20 bg-black/40 rounded-lg border border-white/10 mt-2">
                  <rect x="14" y="20" width="52" height="28" rx="6" fill="#4f46e5" />
                  <text x="40" y="38" text-anchor="middle" fill="#fff" font-size="10" font-weight="bold">主机 A</text>
                  <rect x="354" y="20" width="52" height="28" rx="6" fill="#0f766e" />
                  <text x="380" y="38" text-anchor="middle" fill="#fff" font-size="10" font-weight="bold">主机 B</text>
                  <line x1="66" y1="34" x2="354" y2="34" stroke="#475569" stroke-width="3" />
                  <text x="210" y="22" text-anchor="middle" fill="#94a3b8" font-size="10">往返 2τ = {{ minFrameStepResult.rttUs }}μs (必须仍在发帧)</text>
                  <circle cy="34" r="5" fill="#38bdf8">
                    <animate attributeName="cx" values="70;350;70" dur="2.4s" repeatCount="indefinite" />
                  </circle>
                </svg>
              </div>
            </div>

            <!-- 6. 系统可靠性串并联分步教练 -->
            <div v-if="mathCoachTab === 'reliability'" class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div class="lg:col-span-5 grid grid-cols-3 gap-2 text-xs">
                <div>
                  <label class="block font-bold mb-1">并联部件 R1</label>
                  <input v-model.number="coachRel1" type="number" min="0.1" max="0.999" step="0.05" class="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono">
                </div>
                <div>
                  <label class="block font-bold mb-1">并联部件 R2</label>
                  <input v-model.number="coachRel2" type="number" min="0.1" max="0.999" step="0.05" class="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono">
                </div>
                <div>
                  <label class="block font-bold mb-1">后置串联 R3</label>
                  <input v-model.number="coachRel3" type="number" min="0.1" max="0.999" step="0.05" class="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono">
                </div>
              </div>
              <div class="lg:col-span-7 p-4 rounded-xl obsidian-surface text-slate-200 font-mono text-xs space-y-2 border border-white/10">
                <div class="text-indigo-300 font-bold">【先算并联冗余，再算串联总乘积】</div>
                <div>第 1 步（并联部分 R_并）：1 - (1 - {{ coachRel1 }})(1 - {{ coachRel2 }}) = <strong class="text-sky-300">{{ reliabilityStepResult.parallel }}</strong></div>
                <div>第 2 步（串联总可靠度 R_总）：{{ reliabilityStepResult.parallel }} × {{ coachRel3 }} = <strong class="text-emerald-400">{{ reliabilityStepResult.total }}</strong></div>
                <svg viewBox="0 0 420 82" class="w-full h-22 bg-black/40 rounded-lg border border-white/10 mt-2">
                  <path id="relTop" d="M 20 41 L 65 41 L 85 20 L 200 20 L 220 41 L 395 41" stroke="#38bdf8" stroke-width="2" fill="none" />
                  <path id="relBot" d="M 65 41 L 85 62 L 200 62 L 220 41" stroke="#38bdf8" stroke-width="2" fill="none" />
                  <circle r="4" fill="#34d399"><animateMotion dur="2.2s" repeatCount="indefinite"><mpath href="#relTop" /></animateMotion></circle>
                  <rect x="105" y="9" width="76" height="22" rx="5" fill="#1e3a8a" stroke="#60a5fa" />
                  <text x="143" y="24" text-anchor="middle" fill="#fff" font-size="10">R1={{ coachRel1 }}</text>
                  <rect x="105" y="51" width="76" height="22" rx="5" fill="#1e3a8a" stroke="#60a5fa" />
                  <text x="143" y="66" text-anchor="middle" fill="#fff" font-size="10">R2={{ coachRel2 }}</text>
                  <rect x="255" y="29" width="90" height="24" rx="5" fill="#065f46" stroke="#34d399" />
                  <text x="300" y="45" text-anchor="middle" fill="#fff" font-size="10">串联 R3={{ coachRel3 }}</text>
                </svg>
              </div>
            </div>
          </div>

          <!-- 公式白话口诀墙 + 挖空记忆闯关（全宽双 Tab 切换，彻底告别左长右短不对称与公式截断） -->
          <div v-show="calcSubTab === 'formula'" class="rc-card p-5 sm:p-6 space-y-5">
            <!-- 顶部统一双胶囊切换条 -->
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-slate-200/80 dark:border-white/[0.08]">
              <div class="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-white/[0.06] text-xs font-bold self-start">
                <button type="button" @click="formulaWallSubTab = 'wall'"
                  :class="formulaWallSubTab === 'wall' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white'"
                  class="px-3.5 py-1.5 rounded-lg transition cursor-pointer inline-flex items-center gap-1.5">
                  <lucide-icon name="book-open" class="w-3.5 h-3.5"></lucide-icon>
                  <span>五步精讲墙 ({{ formulaList.length }})</span>
                </button>
                <button type="button" @click="formulaWallSubTab = 'cloze'"
                  :class="formulaWallSubTab === 'cloze' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white'"
                  class="px-3.5 py-1.5 rounded-lg transition cursor-pointer inline-flex items-center gap-1.5">
                  <lucide-icon name="zap" class="w-3.5 h-3.5"></lucide-icon>
                  <span>公式挖空记忆闯关</span>
                  <span v-if="formulaClozeStreak > 0" class="px-1.5 py-0.2 rounded-full bg-emerald-500/25 text-emerald-200 font-mono text-[10.5px]">连胜 {{ formulaClozeStreak }}</span>
                </button>
              </div>
              <div v-if="formulaWallSubTab === 'wall'" class="flex items-center gap-1.5 flex-wrap">
                <button @click="formulaOnlyUnmastered = !formulaOnlyUnmastered"
                  :class="formulaOnlyUnmastered ? 'bg-rose-600 text-white' : 'bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-zinc-300'"
                  class="px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer">
                  {{ formulaOnlyUnmastered ?'仅看未吃透':'过滤已吃透'}}
                </button>
                <button @click="isFormulaReciteMode = !isFormulaReciteMode; revealedFormulaIds = {}"
                  :class="isFormulaReciteMode ? 'bg-amber-500 text-white' : 'bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-zinc-300'"
                  class="px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer">
                  {{ isFormulaReciteMode ?'遮罩自测中':'遮住公式自测'}}
                </button>
              </div>
              <span v-else class="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold self-start sm:self-auto">
                当前连胜 {{ formulaClozeStreak }}
              </span>
            </div>

            <!-- Tab 1：手风琴单卡聚焦（全宽展示，公式完整不截断） -->
            <div v-if="formulaWallSubTab === 'wall'" class="space-y-4">

              <!-- 通关进度条 + 4 大专题分组筛选 -->
              <div class="space-y-2.5 pb-1">
                <div class="flex items-center justify-between text-xs">
                  <span class="font-bold text-slate-600 dark:text-zinc-300"><lucide-icon name="target" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 公式通关进度：<span class="text-emerald-500 font-mono">{{ masteredFormulaIds.length }} / {{ formulaList.length }}</span></span>
                  <span class="text-slate-400 font-mono">{{ Math.round((masteredFormulaIds.length / formulaList.length) * 100) }}%</span>
                </div>
                <div class="w-full h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                  <div class="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-500"
                    :style="{ width: Math.round((masteredFormulaIds.length / formulaList.length) * 100) + '%' }"></div>
                </div>
                <div class="flex items-center gap-1.5 flex-wrap text-xs pt-0.5">
                  <button v-for="fg in [
                    {k:'all', l:'全部 (' + formulaList.length + ')'},
                    {k:'core', l:'必考核心 (6)'},
                    {k:'hw', l:'硬件存储 (6)'},
                    {k:'net', l:'通信时延 (6)'},
                    {k:'sec', l:'信安软工 (3)'}
                  ]" :key="fg.k"
                    @click="formulaGroupFilter = fg.k"
                    :class="formulaGroupFilter === fg.k ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/[0.05] text-slate-600 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-white/10'"
                    class="px-2.5 py-1 rounded-lg transition cursor-pointer">
                    {{ fg.l }}
                  </button>
                </div>
              </div>

              <!-- 手风琴公式列表：默认仅展开 1 条，其余折叠成紧凑单行 -->
              <div class="space-y-2">
                <div v-for="f in displayedFormulaList" :key="f.id"
                  :class="[
                    activeFormulaId === f.id ? 'border-indigo-500/60 bg-white dark:bg-white/[0.04] shadow-sm' : 'border-slate-200/70 dark:border-white/[0.07] bg-slate-50/70 dark:bg-white/[0.02] hover:border-indigo-400/50',
                    isFormulaMastered(f.id) ? 'opacity-70' : ''
                  ]"
                  class="rounded-xl border transition overflow-hidden">

                  <!-- 标题行（点击展开/收起手风琴） -->
                  <div @click="selectFormulaCard(f.id)"
                    class="px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs cursor-pointer flex-wrap">
                    <div class="flex items-center gap-2 flex-wrap min-w-0">
                      <span class="text-slate-400 font-mono text-xs">{{ activeFormulaId === f.id ? '▼' : '▶' }}</span>
                      <span class="font-bold text-sm text-slate-900 dark:text-zinc-100">{{ f.name }}</span>
                      <span class="px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-500 dark:text-indigo-300 font-mono text-xs">{{ f.tag }}</span>
                      <span v-if="isWeakFormula(f) && !isFormulaMastered(f.id)" class="px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-300 font-bold text-xs"><lucide-icon name="flame" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 高危</span>
                      <span v-if="activeFormulaId !== f.id && !isFormulaReciteMode" class="hidden sm:inline rk-formula-math text-sm font-semibold text-emerald-600 dark:text-emerald-400 truncate max-w-[460px]" v-html="formatFormulaHtml(f.formula)"></span>
                    </div>
                    <div class="flex items-center gap-2 shrink-0">
                      <button @click.stop="toggleMasteredFormula(f.id)"
                        :class="isFormulaMastered(f.id) ? 'bg-emerald-600 text-white' : 'bg-slate-200/70 dark:bg-white/10 text-slate-600 dark:text-zinc-300 hover:bg-emerald-500/20 hover:text-emerald-500'"
                        class="px-2 py-0.5 rounded font-bold cursor-pointer whitespace-nowrap transition">
                        {{ isFormulaMastered(f.id) ?'已吃透':'吃透'}}
                      </button>
                      <button @click.stop="speakZh(f.name + '。' + f.whyNeed + '。' + f.plain)" class="text-emerald-500 hover:text-emerald-400 cursor-pointer whitespace-nowrap" title="听老师白话讲解"><lucide-icon name="volume-2" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 听</button>
                    </div>
                  </div>

                  <!-- 展开区：公式本体 + 卡内 3 小标签页（一次只看 1 步，绝不堆满屏幕） -->
                  <div v-if="activeFormulaId === f.id" class="px-4 pb-4 pt-1.5 border-t border-slate-200/60 dark:border-white/[0.06] space-y-3">
                    <!-- 公式本体（支持遮罩自测 + 规范上下标排版） -->
                    <div @click.stop="isFormulaReciteMode && (revealedFormulaIds[f.id] = !revealedFormulaIds[f.id])"
                      :class="isFormulaReciteMode ? 'cursor-pointer' : ''">
                      <div v-if="!isFormulaReciteMode || revealedFormulaIds[f.id]" class="px-4 py-2.5 rounded-xl obsidian-surface text-emerald-300 rk-formula-math text-base sm:text-lg font-bold tracking-wide" v-html="formatFormulaHtml(f.formula)">
                      </div>
                      <div v-else class="px-4 py-2.5 rounded-xl bg-amber-500/15 text-amber-500 font-mono text-sm italic">
                        <lucide-icon name="lightbulb" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 先口述公式，点击这里显示答案 →
                      </div>
                    </div>

                    <!-- 卡内 3 个小标签切换 -->
                    <div class="flex items-center gap-1.5 flex-wrap text-xs">
                      <button @click="activeFormulaStepTab = 'why'"
                        :class="activeFormulaStepTab === 'why' ? 'bg-emerald-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300'"
                        class="px-3 py-1.5 rounded-lg transition cursor-pointer">
                        <lucide-icon name="lightbulb" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 1. 先懂原理
                      </button>
                      <button @click="activeFormulaStepTab = 'example'"
                        :class="activeFormulaStepTab === 'example' ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300'"
                        class="px-3 py-1.5 rounded-lg transition cursor-pointer">
                        <lucide-icon name="pencil" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 2. 看代入算一遍
                      </button>
                      <button @click="activeFormulaStepTab = 'trap'"
                        :class="activeFormulaStepTab === 'trap' ? 'bg-rose-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300'"
                        class="px-3 py-1.5 rounded-lg transition cursor-pointer">
                        <lucide-icon name="alert-triangle" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 3. 避坑与考法
                      </button>
                      <button @click.stop="openArticleFromCard(f)"
                        class="ml-auto px-3 py-1.5 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 font-semibold transition cursor-pointer">
                        <lucide-icon name="book-open" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 看完整精讲 →
                      </button>
                    </div>

                    <!-- 标签 1：先懂原理（前置 + ① 麻烦 + ② 符号 + ③ 来历） -->
                    <div v-show="activeFormulaStepTab === 'why'" class="space-y-2 text-sm leading-7">
                      <div v-if="f.prereq" class="text-slate-700 dark:text-zinc-200 bg-slate-100/80 dark:bg-white/[0.04] px-3 py-2 rounded-r-lg border-l-2 border-indigo-400">
                        <strong class="text-slate-900 dark:text-zinc-100"><lucide-icon name="sprout" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 前置知识：</strong>{{ f.prereq }}
                      </div>
                      <div v-if="f.whyNeed" class="text-slate-700 dark:text-zinc-200 bg-emerald-500/10 px-3 py-2 rounded-r-lg border-l-2 border-emerald-500">
                        <strong class="text-emerald-700 dark:text-emerald-300">① 它解决啥麻烦？</strong>{{ f.whyNeed }}
                      </div>
                      <div v-if="f.vars" class="text-slate-700 dark:text-zinc-200 bg-slate-100/80 dark:bg-white/[0.04] px-3 py-2 rounded-r-lg border-l-2 border-slate-400">
                        <strong class="text-slate-900 dark:text-zinc-100">② 符号与单位：</strong>{{ f.vars }}
                      </div>
                      <div v-if="f.logic" class="text-slate-700 dark:text-zinc-200 bg-slate-100/80 dark:bg-white/[0.04] px-3 py-2 rounded-r-lg border-l-2 border-indigo-400">
                        <strong class="text-slate-900 dark:text-zinc-100">③ 为什么长这样：</strong>{{ f.logic }}
                      </div>
                    </div>

                    <!-- 标签 2：极简数字手把手代入 -->
                    <div v-show="activeFormulaStepTab === 'example'" class="space-y-2 text-sm leading-7">
                      <div v-if="f.example" class="text-slate-700 dark:text-zinc-200 bg-slate-100/80 dark:bg-white/[0.04] px-3.5 py-2.5 rounded-r-lg border-l-2 border-emerald-500 font-sans">
                        <strong class="text-emerald-700 dark:text-emerald-300">④ 极简数字手把手代入：</strong>{{ f.example }}
                      </div>
                      <div class="text-slate-500 dark:text-zinc-400 text-xs px-1">
                        <lucide-icon name="lightbulb" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 提示：看懂数字代入后，点右侧「<lucide-icon name="zap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 公式挖空记忆闯关」马上测一遍记得更牢！
                      </div>
                    </div>

                    <!-- 标签 3：避坑与考法 -->
                    <div v-show="activeFormulaStepTab === 'trap'" class="space-y-2 text-sm leading-7">
                      <div v-if="f.trap" class="text-rose-700 dark:text-rose-300 bg-rose-500/10 px-3 py-2.5 rounded-r-lg border-l-2 border-rose-500">
                        <strong>⑤ 新手鬼门关（避坑）：</strong>{{ f.trap }}
                      </div>
                      <div v-if="f.examTypes" class="text-amber-800 dark:text-amber-300 bg-amber-500/10 px-3 py-2.5 rounded-r-lg border-l-2 border-amber-500">
                        <strong><lucide-icon name="pen-line" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 考场怎么问：</strong>{{ f.examTypes }}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 右侧：公式挖空记忆闯关 -->
            <!-- Tab 2：公式挖空记忆闯关（居中聚焦大卡片） -->
            <div v-if="formulaWallSubTab === 'cloze'" class="max-w-2xl mx-auto py-2 space-y-4">
              <div class="text-center space-y-1">
                <h3 class="text-base font-bold text-slate-900 dark:text-zinc-100"><lucide-icon name="zap" class="w-4 h-4 inline-block align-[-2px] mr-0.5 text-amber-500"></lucide-icon> 公式挖空记忆闯关</h3>
                <p class="text-xs text-slate-500 dark:text-slate-400">每次花 1 分钟填几个空，比死盯公式看十遍记得更牢</p>
              </div>

              <div v-if="formulaList[formulaClozeIdx]" class="space-y-3">
                <div class="p-4 rounded-xl obsidian-surface border border-white/10 space-y-2">
                  <div class="text-xs text-indigo-400 font-bold">{{ formulaList[formulaClozeIdx].name }}</div>
                  <div class="text-lg sm:text-xl rk-formula-math font-bold text-white tracking-wide" v-html="formatFormulaHtml(formulaList[formulaClozeIdx].clozePrompt)"></div>
                </div>

                <div class="grid grid-cols-2 gap-2 text-xs">
                  <button v-for="opt in formulaList[formulaClozeIdx].clozeOpts" :key="opt"
                    @click="pickFormulaCloze(opt)"
                    :disabled="formulaClozePicked !== ''"
                    :class="formulaClozePicked
                      ? (opt === formulaList[formulaClozeIdx].clozeAns ? 'bg-emerald-500 text-white border-emerald-500 font-bold' : (formulaClozePicked === opt ? 'bg-rose-500 text-white border-rose-500' : 'border-slate-200 dark:border-white/10 opacity-50'))
                      : 'border-slate-200 dark:border-white/10 hover:border-indigo-500 bg-slate-50 dark:bg-white/[0.03] cursor-pointer'"
                    class="p-2.5 rounded-xl border font-mono font-bold transition">
                    {{ opt }}
                  </button>
                </div>

                <div v-if="formulaClozePicked" class="p-3 rounded-xl text-xs space-y-2"
                  :class="formulaClozePicked === formulaList[formulaClozeIdx].clozeAns ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'">
                  <div class="font-bold">
                    {{ formulaClozePicked === formulaList[formulaClozeIdx].clozeAns ?'记牢了！':'正确答案：'+ formulaList[formulaClozeIdx].clozeAns }}
                  </div>
                  <div>{{ formulaList[formulaClozeIdx].plain }}</div>
                  <button @click="nextFormulaCloze" class="w-full py-1.5 rounded-lg bg-indigo-600 text-white font-bold cursor-pointer">
                    下一条公式 →
                  </button>
                </div>
                <button @click="genCalcQuiz(); scrollToTop()" class="w-full py-2 rounded-xl bg-emerald-600/15 hover:bg-emerald-600/25 text-emerald-500 dark:text-emerald-300 border border-emerald-500/30 text-xs font-bold transition cursor-pointer">
                  <lucide-icon name="target" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 练完挖空？去上面亲手算 1 道计算题巩固 ↑
                </button>
              </div>
            </div>
          </div>

          <!--  公式深记心法：单位量纲反推 + 4组易混公式对比 -->
          <div v-show="calcSubTab === 'formula'" class="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div class="rc-card p-5 space-y-3">
              <div class="flex items-center justify-between">
                <h3 class="text-sm font-bold text-slate-900 dark:text-zinc-100"><lucide-icon name="ruler" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 单位量纲反推法（忘了也能现场推出来！）</h3>
                <button @click="speakZh('记不住乘除时看单位：求时间就用长度除以速率，求长度就用时间乘以速率，求吞吐量就用窗口除以RTT')" class="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-500 text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"><lucide-icon name="volume-2" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 听口诀</button>
              </div>
              <div class="space-y-2 text-xs">
                <div class="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10">
                  <strong class="text-indigo-500">1. 求时间（发送时延）：</strong> 给了 <code class="font-mono">bit</code> 和 <code class="font-mono">bit/s</code> → 只有 <strong>长度 ÷ 速率</strong>（<code class="font-mono">L/R</code>）才能消掉 bit 剩下秒！
                </div>
                <div class="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10">
                  <strong class="text-indigo-500">2. 求长度（最小帧长）：</strong> 给了往返时间 <code class="font-mono">2τ(秒)</code> 和速率 <code class="font-mono">bit/s</code> → 只有 <strong>时间 × 速率</strong>（<code class="font-mono">2×(S/v)×R</code>）才能算出 bit！
                </div>
                <div class="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10">
                  <strong class="text-indigo-500">3. 求速率（最大吞吐量）：</strong> 给了窗口 <code class="font-mono">KB</code> 和往返 <code class="font-mono">RTT(秒)</code> → <strong>窗口 ÷ RTT</strong> 直接出 <code class="font-mono">KB/s</code>！
                </div>
              </div>
            </div>

            <div class="rc-card p-5 space-y-3">
              <div class="flex items-center justify-between">
                <h3 class="text-sm font-bold text-slate-900 dark:text-zinc-100"><lucide-icon name="sliders" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 考场最易混 4 组公式对比记</h3>
                <span class="text-xs text-amber-500 font-bold">防张冠李戴</span>
              </div>
              <div class="space-y-2 text-xs">
                <div class="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10">
                  <strong>奈氏 vs 香农：</strong> 题干给“电平数/相位数 N”用 <strong>奈氏</strong>；给“信噪比 dB”用 <strong>香农</strong>（每多 10dB 比值多一个 0：30dB→1000）。
                </div>
                <div class="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10">
                  <strong>发送时延 vs 传播时延：</strong> 发送看 <strong>数据多长(L/R)</strong>；传播看 <strong>路有多远(S/v，铜缆光纤取 2×10⁸m/s)</strong>。
                </div>
                <div class="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10">
                  <strong>RAID 5 vs RAID 6：</strong> 坏 1 盘不丢扣 1 块(<code class="font-mono">N-1</code>)；坏 2 盘不丢扣 2 块(<code class="font-mono">N-2</code>)。
                </div>
                <div class="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10">
                  <strong>GBN vs SR 最大窗口：</strong> k 位编号下，GBN 最多 <code class="font-mono">2^k - 1</code>；SR 收发之和 ≤ <code class="font-mono">2^k</code>（各占一半 <code class="font-mono">2^(k-1)</code>）。
                </div>
              </div>
            </div>
          </div>
    </div>
  </div>
</template>

<style scoped>
.calc-view {
  overflow-x: clip;
}
</style>
