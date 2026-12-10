<script lang="ts">
import { defineComponent, ref, computed, type PropType } from 'vue';
import { createLegacyVmBridge } from '@/utils/legacyBridge';

export default defineComponent({
  name: 'VisualLabView',
  props: {
    vm: {
      type: Object as PropType<Record<string, any>>,
      required: true,
    },
  },
  setup(props): Record<string, any> {
    const bridge = createLegacyVmBridge(props.vm);
    const isModelPickerOpen = ref(false);
    const modelSearchQuery = ref('');

    const allModels = computed<Array<{ k: string; g: string; l: string }>>(() =>
      Array.isArray(props.vm.visualLabModels) && props.vm.visualLabModels.length > 0
        ? props.vm.visualLabModels
        : Array.isArray(props.vm.filteredVisualLabModels)
          ? props.vm.filteredVisualLabModels
          : []
    );

    const activeModelIndex = computed(() => {
      const idx = allModels.value.findIndex((m) => m.k === props.vm.visualLabTab);
      return idx >= 0 ? idx : 0;
    });

    const activeModelLabel = computed(() => {
      return allModels.value[activeModelIndex.value]?.l || '报文封装';
    });

    const searchedVisualLabModels = computed(() => {
      const base: Array<{ k: string; g: string; l: string }> = Array.isArray(props.vm.filteredVisualLabModels)
        ? props.vm.filteredVisualLabModels
        : allModels.value;
      const q = modelSearchQuery.value.trim().toLowerCase();
      if (!q) return base;
      return allModels.value.filter(
        (m) => m.l.toLowerCase().includes(q) || m.k.toLowerCase().includes(q)
      );
    });

    function pickVisualLab(key: string) {
      props.vm.switchVisualLabTab?.(key);
      isModelPickerOpen.value = false;
      modelSearchQuery.value = '';
    }

    function stepVisualLab(delta: number) {
      const list = allModels.value;
      if (!list.length) return;
      const nextIdx = (activeModelIndex.value + delta + list.length) % list.length;
      props.vm.switchVisualLabTab?.(list[nextIdx].k);
    }

    return Object.assign(bridge, {
      isModelPickerOpen,
      modelSearchQuery,
      allModels,
      activeModelIndex,
      activeModelLabel,
      searchedVisualLabModels,
      pickVisualLab,
      stepVisualLab,
    });
  },
});
</script>

