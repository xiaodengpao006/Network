<script setup lang="ts">
import { Shield, Lock, Zap, CircleX, FlaskConical, Snowflake } from 'lucide-vue-next';

defineProps<{
  vm: Record<string, any>;
}>();
</script>

<template>
  <div class="sec-crypto-view w-full px-3 sm:px-6 pt-4 sm:pt-5">
    <div class="max-w-[1360px] mx-auto space-y-6 pb-20 md:pb-8">
      <div class="rc-hero p-5 sm:p-6 text-slate-900 dark:text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span class="px-2.5 py-0.5 rounded-full bg-emerald-500/15 dark:bg-emerald-500/20 border border-emerald-500/35 dark:border-emerald-400/30 text-xs font-bold text-emerald-700 dark:text-emerald-200 inline-flex items-center gap-1">
            <Shield class="w-3.5 h-3.5" />
            <span>信息安全专属工具</span>
          </span>
          <h2 class="text-lg sm:text-xl font-bold mt-2 text-slate-900 dark:text-white">密码学手算推导与编码哈希演练台</h2>
          <p class="text-xs text-slate-600 dark:text-slate-300 mt-1">
            攻克信安上午必考 RSA 公私钥推导、模幂运算、凯撒移位、Base64/Hex 转换与 SHA-256 摘要校验。
          </p>
        </div>
        <button
          type="button"
          @click="vm.currentTab = 'sec-lab'"
          class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 !text-white text-xs font-bold transition shrink-0 cursor-pointer self-start sm:self-auto"
        >
          切换安全攻防实验台 →
        </button>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <!-- RSA 手算推导器 -->
        <div class="rc-card p-5 space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-slate-900 dark:text-zinc-100 inline-flex items-center gap-1.5">
              <Lock class="w-4 h-4 text-indigo-500" />
              <span>RSA 小数值手算推导器</span>
            </h3>
            <span class="text-xs text-slate-400 font-mono">c = m^e mod n</span>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            <div>
              <label class="block text-slate-500 dark:text-zinc-400 mb-1">素数 p</label>
              <input
                v-model.number="vm.rsaP"
                type="number"
                class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono text-base sm:text-xs"
              />
            </div>
            <div>
              <label class="block text-slate-500 dark:text-zinc-400 mb-1">素数 q</label>
              <input
                v-model.number="vm.rsaQ"
                type="number"
                class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono text-base sm:text-xs"
              />
            </div>
            <div>
              <label class="block text-slate-500 dark:text-zinc-400 mb-1">公钥指数 e</label>
              <input
                v-model.number="vm.rsaE"
                type="number"
                class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono text-base sm:text-xs"
              />
            </div>
            <div>
              <label class="block text-slate-500 dark:text-zinc-400 mb-1">明文 m</label>
              <input
                v-model.number="vm.rsaM"
                type="number"
                class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono text-base sm:text-xs"
              />
            </div>
          </div>
          <button
            type="button"
            @click="vm.computeRSA?.()"
            class="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Zap class="w-3.5 h-3.5" />
            <span>推导公私钥与加解密过程</span>
          </button>
          <div
            v-if="vm.rsaResult"
            class="p-3.5 rounded-xl obsidian-surface text-emerald-300 font-mono text-xs space-y-1.5 border border-white/10 break-words"
          >
            <div v-if="vm.rsaResult.error" class="text-rose-400 inline-flex items-center gap-1">
              <CircleX class="w-3.5 h-3.5 shrink-0" />
              <span>{{ vm.rsaResult.error }}</span>
            </div>
            <template v-else>
              <div>1. 模数 n = p × q = <strong>{{ vm.rsaResult.n }}</strong></div>
              <div>2. 欧拉函数 φ(n) = (p-1)(q-1) = <strong>{{ vm.rsaResult.phi }}</strong></div>
              <div>3. 私钥 d (满足 e×d ≡ 1 mod φ(n)) = <strong class="text-amber-300">{{ vm.rsaResult.d }}</strong></div>
              <div>4. 加密密文 c = {{ vm.rsaM }}^{{ vm.rsaE }} mod {{ vm.rsaResult.n }} = <strong class="text-sky-300">{{ vm.rsaResult.cipher }}</strong></div>
              <div>5. 解密还原 m' = {{ vm.rsaResult.cipher }}^{{ vm.rsaResult.d }} mod {{ vm.rsaResult.n }} = <strong class="text-emerald-400">{{ vm.rsaResult.plain }}</strong></div>
            </template>
          </div>
        </div>

        <!-- 编码、古典密码与哈希计算 -->
        <div class="rc-card p-5 space-y-4">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <h3 class="text-sm font-bold text-slate-900 dark:text-zinc-100 inline-flex items-center gap-1.5">
              <FlaskConical class="w-4 h-4 text-emerald-500" />
              <span>编码、古典密码与 SHA-256 演练</span>
            </h3>
            <div class="flex items-center gap-1.5 text-xs">
              <span class="text-slate-400">凯撒偏移:</span>
              <input
                v-model.number="vm.caesarShift"
                type="number"
                min="1"
                max="25"
                class="w-14 px-1.5 py-0.5 rounded border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono text-center text-base sm:text-xs"
              />
            </div>
          </div>
          <textarea
            v-model="vm.cryptoInput"
            rows="3"
            placeholder="输入待编码或加密的文本，如：Hello InfoSec"
            class="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono text-base sm:text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
          ></textarea>
          <div class="flex flex-wrap gap-2 text-xs">
            <button type="button" @click="vm.runCryptoTool?.('b64_enc')" class="px-2.5 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 font-bold cursor-pointer">Base64 编码</button>
            <button type="button" @click="vm.runCryptoTool?.('b64_dec')" class="px-2.5 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 font-bold cursor-pointer">Base64 解码</button>
            <button type="button" @click="vm.runCryptoTool?.('hex_enc')" class="px-2.5 py-1.5 rounded-lg bg-sky-500/15 text-sky-600 dark:text-sky-300 font-bold cursor-pointer">转 Hex</button>
            <button type="button" @click="vm.runCryptoTool?.('caesar_enc')" class="px-2.5 py-1.5 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-300 font-bold cursor-pointer">凯撒加密</button>
            <button type="button" @click="vm.runCryptoTool?.('caesar_dec')" class="px-2.5 py-1.5 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-300 font-bold cursor-pointer">凯撒解密</button>
            <button type="button" @click="vm.runCryptoTool?.('sha256')" class="px-2.5 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 font-bold cursor-pointer">SHA-256 摘要</button>
          </div>
          <div
            v-if="vm.cryptoResult"
            class="p-3 rounded-xl obsidian-surface text-sky-300 font-mono text-xs break-all border border-white/10 select-all"
          >
            {{ vm.cryptoResult }}
          </div>
        </div>
      </div>

      <!-- 哈希雪崩效应实时对比 -->
      <div class="rc-card p-5 space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 class="text-sm font-bold text-slate-900 dark:text-zinc-100 inline-flex items-center gap-1.5">
              <Snowflake class="w-4 h-4 text-sky-500" />
              <span>SHA-256 哈希“雪崩效应”实时对比</span>
            </h3>
            <p class="text-xs text-slate-400 mt-0.5">
              只改 1 个字符，观察 64 位十六进制摘要有多少位发生剧烈翻转（防篡改原理）
            </p>
          </div>
          <span
            v-if="vm.avalancheResult"
            class="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold shrink-0 self-start sm:self-auto"
          >
            十六进制变化 {{ vm.avalancheResult.diffHex }} / 64 位 ({{ vm.avalancheResult.diffPct }}%)
          </span>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div>
            <label class="text-slate-400 block mb-1">原文 A</label>
            <input
              v-model="vm.avalancheA"
              @input="vm.computeAvalanche?.()"
              type="text"
              class="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono text-base sm:text-xs"
            />
          </div>
          <div>
            <label class="text-slate-400 block mb-1">微调原文 B（默认仅改最后 1 字母）</label>
            <input
              v-model="vm.avalancheB"
              @input="vm.computeAvalanche?.()"
              type="text"
              class="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono text-base sm:text-xs"
            />
          </div>
        </div>
        <div
          v-if="vm.avalancheResult"
          class="p-3.5 rounded-xl obsidian-surface border border-white/10 font-mono text-xs space-y-2 break-all"
        >
          <div>
            <span class="text-slate-400">SHA256(A): </span>
            <span class="text-sky-300">{{ vm.avalancheResult.hashA }}</span>
          </div>
          <div>
            <span class="text-slate-400">SHA256(B): </span>
            <span
              v-for="(ch, ci) in vm.avalancheResult.hashBChars || []"
              :key="ci"
              :class="ch.diff ? 'text-rose-400 font-bold bg-rose-500/20 px-[1px] rounded' : 'text-emerald-400'"
            >
              {{ ch.c }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.sec-crypto-view {
  overflow-x: clip;
}
</style>
