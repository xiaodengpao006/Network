<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { Binary, Calculator, Loader2, Network } from 'lucide-vue-next';
import { ApiError, api } from '@/api/client';
import type { NumberBaseResult, SubnetCalcResult } from '@/types/api';

const ipInput = ref('192.168.10.138');
const prefixInput = ref(27);
const subnetLoading = ref(false);
const subnetError = ref('');
const subnetResult = ref<SubnetCalcResult | null>(null);

const decimalInput = ref(192);
const radixLoading = ref(false);
const radixError = ref('');
const radixResult = ref<NumberBaseResult | null>(null);

async function calcSubnet() {
  subnetLoading.value = true;
  subnetError.value = '';
  try {
    subnetResult.value = await api.post<SubnetCalcResult>('/tools/subnet-calc', {
      ip: ipInput.value.trim(),
      prefix: Number(prefixInput.value),
    });
  } catch (err) {
    subnetError.value = err instanceof ApiError ? err.message : '子网计算失败';
  } finally {
    subnetLoading.value = false;
  }
}

async function calcRadix() {
  radixLoading.value = true;
  radixError.value = '';
  try {
    radixResult.value = await api.post<NumberBaseResult>('/tools/radix-calc', {
      decimal: Number(decimalInput.value),
    });
  } catch (err) {
    radixError.value = err instanceof ApiError ? err.message : '进制转换失败（请输入 0~255）';
  } finally {
    radixLoading.value = false;
  }
}

onMounted(() => {
  void calcSubnet();
  void calcRadix();
});
</script>

<template>
  <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
    <!-- 子网掩码 / CIDR 划分计算器 -->
    <section class="lg:col-span-7 rounded-2xl p-5 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80 space-y-4">
      <div class="flex items-center gap-2">
        <Network class="w-5 h-5 text-indigo-500" />
        <h1 class="text-base font-bold">IPv4 子网划分与心算推导器</h1>
      </div>

      <form @submit.prevent="calcSubnet" class="flex flex-wrap items-center gap-2.5">
        <input
          v-model="ipInput"
          type="text"
          placeholder="例如 192.168.10.138"
          class="flex-1 min-w-[170px] px-3.5 py-2 rounded-xl font-mono text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
        />
        <div class="flex items-center gap-1.5">
          <span class="font-mono text-sm text-slate-400">/</span>
          <input
            v-model.number="prefixInput"
            type="number"
            min="1"
            max="32"
            class="w-20 px-3 py-2 rounded-xl font-mono text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
          />
        </div>
        <button
          type="submit"
          :disabled="subnetLoading"
          class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium"
        >
          <Loader2 v-if="subnetLoading" class="w-4 h-4 animate-spin" />
          <Calculator v-else class="w-4 h-4" />
          <span>立即计算</span>
        </button>
      </form>

      <p v-if="subnetError" class="text-xs text-rose-500 bg-rose-500/10 px-3 py-2 rounded-xl">{{ subnetError }}</p>

      <div v-if="subnetResult" class="space-y-3">
        <div class="grid grid-cols-2 gap-2.5 text-xs">
          <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800">
            <div class="text-slate-400">子网掩码</div>
            <div class="font-mono font-bold text-sm mt-1">{{ subnetResult.mask }}</div>
          </div>
          <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800">
            <div class="text-slate-400">步长块大小 (Block Size)</div>
            <div class="font-mono font-bold text-sm mt-1 text-indigo-600 dark:text-indigo-400">{{ subnetResult.block_size }}</div>
          </div>
          <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800">
            <div class="text-slate-400">网络地址</div>
            <div class="font-mono font-bold text-sm mt-1 text-emerald-600 dark:text-emerald-400">{{ subnetResult.network_address }}</div>
          </div>
          <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800">
            <div class="text-slate-400">广播地址</div>
            <div class="font-mono font-bold text-sm mt-1 text-rose-500">{{ subnetResult.broadcast_address }}</div>
          </div>
          <div class="col-span-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800 flex flex-wrap justify-between gap-2">
            <div>
              <div class="text-slate-400">可用主机范围</div>
              <div class="font-mono font-bold text-sm mt-1">
                {{ subnetResult.first_usable_host }} ~ {{ subnetResult.last_usable_host }}
              </div>
            </div>
            <div class="text-right">
              <div class="text-slate-400">可用主机数 / 总数</div>
              <div class="font-mono font-bold text-sm mt-1">
                {{ subnetResult.usable_hosts }} / {{ subnetResult.total_hosts }}
              </div>
            </div>
          </div>
        </div>

        <div
          v-if="subnetResult.step_by_step_tips?.length"
          class="rounded-xl p-4 bg-[#0f1420] text-[#dce4f0] border border-slate-700/60 text-xs space-y-1.5 leading-relaxed"
        >
          <div class="text-sky-300 font-semibold mb-1">考场手算口诀推导</div>
          <div v-for="(tip, idx) in subnetResult.step_by_step_tips" :key="idx">{{ tip }}</div>
        </div>
      </div>
    </section>

    <!-- 8421 进制转换器 -->
    <section class="lg:col-span-5 rounded-2xl p-5 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80 space-y-4 h-fit">
      <div class="flex items-center gap-2">
        <Binary class="w-5 h-5 text-sky-500" />
        <h2 class="text-base font-bold">8421 单字节进制转换 (0~255)</h2>
      </div>

      <form @submit.prevent="calcRadix" class="flex items-center gap-2.5">
        <input
          v-model.number="decimalInput"
          type="number"
          min="0"
          max="255"
          class="flex-1 px-3.5 py-2 rounded-xl font-mono text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
        />
        <button
          type="submit"
          :disabled="radixLoading"
          class="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-medium"
        >
          转换
        </button>
      </form>

      <p v-if="radixError" class="text-xs text-rose-500 bg-rose-500/10 px-3 py-2 rounded-xl">{{ radixError }}</p>

      <div v-if="radixResult" class="space-y-3">
        <div class="grid grid-cols-2 gap-2.5 text-xs">
          <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800">
            <div class="text-slate-400">8 位二进制</div>
            <div class="font-mono font-bold text-base mt-1 text-emerald-600 dark:text-emerald-400">{{ radixResult.binary }}</div>
          </div>
          <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800">
            <div class="text-slate-400">十六进制</div>
            <div class="font-mono font-bold text-base mt-1 text-indigo-600 dark:text-indigo-400">{{ radixResult.hex }}</div>
          </div>
        </div>

        <div class="grid grid-cols-8 gap-1 text-center font-mono">
          <div
            v-for="bit in radixResult.breakdown_8421"
            :key="bit.bit_value"
            class="p-1.5 rounded-lg border text-[11px]"
            :class="
              bit.is_set
                ? 'border-indigo-500 bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 font-bold'
                : 'border-slate-200 dark:border-slate-800 text-slate-400'
            "
          >
            <div>{{ bit.bit_value }}</div>
            <div class="mt-0.5 text-xs">{{ bit.is_set ? 1 : 0 }}</div>
          </div>
        </div>

        <p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{{ radixResult.explanation }}</p>
      </div>
    </section>
  </div>
</template>
