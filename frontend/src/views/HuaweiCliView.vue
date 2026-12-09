<script setup lang="ts">
import { computed } from 'vue';
import { Code, Terminal } from 'lucide-vue-next';

const props = defineProps<{
  vm: Record<string, any>;
}>();

const templates = computed<any[]>(() => props.vm.huaweiCliTemplates || []);
const activeTemplate = computed<any>(
  () => templates.value[props.vm.huaweiCliActiveIdx || 0] || null
);

const subTabs = [
  { k: 'templates', l: '8 大场景代码 + 考场挖空默写' },
  { k: 'views', l: 'VRP 视图层级导航树' },
  { k: 'cheatsheet', l: '12 大 display 排错 & 高频坑点对照' },
];

function goVrpLab() {
  props.vm.currentTab = 'lab';
  props.vm.scrollToTop?.();
}

function selectTemplate(idx: number) {
  props.vm.huaweiCliActiveIdx = idx;
  props.vm.resetHuaweiCliCloze?.();
}

function toggleClozeMode() {
  props.vm.huaweiCliClozeMode = !props.vm.huaweiCliClozeMode;
  props.vm.huaweiCliClozeChecked = false;
}

function copyTemplateScript() {
  if (!activeTemplate.value?.lines) return;
  const text = activeTemplate.value.lines.map((x: any) => x.cmd).join('\n');
  props.vm.copyCliText?.(text, '整段配置脚本');
}

function safeHighlightCli(cmd: string): string {
  if (typeof props.vm.highlightHuaweiCli === 'function') {
    return props.vm.highlightHuaweiCli(cmd || '');
  }
  return cmd || '';
}
</script>