<template>
  <div class="visual-lab-view w-full px-3 sm:px-6 pt-4 sm:pt-5">
    <div
      :class="[
        'vl-wrap max-w-[1440px] mx-auto space-y-4 pb-20 md:pb-8',
        kbFontSize === 'sm' ? 'vl-font-sm' : kbFontSize === 'lg' ? 'vl-font-lg' : 'vl-font-base',
      ]"
    >
          <!-- 极简可折叠顶栏：默认仅占 1 行，点击「切换实验」展开搜索与 27 大模型网格 -->
          <div class="rc-hero px-4 sm:px-5 py-3 text-slate-900 dark:text-white flex flex-col gap-3">
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
              <!-- 左侧：当前实验胶囊 + 上/下一个 + 展开切换按钮 -->
              <div class="flex items-center gap-2 flex-wrap min-w-0">
                <button
                  type="button"
                  @click="isModelPickerOpen = !isModelPickerOpen"
                  class="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 !text-white text-xs font-bold transition cursor-pointer inline-flex items-center gap-1.5 shadow-sm shrink-0"
                  :title="isModelPickerOpen ? '收起实验列表' : '展开全部 27 个可视化实验'"
                >
                  <lucide-icon name="film" class="w-3.5 h-3.5 shrink-0"></lucide-icon>
                  <span class="max-w-[160px] sm:max-w-[220px] truncate">{{ activeModelLabel }}</span>
                  <span class="px-1.5 py-0.5 rounded-md bg-white/20 text-[10px] font-mono tabular-nums">{{ activeModelIndex + 1 }}/{{ allModels.length || 27 }}</span>
                  <lucide-icon :name="isModelPickerOpen ? 'chevron-up' : 'chevron-down'" class="w-3.5 h-3.5 shrink-0"></lucide-icon>
                </button>
                <div class="inline-flex items-center rounded-xl bg-slate-200/80 dark:bg-white/10 p-0.5 text-xs shrink-0">
                  <button
                    type="button"
                    @click="stepVisualLab(-1)"
                    title="上一个实验"
                    class="px-2 py-1 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-white/15 transition cursor-pointer"
                  >←</button>
                  <button
                    type="button"
                    @click="stepVisualLab(1)"
                    title="下一个实验"
                    class="px-2 py-1 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-white/15 transition cursor-pointer"
                  >→</button>
                </div>
                <h2 class="hidden lg:block text-[14.5px] font-bold text-slate-800 dark:text-slate-100 truncate">
                  网络协议动态可视化与知识流程图实验室
                </h2>
              </div>

              <!-- 右侧：字号 + 连胜 + 自动演示 -->
              <div class="flex items-center gap-2 flex-wrap shrink-0">
                <div class="flex items-center gap-1 bg-slate-200/80 dark:bg-white/10 rounded-xl p-0.5 text-xs font-bold">
                  <button @click="setKbFontSize('sm')" :class="kbFontSize === 'sm' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 dark:text-slate-200'" class="px-2 py-1 rounded-lg cursor-pointer transition">A-</button>
                  <button @click="setKbFontSize('base')" :class="kbFontSize === 'base' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 dark:text-slate-200'" class="px-2 py-1 rounded-lg cursor-pointer transition">A</button>
                  <button @click="setKbFontSize('lg')" :class="kbFontSize === 'lg' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 dark:text-slate-200'" class="px-2 py-1 rounded-lg cursor-pointer transition">A+</button>
                </div>
                <span v-if="visualQuizStreak > 0" class="px-2.5 py-1.5 rounded-xl bg-emerald-500/15 dark:bg-emerald-500/20 border border-emerald-500/35 text-emerald-700 dark:text-emerald-300 text-xs font-bold"><lucide-icon name="flame" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 挑战连胜 {{ visualQuizStreak }}</span>
                <button @click="toggleVisualAutoPlay"
                  :class="visualAutoTimer ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-slate-200/80 dark:bg-white/15 text-slate-800 dark:text-white hover:bg-slate-300/80 dark:hover:bg-white/25'"
                  class="px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer inline-flex items-center gap-1.5">
                  <lucide-icon :name="visualAutoTimer ? 'pause' : 'play'" class="w-3.5 h-3.5"></lucide-icon>
                  <span>{{ visualAutoTimer ? '暂停演示' : '自动演示' }}</span>
                </button>
              </div>
            </div>

            <!-- 展开态：关键词搜索 + 6 大专题分组 + 模型网格（选中后自动收起） -->
            <div v-if="isModelPickerOpen" class="pt-2.5 border-t border-slate-200/80 dark:border-white/10 space-y-2.5 animate-fadeIn">
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div class="flex items-center gap-1.5 flex-wrap text-xs">
                  <button v-for="grp in [
                    {k:'all', l:'全部模型 (27)'},
                    {k:'flow', l:'进阶流程图 (10)'},
                    {k:'base', l:'基础与编码'},
                    {k:'tcp', l:'TCP 与传输'},
                    {k:'route', l:'路由与交换'},
                    {k:'app', l:'应用与安全'}
                  ]" :key="grp.k"
                    @click="visualLabGroup = grp.k; modelSearchQuery = ''"
                    :class="visualLabGroup === grp.k && !modelSearchQuery ? 'bg-indigo-600 !text-white font-bold shadow-xs' : 'bg-slate-200/75 dark:bg-white/10 text-slate-700 dark:text-slate-300 hover:bg-slate-300/75 dark:hover:bg-white/20'"
                    class="px-2.5 py-1 rounded-lg transition cursor-pointer">
                    {{ grp.l }}
                  </button>
                </div>
                <div class="relative w-full sm:w-52 shrink-0">
                  <input
                    v-model="modelSearchQuery"
                    type="text"
                    placeholder="搜实验 (如 OSPF / TCP / VLAN)..."
                    class="w-full px-3 py-1.5 rounded-lg text-xs bg-white/90 dark:bg-slate-900/70 border border-slate-300/80 dark:border-white/15 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
              <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-1.5 text-xs">
                <button v-for="vt in searchedVisualLabModels" :key="vt.k"
                  @click="pickVisualLab(vt.k)"
                  :class="visualLabTab === vt.k ? 'bg-indigo-600 !text-white font-bold shadow-sm' : 'bg-slate-200/70 dark:bg-white/[0.08] text-slate-700 dark:text-slate-200 hover:bg-slate-300/80 dark:hover:bg-white/15'"
                  class="px-2.5 py-2 rounded-xl transition cursor-pointer text-left truncate">
                  {{ vt.l }}
                </button>
              </div>
              <div v-if="searchedVisualLabModels.length === 0" class="text-xs text-slate-500 dark:text-slate-400 py-2 text-center">
                未找到匹配的实验模型，请换个关键词试试
              </div>
            </div>
          </div>

          <!-- 1. 报文封装动画 -->
          <div v-if="visualLabTab === 'encap'" class="rc-card p-5 sm:p-6 space-y-5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="film" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> OSI / TCP-IP 报文逐层封装动态演示</h3>
                <p class="text-xs text-slate-400 mt-0.5">每经过一层就加上对应头部并改变 PDU 名称，彻底分清 段(Segment) / 包(Packet) / 帧(Frame)</p>
              </div>
              <div class="flex items-center gap-2 text-xs flex-wrap">
                <input v-model="encapPayload" type="text" maxlength="20" placeholder="输入应用数据" class="w-32 sm:w-36 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono">
                <button @click="encapStep = Math.max(0, encapStep - 1)" :disabled="encapStep === 0" class="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-zinc-700 font-bold disabled:opacity-40 cursor-pointer whitespace-nowrap shrink-0">← 拆包</button>
                <button @click="encapStep = Math.min(4, encapStep + 1)" :disabled="encapStep === 4" class="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white font-bold disabled:opacity-40 cursor-pointer whitespace-nowrap shrink-0">封装下一层 →</button>
                <button @click="encapStep = 0" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.06] font-bold cursor-pointer">↺</button>
              </div>
            </div>

            <div class="p-5 rounded-2xl obsidian-surface border border-white/10 space-y-4">
              <div class="flex items-center justify-between text-xs font-mono text-slate-400 flex-wrap gap-2">
                <span>当前层：<strong class="text-indigo-300">{{ ['5~7. 应用层 (发送起点)', '4. 传输层', '3. 网络层', '2. 数据链路层', '1. 物理层 (封装完成!)'][encapStep] }}</strong></span>
                <span>PDU 名称：<strong class="text-emerald-400">{{ ['报文 (Data)', '数据段 (Segment · MSS=1460B)', '数据包 (Packet · MTU=1500B)', '数据帧 (Frame)', '比特流 (010101... Bit)'][encapStep] }}</strong></span>
              </div>
              <div class="flex items-center justify-center gap-1.5 flex-wrap py-6">
                <div v-if="encapStep >= 3 && encapStep < 4" class="px-3 py-3 rounded-xl bg-amber-500/20 border-2 border-amber-400 text-amber-300 font-mono text-xs font-bold animate-fadeIn">
                  MAC头 (14B)<br><span class="text-xs opacity-75">源/目MAC</span>
                </div>
                <div v-if="encapStep >= 2 && encapStep < 4" class="px-3 py-3 rounded-xl bg-sky-500/20 border-2 border-sky-400 text-sky-300 font-mono text-xs font-bold animate-fadeIn">
                  IP头 (20B)<br><span class="text-xs opacity-75">源/目IP · TTL</span>
                </div>
                <div v-if="encapStep >= 1 && encapStep < 4" class="px-3 py-3 rounded-xl bg-indigo-500/20 border-2 border-indigo-400 text-indigo-300 font-mono text-xs font-bold animate-fadeIn">
                  TCP头 (20B)<br><span class="text-xs opacity-75">源/目端口 · seq</span>
                </div>
                <div v-if="encapStep < 4" class="px-5 py-3 rounded-xl bg-emerald-500/20 border-2 border-emerald-400 text-emerald-300 font-mono text-xs font-bold">
                  应用数据 (Data)<br><span class="text-xs text-white">"{{ encapPayload || 'GET /' }}"</span>
                </div>
                <div v-if="encapStep === 3" class="px-3 py-3 rounded-xl bg-rose-500/20 border-2 border-rose-400 text-rose-300 font-mono text-xs font-bold animate-fadeIn">
                  FCS尾 (4B)<br><span class="text-xs opacity-75">CRC 校验</span>
                </div>
                <div v-if="encapStep === 4" class="w-full text-center font-mono text-sm text-emerald-400 tracking-widest animate-pulse">
                  10110010 01001101 11100010 00101110 10010101 ... (通过双绞线/光纤发送)
                </div>
              </div>
              <div class="p-3 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-slate-300 flex items-center justify-between gap-3 flex-wrap">
                <span><lucide-icon name="lightbulb" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon><strong>口诀解说：</strong>{{ [
                  '不是随机选的！发送数据时，请求最先在最顶层的「应用层」诞生（像刚写好信纸正文），此时还没有端口、IP 和 MAC。点右侧「封装下一层」开始自顶向下逐层打包。',
                  '传输层加上 20B TCP 头（写上源/目的端口号，对应哪个软件收发），PDU 变为数据段（Segment），MSS 默认 1460B。',
                  '网络层加上 20B IP 头（写上源/目的 IP 和 TTL，决定发往哪个网段），PDU 变为数据包（Packet），MTU 默认 1500B。',
                  '链路层前加 14B MAC 头、后加 4B FCS 校验尾（共 18B），成为数据帧（Frame），注意只有链路层既加头又加尾！',
                  '物理层将完整帧编码为 0/1 比特流（Bit），通过电信号/光脉冲在介质上发出。'
                ][encapStep] }}</span>
                <div class="flex items-center gap-2 shrink-0">
                  <button @click="speakZh(['请求最先在应用层诞生，就像刚写好的信纸正文，还没有端口和地址','传输层加上TCP头，写上端口号，变成数据段','网络层加上IP头，写上IP地址，变成数据包','数据链路层前加MAC头、后加FCS校验尾，变成数据帧','物理层把数据帧变成01比特流发送到网线上，封装完成'][encapStep])" class="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 font-bold cursor-pointer"><lucide-icon name="volume-2" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 听这步讲解</button>
                  <button @click="jumpToPractice('计算机网络体系结构')" class="px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30 font-bold cursor-pointer"><lucide-icon name="target" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 练对应真题 →</button>
                </div>
              </div>

              <!-- 完整点完后的大白话全流程总结 -->
              <div v-if="encapStep === 4" class="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs space-y-2 animate-fadeIn">
                <div class="font-bold text-emerald-300 text-sm"><lucide-icon name="graduation-cap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 封装全流程总结：为什么从 5~7 走到 1？</div>
                <div class="text-slate-300 leading-relaxed">
                  • <strong>发送方（自顶向下 · 穿衣服封装 5~7 → 1）</strong>：先在应用层写好正文，再逐层套上「端口 → IP → MAC+校验」，最后变成 0/1 比特流发出去。<br>
                  • <strong>接收方（自底向上 · 脱衣服拆包 1 → 5~7）</strong>：收到比特流后点上方 <strong class="text-white">「← 拆包」</strong> 倒着一层层剥掉外壳，最终把干净的 <code class="text-amber-300">"{{ encapPayload || 'GET /' }}"</code> 交给对方的软件！
                </div>
              </div>
            </div>
          </div>

          <!-- 1B. 跨网段转发（ARP + MAC变、IP不变） -->
          <div v-if="visualLabTab === 'forward'" class="rc-card p-5 sm:p-6 space-y-5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="globe" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 跨网段路由转发（ARP 解析 + MAC 变、IP 不变）</h3>
                <p class="text-xs text-slate-400 mt-0.5">软考必考核心：数据包每经过一个路由器，源/目 MAC 都要重新封装，但源/目 IP 全程不变（无 NAT 时）！</p>
              </div>
              <div class="flex items-center gap-2 text-xs">
                <button @click="fwdStep = Math.max(0, fwdStep - 1)" :disabled="fwdStep === 0" class="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-zinc-700 font-bold disabled:opacity-40 cursor-pointer">← 上一步</button>
                <button @click="fwdStep = Math.min(4, fwdStep + 1)" :disabled="fwdStep === 4" class="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white font-bold disabled:opacity-40 cursor-pointer">下一步 →</button>
                <button @click="fwdStep = 0" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.06] font-bold cursor-pointer">↺</button>
              </div>
            </div>
            <div class="p-5 rounded-2xl obsidian-surface border border-white/10 space-y-4">
              <!-- SVG 拓扑连线与光点移动动画 -->
              <svg viewBox="0 0 600 130" class="w-full h-32 font-mono">
                <line x1="120" y1="60" x2="290" y2="60" :stroke="fwdStep <= 1 ? '#38bdf8' : '#334155'" stroke-width="3" />
                <line x1="310" y1="60" x2="480" y2="60" :stroke="fwdStep >= 3 ? '#34d399' : '#334155'" stroke-width="3" />
                <!-- PC1 -->
                <rect x="20" y="25" width="110" height="70" rx="10" :fill="fwdStep <= 1 ? '#0c4a6e' : '#0f172a'" stroke="#38bdf8" stroke-width="1.5" />
                <text x="75" y="48" text-anchor="middle" fill="#fff" font-size="11" font-weight="bold">PC1</text>
                <text x="75" y="65" text-anchor="middle" fill="#7dd3fc" font-size="9.5">192.168.1.10</text>
                <text x="75" y="80" text-anchor="middle" fill="#fcd34d" font-size="9.5">MAC: AA-AA</text>
                <!-- R1 -->
                <circle cx="300" cy="60" r="34" :fill="fwdStep === 2 ? '#064e3b' : '#1e293b'" stroke="#34d399" stroke-width="2" />
                <text x="300" y="56" text-anchor="middle" fill="#fff" font-size="11" font-weight="bold">R1</text>
                <text x="300" y="72" text-anchor="middle" fill="#a7f3d0" font-size="9">TTL-1 换MAC</text>
                <text x="235" y="48" text-anchor="middle" fill="#94a3b8" font-size="8.5">G0/0 (R1-11)</text>
                <text x="365" y="48" text-anchor="middle" fill="#94a3b8" font-size="8.5">G0/1 (R1-22)</text>
                <!-- PC2 -->
                <rect x="470" y="25" width="110" height="70" rx="10" :fill="fwdStep >= 4 ? '#064e3b' : '#0f172a'" stroke="#34d399" stroke-width="1.5" />
                <text x="525" y="48" text-anchor="middle" fill="#fff" font-size="11" font-weight="bold">PC2</text>
                <text x="525" y="65" text-anchor="middle" fill="#6ee7b7" font-size="9.5">10.0.0.20</text>
                <text x="525" y="80" text-anchor="middle" fill="#fcd34d" font-size="9.5">MAC: BB-BB</text>
                <!-- 移动的数据包光点 -->
                <circle v-if="fwdStep === 0" cx="155" cy="60" r="10" fill="#fbbf24" class="animate-ping" />
                <g :transform="'translate(' + [140, 215, 300, 395, 465][fwdStep] + ', 60)'" style="transition: transform 0.5s ease;">
                  <circle cx="0" cy="0" r="9" :fill="fwdStep === 0 ? '#fbbf24' : (fwdStep >= 3 ? '#34d399' : '#38bdf8')" stroke="#fff" stroke-width="2" />
                  <text x="0" y="24" text-anchor="middle" fill="#e2e8f0" font-size="9" font-weight="bold">{{ ['ARP广播','帧→R1','拆包重查','新帧→PC2','已收包'][fwdStep] }}</text>
                </g>
              </svg>
              <div class="p-4 rounded-xl bg-slate-900 border border-indigo-500/30 font-mono text-xs grid grid-cols-2 sm:grid-cols-5 gap-2 text-center">
                <div class="p-2 rounded-lg bg-amber-500/15 text-amber-300">
                  <div class="text-xs opacity-75">源 MAC (会变)</div>
                  <div class="font-bold mt-0.5">{{ ['-', 'AA-AA', '拆包重查', 'R1-22', 'R1-22'][fwdStep] }}</div>
                </div>
                <div class="p-2 rounded-lg bg-amber-500/15 text-amber-300">
                  <div class="text-xs opacity-75">目的 MAC (会变)</div>
                  <div class="font-bold mt-0.5">{{ ['FF-FF (ARP广播)', 'R1-11 (网关)', '拆包重查', 'BB-BB (PC2)', 'BB-BB (PC2)'][fwdStep] }}</div>
                </div>
                <div class="p-2 rounded-lg bg-sky-500/15 text-sky-300">
                  <div class="text-xs opacity-75">源 IP (不变)</div>
                  <div class="font-bold mt-0.5">192.168.1.10</div>
                </div>
                <div class="p-2 rounded-lg bg-sky-500/15 text-sky-300">
                  <div class="text-xs opacity-75">目的 IP (不变)</div>
                  <div class="font-bold mt-0.5">10.0.0.20</div>
                </div>
                <div class="p-2 rounded-lg bg-rose-500/15 text-rose-300 col-span-2 sm:col-span-1">
                  <div class="text-xs opacity-75">TTL</div>
                  <div class="font-bold mt-0.5">{{ ['64', '64', '64 → 63', '63', '63'][fwdStep] }}</div>
                </div>
              </div>
              <div class="p-3 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-slate-300 flex items-center justify-between gap-3 flex-wrap">
                <span><lucide-icon name="lightbulb" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon><strong>步骤 {{ fwdStep + 1 }}/5：</strong>{{ [
                  'PC1 发现目的 IP (10.0.0.20) 与自己不在同一网段，必须先发 ARP 广播询问默认网关 192.168.1.1 的 MAC 地址（广播只在本局域网传播，路由器不转发广播）。',
                  'PC1 拿到网关 MAC (R1-11) 后，把帧发给 R1：源MAC=AA-AA，目MAC=R1-11，但目的IP依然写最终主机 10.0.0.20！',
                  'R1 收到帧后剥掉二层 MAC 头，查看三层目的 IP 10.0.0.20 匹配 G0/1 直连路由，并将 TTL 减 1（64→63，若为 0 则丢弃并回送 ICMP 超时）。',
                  'R1 从 G0/1 发出前重新封装二层头部：源MAC改为 R1-22，目的MAC改为 PC2 的 BB-BB（若未知则先发 ARP），源/目 IP 仍不变！',
                  'PC2 收到数据帧，核对目的 MAC=BB-BB 且目的 IP=10.0.0.20 一致，成功拆包上传给应用层！'
                ][fwdStep] }}</span>
                <div class="flex items-center gap-2 shrink-0">
                  <button @click="speakZh(['第一步，PC1发现跨网段，发ARP广播询问网关R1的MAC地址','第二步，PC1封装帧发往R1，目的MAC写网关，但目的IP写最终主机PC2','第三步，R1拆掉二层MAC头，TTL减1，重新查路由表','第四步，R1重新封装新的源目MAC发往PC2，全程源目IP保持不变','第五步，PC2核对MAC和IP一致，成功接收数据包'][fwdStep])" class="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 font-bold cursor-pointer"><lucide-icon name="volume-2" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 听这步讲解</button>
                  <button @click="startVisualQuiz('forward')" class="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 font-bold cursor-pointer"><lucide-icon name="target" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 随堂小挑战</button>
                  <button @click="jumpToPractice('网络层与IP编址')" class="px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30 font-bold cursor-pointer">练真题 →</button>
                </div>
              </div>
              <div v-if="visualQuiz && visualQuiz.kind === 'forward'" class="p-3.5 rounded-xl bg-indigo-950/60 border border-indigo-400/40 text-xs space-y-2">
                <div class="font-bold text-indigo-200"><lucide-icon name="target" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 随堂闯关：{{ visualQuiz.prompt }}</div>
                <div class="flex flex-wrap gap-2">
                  <button v-for="opt in visualQuiz.options" :key="opt" @click="answerVisualQuiz(opt)"
                    :class="visualQuiz.picked ? (opt === visualQuiz.answer ? 'bg-emerald-600 text-white' : (opt === visualQuiz.picked ? 'bg-rose-600 text-white' : 'bg-white/5 text-slate-400')) : 'bg-white/10 hover:bg-white/20 text-white'"
                    class="px-3 py-1.5 rounded-lg font-bold cursor-pointer transition">{{ opt }}</button>
                </div>
                <div v-if="visualQuiz.picked" :class="visualQuiz.ok ? 'text-emerald-300' : 'text-rose-300'" class="font-bold">
                  {{ visualQuiz.ok ?'回答正确！':'答错了，'}} {{ visualQuiz.tip }}
                </div>
              </div>
              <div v-if="fwdStep === 4" class="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs space-y-1.5 animate-fadeIn">
                <div class="font-bold text-emerald-300 text-sm"><lucide-icon name="graduation-cap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 跨网段转发大白话总结：为什么 MAC 变、IP 不变？</div>
                <div class="text-slate-300 leading-relaxed">
                  把寄快递想成发包：<strong>IP 地址就像快递单上的“最终寄件人/收件人地址”</strong>，无论经过几个中转站（路由器），最终收件人都不会变；而 <strong>MAC 地址就像“当前这一程跑腿小哥的车牌号”</strong>，每过一个路由器就要换下一程的接力车，所以每跳都要拆掉旧 MAC、重封新 MAC！
                </div>
              </div>
            </div>
          </div>

          <!-- 2. TCP 三次握手 / 四次挥手步进时序图 -->
          <div v-if="visualLabTab === 'tcp'" class="rc-card p-5 sm:p-6 space-y-5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="refresh-cw" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> TCP 状态机与 seq/ack 步进时序图</h3>
                <p class="text-xs text-slate-400 mt-0.5">一步步看清 seq 与 ack 如何递增，以及为什么挥手最后要等 2MSL</p>
              </div>
              <div class="flex items-center gap-2 text-xs">
                <button @click="tcpMode = 'handshake'; tcpStep = 0" :class="tcpMode === 'handshake' ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/[0.06]'" class="px-3 py-1.5 rounded-lg cursor-pointer">三次握手</button>
                <button @click="tcpMode = 'teardown'; tcpStep = 0" :class="tcpMode === 'teardown' ? 'bg-amber-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/[0.06]'" class="px-3 py-1.5 rounded-lg cursor-pointer">四次挥手</button>
                <button @click="tcpStep = Math.min(tcpMode === 'handshake' ? 3 : 4, tcpStep + 1)" class="px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer">▶ 下一步</button>
                <button @click="tcpStep = 0" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.06] font-bold cursor-pointer">↺</button>
              </div>
            </div>

            <div class="p-4 rounded-2xl obsidian-surface border border-white/10 space-y-3">
              <svg viewBox="0 0 560 220" class="w-full h-56 font-mono">
                <rect x="30" y="10" width="130" height="32" rx="8" fill="#312e81" stroke="#818cf8" />
                <text x="95" y="30" text-anchor="middle" fill="#fff" font-size="11" font-weight="bold">客户端 ({{ tcpMode === 'handshake' ? ['CLOSED','SYN_SENT','SYN_SENT','ESTABLISHED'][tcpStep] : ['ESTABLISHED','FIN_WAIT_1','FIN_WAIT_2','TIME_WAIT(2MSL)','CLOSED'][tcpStep] }})</text>
                <rect x="400" y="10" width="130" height="32" rx="8" fill="#064e3b" stroke="#34d399" />
                <text x="465" y="30" text-anchor="middle" fill="#fff" font-size="11" font-weight="bold">服务端 ({{ tcpMode === 'handshake' ? ['LISTEN','SYN_RCVD','SYN_RCVD','ESTABLISHED'][tcpStep] : ['ESTABLISHED','CLOSE_WAIT','CLOSE_WAIT','LAST_ACK','CLOSED'][tcpStep] }})</text>
                <line x1="95" y1="44" x2="95" y2="210" stroke="#475569" stroke-width="2" stroke-dasharray="4 3" />
                <line x1="465" y1="44" x2="465" y2="210" stroke="#475569" stroke-width="2" stroke-dasharray="4 3" />

                <template v-if="tcpMode === 'handshake'">
                  <g v-if="tcpStep >= 1">
                    <line x1="100" y1="70" x2="460" y2="95" stroke="#38bdf8" stroke-width="2.5" />
                    <text x="280" y="75" text-anchor="middle" fill="#38bdf8" font-size="11" font-weight="bold">① SYN=1, seq=x (100) →</text>
                  </g>
                  <g v-if="tcpStep >= 2">
                    <line x1="460" y1="115" x2="100" y2="140" stroke="#fbbf24" stroke-width="2.5" />
                    <text x="280" y="120" text-anchor="middle" fill="#fbbf24" font-size="11" font-weight="bold">← ② SYN=1, ACK=1, seq=y(300), ack=x+1(101)</text>
                  </g>
                  <g v-if="tcpStep >= 3">
                    <line x1="100" y1="160" x2="460" y2="185" stroke="#34d399" stroke-width="2.5" />
                    <text x="280" y="165" text-anchor="middle" fill="#34d399" font-size="11" font-weight="bold">③ ACK=1, seq=x+1(101), ack=y+1(301) → (双方ESTABLISHED)</text>
                  </g>
                </template>
                <template v-else>
                  <g v-if="tcpStep >= 1">
                    <line x1="100" y1="62" x2="460" y2="80" stroke="#38bdf8" stroke-width="2.5" />
                    <text x="280" y="65" text-anchor="middle" fill="#38bdf8" font-size="10.5" font-weight="bold">① FIN=1, seq=u →</text>
                  </g>
                  <g v-if="tcpStep >= 2">
                    <line x1="460" y1="96" x2="100" y2="114" stroke="#a78bfa" stroke-width="2.5" />
                    <text x="280" y="99" text-anchor="middle" fill="#a78bfa" font-size="10.5" font-weight="bold">← ② ACK=1, ack=u+1 (服务端进入半关闭)</text>
                  </g>
                  <g v-if="tcpStep >= 3">
                    <line x1="460" y1="132" x2="100" y2="150" stroke="#fbbf24" stroke-width="2.5" />
                    <text x="280" y="135" text-anchor="middle" fill="#fbbf24" font-size="10.5" font-weight="bold">← ③ FIN=1, ACK=1, seq=w, ack=u+1</text>
                  </g>
                  <g v-if="tcpStep >= 4">
                    <line x1="100" y1="168" x2="460" y2="186" stroke="#34d399" stroke-width="2.5" />
                    <text x="280" y="171" text-anchor="middle" fill="#34d399" font-size="10.5" font-weight="bold">④ ACK=1, seq=u+1, ack=w+1 → (客户端等 2MSL!)</text>
                  </g>
                </template>
              </svg>
              <div class="p-3 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-slate-300 flex items-center justify-between gap-3 flex-wrap">
                <span><lucide-icon name="lightbulb" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon><strong>考点提示：</strong>{{ tcpMode === 'handshake' ? '为什么需要三次握手？防止已失效的旧连接请求突然传到服务端造成资源浪费；SYN Flood 攻击就是发送大量伪造源 IP 的 ① 号包耗尽服务端半连接队列。' : '为什么主动关闭方最后要等 2MSL（TIME_WAIT）？① 保证最后一个 ACK 能到达服务端（若丢失服务端会重发 FIN）；② 让本次连接残余报文在网络中全部消逝。' }}</span>
                <div class="flex items-center gap-2 shrink-0">
                  <button @click="speakZh(tcpMode === 'handshake' ? '三次握手是为了确认双方的发送和接收能力都正常，并防止旧连接请求误建立' : '四次挥手是因为TCP全双工，双方都要各自发FIN关闭自己的发送通道，最后等2MSL确保对方收到ACK')" class="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 font-bold cursor-pointer"><lucide-icon name="volume-2" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 听讲解</button>
                  <button @click="jumpToPractice('传输层协议')" class="px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30 font-bold cursor-pointer"><lucide-icon name="target" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 练对应真题 →</button>
                </div>
              </div>
              <div v-if="(tcpMode === 'handshake' && tcpStep === 3) || (tcpMode === 'teardown' && tcpStep === 4)" class="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs space-y-1.5 animate-fadeIn">
                <div class="font-bold text-emerald-300 text-sm"><lucide-icon name="graduation-cap" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon>{{ tcpMode === 'handshake' ? '三次握手大白话总结' : '四次挥手大白话总结' }}</div>
                <div class="text-slate-300 leading-relaxed">
                  {{ tcpMode === 'handshake'
                    ? '打电话比喻：①“喂，能听见我吗？”（确认我能发）→ ②“能听见！你能听见我吗？”（确认我能收也能发）→ ③“能听见，开始聊！”（确认对方能收）。少一次都无法同时确认双方收发正常！'
                    : '挂电话比喻：因为 TCP 是全双工，① 我说“我说完了”(FIN) → ② 你说“好的收到”(ACK，此时你还能继续说) → ③ 你说“我也说完了”(FIN) → ④ 我说“拜拜”(ACK，再等 2MSL 怕你没听见重喊)。' }}
                </div>
              </div>
            </div>
          </div>

          <!-- 2B. 滑动窗口动态实验（停等 / GBN / SR） -->
          <div v-if="visualLabTab === 'swnd'" class="rc-card p-5 sm:p-6 space-y-5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="layers" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 滑动窗口与可靠重传机制（停等 / GBN / SR）</h3>
                <p class="text-xs text-slate-400 mt-0.5">模拟帧发送、确认滑动与中间丢包：直观对比 GBN（回退N帧全重传）与 SR（选择重传只补丢包帧）</p>
              </div>
              <div class="flex items-center gap-2 text-xs flex-wrap">
                <select v-model="swndProto" @change="resetSwnd" class="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-bold">
                  <option value="saw">停等协议 (W=1)</option>
                  <option value="gbn">GBN 回退N帧 (Wr=1)</option>
                  <option value="sr">SR 选择重传 (Wr=Wt)</option>
                </select>
                <select v-if="swndProto !== 'saw'" v-model.number="swndCustomSize" @change="resetSwnd" class="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-bold" title="自定义发送窗口大小">
                  <option :value="2">窗口 W=2</option>
                  <option :value="3">窗口 W=3</option>
                  <option :value="4">窗口 W=4</option>
                  <option :value="5">窗口 W=5</option>
                  <option :value="6">窗口 W=6</option>
                </select>
                <button @click="swndStepNext(false)" class="px-3 py-1.5 rounded-lg bg-indigo-600 text-white font-bold cursor-pointer">▶ 正常发送/确认</button>
                <button @click="swndStepNext(true)" class="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold cursor-pointer"><lucide-icon name="zap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 模拟丢帧重传</button>
                <button @click="resetSwnd" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.06] font-bold cursor-pointer">↺</button>
              </div>
            </div>
            <div class="p-5 rounded-2xl obsidian-surface border border-white/10 space-y-4">
              <div class="flex items-center gap-1.5 overflow-x-auto pb-2 font-mono text-xs">
                <div v-for="f in 10" :key="f"
                  :class="[
                    (f - 1) < swndBase ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' :
                    (f - 1) >= swndBase && (f - 1) < swndBase + swndSize ? 'bg-indigo-500/25 border-2 border-indigo-400 text-white font-bold shadow-[0_0_12px_rgba(99,102,241,0.35)]' :
                    'bg-white/[0.03] border-white/10 text-slate-500',
                    swndLostIdx === (f - 1) ? '!border-rose-500 !bg-rose-500/25 !text-rose-300' : ''
                  ]"
                  class="min-w-[56px] h-16 rounded-xl border flex flex-col items-center justify-center shrink-0 transition">
                  <span>帧 {{ f - 1 }}</span>
                  <span class="text-xs mt-1">
                    {{ swndLostIdx === (f - 1) ? '丢失!' : ((f - 1) < swndBase ? '已ACK' : ((f - 1) < swndNext ? '已发待确认' : ((f - 1) < swndBase + swndSize ? '窗口内可发' : '窗口外'))) }}
                  </span>
                </div>
              </div>
              <div class="p-3 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-slate-300 flex items-center justify-between gap-3 flex-wrap">
                <span><lucide-icon name="lightbulb" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon><strong>状态解说：</strong>{{ swndLog }}</span>
                <span class="font-mono text-indigo-300">公式：k位编号 → GBN: W_t ≤ 2^k - 1，SR: W_t + W_r ≤ 2^k</span>
              </div>
              <div class="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs space-y-1">
                <div class="font-bold text-emerald-300"><lucide-icon name="graduation-cap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 停等 vs GBN vs SR 一句话对比</div>
                <div class="text-slate-300 leading-relaxed">
                  <strong>停等</strong>=发1个等1个回执（最慢）；<strong>GBN回退N帧</strong>=连续发，但中间丢1帧就要从那帧起全部重发（接收方只按序收1个窗口）；<strong>SR选择重传</strong>=只重传丢的那1帧，效率最高但接收方需要缓存！
                </div>
              </div>
            </div>
          </div>

          <!-- 3. 曼彻斯特 / 差分曼彻斯特编码波形实时生成器 -->
          <div v-if="visualLabTab === 'wave'" class="rc-card p-5 sm:p-6 space-y-4">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="trending-up" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 基带编码波形实时对比生成器</h3>
                <p class="text-xs text-slate-400 mt-0.5">输入任意 0/1 比特串，秒懂 NRZ、曼彻斯特（中间跳变）、差分曼彻斯特（起始有无跳变）</p>
              </div>
              <input v-model="waveBits" type="text" maxlength="10" placeholder="输入01串如 01101001"
                class="w-48 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono text-sm tracking-widest">
            </div>
            <div class="p-4 rounded-2xl obsidian-surface border border-white/10 overflow-x-auto">
              <svg :view-box.camel="'0 0 ' + (waveSvgPaths.len * 48 + 90) + ' 175'" class="w-full h-auto max-h-52 font-mono">
                <g v-for="(bit, bIdx) in waveSvgPaths.bits" :key="bIdx">
                  <line :x1="80 + bIdx * 48" y1="16" :x2="80 + bIdx * 48" y2="165" stroke="#1e293b" stroke-dasharray="3 3" />
                  <text :x="104 + bIdx * 48" y="14" text-anchor="middle" fill="#e2e8f0" font-size="12" font-weight="bold">{{ bit }}</text>
                </g>
                <text x="10" y="42" fill="#94a3b8" font-size="10">NRZ</text>
                <path :d="waveSvgPaths.nrz" stroke="#94a3b8" stroke-width="2.5" fill="none" />
                <text x="10" y="92" fill="#38bdf8" font-size="10">曼彻斯特</text>
                <path :d="waveSvgPaths.man" stroke="#38bdf8" stroke-width="2.5" fill="none" />
                <text x="10" y="142" fill="#34d399" font-size="10">差分曼彻</text>
                <path :d="waveSvgPaths.diff" stroke="#34d399" stroke-width="2.5" fill="none" />
              </svg>
              <div class="text-xs text-slate-400 mt-2 flex items-center justify-between flex-wrap gap-2">
                <span>口诀：标准曼彻斯特看<strong>周期正中间</strong>（0=高→低、1=低→高，编码效率 50%）；差分曼彻斯特看<strong>周期起始边界</strong>（有跳变=0，无跳变=1）。</span>
                <button @click="jumpToPractice('物理层与数据通信')" class="px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30 font-bold cursor-pointer"><lucide-icon name="target" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 练对应真题 →</button>
              </div>
              <div class="mt-3 p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs text-slate-300 leading-relaxed">
                <strong class="text-emerald-300"><lucide-icon name="graduation-cap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 为什么非要用曼彻斯特编码？</strong> NRZ 遇到连续一串 <code class="px-1 rounded bg-white/10">00000</code> 或 <code class="px-1 rounded bg-white/10">11111</code> 时电平一条直线，接收方会分不清有几个比特（时钟失步）；曼彻斯特强迫<strong>每个比特中间必须跳变一次</strong>，自带时钟同步信号，代价是波特率翻倍（效率 50%）。
              </div>
            </div>
          </div>

          <!-- 4. 最长前缀匹配查表动画（真实32位二进制按位匹配） -->
          <div v-if="visualLabTab === 'lpm'" class="rc-card p-5 sm:p-6 space-y-4">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="search" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 路由器查表「真实二进制最长前缀匹配 (LPM)」</h3>
                <p class="text-xs text-slate-400 mt-0.5">支持 /25、/26 非整字节掩码！高亮前 N 位二进制，直观展示为什么多条命中时选掩码最长的一条</p>
              </div>
              <div class="flex items-center gap-2 text-xs flex-wrap">
                <select v-model="lpmTargetIp" @change="lpmStep = 0" class="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono">
                  <option value="192.168.1.200">192.168.1.200 (同时命中/24,/25,/26)</option>
                  <option value="192.168.1.130">192.168.1.130 (命中/24,/25)</option>
                  <option value="192.168.1.50">192.168.1.50 (仅命中/24)</option>
                  <option value="10.1.2.50">10.1.2.50 (命中/16,/24)</option>
                  <option value="8.8.8.8">8.8.8.8 (仅命中默认路由/0)</option>
                </select>
                <input v-model="lpmTargetIp" @input="lpmStep = 0" type="text" placeholder="或输入任意IPv4" class="w-32 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono">
                <button @click="runLpmStep" class="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white font-bold cursor-pointer">▶ 逐行匹配</button>
              </div>
            </div>
            <div class="p-3 rounded-xl obsidian-surface border border-white/10 font-mono text-xs text-slate-300 flex items-center justify-between flex-wrap gap-2">
              <span>目的 IP 二进制：<strong class="text-sky-300">{{ lpmTargetBin }}</strong></span>
              <div class="flex items-center gap-2">
                <button @click="startVisualQuiz('lpm')" class="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 font-bold cursor-pointer"><lucide-icon name="target" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 随堂小挑战</button>
                <button @click="jumpToPractice('网络层与IP编址')" class="px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30 font-bold cursor-pointer">练子网划分真题 →</button>
              </div>
            </div>
            <div v-if="visualQuiz && visualQuiz.kind === 'lpm'" class="p-3.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-400/40 text-xs space-y-2">
              <div class="font-bold text-indigo-800 dark:text-indigo-200"><lucide-icon name="target" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 随堂闯关：{{ visualQuiz.prompt }}</div>
              <div class="flex flex-wrap gap-2">
                <button v-for="opt in visualQuiz.options" :key="opt" @click="answerVisualQuiz(opt)"
                  :class="visualQuiz.picked ? (opt === visualQuiz.answer ? 'bg-emerald-600 text-white' : (opt === visualQuiz.picked ? 'bg-rose-600 text-white' : 'bg-slate-200/70 dark:bg-white/5 text-slate-500 dark:text-slate-400')) : 'bg-white dark:bg-white/10 hover:bg-indigo-100/70 dark:hover:bg-white/20 text-slate-800 dark:text-white border border-slate-200 dark:border-white/10'"
                  class="px-3 py-1.5 rounded-lg font-mono font-bold cursor-pointer transition">{{ opt }}</button>
              </div>
              <div v-if="visualQuiz.picked" :class="visualQuiz.ok ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'" class="font-bold">
                {{ visualQuiz.ok ?'回答正确！':'答错了，'}} {{ visualQuiz.tip }}
              </div>
            </div>
            <div class="space-y-2">
              <div v-for="(r, idx) in lpmRows" :key="r.net"
                @click="visualQuiz && visualQuiz.kind === 'lpm' && !visualQuiz.picked && answerVisualQuiz(r.net)"
                :class="[
                  lpmStep > idx ? (r.isBest ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-400 dark:border-emerald-500 text-emerald-900 dark:text-emerald-200 font-bold' : (r.matched ? 'bg-sky-50 dark:bg-sky-500/15 border-sky-300 dark:border-sky-500/40 text-sky-900 dark:text-sky-200' : 'bg-rose-50/70 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/25 text-rose-700 dark:text-rose-300')) : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200',
                  visualQuiz && visualQuiz.kind === 'lpm' && !visualQuiz.picked ? 'cursor-pointer hover:border-amber-400 hover:bg-amber-50 dark:hover:bg-amber-500/10' : ''
                ]"
                class="p-3 rounded-xl border font-mono text-xs space-y-1 transition">
                <div class="flex items-center justify-between flex-wrap gap-2">
                  <span>路由 {{ idx + 1 }}：<strong>{{ r.net }}</strong> → {{ r.nextHop }}</span>
                  <span v-if="lpmStep > idx">
                    {{ r.isBest ?'命中且前缀最长 (/'+ r.prefix +')，最终选它！': (r.matched ?'前'+ r.prefix +'位全一致 (/'+ r.prefix +')，继续找更长的':'前'+ r.prefix +'位不匹配') }}
                  </span>
                  <span v-else class="text-slate-400 dark:text-slate-500">待查表...</span>
                </div>
                <div class="text-xs text-slate-500 dark:text-slate-400">
                  匹配前缀位：
                  <span class="text-amber-700 dark:text-amber-300 font-bold">{{ r.netBinPrefix }}</span><span class="text-slate-400 dark:text-slate-500">{{ r.netBinRest }}</span>
                </div>
              </div>
            </div>
            <div v-if="lpmStep >= lpmRows.length" class="p-4 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-500/40 text-xs text-emerald-950 dark:text-slate-200 leading-relaxed animate-fadeIn">
              <strong class="text-emerald-800 dark:text-emerald-300"><lucide-icon name="graduation-cap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 为什么路由表不选“第一条匹配的”，非要找“最长前缀”？</strong>
              就像寄信写“中国(/8)”、“浙江省(/16)”、“杭州市西湖区(/24)”，三条其实都对，但当然要按最精确的“杭州市西湖区(/24)”投递！掩码前缀越长，网段越精确，优先级就越高。
            </div>
          </div>

          <!-- 4B. CRC 循环冗余校验 + 海明码纠错演示 -->
          <div v-if="visualLabTab === 'crc'" class="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <!-- CRC 模2除法 -->
            <div class="rc-card p-5 space-y-4">
              <div class="flex items-center justify-between gap-2">
                <h3 class="text-sm font-bold text-slate-900 dark:text-white"><lucide-icon name="calculator" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> CRC 循环冗余校验（模2除法算 FCS）</h3>
                <button @click="jumpToPractice('物理层与数据通信')" class="text-xs text-indigo-400 underline cursor-pointer">练真题</button>
              </div>
              <div class="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label class="text-slate-400 block mb-1">原始数据比特</label>
                  <input v-model="crcData" @input="crcStep = 0" type="text" maxlength="12" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono">
                </div>
                <div>
                  <label class="text-slate-400 block mb-1">生成多项式 G(x) 二进制</label>
                  <input v-model="crcPoly" @input="crcStep = 0" type="text" maxlength="6" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono">
                  <span v-if="crcResult.polyFallback" class="text-xs text-amber-400">首尾需合法(首位=1)，已按默认 1101 计算</span>
                </div>
              </div>
              <div class="flex items-center justify-between text-xs">
                <span class="text-slate-400">竖式对齐步进（第 {{ Math.min(crcStep, crcResult.steps.length) }}/{{ crcResult.steps.length }} 步）</span>
                <div class="flex items-center gap-1.5">
                  <button @click="crcStep = Math.max(0, crcStep - 1)" :disabled="crcStep === 0" class="px-2 py-1 rounded bg-slate-100 dark:bg-white/[0.06] font-bold disabled:opacity-40 cursor-pointer">←</button>
                  <button @click="crcStep = crcStep >= crcResult.steps.length ? 0 : crcStep + 1" class="px-2.5 py-1 rounded bg-indigo-600 text-white font-bold cursor-pointer">▶ 下一步</button>
                </div>
              </div>
              <div class="p-3.5 rounded-xl obsidian-surface border border-white/10 font-mono text-xs space-y-1.5 text-slate-300">
                <div>① 补 <strong>{{ crcResult.padZeros }} 个 0</strong>：<span class="text-sky-300">{{ crcResult.dividend }}</span> ÷ <span class="text-amber-300">{{ crcResult.poly }}</span></div>
                <div v-if="crcStep > 0 && crcResult.steps[Math.min(crcStep, crcResult.steps.length) - 1]" class="p-2.5 rounded-lg bg-slate-900 border border-indigo-500/30 whitespace-pre leading-relaxed text-xs">
                  <div class="text-sky-300">{{ crcResult.steps[Math.min(crcStep, crcResult.steps.length) - 1].fullRow }}</div>
                  <div class="text-rose-300 border-b border-white/20 pb-0.5">{{ crcResult.steps[Math.min(crcStep, crcResult.steps.length) - 1].fullDiv }}  (⊕模2异或)</div>
                  <div class="text-emerald-300 pt-0.5 font-bold">{{ crcResult.steps[Math.min(crcStep, crcResult.steps.length) - 1].fullRes }}</div>
                </div>
                <div class="max-h-24 overflow-y-auto text-xs text-slate-400 space-y-0.5 pl-2 border-l border-white/10">
                  <div v-for="(st, si) in crcResult.steps" :key="si" :class="crcStep === si + 1 ? 'text-emerald-300 font-bold' : ''">{{ st.text }}</div>
                </div>
                <div class="pt-1 border-t border-white/10">③ 最终余数 FCS：<strong class="text-emerald-400">{{ crcResult.fcs }}</strong></div>
                <div>④ 实际发送帧：<strong class="text-amber-300">{{ crcResult.transmitted }}</strong></div>
              </div>
            </div>

            <!-- 海明码点击翻转位纠错 -->
            <div class="rc-card p-5 space-y-4">
              <div class="flex items-center justify-between gap-2">
                <h3 class="text-sm font-bold text-slate-900 dark:text-white"><lucide-icon name="binary" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 7位海明码 (7,4) 单比特纠错互动</h3>
                <button @click="hammingFlipBit = 0" class="text-xs text-indigo-400 underline cursor-pointer">恢复无错</button>
              </div>
              <p class="text-xs text-slate-400">公式：2^r ≥ k + r + 1（4位数据需 3位校验 P1/P2/P4）。<strong>点击任意一位模拟传输翻转出错</strong>，观察校验子如何定位错误位号！</p>
              <div class="grid grid-cols-7 gap-1.5 font-mono text-xs text-center">
                <button v-for="(bitObj, idx) in hammingDisplayBits" :key="idx"
                  @click="hammingFlipBit = (hammingFlipBit === idx + 1 ? 0 : idx + 1)"
                  :class="hammingFlipBit === idx + 1 ? 'bg-rose-500/25 border-rose-500 text-rose-300 font-bold' : (bitObj.isParity ? 'bg-amber-500/15 border-amber-500/40 text-amber-300' : 'bg-indigo-500/15 border-indigo-500/40 text-sky-300')"
                  class="py-2 rounded-xl border cursor-pointer transition">
                  <div class="text-xs opacity-75">{{ bitObj.label }}</div>
                  <div class="text-sm font-bold mt-0.5">{{ bitObj.val }}</div>
                </button>
              </div>
              <div class="p-3.5 rounded-xl obsidian-surface border border-white/10 font-mono text-xs space-y-1 text-slate-300">
                <div>校验组异或 (偶校验)：S4={{ hammingSyndrome.s4 }}, S2={{ hammingSyndrome.s2 }}, S1={{ hammingSyndrome.s1 }}</div>
                <div :class="hammingSyndrome.errPos === 0 ? 'text-emerald-400' : 'text-rose-400'" class="font-bold">
                  {{ hammingSyndrome.errPos === 0 ?'二进制 (S4 S2 S1) = 000 → 数据无差错！':'二进制 ('+ hammingSyndrome.s4 + hammingSyndrome.s2 + hammingSyndrome.s1 +')₂ = 第'+ hammingSyndrome.errPos +'位出错，直接取反即可纠错！'}}
                </div>
              </div>
              <div class="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs text-slate-300 leading-relaxed">
                <strong class="text-emerald-300"><lucide-icon name="graduation-cap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> CRC vs 海明码怎么考？</strong> <strong>CRC</strong> 只能发现出错（检错），错了只能重传；<strong>海明码</strong> 能精确指出第几位错了并自己改回来（纠 1 位、检 2 位），靠的就是 <code class="px-1 rounded bg-white/10">2^r ≥ k + r + 1</code>。
              </div>
            </div>
          </div>

          <!-- 5B. STP 生成树选举 + OSPF 状态机 -->
          <div v-if="visualLabTab === 'routing'" class="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div class="rc-card p-5 space-y-4">
              <div class="flex items-center justify-between gap-2 flex-wrap">
                <h3 class="text-sm font-bold text-slate-900 dark:text-white"><lucide-icon name="network" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> STP 生成树拓扑与端口角色选举</h3>
                <div class="flex items-center gap-1.5 text-xs">
                  <button @click="stpStep = (stpStep + 1) % 4" class="px-3 py-1 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer">▶ 下一步 ({{ stpStep }}/3)</button>
                  <button @click="startVisualQuiz('routing')" class="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-400 font-bold cursor-pointer"><lucide-icon name="target" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 小挑战</button>
                </div>
              </div>
              <div class="grid grid-cols-3 gap-1.5 text-xs font-mono">
                <label class="flex items-center gap-1 bg-slate-100 dark:bg-white/[0.06] px-2 py-1 rounded-lg">
                  <span>SW1:</span>
                  <select v-model.number="stpPrios.sw1" @change="stpStep = 3" class="bg-transparent font-bold outline-none">
                    <option :value="4096">4096</option><option :value="8192">8192</option><option :value="32768">32768</option>
                  </select>
                </label>
                <label class="flex items-center gap-1 bg-slate-100 dark:bg-white/[0.06] px-2 py-1 rounded-lg">
                  <span>SW2:</span>
                  <select v-model.number="stpPrios.sw2" @change="stpStep = 3" class="bg-transparent font-bold outline-none">
                    <option :value="4096">4096</option><option :value="8192">8192</option><option :value="32768">32768</option>
                  </select>
                </label>
                <label class="flex items-center gap-1 bg-slate-100 dark:bg-white/[0.06] px-2 py-1 rounded-lg">
                  <span>SW3:</span>
                  <select v-model.number="stpPrios.sw3" @change="stpStep = 3" class="bg-transparent font-bold outline-none">
                    <option :value="4096">4096</option><option :value="8192">8192</option><option :value="32768">32768</option>
                  </select>
                </label>
              </div>
              <div class="p-4 rounded-xl obsidian-surface border border-white/10 font-mono text-xs space-y-2.5 text-slate-300">
                <svg viewBox="0 0 360 155" class="w-full h-40">
                  <!-- SW1-SW2, SW1-SW3, SW2-SW3 -->
                  <line x1="180" y1="32" x2="75" y2="120" :stroke="stpStep >= 3 && stpComputed.root === 'SW3' ? '#f43f5e' : '#34d399'" stroke-width="2.5" :stroke-dasharray="stpStep >= 3 && stpComputed.root === 'SW3' ? '5 4' : ''" />
                  <line x1="180" y1="32" x2="285" y2="120" :stroke="stpStep >= 3 && stpComputed.root === 'SW2' ? '#f43f5e' : '#34d399'" stroke-width="2.5" :stroke-dasharray="stpStep >= 3 && stpComputed.root === 'SW2' ? '5 4' : ''" />
                  <line x1="95" y1="125" x2="265" y2="125" :stroke="stpStep >= 3 && stpComputed.root === 'SW1' ? '#f43f5e' : '#34d399'" stroke-width="2.5" :stroke-dasharray="stpStep >= 3 && stpComputed.root === 'SW1' ? '5 4' : ''" />
                  <!-- SW1 -->
                  <rect x="125" y="10" width="110" height="36" rx="8" :fill="stpStep >= 1 && stpComputed.root === 'SW1' ? '#064e3b' : '#1e293b'" :stroke="stpStep >= 1 && stpComputed.root === 'SW1' ? '#34d399' : '#475569'" stroke-width="2" />
                  <text x="180" y="25" text-anchor="middle" fill="#fff" font-size="10.5" font-weight="bold">{{ stpStep >= 1 && stpComputed.root === 'SW1' ? ' SW1 (根桥)' : 'SW1' }}</text>
                  <text x="180" y="39" text-anchor="middle" fill="#6ee7b7" font-size="9">{{ stpPrios.sw1 }}.0001</text>
                  <!-- SW2 -->
                  <rect x="20" y="108" width="105" height="36" rx="8" :fill="stpStep >= 1 && stpComputed.root === 'SW2' ? '#064e3b' : '#1e293b'" :stroke="stpStep >= 1 && stpComputed.root === 'SW2' ? '#34d399' : '#38bdf8'" stroke-width="1.5" />
                  <text x="72" y="123" text-anchor="middle" fill="#fff" font-size="10.5" font-weight="bold">{{ stpStep >= 1 && stpComputed.root === 'SW2' ? ' SW2 (根桥)' : 'SW2' }}</text>
                  <text x="72" y="137" text-anchor="middle" fill="#94a3b8" font-size="9">{{ stpPrios.sw2 }}.0002</text>
                  <!-- SW3 -->
                  <rect x="235" y="108" width="105" height="36" rx="8" :fill="stpStep >= 1 && stpComputed.root === 'SW3' ? '#064e3b' : '#1e293b'" :stroke="stpStep >= 1 && stpComputed.root === 'SW3' ? '#34d399' : '#f59e0b'" stroke-width="1.5" />
                  <text x="287" y="123" text-anchor="middle" fill="#fff" font-size="10.5" font-weight="bold">{{ stpStep >= 1 && stpComputed.root === 'SW3' ? ' SW3 (根桥)' : 'SW3' }}</text>
                  <text x="287" y="137" text-anchor="middle" fill="#94a3b8" font-size="9">{{ stpPrios.sw3 }}.0003</text>
                  <!-- Dynamic BLK label -->
                  <text v-if="stpStep >= 3" :x="stpComputed.root === 'SW1' ? 180 : (stpComputed.root === 'SW2' ? 235 : 125)" :y="stpComputed.root === 'SW1' ? 118 : 75" text-anchor="middle" fill="#f43f5e" font-size="9.5" font-weight="bold">✖ {{ stpComputed.blkNode }}侧BLK</text>
                </svg>
                <div class="p-2.5 rounded-lg bg-white/[0.04] text-xs flex items-center justify-between gap-2 flex-wrap">
                  <span>{{ stpComputed.desc[stpStep] }}</span>
                  <button @click="speakZh(stpComputed.desc[stpStep])" class="px-2 py-1 rounded bg-emerald-500/20 text-emerald-300 font-bold cursor-pointer shrink-0"><lucide-icon name="volume-2" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 听讲解</button>
                </div>
                <div v-if="visualQuiz && visualQuiz.kind === 'routing'" class="p-3 rounded-xl bg-indigo-950/60 border border-indigo-400/40 text-xs space-y-2">
                  <div class="font-bold text-indigo-200"><lucide-icon name="target" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon>{{ visualQuiz.prompt }}</div>
                  <div class="flex flex-wrap gap-2">
                    <button v-for="opt in visualQuiz.options" :key="opt" @click="answerVisualQuiz(opt)"
                      :class="visualQuiz.picked ? (opt === visualQuiz.answer ? 'bg-emerald-600 text-white' : (opt === visualQuiz.picked ? 'bg-rose-600 text-white' : 'bg-white/5 text-slate-400')) : 'bg-white/10 hover:bg-white/20 text-white'"
                      class="px-3 py-1 rounded-lg font-bold cursor-pointer">{{ opt }}</button>
                  </div>
                  <div v-if="visualQuiz.picked" :class="visualQuiz.ok ? 'text-emerald-300' : 'text-rose-300'" class="font-bold">{{ visualQuiz.ok ?'正确！':'错了，'}}{{ visualQuiz.tip }}</div>
                </div>
              </div>
            </div>

            <div class="rc-card p-5 space-y-4">
              <div class="flex items-center justify-between">
                <h3 class="text-sm font-bold text-slate-900 dark:text-white"><lucide-icon name="compass" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> OSPF 邻接建立 7 状态机 & DR 选举</h3>
                <button @click="jumpToPractice('路由协议与交换技术')" class="text-xs text-indigo-400 underline cursor-pointer">练真题</button>
              </div>
              <div class="flex flex-wrap gap-1.5 text-xs font-mono">
                <button v-for="(st, idx) in ospfStates" :key="st.name"
                  @click="ospfStep = idx"
                  :class="ospfStep === idx ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300'"
                  class="px-2.5 py-1.5 rounded-lg cursor-pointer transition">
                  {{ idx + 1 }}. {{ st.name }}
                </button>
              </div>
              <div class="p-4 rounded-xl obsidian-surface border border-white/10 text-xs space-y-2 text-slate-300">
                <div class="font-bold text-indigo-300 text-sm">{{ ospfStates[ospfStep].name }} —— {{ ospfStates[ospfStep].cn }}</div>
                <div>{{ ospfStates[ospfStep].desc }}</div>
                <div class="pt-2 border-t border-white/10 text-amber-300">
                  <lucide-icon name="pin" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> DR/BDR 选举规则：先比接口优先级（默认1，0不参与），再比 Router-ID（大者胜出；手配 &gt; 最大Loopback &gt; 最大物理IP）。注：DR 选举<strong>非抢占</strong>！
                </div>
                <div class="pt-2 border-t border-white/10 text-emerald-300 leading-relaxed"><lucide-icon name="graduation-cap" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon><strong>大白话记忆</strong>：OSPF 就像先加微信好友（<code class="px-1 rounded bg-white/10">Init → 2-Way</code>），然后在群里选出群主（<code class="px-1 rounded bg-white/10">DR</code>，只和群主同步，避免 N 台路由器两两全连接爆炸），再互相对账本目录（<code class="px-1 rounded bg-white/10">ExStart → Exchange</code>），缺啥补啥（<code class="px-1 rounded bg-white/10">Loading</code>），最后账本完全一致（<code class="px-1 rounded bg-white/10">Full</code>）。
                </div>
              </div>
            </div>
          </div>

          <!-- 6. VLAN 802.1Q 打标与剥标动画 -->
          <div v-if="visualLabTab === 'vlan'" class="rc-card p-5 sm:p-6 space-y-5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="bookmark" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> VLAN 802.1Q 帧打标与剥标（Access vs Trunk）</h3>
                <p class="text-xs text-slate-400 mt-0.5">彻底分清：终端发出的是无标签标准帧，进 Access 口打上 4B Tag，过 Trunk 口透传，出 Access 口剥离 Tag！</p>
              </div>
              <div class="flex items-center gap-2 text-xs">
                <button @click="vlanStep = Math.max(0, vlanStep - 1)" :disabled="vlanStep === 0" class="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-zinc-700 font-bold disabled:opacity-40 cursor-pointer">← 上一步</button>
                <button @click="vlanStep = Math.min(3, vlanStep + 1)" :disabled="vlanStep === 3" class="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white font-bold disabled:opacity-40 cursor-pointer">下一步 →</button>
                <button @click="vlanStep = 0" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.06] font-bold cursor-pointer">↺</button>
              </div>
            </div>
            <div class="p-5 rounded-2xl obsidian-surface border border-white/10 space-y-4">
              <div class="grid grid-cols-1 sm:grid-cols-4 gap-2 text-center font-mono text-xs">
                <div :class="vlanStep === 0 ? 'border-sky-400 bg-sky-500/15' : 'border-white/10'" class="p-3 rounded-xl border">
                  <div class="font-bold text-white"><lucide-icon name="terminal" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> PC-A (VLAN 10)</div>
                  <div class="text-slate-300 mt-1">发出标准以太网帧</div>
                  <div class="text-amber-300 text-xs mt-1">无 802.1Q Tag</div>
                </div>
                <div :class="vlanStep === 1 ? 'border-emerald-400 bg-emerald-500/15' : 'border-white/10'" class="p-3 rounded-xl border">
                  <div class="font-bold text-white"><lucide-icon name="download" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> SW1 Access口</div>
                  <div class="text-emerald-300 mt-1">PVID = 10</div>
                  <div class="text-sky-300 text-xs mt-1">收帧时打上 4B Tag</div>
                </div>
                <div :class="vlanStep === 2 ? 'border-purple-400 bg-purple-500/15' : 'border-white/10'" class="p-3 rounded-xl border">
                  <div class="font-bold text-white"><lucide-icon name="cable" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> Trunk 干道链路</div>
                  <div class="text-purple-300 mt-1">permit vlan 10,20</div>
                  <div class="text-amber-300 text-xs mt-1">带 VID=10 标签透传</div>
                </div>
                <div :class="vlanStep === 3 ? 'border-emerald-400 bg-emerald-500/15' : 'border-white/10'" class="p-3 rounded-xl border">
                  <div class="font-bold text-white"><lucide-icon name="upload" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> SW2 Access口→PC-B</div>
                  <div class="text-emerald-300 mt-1">PVID = 10</div>
                  <div class="text-rose-300 text-xs mt-1">剥掉 Tag 后交付 PC-B</div>
                </div>
              </div>
              <div class="flex items-center justify-center gap-1.5 flex-wrap py-2 font-mono text-xs">
                <span class="px-3 py-2 rounded-lg bg-slate-800 text-slate-200 border border-white/10">目的MAC(6B)</span>
                <span class="px-3 py-2 rounded-lg bg-slate-800 text-slate-200 border border-white/10">源MAC(6B)</span>
                <span v-if="vlanStep === 1 || vlanStep === 2" class="px-3 py-2 rounded-lg bg-amber-500/20 text-amber-300 border-2 border-amber-400 font-bold animate-fadeIn">802.1Q Tag (4B: TPID=0x8100, VID=10)</span>
                <span class="px-3 py-2 rounded-lg bg-slate-800 text-slate-200 border border-white/10">类型/长度(2B) + 数据 + FCS(4B)</span>
              </div>
              <div class="p-3 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-slate-300 flex items-center justify-between gap-2 flex-wrap">
                <span><lucide-icon name="lightbulb" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon>{{ [
                  '终端主机网卡不认识 VLAN 标签，发出的永远是普通的 Untagged 标准帧。',
                  '帧进入 SW1 的 Access 端口（PVID=10），交换机在源 MAC 后插入 4 字节 802.1Q Tag（TPID=0x8100，VID=10，12位支持最多 4094 个可用 VLAN）。',
                  '帧通过交换机之间的 Trunk 干道链路：只要 VID=10 在允许列表内且不等于 Trunk 默认 PVID，就带着 Tag 直接透传过去！',
                  '到达 SW2 后匹配 VLAN 10 转发表，从 Access 口发往 PC-B 前必须剥离 4B Tag，还原成普通以太网帧，否则主机无法识别。'
                ][vlanStep] }}</span>
                <div class="flex items-center gap-2 shrink-0">
                  <button @click="speakZh(['第一步，电脑发出不带标签的普通以太网帧','第二步，进入交换机Access口，按PVID打上4字节802.1Q标签','第三步，在Trunk干道上带着VLAN标签透传给对端交换机','第四步，出Access口发给终端前剥掉标签，还原为普通帧'][vlanStep])" class="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 font-bold cursor-pointer"><lucide-icon name="volume-2" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 听这步讲解</button>
                  <button @click="jumpToPractice('路由协议与交换技术')" class="px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 font-bold cursor-pointer"><lucide-icon name="target" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 练真题 →</button>
                </div>
              </div>
              <div v-if="vlanStep === 3" class="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs text-slate-300 leading-relaxed animate-fadeIn">
                <strong class="text-emerald-300"><lucide-icon name="graduation-cap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 为什么一定要在 Access 口剥掉 Tag？</strong> 因为普通电脑网卡只认识标准 6+6+2 的以太网帧，看不懂中间多出来的 4 字节 802.1Q 标签！所以记住：<strong>Tag 只在交换机内部和 Trunk 干道上存在，进 Access 打标、出 Access 剥标。</strong>
              </div>
            </div>
          </div>

          <!-- 7. NAT / PAT 端口地址转换动态表 -->
          <div v-if="visualLabTab === 'nat'" class="rc-card p-5 sm:p-6 space-y-5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="refresh-cw" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> NAT / PAT（NAPT）端口地址转换实时演示</h3>
                <p class="text-xs text-slate-400 mt-0.5">内网多台私网主机共用 1 个公网 IP 上网：全靠路由器改写“源IP + 源端口号”并记在转换表里！</p>
              </div>
              <div class="flex items-center gap-2 text-xs">
                <button @click="natStep = (natStep + 1) % 4" class="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white font-bold cursor-pointer">▶ 下一步 ({{ natStep }}/3)</button>
                <button @click="natStep = 0" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.06] font-bold cursor-pointer">↺</button>
              </div>
            </div>
            <div class="p-5 rounded-2xl obsidian-surface border border-white/10 space-y-4 font-mono text-xs">
              <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-center">
                <div class="p-3 rounded-xl border border-sky-500/30 bg-sky-500/10 space-y-1">
                  <div class="font-bold text-white"><lucide-icon name="server" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 内网私网主机</div>
                  <div :class="natStep === 1 ? 'text-amber-300 font-bold' : 'text-slate-300'">主机A: 192.168.1.2 : 1024</div>
                  <div :class="natStep === 2 ? 'text-amber-300 font-bold' : 'text-slate-300'">主机B: 192.168.1.3 : 1024</div>
                </div>
                <div class="p-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10">
                  <div class="font-bold text-white mb-1.5"><lucide-icon name="shuffle" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 出口路由器 PAT 转换表</div>
                  <div class="text-xs space-y-1 text-left">
                    <div v-if="natStep >= 1" class="p-1.5 rounded bg-black/40 text-emerald-300">192.168.1.2:1024 ⇄ 202.100.1.1:<strong class="text-amber-300">50001</strong></div>
                    <div v-if="natStep >= 2" class="p-1.5 rounded bg-black/40 text-emerald-300">192.168.1.3:1024 ⇄ 202.100.1.1:<strong class="text-amber-300">50002</strong></div>
                    <div v-if="natStep === 0" class="text-slate-500 text-center">暂无会话映射...</div>
                  </div>
                </div>
                <div class="p-3 rounded-xl border border-purple-500/30 bg-purple-500/10 space-y-1">
                  <div class="font-bold text-white"><lucide-icon name="globe" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 公网 Web 服务器</div>
                  <div class="text-purple-300">8.8.8.8 : 80</div>
                  <div v-if="natStep === 3" class="text-emerald-300 font-bold mt-1">← 回包目的: 202.100.1.1:50001</div>
                </div>
              </div>
              <div class="p-3 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-slate-300 flex items-center justify-between gap-2 flex-wrap font-sans">
                <span><lucide-icon name="lightbulb" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon>{{ [
                  '初始状态：内网主机 A 和 B 都使用了私网 IP（RFC1918），无法直接在互联网路由。',
                  '主机 A(192.168.1.2:1024) 访问 8.8.8.8:80，路由器做 SNAT/PAT，把源地址替换为公网 IP 202.100.1.1，源端口改为 50001 并写入映射表。',
                  '主机 B(192.168.1.3:1024) 也用 1024 端口访问同一服务器，路由器分配不同公网端口 50002，实现“多私网共享一公网 IP”！',
                  '服务器回包给 202.100.1.1:50001，路由器反查 PAT 表发现 50001 对应 192.168.1.2:1024，将目的地址还原后精准送回主机 A！'
                ][natStep] }}</span>
                <button @click="speakZh(['私网地址不能直接上公网，需要出口路由器做NAT转换','主机A发起访问，路由器把源IP换成公网IP，并分配公网端口50001','主机B同时访问，路由器分配不同端口50002加以区分','公网服务器回包到50001端口，路由器查表还原成主机A的私网地址'][natStep])" class="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 font-bold cursor-pointer shrink-0"><lucide-icon name="volume-2" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 听这步讲解</button>
              </div>
              <div v-if="natStep === 3" class="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs text-slate-300 leading-relaxed font-sans animate-fadeIn">
                <strong class="text-emerald-300"><lucide-icon name="graduation-cap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 回包怎么不会发错人？</strong> 因为路由器就像公司前台总机：主机 A 打出去用分机号 `50001`，主机 B 用 `50002`；外面回电话拨 `50001` 时，总机查一下登记表就知道转给主机 A！这就是 **PAT（端口复用）**。
              </div>
            </div>
          </div>

          <!-- 8. CSMA/CD 冲突检测与二进制指数退避 -->
          <div v-if="visualLabTab === 'csmacd'" class="rc-card p-5 sm:p-6 space-y-5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="zap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> CSMA/CD 冲突检测与二进制指数退避动画</h3>
                <p class="text-xs text-slate-400 mt-0.5">理解为什么以太网最小帧长是 64B（为了在发完前能检测到最远端传回的碰撞信号 <code class="px-1 rounded bg-white/10">2τ</code>）！</p>
              </div>
              <div class="flex items-center gap-2 text-xs">
                <button @click="csmacdStep = (csmacdStep + 1) % 5" class="px-3.5 py-1.5 rounded-lg bg-rose-600 text-white font-bold cursor-pointer">▶ 下一步 ({{ csmacdStep }}/4)</button>
                <button @click="csmacdStep = 0" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.06] font-bold cursor-pointer">↺</button>
              </div>
            </div>
            <div class="p-5 rounded-2xl obsidian-surface border border-white/10 space-y-4 font-mono text-xs">
              <svg viewBox="0 0 560 110" class="w-full h-28">
                <line x1="60" y1="65" x2="500" y2="65" stroke="#475569" stroke-width="4" />
                <rect x="20" y="12" width="80" height="32" rx="8" fill="#1e293b" stroke="#38bdf8" />
                <text x="60" y="32" text-anchor="middle" fill="#fff" font-size="11" font-weight="bold">主机 A</text>
                <line x1="60" y1="44" x2="60" y2="65" stroke="#38bdf8" stroke-width="2" />
                <rect x="460" y="12" width="80" height="32" rx="8" fill="#1e293b" stroke="#34d399" />
                <text x="500" y="32" text-anchor="middle" fill="#fff" font-size="11" font-weight="bold">主机 B</text>
                <line x1="500" y1="44" x2="500" y2="65" stroke="#34d399" stroke-width="2" />
                <!-- 信号动画 -->
                <line v-if="csmacdStep === 1" x1="60" y1="65" x2="210" y2="65" stroke="#38bdf8" stroke-width="5" />
                <line v-if="csmacdStep === 1" x1="500" y1="65" x2="350" y2="65" stroke="#34d399" stroke-width="5" />
                <g v-if="csmacdStep === 2">
                  <circle cx="280" cy="65" r="18" fill="#f43f5e" opacity="0.85" />
                  <text x="280" y="69" text-anchor="middle" fill="#fff" font-size="11" font-weight="bold">冲突!</text>
                </g>
                <text v-if="csmacdStep === 3" x="280" y="55" text-anchor="middle" fill="#fbbf24" font-size="11" font-weight="bold">双方发 32/48bit Jam 阻塞信号 → 各自退避等待</text>
                <line v-if="csmacdStep === 4" x1="60" y1="65" x2="500" y2="65" stroke="#34d399" stroke-width="4" />
                <text v-if="csmacdStep === 4" x="280" y="53" text-anchor="middle" fill="#34d399" font-size="11" font-weight="bold">退避结束，主机 A 独自发送成功！</text>
              </svg>
              <div class="p-3 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-slate-300 flex items-center justify-between gap-2 flex-wrap font-sans">
                <span><lucide-icon name="lightbulb" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon>{{ [
                  '先听后发：A 和 B 同时监听到总线空闲，于是几乎同时开始发送数据。',
                  '边发边听：两股电信号在共享总线上相向传播（传播存在单程时延 τ）。',
                  '冲突检测：信号在中间相撞电压叠加异常！最坏情况下需要 2τ（争用期 51.2μs）才能传回发送端，因此 10Mbps 下最小帧长 = 51.2μs × 10Mbps = 512bit = 64B！',
                  '冲突停止并退避：立即停止发送并补发 Jam 阻塞信号；随后按二进制指数退避，k=min(重传次数, 10)，从 [0, 2^k - 1] 中随机选 r 个争用期等待，超过 16 次丢弃报错。',
                  '退避时间较短的主机 A 抢先重新监听总线空闲并成功完成发送。'
                ][csmacdStep] }}</span>
                <div class="flex items-center gap-2 shrink-0">
                  <button @click="speakZh(['先听后发，A和B同时监听到总线空闲并开始发送','边发边听，电信号在总线上相向传播','两帧在总线相撞产生冲突，最坏检测时间为两倍传播时延2τ，对应64字节最小帧长','立即停止发送并发送Jam阻塞信号，然后按二进制指数退避随机等待','退避较短的主机率先重发成功'][csmacdStep])" class="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 font-bold cursor-pointer"><lucide-icon name="volume-2" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 听这步讲解</button>
                  <button @click="jumpToPractice('局域网与以太网')" class="px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 font-bold cursor-pointer"><lucide-icon name="target" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 练真题 →</button>
                </div>
              </div>
              <div v-if="csmacdStep === 4" class="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs text-slate-300 leading-relaxed font-sans animate-fadeIn">
                <strong class="text-emerald-300"><lucide-icon name="graduation-cap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 一句话吃透 64 字节最小帧长：</strong> 如果你的帧太短，刚发完就停了，远端传回来的碰撞警报（需要 <code class="px-1 rounded bg-white/10">2τ</code> 往返时间）还没送到你这儿，你就以为发送成功了！所以帧长必须撑满 <code class="px-1 rounded bg-white/10">2τ × 速率</code>（10Mbps 下即 <code class="px-1 rounded bg-white/10">51.2μs × 10M = 512bit = 64B</code>）。
              </div>
            </div>
          </div>

          <!-- 5. 动手互动小游戏：安全设备部署 + T568B 压线 -->
          <div v-if="visualLabTab === 'games'" class="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <!-- 安全设备拓扑定位 -->
            <div class="rc-card p-5 space-y-4">
              <h3 class="text-sm font-bold text-slate-900 dark:text-white"><lucide-icon name="shield" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 安全设备部署位置配对（防混淆）</h3>
              <div class="space-y-2.5 text-xs">
                <div v-for="slot in [{k:'border',l:'1. 互联网与内网边界（串联隔离区域）'},{k:'web',l:'2. Web 服务器前端（7层 HTTP 防 SQLi/XSS）'},{k:'mirror',l:'3. 核心交换机镜像口（旁路只告警不阻断）'},{k:'ops',l:'4. 运维管理统一入口（4A 权限与操作录屏）'}]" :key="slot.k"
                  class="p-3 rounded-xl border border-slate-200 dark:border-white/10 flex items-center justify-between gap-2">
                  <span class="text-slate-700 dark:text-zinc-300">{{ slot.l }}</span>
                  <select v-model="secDeployPicks[slot.k]" class="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-bold">
                    <option value="">选择设备</option>
                    <option value="fw">状态检测防火墙</option>
                    <option value="waf">WAF</option>
                    <option value="ids">IDS</option>
                    <option value="bastion">堡垒机</option>
                  </select>
                </div>
              </div>
              <button @click="checkSecDeploy" class="w-full py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer">✓ 校验部署方案</button>
              <div v-if="secDeployResult" :class="secDeployResult.ok ? 'text-emerald-400' : 'text-amber-400'" class="text-xs font-bold">{{ secDeployResult.msg }}</div>
              <div class="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/30 text-xs text-slate-300 leading-relaxed">
                <strong class="text-emerald-300"><lucide-icon name="graduation-cap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 记忆口诀：</strong>防火墙/IPS/WAF 都要<strong>串联</strong>在流量必经之路上才能拦截；<strong>IDS 必须旁路接镜像口</strong>，只看流量录像并告警，哪怕 IDS 死机也不影响业务断网！
              </div>
            </div>

            <!-- T568B 压网线小游戏 -->
            <div class="rc-card p-5 space-y-4">
              <div class="flex items-center justify-between">
                <h3 class="text-sm font-bold text-slate-900 dark:text-white"><lucide-icon name="cable" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> T568B 水晶头 1~8 脚动手压线</h3>
                <button @click="resetT568b" class="text-xs text-indigo-400 underline cursor-pointer">清空重排</button>
              </div>
              <div class="grid grid-cols-8 gap-1.5">
                <div v-for="i in 8" :key="i" class="h-14 rounded-lg border border-dashed border-slate-400/50 flex flex-col items-center justify-center text-xs font-mono"
                  :style="t568bOrder[i-1] ? { backgroundColor: t568bOrder[i-1].hex, color: t568bOrder[i-1].darkText ? '#0f172a' : '#fff' } : {}">
                  <span class="font-bold">{{ i }}</span>
                  <span class="text-xs leading-none mt-1">{{ t568bOrder[i-1] ? t568bOrder[i-1].name : '?' }}</span>
                </div>
              </div>
              <div class="flex flex-wrap gap-1.5 text-xs">
                <button v-for="w in t568bWires" :key="w.name"
                  @click="pickWire(w)"
                  :disabled="t568bOrder.some((x: any) => x.name === w.name)"
                  :style="{ backgroundColor: w.hex, color: w.darkText ? '#0f172a' : '#fff' }"
                  class="px-2.5 py-1.5 rounded-lg font-bold disabled:opacity-30 cursor-pointer transition">
                  {{ w.name }}
                </button>
              </div>
              <div v-if="t568bResult" :class="t568bResult.ok ? 'text-emerald-400' : 'text-rose-400'" class="text-xs font-bold">{{ t568bResult.msg }}</div>
            </div>
          </div>

          <!-- 13. VLSM 子网划分“切蛋糕”可视化 -->
          <div v-if="visualLabTab === 'vlsm'" class="rc-card p-5 sm:p-6 space-y-5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="layers" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> IPv4 / VLSM 子网划分“切蛋糕”块大小图 (192.168.1.0/24)</h3>
                <p class="text-xs text-slate-400 mt-0.5">下午第一大题必考！输入各部门所需主机数（逗号分隔），自动从大到小切出不重叠的子网块</p>
              </div>
              <div class="flex items-center gap-2 text-xs">
                <input v-model="vlsmHostsInput" type="text" placeholder="如 60, 28, 12, 2" class="w-44 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono">
                <button @click="jumpToPractice('网络层与IP编址')" class="px-2.5 py-1.5 rounded-lg bg-indigo-600 text-white font-bold cursor-pointer"><lucide-icon name="target" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 练子网真题 →</button>
              </div>
            </div>
            <div class="p-5 rounded-2xl obsidian-surface border border-white/10 space-y-4 font-mono text-xs">
              <div class="text-slate-400 flex items-center justify-between">
                <span>整块蛋糕：192.168.1.0 ~ 192.168.1.255（共 256 个地址）</span>
                <span :class="vlsmSlices.overflow ? 'text-rose-400 font-bold' : 'text-emerald-400'">已切 {{ vlsmSlices.used }} / 256 {{ vlsmSlices.overflow ?'超出 /24 容量!':''}}</span>
              </div>
              <!-- 比例色块条 -->
              <div class="w-full h-12 rounded-xl overflow-hidden flex border border-white/15 bg-slate-900">
                <div v-for="(s, idx) in vlsmSlices.items" :key="idx"
                  :style="{ width: (s.block / 256 * 100) + '%', backgroundColor: s.color }"
                  class="h-full flex flex-col items-center justify-center text-slate-950 font-bold border-r border-slate-950/40 overflow-hidden px-1">
                  <span class="truncate">/{{ s.prefix }}</span>
                  <span class="truncate text-xs">{{ s.start }}~{{ s.end }}</span>
                </div>
              </div>
              <div class="space-y-1.5">
                <div v-for="(s, idx) in vlsmSlices.items" :key="idx" class="p-2.5 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-between flex-wrap gap-2">
                  <span><strong :style="{ color: s.color }">块{{ idx + 1 }}（需 {{ s.need }} 台）</strong> → 分配块大小 <strong>{{ s.block }}</strong> (掩码 /{{ s.prefix }})</span>
                  <span class="text-slate-300">网络号 192.168.1.{{ s.start }} · 可用 .{{ s.start + 1 }}~.{{ s.end - 1 }} · 广播 .{{ s.end }}</span>
                </div>
              </div>
              <div class="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs text-slate-300 leading-relaxed font-sans">
                <strong class="text-emerald-300"><lucide-icon name="graduation-cap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 切蛋糕黄金规则：</strong> ① 永远<strong>先切人数最多的部门（从大到小）</strong>，否则后面大块放不进碎片里；② 块大小必须是 2 的幂（4, 8, 16, 32, 64, 128），且满足 <code class="px-1 rounded bg-white/10">块大小 ≥ 需求人数 + 2</code>（留出网络号和广播地址）。
              </div>
            </div>
          </div>

          <!-- 14. TCP 拥塞控制 cwnd 动态折线图 -->
          <div v-if="visualLabTab === 'congestion'" class="rc-card p-5 sm:p-6 space-y-5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="trending-up" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> TCP 拥塞控制 <code class="px-1 rounded bg-slate-200/70 dark:bg-white/10">cwnd</code> 动态折线图</h3>
                <p class="text-xs text-slate-400 mt-0.5">亲手点出慢开始 (×2)、拥塞避免 (+1)、3次重复ACK (快恢复) 与超时归 1 的经典考题曲线！</p>
              </div>
              <div class="flex items-center gap-1.5 text-xs flex-wrap">
                <button @click="congNextRound('ok')" class="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer">▶ 正常发送(+1轮)</button>
                <button @click="congNextRound('dup3')" class="px-3 py-1.5 rounded-lg bg-amber-600 text-white font-bold cursor-pointer"><lucide-icon name="zap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 3次重复ACK</button>
                <button @click="congNextRound('timeout')" class="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold cursor-pointer"><lucide-icon name="zap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 超时(Timeout)</button>
                <button @click="congReset" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.06] font-bold cursor-pointer">↺</button>
              </div>
            </div>
            <div class="p-5 rounded-2xl obsidian-surface border border-white/10 space-y-3">
              <div class="flex items-center justify-between text-xs font-mono text-slate-300 flex-wrap gap-2">
                <span>当前拥塞窗口 <strong class="text-sky-300">cwnd = {{ congCwnd }}</strong></span>
                <span>慢开始门限 <strong class="text-amber-300">ssthresh = {{ congSsthresh }}</strong></span>
                <span>当前阶段：<strong class="text-emerald-400">{{ congCwnd < congSsthresh ? '慢开始 (每轮 ×2)' : '拥塞避免 (每轮 +1)' }}</strong></span>
              </div>
              <svg viewBox="0 0 560 180" class="w-full h-44 font-mono">
                <line x1="40" y1="150" x2="540" y2="150" stroke="#475569" stroke-width="1.5" />
                <line x1="40" y1="15" x2="40" y2="150" stroke="#475569" stroke-width="1.5" />
                <!-- ssthresh 虚线 -->
                <line x1="40" :y1="150 - Math.min(18, congSsthresh) * 7" x2="540" :y2="150 - Math.min(18, congSsthresh) * 7" stroke="#fbbf24" stroke-dasharray="5 4" stroke-width="1.5" />
                <text x="46" :y="145 - Math.min(18, congSsthresh) * 7" fill="#fbbf24" font-size="10">ssthresh={{ congSsthresh }}</text>
                <!-- cwnd 折线 -->
                <polyline :points="congSvgPoints.line" fill="none" stroke="#38bdf8" stroke-width="2.5" />
                <g v-for="(pt, pi) in congSvgPoints.dots" :key="pi">
                  <circle :cx="pt.x" :cy="pt.y" r="4" :fill="pt.ev === 'timeout' ? '#f43f5e' : (pt.ev === 'dup3' ? '#fbbf24' : '#38bdf8')" />
                  <text :x="pt.x" :y="pt.y - 8" text-anchor="middle" fill="#e2e8f0" font-size="10">{{ pt.cwnd }}</text>
                </g>
              </svg>
              <div class="p-3 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-slate-300 flex items-center justify-between gap-2 flex-wrap">
                <span><lucide-icon name="lightbulb" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon>{{ congLog }}</span>
                <button @click="speakZh(congLog)" class="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 font-bold cursor-pointer shrink-0"><lucide-icon name="volume-2" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 听讲解</button>
              </div>
              <div class="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs text-slate-300 leading-relaxed">
                <strong class="text-emerald-300"><lucide-icon name="graduation-cap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 考试最爱考的两个区别：</strong> ① 遇到 <strong>超时</strong>（说明网严重堵死了）：<code class="px-1 rounded bg-white/10">ssthresh = cwnd/2</code>，且 <code class="px-1 rounded bg-white/10">cwnd</code> 狠心降回 <strong>1</strong> 重新慢开始；② 遇到 <strong>3 次重复 ACK</strong>（说明后面还有包能到，只是丢了一个）：<code class="px-1 rounded bg-white/10">ssthresh = cwnd/2</code>，<code class="px-1 rounded bg-white/10">cwnd</code> 直接降到新 <code class="px-1 rounded bg-white/10">ssthresh</code> 开始线性 <code class="px-1 rounded bg-white/10">+1</code>（快恢复）！
              </div>
            </div>
          </div>

          <!-- 15. DHCP DORA 四步曲与中继 -->
          <div v-if="visualLabTab === 'dhcp'" class="rc-card p-5 sm:p-6 space-y-5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="file-text" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> DHCP DORA 四步曲与跨网段中继 (Relay)</h3>
                <p class="text-xs text-slate-400 mt-0.5">记住口诀：D-O-R-A（Discover 广播 → Offer → Request 广播 → ACK），UDP 67/68！</p>
              </div>
              <div class="flex items-center gap-2 text-xs">
                <button @click="dhcpRelayMode = !dhcpRelayMode" :class="dhcpRelayMode ? 'bg-amber-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/[0.06]'" class="px-3 py-1.5 rounded-lg cursor-pointer">{{ dhcpRelayMode ?'跨网段中继模式':'同网段模式'}}</button>
                <button @click="dhcpStep = (dhcpStep + 1) % 4" class="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white font-bold cursor-pointer">▶ 下一步 ({{ dhcpStep + 1 }}/4)</button>
              </div>
            </div>
            <div class="p-5 rounded-2xl obsidian-surface border border-white/10 space-y-4 font-mono text-xs">
              <div class="grid grid-cols-1 sm:grid-cols-4 gap-2 text-center">
                <div v-for="(d, idx) in [
 { t:'1. Discover (发现)', dir:'客户端 → 服务器', type:'广播 (0.0.0.0 → 255.255.255.255)'},
 { t:'2. Offer (提供)', dir:'服务器 → 客户端', type:'提供可用 IP + 租期 + 网关'},
 { t:'3. Request (请求)', dir:'客户端 → 服务器', type:'广播! 通知选中哪台并谢绝其他'},
 { t:'4. ACK (确认)', dir:'服务器 → 客户端', type:'正式分配 IP，客户端配网卡生效'}
 ]":key="idx":class="dhcpStep === idx ?'border-emerald-400 bg-emerald-500/15 text-white':'border-white/10 text-slate-400'"class="p-3 rounded-xl border space-y-1 transition">
                  <div class="font-bold">{{ d.t }}</div>
                  <div class="text-sky-300">{{ d.dir }}</div>
                  <div class="text-amber-300">{{ d.type }}</div>
                </div>
              </div>
              <div v-if="dhcpRelayMode" class="p-3 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-200 font-sans"><lucide-icon name="shuffle" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon><strong>中继原理：</strong>因为路由器默认不转发广播，跨网段时必须在网关接口配置 <code class="font-mono text-white">dhcp select relay</code> 和 <code class="font-mono text-white">dhcp relay server-ip</code>，由网关把客户端广播转成<strong>单播</strong>发给远端 DHCP 服务器！
              </div>
              <div class="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs text-slate-300 leading-relaxed font-sans flex items-center justify-between gap-2 flex-wrap">
                <span><strong class="text-emerald-300"><lucide-icon name="graduation-cap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 为什么第 3 步 Request 还要发广播？</strong> 因为局域网里可能有多台 DHCP 服务器同时给你发了 Offer！你选了 A，发广播既能让 A 确认分配，也能通知落选的 B/C 把它们预留的 IP 收回去。</span>
                <button @click="speakZh(['第一步Discover，客户端发广播寻找DHCP服务器','第二步Offer，服务器提供可用IP与租期','第三步Request，客户端发广播宣布选中哪台服务器并通知其他服务器收回预留IP','第四步ACK，服务器最终确认，客户端正式拿到IP地址'][dhcpStep])" class="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 font-bold cursor-pointer shrink-0"><lucide-icon name="volume-2" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 听这步讲解</button>
              </div>
            </div>
          </div>

          <!-- 16. DNS 递归查询 vs 迭代查询 -->
          <div v-if="visualLabTab === 'dns'" class="rc-card p-5 sm:p-6 space-y-5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="globe" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> DNS 递归查询 vs 迭代查询动态路径</h3>
                <p class="text-xs text-slate-400 mt-0.5">上午概念题必考：分清哪一段是“你帮我查到底（递归）”，哪一段是“指路让我自己跑（迭代）”！</p>
              </div>
              <div class="flex items-center gap-2 text-xs">
                <button @click="dnsStep = (dnsStep + 1) % 6" class="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white font-bold cursor-pointer">▶ 下一步 ({{ dnsStep + 1 }}/6)</button>
                <button @click="dnsStep = 0" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.06] font-bold cursor-pointer">↺</button>
              </div>
            </div>
            <div class="p-5 rounded-2xl obsidian-surface border border-white/10 space-y-4 font-mono text-xs">
              <div class="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center">
                <div :class="dnsStep === 0 || dnsStep === 5 ? 'border-sky-400 bg-sky-500/15' : 'border-white/10'" class="p-2.5 rounded-xl border"><lucide-icon name="terminal" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 本机<br><span class="text-sky-300">问 www.baidu.com</span></div>
                <div :class="dnsStep >= 1 && dnsStep <= 4 ? 'border-emerald-400 bg-emerald-500/15' : 'border-white/10'" class="p-2.5 rounded-xl border"><lucide-icon name="server" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 本地 DNS<br><span class="text-emerald-300">替你跑腿(缓存)</span></div>
                <div :class="dnsStep === 1 ? 'border-amber-400 bg-amber-500/15' : 'border-white/10'" class="p-2.5 rounded-xl border"><lucide-icon name="globe" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 根 DNS (.)<br><span class="text-amber-300">指路去 .com</span></div>
                <div :class="dnsStep === 2 ? 'border-amber-400 bg-amber-500/15' : 'border-white/10'" class="p-2.5 rounded-xl border"><lucide-icon name="folder" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 顶级 DNS (.com)<br><span class="text-amber-300">指路去 baidu.com</span></div>
                <div :class="dnsStep === 3 ? 'border-purple-400 bg-purple-500/15' : 'border-white/10'" class="p-2.5 rounded-xl border"><lucide-icon name="target" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 权威 DNS<br><span class="text-purple-300">给出真实 IP!</span></div>
              </div>
              <div class="p-3 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-slate-300 flex items-center justify-between gap-2 flex-wrap font-sans">
                <span><lucide-icon name="lightbulb" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon><strong>步骤 {{ dnsStep + 1 }}/6：</strong>{{ [
                  '【递归查询】本机向本地 DNS 发请求：“帮我把 www.baidu.com 的 IP 查出来给我！”，本机只等最终结果。',
                  '【迭代查询 1】本地 DNS 先问根服务器，根服务器不直接替它查，而是指路：“我不知道，去问 .com 顶级服务器吧”。',
                  '【迭代查询 2】本地 DNS 自己跑去问 .com 顶级服务器，顶级服务器指路：“去问 baidu.com 的权威 DNS 吧”。',
                  '【迭代查询 3】本地 DNS 跑去问 baidu.com 权威 DNS，终于拿到最终 A 记录 IP 地址！',
                  '本地 DNS 把查到的 IP 存入本地缓存（在 TTL 时间内下次直接秒答）。',
                  '【递归返回】本地 DNS 把最终 IP 地址交给本机，本机随后就能发起 TCP/HTTP 访问！'
                ][dnsStep] }}</span>
                <button @click="speakZh(['本机向本地DNS发起递归查询，要求直接给最终结果','本地DNS向根服务器发起迭代查询，根服务器指路去找顶级域名服务器','本地DNS再向顶级域名服务器迭代查询，被指路去找权威DNS','本地DNS向权威DNS查询，拿到真实IP地址','本地DNS把结果缓存起来','本地DNS把最终IP返回给本机，递归完成'][dnsStep])" class="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 font-bold cursor-pointer shrink-0"><lucide-icon name="volume-2" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 听这步讲解</button>
              </div>
              <div class="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs text-slate-300 leading-relaxed font-sans">
                <strong class="text-emerald-300"><lucide-icon name="graduation-cap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 一句话分清递归与迭代：</strong> <strong>本机 → 本地 DNS</strong> 是<strong>递归</strong>（像老板吩咐秘书“把结果给我”）；<strong>本地 DNS → 根/顶级/权威</strong> 是<strong>迭代</strong>（像问路，每个路人只告诉你下一站去哪，秘书自己一家家跑）。
              </div>
            </div>
          </div>

          <!-- 17. BGP 选路 PK 擂台（告别死记硬背13条！） -->
          <div v-if="visualLabTab === 'bgp'" class="rc-card p-5 sm:p-6 space-y-5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="trophy" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> BGP 路由优选 PK 擂台（口诀：首·本·自·路·起·美·外）</h3>
                <p class="text-xs text-slate-400 mt-0.5">不用死背 13 条文字墙！自由修改路线 A/B 属性，看它们逐关 PK，哪一关分出胜负就直接晋级</p>
              </div>
              <div class="flex items-center gap-2 text-xs flex-wrap">
                <button @click="bgpRandom" class="px-3 py-1.5 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-300 hover:bg-amber-500/25 border border-amber-500/25 font-bold cursor-pointer"><lucide-icon name="dice-5" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 随机出题PK</button>
                <button @click="bgpStep = bgpStep >= 7 ? 1 : bgpStep + 1" class="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white font-bold cursor-pointer">▶ 逐关 PK ({{ bgpStep }}/7)</button>
                <button @click="bgpStep = 7" class="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer"><lucide-icon name="zap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 一键裁决</button>
              </div>
            </div>
            <div class="p-5 rounded-2xl obsidian-surface border border-white/10 space-y-4 font-mono text-xs">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div class="p-3 rounded-xl border border-sky-500/30 bg-sky-500/10 space-y-2">
                  <div class="font-bold text-sky-300"><lucide-icon name="network" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 路线 A 参数</div>
                  <div class="grid grid-cols-2 gap-2">
                    <label>PrefVal(大优): <input v-model.number="bgpA.prefVal" @input="bgpStep=7" type="number" class="w-16 px-1.5 py-0.5 rounded bg-slate-900 border border-white/15"></label>
                    <label>Local_Pref(大优): <input v-model.number="bgpA.localPref" @input="bgpStep=7" type="number" class="w-16 px-1.5 py-0.5 rounded bg-slate-900 border border-white/15"></label>
                    <label>AS_Path长度(短优): <input v-model.number="bgpA.asLen" @input="bgpStep=7" type="number" min="1" class="w-14 px-1.5 py-0.5 rounded bg-slate-900 border border-white/15"></label>
                    <label>MED(小优): <input v-model.number="bgpA.med" @input="bgpStep=7" type="number" class="w-16 px-1.5 py-0.5 rounded bg-slate-900 border border-white/15"></label>
                  </div>
                </div>
                <div class="p-3 rounded-xl border border-purple-500/30 bg-purple-500/10 space-y-2">
                  <div class="font-bold text-purple-300"><lucide-icon name="network" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 路线 B 参数</div>
                  <div class="grid grid-cols-2 gap-2">
                    <label>PrefVal(大优): <input v-model.number="bgpB.prefVal" @input="bgpStep=7" type="number" class="w-16 px-1.5 py-0.5 rounded bg-slate-900 border border-white/15"></label>
                    <label>Local_Pref(大优): <input v-model.number="bgpB.localPref" @input="bgpStep=7" type="number" class="w-16 px-1.5 py-0.5 rounded bg-slate-900 border border-white/15"></label>
                    <label>AS_Path长度(短优): <input v-model.number="bgpB.asLen" @input="bgpStep=7" type="number" min="1" class="w-14 px-1.5 py-0.5 rounded bg-slate-900 border border-white/15"></label>
                    <label>MED(小优): <input v-model.number="bgpB.med" @input="bgpStep=7" type="number" class="w-16 px-1.5 py-0.5 rounded bg-slate-900 border border-white/15"></label>
                  </div>
                </div>
              </div>
              <div class="space-y-1.5">
                <div v-for="(row, idx) in bgpPkResult.rows" :key="idx"
                  :class="bgpStep > idx ? (row.winner ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold' : (bgpPkResult.decidedAt !== -1 && idx > bgpPkResult.decidedAt ? 'bg-white/[0.02] border-white/10 text-slate-400' : 'bg-white/[0.06] border-white/15 text-slate-200')) : 'bg-slate-900/50 border-white/10 text-slate-400'"
                  class="p-2.5 rounded-xl border flex items-center justify-between flex-wrap gap-2 transition">
                  <span>第 {{ idx + 1 }} 关 · {{ row.name }}（A={{ row.valA }} vs B={{ row.valB }}）</span>
                  <span v-if="bgpStep > idx">
                    {{ row.winner ?'路线'+ row.winner +'胜出！'+ row.reason : (bgpPkResult.decidedAt !== -1 && idx > bgpPkResult.decidedAt ?'已分胜负，不再比':'平手，比下一关') }}
                  </span>
                </div>
              </div>
              <div class="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs text-slate-300 leading-relaxed font-sans flex items-center justify-between gap-2 flex-wrap">
                <span><strong class="text-emerald-300"><lucide-icon name="graduation-cap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 7 字顺口溜：</strong>「<strong>首·本·自·路·起·美·外</strong>」（首选值 → 本地优先级 → 自己始发 → AS_Path路径 → Origin起源 → MED度量 → 外部EBGP）。记住：只有前 2 个<strong>越大越好</strong>，后面几乎都是<strong>越短/越小越好</strong>！</span>
                <button @click="speakZh('BGP选路七字口诀：首本自路起美外。首选值、本地优先级越大越好；后面路径长度和MED越小越好')" class="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 font-bold cursor-pointer shrink-0"><lucide-icon name="volume-2" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 听口诀讲解</button>
              </div>
            </div>
          </div>

          <!-- 18. OSPF 邻居 7 状态机 + 卡死故障诊断图 -->
          <div v-if="visualLabTab === 'ospf_fsm'" class="rc-card p-5 sm:p-6 space-y-5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="git-branch" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> OSPF 邻居 7 状态机 + 排错卡死诊断流程图</h3>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">点击任意状态节点或步进演练，同步掌握每个状态的交互报文与下午排错卡死原因</p>
              </div>
              <div class="flex items-center gap-2 text-xs flex-wrap">
                <button @click="ospfFsmStep = Math.max(0, ospfFsmStep - 1)" :disabled="ospfFsmStep === 0" class="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-zinc-700 font-bold disabled:opacity-40 cursor-pointer">← 上一态</button>
                <button @click="ospfFsmStep = (ospfFsmStep + 1) % 7" class="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white font-bold cursor-pointer">下一态 ({{ ospfFsmStep + 1 }}/7) →</button>
              </div>
            </div>
            <div class="p-5 rounded-2xl obsidian-surface border border-white/10 space-y-4">
              <div class="flex items-center gap-1.5 flex-wrap">
                <template v-for="(st, idx) in ospfFsmStates" :key="st.code">
                  <button @click="ospfFsmStep = idx"
                    :class="ospfFsmStep === idx ? 'bg-indigo-600 text-white border-indigo-400 shadow-md scale-[1.03]' : (idx < ospfFsmStep ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' : 'bg-white/[0.05] text-slate-300 border-white/10 hover:bg-white/10')"
                    class="px-3 py-2 rounded-xl border text-xs font-mono font-bold transition cursor-pointer">
                    {{ idx + 1 }}. {{ st.code }}
                  </button>
                  <span v-if="idx < ospfFsmStates.length - 1" class="text-slate-500 font-bold text-xs">→</span>
                </template>
              </div>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div class="p-4 rounded-xl bg-sky-500/10 border border-sky-500/30 space-y-2">
                  <div class="font-bold text-sky-300 text-sm">{{ ospfFsmStates[ospfFsmStep].label }}</div>
                  <div class="font-mono text-emerald-300 bg-black/30 px-2.5 py-1.5 rounded-lg">交互报文：{{ ospfFsmStates[ospfFsmStep].pkt }}</div>
                  <p class="text-slate-200 leading-relaxed">{{ ospfFsmStates[ospfFsmStep].desc }}</p>
                </div>
                <div class="p-4 rounded-xl bg-amber-500/10 border border-amber-500/35 space-y-2">
                  <div class="font-bold text-amber-300 text-sm">考场排错视角（卡在此态怎么办？）</div>
                  <p class="text-amber-100 leading-relaxed">{{ ospfFsmStates[ospfFsmStep].trap }}</p>
                  <button @click="speakZh(ospfFsmStates[ospfFsmStep].label + '。' + ospfFsmStates[ospfFsmStep].trap)"
                    class="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-200 font-bold cursor-pointer">
                    <lucide-icon name="volume-2" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 听本态排错口诀
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- 19. 华为防火墙转发与会话表决策流程图 -->
          <div v-if="visualLabTab === 'fw_flow'" class="rc-card p-5 sm:p-6 space-y-5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="shield" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 华为 USG 防火墙安全区域与会话表转发决策流程图</h3>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">彻底分清 NAT Server、查路由定区域、安全策略与源 NAT 的先后顺序（下午案例压轴必考）</p>
              </div>
              <div class="flex items-center gap-2 text-xs flex-wrap">
                <button @click="fwFlowStep = Math.max(0, fwFlowStep - 1)" :disabled="fwFlowStep === 0" class="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-zinc-700 font-bold disabled:opacity-40 cursor-pointer">← 上一步</button>
                <button @click="fwFlowStep = (fwFlowStep + 1) % 6" class="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white font-bold cursor-pointer">下一步 ({{ fwFlowStep + 1 }}/6) →</button>
              </div>
            </div>
            <div class="flex items-center gap-2 flex-wrap text-xs">
              <button v-for="sc in [
                {k:'outbound', l:'场景1：内网访问公网 (Trust→Untrust)'},
                {k:'inbound_dmz', l:'场景2：公网访问 DMZ 服务器 (NAT Server)'},
                {k:'local_ping', l:'场景3：Ping 防火墙接口 (Trust→Local)'}
              ]" :key="sc.k"
                @click="fwFlowScenario = sc.k; fwFlowStep = 0"
                :class="fwFlowScenario === sc.k ? 'bg-indigo-600 text-white font-bold shadow-xs' : 'bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-300 hover:bg-slate-200/70'"
                class="px-3 py-1.5 rounded-xl transition cursor-pointer">
                {{ sc.l }}
              </button>
            </div>
            <div class="p-5 rounded-2xl obsidian-surface border border-white/10 space-y-4">
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                <button v-for="(st, idx) in fwFlowSteps" :key="idx" @click="fwFlowStep = idx"
                  :class="fwFlowStep === idx ? 'bg-indigo-600/30 border-indigo-400 text-white ring-1 ring-indigo-400' : (idx < fwFlowStep ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200' : 'bg-white/[0.04] border-white/10 text-slate-400')"
                  class="p-3 rounded-xl border text-left transition cursor-pointer space-y-1">
                  <div class="flex items-center justify-between gap-1">
                    <span class="text-xs font-bold">{{ st.title }}</span>
                    <span class="text-[10px] font-mono px-1.5 py-0.5 rounded bg-black/30 shrink-0">{{ st.tag }}</span>
                  </div>
                </button>
              </div>
              <div class="p-4 rounded-xl bg-slate-900/70 border border-sky-500/30 space-y-2 text-xs">
                <div class="text-sm font-bold text-sky-300">{{ fwFlowSteps[fwFlowStep].title }} · <span class="font-mono text-emerald-300">{{ fwFlowSteps[fwFlowStep].tag }}</span></div>
                <p class="text-slate-200 leading-relaxed">{{ fwFlowSteps[fwFlowStep].detail }}</p>
                <div class="p-2.5 rounded-lg bg-amber-500/15 border border-amber-500/35 text-amber-200 font-semibold">
                  考场防坑要点：{{ fwFlowSteps[fwFlowStep].highlight }}
                </div>
              </div>
            </div>
          </div>

          <!-- 20. HTTPS / TLS 握手与数字签名验签流程图 -->
          <div v-if="visualLabTab === 'tls_flow'" class="rc-card p-5 sm:p-6 space-y-5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="lock" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> HTTPS / TLS 握手与数字证书验签流程图（网工+信安双轨必考）</h3>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">一图打通「私钥签名/公钥验签」「公钥加密传密钥/对称加密传数据」</p>
              </div>
              <div class="flex items-center gap-2 text-xs flex-wrap">
                <button @click="tlsFlowStep = Math.max(0, tlsFlowStep - 1)" :disabled="tlsFlowStep === 0" class="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-zinc-700 font-bold disabled:opacity-40 cursor-pointer">← 上一步</button>
                <button @click="tlsFlowStep = (tlsFlowStep + 1) % 5" class="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white font-bold cursor-pointer">下一步 ({{ tlsFlowStep + 1 }}/5) →</button>
              </div>
            </div>
            <div class="p-5 rounded-2xl obsidian-surface border border-white/10 space-y-4">
              <div class="space-y-2">
                <button v-for="(st, idx) in tlsFlowSteps" :key="idx" @click="tlsFlowStep = idx"
                  :class="tlsFlowStep === idx ? 'bg-indigo-600/30 border-indigo-400 text-white' : (idx < tlsFlowStep ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-200' : 'bg-white/[0.04] border-white/10 text-slate-400')"
                  class="w-full p-3 rounded-xl border text-left transition cursor-pointer flex items-center justify-between flex-wrap gap-2 text-xs">
                  <span class="font-bold">{{ st.phase }}</span>
                  <div class="flex items-center gap-2 font-mono">
                    <span class="px-2 py-0.5 rounded bg-black/30 text-sky-300">{{ st.dir }}</span>
                    <span class="px-2 py-0.5 rounded bg-purple-500/20 text-purple-200">{{ st.crypto }}</span>
                  </div>
                </button>
              </div>
              <div class="p-4 rounded-xl bg-slate-900/75 border border-emerald-500/35 space-y-2 text-xs">
                <div class="text-sm font-bold text-emerald-300">{{ tlsFlowSteps[tlsFlowStep].phase }}（{{ tlsFlowSteps[tlsFlowStep].crypto }}）</div>
                <p class="text-slate-200 leading-relaxed">{{ tlsFlowSteps[tlsFlowStep].detail }}</p>
                <div class="p-2.5 rounded-lg bg-amber-500/15 border border-amber-500/35 text-amber-200 font-semibold flex items-center justify-between gap-2 flex-wrap">
                  <span>{{ tlsFlowSteps[tlsFlowStep].keyPoint }}</span>
                  <button @click="speakZh(tlsFlowSteps[tlsFlowStep].keyPoint)" class="px-2.5 py-1 rounded bg-amber-500/25 text-amber-100 font-bold cursor-pointer shrink-0">听口诀</button>
                </div>
              </div>
            </div>
          </div>

          <!-- 21. IPsec VPN（IKE 两阶段 + AH / ESP 封装模式）流程图 -->
          <div v-if="visualLabTab === 'ipsec_flow'" class="rc-card p-5 sm:p-6 space-y-5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="shield-check" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> IPsec VPN（IKE 两阶段 + AH / ESP 封装模式）交互流程图</h3>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">自由切换 AH/ESP 与传输/隧道模式，实时对比加密范围、认证范围与 NAT 穿越兼容性</p>
              </div>
              <div class="flex items-center gap-2 text-xs flex-wrap">
                <button @click="ipsecProto = 'esp'" :class="ipsecProto === 'esp' ? 'bg-emerald-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300'" class="px-3 py-1.5 rounded-lg cursor-pointer">ESP（加密+认证）</button>
                <button @click="ipsecProto = 'ah'" :class="ipsecProto === 'ah' ? 'bg-amber-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300'" class="px-3 py-1.5 rounded-lg cursor-pointer">AH（仅认证）</button>
                <button @click="ipsecMode = 'tunnel'" :class="ipsecMode === 'tunnel' ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300'" class="px-3 py-1.5 rounded-lg cursor-pointer">隧道模式</button>
                <button @click="ipsecMode = 'transport'" :class="ipsecMode === 'transport' ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300'" class="px-3 py-1.5 rounded-lg cursor-pointer">传输模式</button>
              </div>
            </div>
            <div class="p-5 rounded-2xl obsidian-surface border border-white/10 space-y-4">
              <div class="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                <button v-for="(st, idx) in ipsecFlowStages" :key="idx" @click="ipsecStep = idx"
                  :class="ipsecStep === idx ? 'bg-indigo-600/30 border-indigo-400 text-white' : 'bg-white/[0.04] border-white/10 text-slate-300'"
                  class="p-3 rounded-xl border text-left transition cursor-pointer space-y-1">
                  <div class="text-xs font-bold">{{ st.stage }}</div>
                  <div class="text-[11px] font-mono text-sky-300">{{ st.port }}</div>
                  <p class="text-[11.5px] text-slate-300 leading-relaxed">{{ st.desc }}</p>
                </button>
              </div>
              <div class="p-4 rounded-xl bg-slate-900/75 border border-white/15 space-y-3">
                <div class="text-xs font-bold text-emerald-300">报文封装结构：{{ ipsecPacketDiagram.title }}</div>
                <div class="flex items-stretch gap-1.5 flex-wrap font-mono text-xs">
                  <div v-for="(blk, bIdx) in ipsecPacketDiagram.blocks" :key="bIdx"
                    :class="blk.cls"
                    class="flex-1 min-w-[120px] p-2.5 rounded-lg border text-center space-y-1">
                    <div class="font-bold">{{ blk.label }}</div>
                    <div class="text-[10px] opacity-85">{{ blk.scope }}</div>
                  </div>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                  <div class="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-200"><strong>加密范围：</strong>{{ ipsecPacketDiagram.enc }}</div>
                  <div class="p-2.5 rounded-lg bg-indigo-500/10 border border-indigo-500/30 text-indigo-200"><strong>认证范围：</strong>{{ ipsecPacketDiagram.auth }}</div>
                  <div class="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-200"><strong>NAT 穿越：</strong>{{ ipsecPacketDiagram.nat }}</div>
                </div>
              </div>
            </div>
          </div>

          <!-- 22. IPv6 SLAAC 无状态自动配置与 M/O 标志位决策图 -->
          <div v-if="visualLabTab === 'ipv6_slaac'" class="rc-card p-5 sm:p-6 space-y-5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="globe" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> IPv6 SLAAC 无状态自动配置与 RA 报文 M / O 标志位决策图</h3>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">手动拨动 M/O 开关，实时验证主机何时走纯 SLAAC、无状态 DHCPv6 或有状态 DHCPv6</p>
              </div>
              <div class="flex items-center gap-2 text-xs flex-wrap">
                <button @click="ipv6FlagM = ipv6FlagM ? 0 : 1; ipv6FlowStep = 4"
                  :class="ipv6FlagM ? 'bg-amber-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200'"
                  class="px-3 py-1.5 rounded-lg font-mono cursor-pointer">M 标志 = {{ ipv6FlagM }}</button>
                <button @click="ipv6FlagO = ipv6FlagO ? 0 : 1; ipv6FlowStep = 4"
                  :class="ipv6FlagO ? 'bg-sky-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200'"
                  class="px-3 py-1.5 rounded-lg font-mono cursor-pointer">O 标志 = {{ ipv6FlagO }}</button>
                <button @click="ipv6FlowStep = (ipv6FlowStep + 1) % 5" class="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white font-bold cursor-pointer">步进 ({{ ipv6FlowStep + 1 }}/5) →</button>
              </div>
            </div>
            <div class="p-5 rounded-2xl obsidian-surface border border-white/10 space-y-4">
              <div class="space-y-2">
                <button v-for="(st, idx) in ipv6FlowSteps" :key="idx" @click="ipv6FlowStep = idx"
                  :class="ipv6FlowStep === idx ? 'bg-indigo-600/30 border-indigo-400 text-white' : (idx < ipv6FlowStep ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-200' : 'bg-white/[0.04] border-white/10 text-slate-400')"
                  class="w-full p-3 rounded-xl border text-left transition cursor-pointer flex items-center justify-between flex-wrap gap-2 text-xs">
                  <span class="font-bold">{{ st.title }}</span>
                  <span class="font-mono text-sky-300 text-[11px]">{{ st.pkt }}</span>
                </button>
              </div>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div class="p-4 rounded-xl bg-slate-900/75 border border-sky-500/30 space-y-1.5">
                  <div class="font-bold text-sky-300 text-sm">{{ ipv6FlowSteps[ipv6FlowStep].title }}</div>
                  <p class="text-slate-200 leading-relaxed">{{ ipv6FlowSteps[ipv6FlowStep].desc }}</p>
                </div>
                <div class="p-4 rounded-xl bg-emerald-950/45 border border-emerald-500/40 space-y-1.5">
                  <div class="flex items-center justify-between gap-2">
                    <span class="font-bold text-emerald-300 text-sm">{{ ipv6DecisionSummary.mode }}</span>
                    <span class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-200 font-mono text-[11px]">{{ ipv6DecisionSummary.badge }}</span>
                  </div>
                  <div class="text-slate-200"><strong>IP 地址来源：</strong>{{ ipv6DecisionSummary.ipFrom }}</div>
                  <div class="text-slate-200"><strong>DNS 等参数：</strong>{{ ipv6DecisionSummary.otherFrom }}</div>
                  <div class="text-amber-300 font-semibold pt-1">必考坑点：{{ ipv6DecisionSummary.note }}</div>
                </div>
              </div>
            </div>
          </div>

          <!-- 23. WLAN Fit AP 上线（CAPWAP 隧道建立）流程图 -->
          <div v-if="visualLabTab === 'capwap_flow'" class="rc-card p-5 sm:p-6 space-y-5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="wifi" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> WLAN Fit AP 上线与 CAPWAP 隧道建立流程图（下午试题二高频）</h3>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">掌握 Option 43、UDP 5246 控制隧道、UDP 5247 数据隧道及「直接转发 vs 隧道转发」区别</p>
              </div>
              <div class="flex items-center gap-2 text-xs flex-wrap">
                <button @click="capwapForwardMode = 'direct'" :class="capwapForwardMode === 'direct' ? 'bg-emerald-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200'" class="px-3 py-1.5 rounded-lg cursor-pointer">直接转发（本地转发）</button>
                <button @click="capwapForwardMode = 'tunnel'" :class="capwapForwardMode === 'tunnel' ? 'bg-purple-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200'" class="px-3 py-1.5 rounded-lg cursor-pointer">隧道转发（集中转发）</button>
                <button @click="capwapStep = (capwapStep + 1) % 7" class="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white font-bold cursor-pointer">步进 ({{ capwapStep + 1 }}/7) →</button>
              </div>
            </div>
            <div class="p-5 rounded-2xl obsidian-surface border border-white/10 space-y-4">
              <div class="flex items-center gap-1.5 flex-wrap">
                <template v-for="(st, idx) in capwapStages" :key="idx">
                  <button @click="capwapStep = idx"
                    :class="capwapStep === idx ? 'bg-indigo-600 text-white border-indigo-400 shadow-md' : (idx < capwapStep ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' : 'bg-white/[0.05] text-slate-300 border-white/10')"
                    class="px-2.5 py-1.5 rounded-xl border text-xs font-bold transition cursor-pointer">
                    {{ st.stage }}
                  </button>
                  <span v-if="idx < capwapStages.length - 1" class="text-slate-500 text-xs font-bold">→</span>
                </template>
              </div>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div class="p-4 rounded-xl bg-slate-900/75 border border-sky-500/30 space-y-2">
                  <div class="font-bold text-sky-300 text-sm">{{ capwapStages[capwapStep].stage }}</div>
                  <div class="font-mono text-emerald-300 bg-black/30 px-2.5 py-1 rounded">协议/端口：{{ capwapStages[capwapStep].proto }}</div>
                  <p class="text-slate-200 leading-relaxed">{{ capwapStages[capwapStep].desc }}</p>
                </div>
                <div class="p-4 rounded-xl border space-y-2"
                  :class="capwapForwardMode === 'direct' ? 'bg-emerald-950/40 border-emerald-500/40' : 'bg-purple-950/40 border-purple-500/40'">
                  <div class="font-bold text-sm" :class="capwapForwardMode === 'direct' ? 'text-emerald-300' : 'text-purple-300'">
                    {{ capwapForwardMode === 'direct' ? '当前演示：直接转发（旁挂式 AC 最常用）' : '当前演示：隧道转发（集中管控/审计场景）' }}
                  </div>
                  <div class="font-mono text-xs p-2.5 rounded-lg bg-black/35 text-slate-100">
                    {{ capwapForwardMode === 'direct'
                      ? 'STA → Fit AP（直接剥离 802.11 封装业务 VLAN）→ 接入/核心交换机 → 网关（不经过 AC！）'
                      : 'STA → Fit AP → CAPWAP 数据隧道 (UDP 5247) → AC（统一解封装与策略审计）→ 核心交换机' }}
                  </div>
                  <p class="text-slate-200 leading-relaxed">
                    {{ capwapForwardMode === 'direct'
                      ? '优点：AC 不成为流量瓶颈，效率高；交换机连接 AP 的端口需同时放行【管理 VLAN(PVID) + 业务 VLAN】。'
                      : '优点：便于在 AC 上集中做安全审计与漫游控制；缺点：AC 转发压力大，交换机连接 AP 端口只需放行【管理 VLAN】。' }}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <!-- 24. STP / RSTP 根桥与端口选举 4 步决策树 -->
          <div v-if="visualLabTab === 'stp_tree'" class="rc-card p-5 sm:p-6 space-y-5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="git-branch" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> STP / RSTP 根桥与端口角色选举 4 步决策树（第6版核心）</h3>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">牢记「全部越小越优」铁律 + 对比 STP 5 状态与 RSTP 3 状态</p>
              </div>
              <div class="flex items-center gap-2 text-xs flex-wrap">
                <button @click="stpTreeMode = 'rstp'" :class="stpTreeMode === 'rstp' ? 'bg-emerald-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200'" class="px-3 py-1.5 rounded-lg cursor-pointer">RSTP (802.1w · 3状态)</button>
                <button @click="stpTreeMode = 'stp'" :class="stpTreeMode === 'stp' ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200'" class="px-3 py-1.5 rounded-lg cursor-pointer">传统 STP (802.1D · 5状态)</button>
                <button @click="stpTreeStep = (stpTreeStep + 1) % 4" class="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white font-bold cursor-pointer">步进 ({{ stpTreeStep + 1 }}/4) →</button>
              </div>
            </div>
            <div class="p-5 rounded-2xl obsidian-surface border border-white/10 space-y-4">
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                <button v-for="(st, idx) in stpTreeSteps" :key="idx" @click="stpTreeStep = idx"
                  :class="stpTreeStep === idx ? 'bg-indigo-600/30 border-indigo-400 text-white' : (idx < stpTreeStep ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200' : 'bg-white/[0.04] border-white/10 text-slate-400')"
                  class="p-3 rounded-xl border text-left transition cursor-pointer space-y-1">
                  <div class="text-xs font-bold">{{ st.title }}</div>
                  <div class="text-[11px] opacity-85">{{ st.rule }}</div>
                </button>
              </div>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div class="p-4 rounded-xl bg-slate-900/75 border border-sky-500/30 space-y-2">
                  <div class="font-bold text-sky-300 text-sm">{{ stpTreeSteps[stpTreeStep].title }}</div>
                  <div class="text-amber-300 font-semibold">{{ stpTreeSteps[stpTreeStep].rule }}</div>
                  <p class="text-slate-200 leading-relaxed">{{ stpTreeSteps[stpTreeStep].detail }}</p>
                </div>
                <div class="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 space-y-2">
                  <div class="font-bold text-emerald-300 text-sm">
                    {{ stpTreeMode === 'rstp' ? 'RSTP (802.1w) 精简 3 种端口状态（秒级收敛）' : '传统 STP (802.1D) 5 种端口状态（30~50秒收敛）' }}
                  </div>
                  <div class="flex flex-wrap gap-1.5 font-mono text-[11px]">
                    <template v-if="stpTreeMode === 'rstp'">
                      <span class="px-2 py-1 rounded bg-rose-500/20 text-rose-200 border border-rose-500/40">1. Discarding（不转发/不学MAC）</span>
                      <span class="px-2 py-1 rounded bg-amber-500/20 text-amber-200 border border-amber-500/40">2. Learning（学MAC/不转发）</span>
                      <span class="px-2 py-1 rounded bg-emerald-500/20 text-emerald-200 border border-emerald-500/40">3. Forwarding（正常转发）</span>
                    </template>
                    <template v-else>
                      <span class="px-2 py-1 rounded bg-slate-700 text-slate-200">Disabled</span>
                      <span class="px-2 py-1 rounded bg-rose-500/20 text-rose-200">Blocking (20s MaxAge)</span>
                      <span class="px-2 py-1 rounded bg-amber-500/20 text-amber-200">Listening (15s)</span>
                      <span class="px-2 py-1 rounded bg-sky-500/20 text-sky-200">Learning (15s)</span>
                      <span class="px-2 py-1 rounded bg-emerald-500/20 text-emerald-200">Forwarding</span>
                    </template>
                  </div>
                  <p class="text-slate-300 leading-relaxed">
                    {{ stpTreeMode === 'rstp' ? 'RSTP 将 Disabled/Blocking/Listening 合并为 Discarding，并新增 Edge Port（边缘端口直接进入 Forwarding）与 P/A 握手秒级收敛！' : '传统 STP 依赖 2×Forward Delay (15s+15s=30s) 过渡，收敛慢，第 6 版重点考 RSTP 与 MSTP 多实例。' }}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <!-- 25. IPv4 数据报分片计算与重组流程图 -->
          <div v-if="visualLabTab === 'ipv4_frag'" class="rc-card p-5 sm:p-6 space-y-5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="layers" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> IPv4 数据报分片计算与目的主机重组流程图（第6版必考算术）</h3>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">自由修改总长度与 MTU，实时演示 8 字节对齐、MF 标志位与片偏移（÷8）计算</p>
              </div>
              <div class="flex items-center gap-2 text-xs flex-wrap font-mono">
                <label class="inline-flex items-center gap-1.5 bg-slate-100 dark:bg-white/10 px-2.5 py-1 rounded-lg">
                  <span>总长(B):</span>
                  <input v-model.number="ipv4FragTotalLen" type="number" min="40" max="65535" class="w-20 px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white">
                </label>
                <label class="inline-flex items-center gap-1.5 bg-slate-100 dark:bg-white/10 px-2.5 py-1 rounded-lg">
                  <span>MTU(B):</span>
                  <input v-model.number="ipv4FragMtu" type="number" min="68" max="9000" class="w-20 px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white">
                </label>
              </div>
            </div>
            <div class="p-5 rounded-2xl obsidian-surface border border-white/10 space-y-4 text-xs">
              <div class="flex items-center gap-2 flex-wrap font-mono text-sky-300">
                <span class="px-2.5 py-1 rounded bg-sky-500/15 border border-sky-500/30">原始净载荷 = {{ Math.max(0, ipv4FragTotalLen - 20) }} B</span>
                <span>→</span>
                <span class="px-2.5 py-1 rounded bg-indigo-500/15 border border-indigo-500/30">单片最大数据 = ⌊({{ ipv4FragMtu }}-20)/8⌋×8 = {{ Math.floor((Math.max(68, ipv4FragMtu) - 20) / 8) * 8 }} B</span>
                <span>→</span>
                <span class="px-2.5 py-1 rounded bg-emerald-500/15 border border-emerald-500/30">共分 {{ ipv4FragList.length }} 片（仅在目的主机重组！）</span>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 font-mono">
                <div v-for="fg in ipv4FragList" :key="fg.idx"
                  class="p-3 rounded-xl border space-y-1.5"
                  :class="fg.mf === 1 ? 'bg-indigo-500/15 border-indigo-400/50 text-indigo-100' : 'bg-emerald-500/15 border-emerald-400/50 text-emerald-100'">
                  <div class="flex items-center justify-between font-bold">
                    <span>分片 #{{ fg.idx }}</span>
                    <span class="px-1.5 py-0.5 rounded bg-black/35 text-[11px]">MF = {{ fg.mf }} {{ fg.mf ? '(还有后续)' : '(最后一片)' }}</span>
                  </div>
                  <div>总长 = 20 + {{ fg.dataLen }} = <strong>{{ fg.totalLen }} B</strong></div>
                  <div>片偏移 = {{ fg.offsetBytes }} ÷ 8 = <strong class="text-amber-300">{{ fg.fragOffset }}</strong></div>
                </div>
              </div>
              <div class="p-3 rounded-xl bg-amber-500/15 border border-amber-500/35 text-amber-200 leading-relaxed">
                <strong>第 6 版必考铁律：</strong>① 除最后一片外，每片数据长度必须是 <strong>8 字节整数倍</strong>；② 所有分片的 16 位标识（Identification）必须完全相同；③ 中间路由器只负责分片不负责重组，<strong>仅在最终目的主机重组</strong>；④ IPv6 中间路由器不允许分片（由源端 Path MTU Discovery 完成）。
              </div>
            </div>
          </div>

          <!-- 26. SDN 控制/数据面解耦 & VxLAN 大二层封装图（第6版新增重点） -->
          <div v-if="visualLabTab === 'sdn_vxlan'" class="rc-card p-5 sm:p-6 space-y-5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="cpu" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> SDN 控制面/数据面解耦 & VxLAN Overlay 封装图（第6版新增重点）</h3>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">一键切换查看 SDN 三层解耦架构（OpenFlow 南北向）与 VxLAN 大二层 MAC-in-UDP 封装结构</p>
              </div>
              <div class="flex items-center gap-2 text-xs flex-wrap">
                <button @click="sdnVxlanMode = 'sdn'" :class="sdnVxlanMode === 'sdn' ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200'" class="px-3.5 py-1.5 rounded-lg cursor-pointer">SDN 三层解耦架构</button>
                <button @click="sdnVxlanMode = 'vxlan'" :class="sdnVxlanMode === 'vxlan' ? 'bg-emerald-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200'" class="px-3.5 py-1.5 rounded-lg cursor-pointer">VxLAN MAC-in-UDP 封装</button>
              </div>
            </div>
            <div class="p-5 rounded-2xl obsidian-surface border border-white/10 space-y-3 text-xs">
              <template v-if="sdnVxlanMode === 'sdn'">
                <div class="p-3.5 rounded-xl bg-purple-500/15 border border-purple-400/40 text-purple-100 space-y-1">
                  <div class="font-bold text-sm text-purple-200">1. 应用层（Application Plane）— 业务编排 / 流量调度 / 安全策略</div>
                  <p class="opacity-90">通过 <strong>北向接口（Northbound API：RESTful API）</strong> 向控制器下发高层业务意图。</p>
                </div>
                <div class="text-center font-mono text-sky-300 font-bold whitespace-nowrap">↕ 北向接口 (RESTful API / JSON)</div>
                <div class="p-3.5 rounded-xl bg-sky-500/15 border border-sky-400/40 text-sky-100 space-y-1">
                  <div class="font-bold text-sm text-sky-200">2. 控制层（Control Plane）— 集中式 SDN 控制器（网络“大脑”）</div>
                  <p class="opacity-90">掌握全网全局拓扑视图，统一计算转发路径并生成流表（Flow Table），通过南向协议统一下发。</p>
                </div>
                <div class="text-center font-mono text-emerald-300 font-bold whitespace-nowrap">↕ 南向接口 (OpenFlow / NETCONF)</div>
                <div class="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-100 space-y-1">
                  <div class="font-bold text-sm text-emerald-200">3. 转发/数据层（Data Plane）— 通用白盒交换机 / vSwitch（“手脚”）</div>
                  <p class="opacity-90">剥离复杂路由计算，仅按控制器下发的流表（匹配域 + 动作 + 计数器）执行高速线速转发！</p>
                </div>
              </template>
              <template v-else>
                <div class="text-emerald-300 font-bold text-sm">VxLAN（MAC-in-UDP）Overlay 大二层隧道报文结构</div>
                <div class="flex items-stretch gap-1.5 flex-wrap font-mono">
                  <div class="flex-1 min-w-[110px] p-2.5 rounded-lg bg-sky-500/20 border border-sky-400 text-sky-200 text-center"><div class="font-bold">外层以太网头</div><div class="text-[10px]">Underlay 二层</div></div>
                  <div class="flex-1 min-w-[110px] p-2.5 rounded-lg bg-sky-500/20 border border-sky-400 text-sky-200 text-center"><div class="font-bold">外层 IP 头</div><div class="text-[10px]">源/目 VTEP IP</div></div>
                  <div class="flex-1 min-w-[110px] p-2.5 rounded-lg bg-indigo-500/25 border border-indigo-400 text-indigo-200 text-center"><div class="font-bold">外层 UDP 头</div><div class="text-[10px]">目的端口 4789</div></div>
                  <div class="flex-1 min-w-[120px] p-2.5 rounded-lg bg-amber-500/25 border border-amber-400 text-amber-200 text-center"><div class="font-bold">VXLAN 头 (8B)</div><div class="text-[10px]">24位 VNI 租户</div></div>
                  <div class="flex-1 min-w-[140px] p-2.5 rounded-lg bg-emerald-500/25 border border-emerald-400 text-emerald-200 text-center"><div class="font-bold">原始完整以太网帧</div><div class="text-[10px]">内层 MAC+IP+数据</div></div>
                </div>
                <div class="p-3 rounded-xl bg-slate-900/75 border border-emerald-500/35 text-slate-200 leading-relaxed">
                  <strong>第 6 版核心考点：</strong>传统 VLAN 仅 12 位（最多 4094 个租户）且受限于二层广播域；VxLAN 由 <strong>VTEP</strong>（隧道端点）把原始二层帧封装进 UDP 4789 报文，用 <strong>24 位 VNI</strong> 隔离多达 1677 万个虚拟网络，轻松实现跨三层数据中心的虚拟机热迁移！
                </div>
              </template>
            </div>
          </div>

          <!-- 27. ARP 解析 + 同/跨网段转发与 Proxy ARP 决策树 -->
          <div v-if="visualLabTab === 'arp_route'" class="rc-card p-5 sm:p-6 space-y-5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="navigation" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> ARP 解析 + 同/跨网段转发决策树（含 Proxy ARP）</h3>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">彻底分清何时 ARP 问目标主机、何时 ARP 问默认网关，以及每跳 MAC 与 IP 的变与不变</p>
              </div>
              <div class="flex items-center gap-2 text-xs flex-wrap">
                <button @click="arpRouteScenario = 'same'; arpRouteStep = 0" :class="arpRouteScenario === 'same' ? 'bg-emerald-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200'" class="px-3 py-1.5 rounded-lg cursor-pointer">同网段直连</button>
                <button @click="arpRouteScenario = 'cross'; arpRouteStep = 0" :class="arpRouteScenario === 'cross' ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200'" class="px-3 py-1.5 rounded-lg cursor-pointer">跨网段经路由器</button>
                <button @click="arpRouteScenario = 'proxy'; arpRouteStep = 0" :class="arpRouteScenario === 'proxy' ? 'bg-amber-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200'" class="px-3 py-1.5 rounded-lg cursor-pointer">代理 ARP</button>
                <button @click="arpRouteStep = (arpRouteStep + 1) % 4" class="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white font-bold cursor-pointer">步进 ({{ arpRouteStep + 1 }}/4) →</button>
              </div>
            </div>
            <div class="p-5 rounded-2xl obsidian-surface border border-white/10 space-y-4">
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                <button v-for="(st, idx) in arpRouteSteps" :key="idx" @click="arpRouteStep = idx"
                  :class="arpRouteStep === idx ? 'bg-indigo-600/30 border-indigo-400 text-white' : (idx < arpRouteStep ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200' : 'bg-white/[0.04] border-white/10 text-slate-400')"
                  class="p-3 rounded-xl border text-left transition cursor-pointer space-y-1">
                  <div class="text-xs font-bold">{{ st.title }}</div>
                  <span class="inline-block text-[10.5px] font-mono px-1.5 py-0.5 rounded bg-black/30">{{ st.badge }}</span>
                </button>
              </div>
              <div class="p-4 rounded-xl bg-slate-900/75 border border-sky-500/30 space-y-2 text-xs">
                <div class="font-bold text-sky-300 text-sm">{{ arpRouteSteps[arpRouteStep].title }}</div>
                <p class="text-slate-200 leading-relaxed">{{ arpRouteSteps[arpRouteStep].detail }}</p>
                <div class="p-2.5 rounded-lg bg-emerald-500/15 border border-emerald-500/35 font-mono text-emerald-200 font-bold">
                  {{ arpRouteSteps[arpRouteStep].macIp }}
                </div>
              </div>
            </div>
          </div>

          <!-- 通用 10 秒真题即时自测条（自动覆盖全部 10 个进阶流程图，看图→秒测→记牢） -->
          <div v-if="flowQuickQuizzes[visualLabTab]" class="rc-card p-4 sm:p-5 border-l-4 border-l-indigo-500 space-y-3">
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <span class="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">{{ flowQuickQuizzes[visualLabTab].q }}</span>
              <span class="text-[11px] font-mono px-2 py-0.5 rounded bg-indigo-500/12 text-indigo-600 dark:text-indigo-300 font-bold">10秒真题即时自测</span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <button v-for="(opt, oIdx) in flowQuickQuizzes[visualLabTab].opts" :key="oIdx"
                type="button" @click="pickFlowQuiz(visualLabTab, oIdx)"
                :class="flowQuizPicked[visualLabTab] === undefined
                  ? 'bg-slate-50 dark:bg-white/[0.04] border-slate-200 dark:border-white/10 hover:border-indigo-400 text-slate-800 dark:text-slate-100'
                  : (oIdx === flowQuickQuizzes[visualLabTab].ans
                    ? 'bg-emerald-500/15 border-emerald-500 text-emerald-800 dark:text-emerald-200 font-bold'
                    : (flowQuizPicked[visualLabTab] === oIdx ? 'bg-rose-500/15 border-rose-500 text-rose-800 dark:text-rose-200 font-bold' : 'bg-slate-50/50 dark:bg-white/[0.02] border-slate-200/60 dark:border-white/[0.06] text-slate-400'))"
                class="px-3.5 py-2 rounded-xl border text-left transition cursor-pointer">
                {{ opt }}
              </button>
            </div>
            <div v-if="flowQuizPicked[visualLabTab] !== undefined"
              :class="flowQuizPicked[visualLabTab] === flowQuickQuizzes[visualLabTab].ans ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-800 dark:text-emerald-200' : 'bg-amber-500/10 border-amber-500/35 text-amber-900 dark:text-amber-200'"
              class="p-3 rounded-xl border text-xs leading-relaxed">
              <strong>{{ flowQuizPicked[visualLabTab] === flowQuickQuizzes[visualLabTab].ans ? '✓ 回答正确！' : '✕ 再记一下：' }}</strong>
              {{ flowQuickQuizzes[visualLabTab].exp }}
            </div>
          </div>
    </div>
  </div>
</template>

<style scoped>
.visual-lab-view {
  overflow-x: clip;
}
</style>