<template>
  <div class="huawei-cli-view w-full px-3 sm:px-6 pt-4 sm:pt-5">
    <div class="max-w-[1360px] mx-auto space-y-5 pb-20 md:pb-8">
      <!-- 顶部 Hero 条 -->
      <div class="rc-hero px-4 sm:px-5 py-4 text-white flex flex-col gap-3">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
          <div class="flex items-center gap-2.5 flex-wrap">
            <span class="px-2.5 py-0.5 rounded-full bg-sky-500/25 border border-sky-400/40 text-[11px] font-bold text-sky-200 inline-flex items-center gap-1">
              <Code class="w-3.5 h-3.5" />
              <span>华为 VRP 代码教学</span>
            </span>
            <h2 class="text-base font-bold">华为交换机 · 路由器 · 防火墙 CLI 教学宝典</h2>
          </div>
          <button
            type="button"
            @click="goVrpLab"
            class="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs cursor-pointer transition inline-flex items-center gap-1.5 self-start md:self-auto"
          >
            <Terminal class="w-3.5 h-3.5" />
            <span>进入 20 关 VRP 终端实战 →</span>
          </button>
        </div>

        <div class="flex items-center gap-2 flex-wrap text-xs">
          <button
            v-for="st in subTabs"
            :key="st.k"
            type="button"
            @click="vm.huaweiCliSubTab = st.k"
            :class="
              vm.huaweiCliSubTab === st.k
                ? 'bg-indigo-600 text-white font-bold shadow-md'
                : 'bg-slate-800/75 text-slate-100 border border-white/15 hover:bg-slate-700/85'
            "
            class="px-3.5 py-1.5 rounded-xl transition cursor-pointer"
          >
            {{ st.l }}
          </button>
        </div>
      </div>

      <!-- 子页 1：8 大高频场景代码 + 逐行注释 / 考场挖空默写 -->
      <div v-if="vm.huaweiCliSubTab === 'templates'" class="space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          <button
            v-for="(tpl, tIdx) in templates"
            :key="tIdx"
            type="button"
            @click="selectTemplate(tIdx)"
            :class="
              vm.huaweiCliActiveIdx === tIdx
                ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
                : 'rc-card hover:border-indigo-400 text-slate-700 dark:text-slate-200'
            "
            class="p-3 rounded-xl border text-left transition cursor-pointer space-y-1"
          >
            <div class="text-xs font-bold leading-snug line-clamp-2">{{ tpl.title }}</div>
            <div class="text-[11px] opacity-80 flex items-center justify-between gap-1">
              <span class="truncate">{{ tpl.device }}</span>
              <span class="shrink-0 font-mono">{{ String(tpl.examFreq || '').split('·')[1] || '' }}</span>
            </div>
          </button>
        </div>

        <div v-if="activeTemplate" class="rc-card p-4 sm:p-6 space-y-4">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-slate-200 dark:border-white/10">
            <div class="min-w-0">
              <div class="flex items-center gap-2 flex-wrap">
                <h3 class="text-base font-extrabold text-slate-900 dark:text-white">{{ activeTemplate.title }}</h3>
                <span class="px-2 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[11px] font-bold">
                  {{ activeTemplate.examFreq }}
                </span>
              </div>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                适用设备：{{ activeTemplate.device }} · 每一行标明了「必须所在的视图」「简写」与「白话含义」
              </p>
            </div>
            <div class="flex items-center gap-2 flex-wrap text-xs shrink-0">
              <button
                type="button"
                @click="copyTemplateScript"
                class="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-white/15 text-slate-700 dark:text-slate-200 hover:border-indigo-400 font-semibold transition cursor-pointer"
              >
                复制整段脚本
              </button>
              <button
                type="button"
                @click="toggleClozeMode"
                :class="
                  vm.huaweiCliClozeMode
                    ? 'bg-amber-500 text-slate-950 font-extrabold'
                    : 'bg-indigo-600 text-white font-bold'
                "
                class="px-3.5 py-1.5 rounded-xl transition cursor-pointer"
              >
                {{ vm.huaweiCliClozeMode ? '切回逐行注释教学' : '开启考场挖空默写' }}
              </button>
              <button
                type="button"
                @click="vm.jumpFromCliToLab?.(activeTemplate.labId)"
                class="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition cursor-pointer"
              >
                去对应 VRP 终端实操 →
              </button>
            </div>
          </div>

          <div
            v-if="activeTemplate.whyFail"
            class="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-900 dark:text-amber-200 leading-relaxed"
          >
            <strong class="text-amber-700 dark:text-amber-300">为什么必须这么配？（不配 / 配错的后果）：</strong>
            <span>{{ activeTemplate.whyFail }}</span>
          </div>

          <div class="space-y-2">
            <div
              v-for="(line, lIdx) in activeTemplate.lines || []"
              :key="lIdx"
              class="p-3 rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-white/[0.025] grid grid-cols-1 lg:grid-cols-12 gap-2.5 items-center"
            >
              <div class="lg:col-span-2">
                <span class="inline-block px-2.5 py-1 rounded-md bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-emerald-300 font-mono text-xs sm:text-[13px] font-bold">
                  {{ line.view }}
                </span>
              </div>

              <div class="lg:col-span-5 font-mono text-[15px] sm:text-base leading-relaxed">
                <template v-if="vm.huaweiCliClozeMode && line.clozeAns">
                  <div class="space-y-1">
                    <div class="flex items-center gap-2">
                      <input
                        v-model="vm.huaweiCliClozeAnswers[vm.huaweiCliActiveIdx + '_' + lIdx]"
                        type="text"
                        autocomplete="off"
                        spellcheck="false"
                        :placeholder="'默写：' + line.clozeHint"
                        :class="
                          vm.huaweiCliClozeChecked
                            ? vm.isHuaweiCliBlankCorrect?.(vm.huaweiCliActiveIdx, lIdx, line.clozeAns)
                              ? '!border-emerald-500 !bg-emerald-500/15 !text-emerald-700 dark:!text-emerald-300 ring-1 ring-emerald-500/50'
                              : '!border-rose-500 !bg-rose-500/15 !text-rose-700 dark:!text-rose-300 ring-1 ring-rose-500/50'
                            : 'border-indigo-400/60 bg-white dark:bg-slate-900 text-slate-900 dark:text-white'
                        "
                        class="flex-1 min-w-0 px-3 py-1.5 rounded-lg border font-mono text-base sm:text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                      <span
                        v-if="vm.huaweiCliClozeChecked"
                        :class="
                          vm.isHuaweiCliBlankCorrect?.(vm.huaweiCliActiveIdx, lIdx, line.clozeAns)
                            ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                            : 'bg-rose-500/20 text-rose-700 dark:text-rose-300'
                        "
                        class="px-2 py-1 rounded text-[11px] font-bold shrink-0"
                      >
                        {{
                          vm.isHuaweiCliBlankCorrect?.(vm.huaweiCliActiveIdx, lIdx, line.clozeAns)
                            ? '✓ 正确'
                            : '✕ 有误'
                        }}
                      </span>
                    </div>
                    <div
                      v-if="
                        vm.huaweiCliClozeChecked &&
                        !vm.isHuaweiCliBlankCorrect?.(vm.huaweiCliActiveIdx, lIdx, line.clozeAns)
                      "
                      class="text-[11px] text-emerald-600 dark:text-emerald-400"
                    >
                      标准命令：<strong>{{ line.clozeAns }}</strong>
                    </div>
                  </div>
                </template>
                <template v-else>
                  <div class="flex items-start justify-between gap-2">
                    <div class="rk-cli-code font-bold break-all" v-html="safeHighlightCli(line.cmd)"></div>
                    <button
                      type="button"
                      @click="vm.copyCliText?.(line.cmd, '命令')"
                      title="复制该条命令"
                      class="px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-white/10 hover:bg-indigo-500/20 text-[10.5px] font-sans text-slate-600 dark:text-slate-300 shrink-0 cursor-pointer"
                    >
                      复制
                    </button>
                  </div>
                  <div v-if="line.alias" class="text-xs sm:text-[13px] text-slate-500 dark:text-slate-400 mt-1">
                    考场简写：{{ line.alias }}
                  </div>
                </template>
              </div>

              <div class="lg:col-span-5 text-[13px] sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed break-words">
                {{ line.note }}
              </div>
            </div>
          </div>

          <div v-if="vm.huaweiCliClozeMode" class="pt-2 flex items-center gap-2.5 flex-wrap text-xs">
            <button
              type="button"
              @click="vm.checkHuaweiCliCloze?.()"
              class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold cursor-pointer"
            >
              核对默写答案
            </button>
            <button
              type="button"
              @click="vm.resetHuaweiCliCloze?.()"
              class="px-4 py-2 rounded-xl border border-slate-300 dark:border-white/15 text-slate-700 dark:text-slate-200 font-semibold cursor-pointer"
            >
              清空重默
            </button>
          </div>
        </div>
      </div>

      <!-- 子页 2：VRP 视图层级导航树 -->
      <div v-if="vm.huaweiCliSubTab === 'views'" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div
          v-for="(vw, vIdx) in vm.huaweiCliViews || []"
          :key="vIdx"
          class="rc-card p-5 space-y-3 flex flex-col justify-between"
        >
          <div class="space-y-2.5">
            <div class="flex items-center justify-between gap-2">
              <span class="px-2.5 py-1 rounded-lg bg-slate-900 text-emerald-400 font-mono text-xs font-bold">
                {{ vw.prompt }}
              </span>
              <span class="text-[11px] font-mono text-slate-400">层级 {{ vIdx + 1 }}</span>
            </div>
            <h3 class="text-sm font-extrabold text-slate-900 dark:text-white">{{ vw.name }}</h3>
            <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{{ vw.desc }}</p>
            <div class="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] text-[11.5px] space-y-1">
              <div class="text-indigo-700 dark:text-indigo-300"><strong>进入：</strong>{{ vw.enter }}</div>
              <div class="text-slate-600 dark:text-slate-400"><strong>退出：</strong>{{ vw.exit }}</div>
            </div>
            <div class="space-y-1 pt-1">
              <div class="text-[11px] font-bold text-slate-500 dark:text-slate-400">该视图高频命令：</div>
              <div
                v-for="(c, cIdx) in vw.cmds || []"
                :key="cIdx"
                class="px-2.5 py-1 rounded bg-indigo-500/8 dark:bg-white/[0.04] font-mono text-[11.5px] text-slate-800 dark:text-sky-200 break-all"
              >
                {{ c }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 子页 3：12 大 display 排错命令 & 高频坑点对照 -->
      <div v-if="vm.huaweiCliSubTab === 'cheatsheet'" class="space-y-4">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div class="rc-card p-5 space-y-2.5">
            <h3 class="text-sm font-extrabold text-slate-900 dark:text-white">
              高频坑点一：什么时候用「反掩码」vs「正掩码」？
            </h3>
            <div class="space-y-1.5 text-xs leading-relaxed">
              <div class="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-200">
                <strong>必须用反掩码（Wildcard = 255.255.255.255 - 正掩码）：</strong><br />
                1. OSPF 宣告：<code>network 192.168.10.0 0.0.0.255</code><br />
                2. ACL 规则：<code>rule 5 permit source 192.168.10.0 0.0.0.255</code>
              </div>
              <div class="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-900 dark:text-emerald-200">
                <strong>必须用正掩码（或 /前缀长度）：</strong><br />
                1. 接口 IP / 静态路由 / BGP network / OSPF 路由汇总 <code>abr-summary</code> / DHCP 地址池
                <code>network ... mask ...</code>
              </div>
            </div>
          </div>

          <div class="rc-card p-5 space-y-2.5">
            <h3 class="text-sm font-extrabold text-slate-900 dark:text-white">
              高频坑点二：Access / Trunk / Hybrid 端口差异
            </h3>
            <div class="space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
              <div class="p-2 rounded-lg bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08]">
                <strong>Access（接 PC）：</strong>只属 1 个 VLAN；收无标签帧打 PVID，发帧剥离标签。
              </div>
              <div class="p-2 rounded-lg bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08]">
                <strong>Trunk（交换机互联）：</strong>允许多个 VLAN 带标签通过；仅等于 PVID（默认 VLAN 1）的帧剥标签发送。
              </div>
              <div class="p-2 rounded-lg bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08]">
                <strong>Hybrid（华为默认模式）：</strong>既能接 PC 也能连交换机，可手工指定哪些 VLAN 带标签（tagged）、哪些剥标签（untagged）。
              </div>
            </div>
          </div>
        </div>

        <div class="rc-card p-5 space-y-3">
          <h3 class="text-sm font-extrabold text-slate-900 dark:text-white">
            软考下午排错 12 大黄金 display 命令速查表
          </h3>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs min-w-[560px]">
              <thead>
                <tr class="border-b border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400">
                  <th class="py-2 pr-3">完整命令</th>
                  <th class="py-2 pr-3">考场简写</th>
                  <th class="py-2 pr-3">排查用途</th>
                  <th class="py-2">输出重点盯防字段</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-200/70 dark:divide-white/[0.06]">
                <tr v-for="(dc, dIdx) in vm.huaweiCliDisplayCmds || []" :key="dIdx">
                  <td class="py-2.5 pr-3 font-mono font-bold text-indigo-700 dark:text-sky-300 whitespace-nowrap">
                    {{ dc.cmd }}
                  </td>
                  <td class="py-2.5 pr-3 font-mono text-emerald-700 dark:text-emerald-300 whitespace-nowrap">
                    {{ dc.alias }}
                  </td>
                  <td class="py-2.5 pr-3 text-slate-700 dark:text-slate-200">{{ dc.scene }}</td>
                  <td class="py-2.5 text-slate-600 dark:text-slate-300">{{ dc.focus }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.huawei-cli-view {
  overflow-x: clip;
}
</style>
