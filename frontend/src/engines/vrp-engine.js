/* 峰的练习系统 - 华为 VRP 17 大高频实操与现场排错 CLI 仿真引擎 */
(function (global) {
  global.RKQuiz = global.RKQuiz || {};

  global.RKQuiz.createVrpLabEngine = function createVrpLabEngine(deps) {
    const {
      computed, nextTick, api,
      labs, activeLabId, showLabSolution, labTerminalLines, labCommandInput,
      labCommandHistory, labHistoryIndex, terminalScreenRef, labCheckResults,
      currentDeviceHostname, currentDeviceMode, currentSubViewParam, deviceConfig,
      markDailyLabDone, scopedKey, onLabProgressSaved
    } = deps;

    const LAB_PROGRESS_STORAGE_KEY = 'rk_lab_progress_v1';
    let sessionPassedCps = new Set();

    function saveLabProgress() {
      try {
        if (typeof localStorage !== 'undefined') {
          const storageKey = typeof scopedKey === 'function' ? scopedKey(LAB_PROGRESS_STORAGE_KEY) : LAB_PROGRESS_STORAGE_KEY;
          localStorage.setItem(storageKey, JSON.stringify(labCheckResults));
        }
        if (typeof onLabProgressSaved === 'function') {
          onLabProgressSaved(labCheckResults);
        }
      } catch (e) {}
    }

    const quickCmdButtons = [
      { label: 'sys', cmd: 'system-view' },
      { label: 'quit', cmd: 'quit' },
      { label: 'return', cmd: 'return' },
      { label: 'dis cur', cmd: 'display current-configuration' },
      { label: 'dis ospf peer', cmd: 'display ospf peer' },
      { label: 'dis ip route', cmd: 'display ip routing-table' },
      { label: 'dis vlan', cmd: 'display vlan' },
      { label: 'dis ip int b', cmd: 'display ip interface brief' },
      { label: 'dis vrrp', cmd: 'display vrrp' },
      { label: 'dis ipv6', cmd: 'display ipv6 interface brief' },
      { label: 'save', cmd: 'save' },
      { label: '? 帮助', cmd: '?' }
    ];

    const activeLab = computed(() => {
      return labs.value.find(l => l.id === activeLabId.value || l.ID === activeLabId.value) || labs.value[0] || {};
    });

    const completedCheckpointCount = computed(() => {
      const curMap = labCheckResults[activeLabId.value] || {};
      const cps = activeLab.value.checkpoints || [];
      return cps.filter(cp => !!curMap[cp.id]).length;
    });

    const labScore = computed(() => {
      const cps = activeLab.value.checkpoints || [];
      if (!cps.length) return 0;
      return Math.round((completedCheckpointCount.value / cps.length) * 100);
    });

    const vrpLabPassedCount = computed(() => {
      return (labs.value || []).filter(lab => {
        const cps = lab.checkpoints || [];
        if (!cps.length) return false;
        const curMap = labCheckResults[lab.id] || {};
        return cps.every(cp => !!curMap[cp.id]);
      }).length;
    });

    const currentPrompt = computed(() => {
      const host = currentDeviceHostname.value;
      const mode = currentDeviceMode.value;
      const param = currentSubViewParam.value;
      if (mode === 'user') return `<${host}>`;
      if (mode === 'system') return `[${host}]`;
      if (mode === 'interface') return `[${host}-${param}]`;
      if (mode === 'subif') return `[${host}-${param}]`;
      if (mode === 'eth-trunk') return `[${host}-Eth-Trunk${param}]`;
      if (mode === 'vlanif') return `[${host}-Vlanif${param}]`;
      if (mode === 'ospf') return `[${host}-ospf-${param}]`;
      if (mode === 'ospf-area') return `[${host}-ospf-${deviceConfig.ospf.processId || 1}-area-${param}]`;
      if (mode === 'ospfv3') return `[${host}-ospfv3-${param}]`;
      if (mode === 'acl') return `[${host}-acl-basic-${param}]`;
      if (mode === 'pool') return `[${host}-ip-pool-${param}]`;
      if (mode === 'bfd') return `[${host}-bfd]`;
      if (mode === 'bgp') return `[${host}-bgp]`;
      if (mode === 'fw-zone') return `[${host}-zone-${param}]`;
      if (mode === 'sec-policy') return `[${host}-policy-security]`;
      if (mode === 'sec-rule') return `[${host}-policy-security-rule-${param}]`;
      return `[${host}]`;
    });

    function isCpDone(cpId) {
      const curMap = labCheckResults[activeLabId.value] || {};
      return !!curMap[cpId];
    }

    function getLabCompletedCount(labId) {
      const curMap = labCheckResults[labId] || {};
      return Object.values(curMap).filter(Boolean).length;
    }

    let inflightLabsPromise = null;
    async function loadLabs() {
      if (inflightLabsPromise) return inflightLabsPromise;
      inflightLabsPromise = (async () => {
        try {
          const res = await api('/labs');
          if (res && res.scenarios && res.scenarios.length > 0) {
            labs.value = res.scenarios;
            initLabDevice();
            return;
          }
        } catch (e) {
          console.error('load labs error:', e);
        } finally {
          inflightLabsPromise = null;
        }
      })();
      return inflightLabsPromise;
    }

    function switchLab(labId) {
      activeLabId.value = labId;
      showLabSolution.value = false;
      initLabDevice();
    }

    function makeDefaultInterface(extra) {
      return Object.assign({
        linkType: '',
        defaultVlan: null,
        trunkAllowPass: [],
        ip: '',
        natOutbound: null,
        ethTrunk: null,
        stpEdgedPort: false,
        vrrpVrid: null,
        vrrpVip: '',
        vrrpPri: 100,
        vrrpTrackIf: '',
        vrrpTrackReduced: 0,
        ipv6Enabled: false,
        ipv6Addr: '',
        raHalt: true,
        ospfv3Process: null,
        ospfv3Area: '',
        dhcpSnoopingTrusted: false,
        portIsolate: false,
        arpCheckUserBind: false,
        dhcpSelect: '',
        dhcpRelayServer: ''
      }, extra || {});
    }

    function initLabDevice() {
      const target = activeLab.value;
      const totalLabs = (labs.value && labs.value.length) ? labs.value.length : 17;
      sessionPassedCps = new Set();
      currentDeviceHostname.value = target.device_name || 'Switch-A';
      currentDeviceMode.value = 'user';
      currentSubViewParam.value = '';
      deviceConfig.vlans = new Set([1]);
      deviceConfig.interfaces = {
        'Ethernet0/0/1': makeDefaultInterface(),
        'Ethernet0/0/2': makeDefaultInterface(),
        'GigabitEthernet0/0/1': makeDefaultInterface(),
        'GigabitEthernet0/0/2': makeDefaultInterface(),
        'GigabitEthernet1/0/1': makeDefaultInterface({ ip: '192.168.10.1 24' }),
        'GigabitEthernet1/0/2': makeDefaultInterface({ ip: '202.100.1.1 24' }),
        'Vlanif10': makeDefaultInterface(),
        'Vlanif20': makeDefaultInterface()
      };
      deviceConfig.subInterfaces = {};
      deviceConfig.ethTrunks = {};
      deviceConfig.stp = { mode: 'stp', roots: {}, bpduProtection: false };
      deviceConfig.ospf = { processId: null, routerId: '', areas: {}, areaOptions: {}, imports: [] };
      deviceConfig.ipv6 = { enabled: false };
      deviceConfig.ospfv3 = { processId: null, routerId: '' };
      deviceConfig.l2sec = { dhcpSnooping: false, daiEnabled: false };
      deviceConfig.acl = {};
      deviceConfig.dhcp = { enabled: false, pools: {} };
      deviceConfig.staticRoutes = [];
      deviceConfig.bfd = { enabled: false };
      deviceConfig.bgp = { asNumber: null, routerId: '', peers: {}, imports: [] };
      deviceConfig.firewall = { zones: { trust: [], untrust: [], dmz: [], local: [] }, rules: {}, natServers: [] };
      deviceConfig.tshootDisplayed = false;

      labCommandInput.value = '';
      labCommandHistory.value = [];
      labHistoryIndex.value = -1;

      labTerminalLines.value = [
        { type: 'info', text: '******************************************************************' },
        { type: 'info', text: '*  Huawei Versatile Routing Platform (VRP) Software (V500R002)   *' },
        { type: 'info', text: `*  当前设备: ${currentDeviceHostname.value} | 软考网工 ${totalLabs} 大实战与排错仿真终端          *` },
        { type: 'info', text: '******************************************************************' },
        { type: 'info', text: '输入 "system-view" (或 sys) 进入系统视图；支持 dis/p l a/p d v/ping/save/undo/?/Tab 补全' }
      ];

      // 实验十三：现场排错实战 — 预置 3 处真实生产错误配置，要求先 display 诊断再 undo/补全修复
      if (target && (target.id === 'lab-tshoot-ospf-vlan' || target.ID === 'lab-tshoot-ospf-vlan')) {
        deviceConfig.vlans = new Set([1, 10, 20]);
        deviceConfig.interfaces['GigabitEthernet0/0/1'] = makeDefaultInterface({ linkType: 'trunk', trunkAllowPass: [10] });
        deviceConfig.ospf = {
          processId: 1,
          routerId: '1.1.1.1',
          areas: { '0': [{ network: '192.168.10.0', wildcard: '255.255.255.0' }] },
          areaOptions: {},
          imports: []
        };
        deviceConfig.subInterfaces['GigabitEthernet0/0/1.10'] = { vid: 10, ip: '192.168.10.1 24', arpBroadcast: false };
        labTerminalLines.value.push({
          type: 'error',
          text: '[WARN] [故障工单告警] 本设备已预置 3 处错误配置！请先执行 display current-configuration / display ospf peer / ping 192.168.10.2 定位故障，再使用 undo 与修复命令排障！'
        });
      }
    }

    function clearTerminal() {
      labTerminalLines.value = [];
    }

    function resetLabDevice() {
      if (confirm('确认重置当前设备的运行配置与本关打分记录吗？')) {
        initLabDevice();
        if (labCheckResults[activeLabId.value]) {
          labCheckResults[activeLabId.value] = {};
          saveLabProgress();
        }
      }
    }

    function scrollTerminalBottom() {
      nextTick(() => {
        if (terminalScreenRef.value) {
          terminalScreenRef.value.scrollTop = terminalScreenRef.value.scrollHeight;
        }
      });
    }

    function handleLabHistoryUp() {
      if (!labCommandHistory.value.length) return;
      if (labHistoryIndex.value === -1) {
        labHistoryIndex.value = labCommandHistory.value.length - 1;
      } else if (labHistoryIndex.value > 0) {
        labHistoryIndex.value--;
      }
      labCommandInput.value = labCommandHistory.value[labHistoryIndex.value] || '';
    }

    function handleLabHistoryDown() {
      if (labHistoryIndex.value === -1) return;
      if (labHistoryIndex.value < labCommandHistory.value.length - 1) {
        labHistoryIndex.value++;
        labCommandInput.value = labCommandHistory.value[labHistoryIndex.value];
      } else {
        labHistoryIndex.value = -1;
        labCommandInput.value = '';
      }
    }

    function handleLabTabComplete() {
      const raw = labCommandInput.value || '';
      const vrpDict = [
        'system-view', 'sysname', 'save', 'ping', 'vlan', 'vlan batch', 'interface', 'interface Eth-Trunk',
        'interface GigabitEthernet 0/0/', 'interface Ethernet 0/0/', 'interface Vlanif', 'interface LoopBack 0',
        'mode lacp-static', 'eth-trunk', 'port link-type access', 'port link-type trunk', 'port link-type hybrid',
        'port default vlan', 'port trunk allow-pass vlan', 'port trunk pvid vlan',
        'stp mode mstp', 'stp instance 1 root primary', 'stp edged-port enable', 'stp bpdu-protection',
        'dot1q termination vid', 'arp broadcast enable', 'ip address', 'ip route-static', 'bfd',
        'ipv6', 'ipv6 enable', 'ipv6 address', 'undo ipv6 nd ra halt', 'ospfv3 1', 'ospfv3 1 area 0',
        'dhcp enable', 'dhcp snooping enable', 'dhcp snooping trusted', 'port-isolate enable',
        'arp anti-attack check user-bind enable', 'dhcp select global', 'dhcp select relay', 'dhcp relay server-ip',
        'ospf', 'router-id', 'area', 'network', 'undo network', 'nssa', 'stub', 'abr-summary', 'import-route static',
        'undo port trunk allow-pass vlan',
        'bgp', 'peer', 'import-route ospf', 'acl', 'rule permit source', 'nat outbound',
        'firewall zone trust', 'firewall zone untrust', 'add interface GigabitEthernet 1/0/',
        'security-policy', 'rule name', 'source-zone', 'destination-zone', 'action permit', 'nat server protocol tcp global',
        'vrrp vrid', 'virtual-ip', 'priority', 'track interface GigabitEthernet 0/0/2 reduced 30',
        'ip pool', 'gateway-list', 'dns-list', 'excluded-ip-address',
        'display current-configuration', 'display ip interface brief', 'display ip routing-table',
        'display vlan', 'display ospf peer', 'display ospfv3', 'display ipv6 interface brief',
        'display bgp peer', 'display eth-trunk', 'display stp brief', 'display vrrp',
        'display ip pool', 'display dhcp snooping', 'display port-isolate', 'display acl all',
        'display nat outbound', 'display bfd session all', 'display firewall zone', 'display security-policy all',
        'undo shutdown', 'quit', 'return'
      ];
      const trimmed = raw.trimStart();
      if (!trimmed) return;
      const lower = trimmed.toLowerCase();
      const matches = vrpDict.filter(cmd => cmd.toLowerCase().startsWith(lower));
      if (matches.length === 1) {
        labCommandInput.value = matches[0] + (matches[0].endsWith('/') ? '' : ' ');
      } else if (matches.length > 1) {
        let prefix = matches[0];
        for (const m of matches.slice(1)) {
          while (!m.toLowerCase().startsWith(prefix.toLowerCase()) && prefix.length > 0) {
            prefix = prefix.slice(0, -1);
          }
        }
        if (prefix.length > trimmed.length) {
          labCommandInput.value = prefix;
        }
        labTerminalLines.value.push({ type: 'info', text: 'Tab 候选: ' + matches.slice(0, 8).join('  |  ') });
        scrollTerminalBottom();
      }
    }

    function runQuickCommand(cmd) {
      labCommandInput.value = cmd;
      handleLabCommandSubmit();
    }

    function handleLabCommandSubmit() {
      const raw = labCommandInput.value;
      const cmd = raw.trim();
      labCommandInput.value = '';
      labHistoryIndex.value = -1;
      if (!cmd) return;
      markDailyLabDone();

      labCommandHistory.value.push(cmd);
      labTerminalLines.value.push({
        type: 'cmd',
        prompt: currentPrompt.value,
        text: cmd
      });

      executeVrpCommand(cmd);
      evaluateLabCheckpoints();
      scrollTerminalBottom();
    }

    function normalizeIfName(rawStr) {
      const s = String(rawStr || '').replace(/\s+/g, '').toLowerCase();
      let m = s.match(/^(?:gigabitethernet|ge|g)(\d+\/\d+\/\d+)\.(\d+)$/);
      if (m) return { type: 'subif', name: `GigabitEthernet${m[1]}.${m[2]}` };
      m = s.match(/^(?:gigabitethernet|ge|g)(\d+\/\d+\/\d+)$/);
      if (m) return { type: 'interface', name: `GigabitEthernet${m[1]}` };
      m = s.match(/^(?:ethernet|eth|e)(\d+\/\d+\/\d+)$/);
      if (m) return { type: 'interface', name: `Ethernet${m[1]}` };
      m = s.match(/^eth-trunk(\d+)$/);
      if (m) return { type: 'eth-trunk', id: m[1], name: `Eth-Trunk${m[1]}` };
      m = s.match(/^vlanif(\d+)$/);
      if (m) return { type: 'vlanif', id: m[1], name: `Vlanif${m[1]}` };
      m = s.match(/^(?:loopback|lo)(\d+)$/);
      if (m) return { type: 'interface', name: `LoopBack${m[1]}` };
      return null;
    }

    function parseVlanTokens(tokens) {
      const result = [];
      for (let i = 0; i < tokens.length; i++) {
        const tok = String(tokens[i] || '').toLowerCase();
        if (tok === 'all') {
          const allVids = new Set([10, 20, ...Array.from(deviceConfig.vlans || [])]);
          allVids.forEach(v => { if (v > 0 && !result.includes(v)) result.push(v); });
          continue;
        }
        const v1 = parseInt(tok, 10);
        if (isNaN(v1)) continue;
        if (tokens[i + 1] && String(tokens[i + 1]).toLowerCase() === 'to' && tokens[i + 2]) {
          const v2 = parseInt(tokens[i + 2], 10);
          if (!isNaN(v2) && v2 >= v1) {
            const end = Math.min(v2, v1 + 256, 4094);
            for (let v = v1; v <= end; v++) {
              if (!result.includes(v)) result.push(v);
            }
            i += 2;
            continue;
          }
        }
        if (!result.includes(v1)) result.push(v1);
      }
      return result;
    }

    function expandVrpShorthand(rawCmd) {
      let c = String(rawCmd || '').trim().replace(/\s+/g, ' ');
      let prefix = '';
      if (/^undo\s+/i.test(c)) {
        prefix = 'undo ';
        c = c.replace(/^undo\s+/i, '');
      }
      if (/^p\s+l\s+a$/i.test(c)) return prefix + 'port link-type access';
      if (/^p\s+l\s+t$/i.test(c)) return prefix + 'port link-type trunk';
      if (/^p\s+l\s+h$/i.test(c)) return prefix + 'port link-type hybrid';
      if (/^p\s+d\s+v(\s+.*)?$/i.test(c)) return prefix + c.replace(/^p\s+d\s+v/i, 'port default vlan');
      if (/^p\s+t\s+a\s+v(\s+.*)?$/i.test(c)) return prefix + c.replace(/^p\s+t\s+a\s+v/i, 'port trunk allow-pass vlan');
      if (/^ip\s+add(\s+.*)?$/i.test(c)) return prefix + c.replace(/^ip\s+add/i, 'ip address');
      if (/^ip\s+addr(\s+.*)?$/i.test(c)) return prefix + c.replace(/^ip\s+addr/i, 'ip address');
      if (/^ip\s+r(\s+.*)?$/i.test(c)) return prefix + c.replace(/^ip\s+r/i, 'ip route-static');
      return prefix + c;
    }

    function ensureAreaOption(areaId) {
      if (!deviceConfig.ospf.areaOptions) deviceConfig.ospf.areaOptions = {};
      if (!deviceConfig.ospf.areaOptions[areaId]) {
        deviceConfig.ospf.areaOptions[areaId] = { nssa: false, nssaNoSummary: false, stub: false, summaries: [] };
      }
      return deviceConfig.ospf.areaOptions[areaId];
    }

    function handlePingCommand(parts) {
      let target = '';
      for (let i = 1; i < parts.length; i++) {
        const tok = parts[i].toLowerCase();
        if (tok === 'ipv6') continue;
        if ((tok === '-c' || tok === '-a' || tok === '-s' || tok === '-t') && parts[i + 1]) {
          i++;
          continue;
        }
        if (!tok.startsWith('-')) {
          target = parts[i];
          break;
        }
      }
      if (!target) {
        labTerminalLines.value.push({ type: 'error', text: 'Error: Incomplete command. Usage: ping <ip-address> (例: ping 192.168.10.1)' });
        return;
      }

      const sub10 = deviceConfig.subInterfaces && deviceConfig.subInterfaces['GigabitEthernet0/0/1.10'];
      const ospfArea0 = (deviceConfig.ospf && deviceConfig.ospf.areas && (deviceConfig.ospf.areas['0'] || deviceConfig.ospf.areas['0.0.0.0'])) || [];
      const hasWrongOspfMask = ospfArea0.some(n => n.wildcard === '255.255.255.0');

      // 故障场景动态超时模拟
      if (sub10 && !sub10.arpBroadcast && target.startsWith('192.168.10.')) {
        labTerminalLines.value.push({
          type: 'error',
          text: `PING ${target}: 56  data bytes, press CTRL_C to break\n  Request time out\n  Request time out\n  Request time out\n  Request time out\n  Request time out\n\n--- ${target} ping statistics ---\n  5 packet(s) transmitted, 0 packet(s) received, 100.00% packet loss\n[WARN] 诊断提示：子接口 GigabitEthernet0/0/1.10 未开启 arp broadcast enable，ARP 解析失败！`
        });
        return;
      }
      if (hasWrongOspfMask && (target === '192.168.10.2' || target === '2.2.2.2')) {
        labTerminalLines.value.push({
          type: 'error',
          text: `PING ${target}: 56  data bytes, press CTRL_C to break\n  Request time out\n  Request time out\n  Request time out\n  Request time out\n  Request time out\n\n--- ${target} ping statistics ---\n  5 packet(s) transmitted, 0 packet(s) received, 100.00% packet loss\n[WARN] 诊断提示：OSPF Area 0 存在错误正掩码 255.255.255.0，邻居未建立！`
        });
        return;
      }

      // 判断目标是否可达（本地接口、VRRP VIP、DHCP 网关/中继、对等体、静态路由或 IPv6 已启用）
      const isIPv6Target = target.includes(':');
      let reachable = target === '127.0.0.1' || target === '::1';
      if (!reachable && isIPv6Target) {
        const hasV6If = Object.values(deviceConfig.interfaces || {}).some(i => i.ipv6Enabled && i.ipv6Addr);
        reachable = !!(deviceConfig.ipv6 && deviceConfig.ipv6.enabled && hasV6If);
      } else if (!reachable) {
        const prefix3 = target.split('.').slice(0, 3).join('.');
        for (const iVal of Object.values(deviceConfig.interfaces || {})) {
          if ((iVal.ip && (iVal.ip.includes(target) || iVal.ip.startsWith(prefix3 + '.'))) ||
              iVal.vrrpVip === target ||
              iVal.dhcpRelayServer === target) {
            reachable = true;
            break;
          }
        }
        if (!reachable) {
          for (const sVal of Object.values(deviceConfig.subInterfaces || {})) {
            if (sVal.ip && (sVal.ip.includes(target) || sVal.ip.startsWith(prefix3 + '.'))) {
              reachable = true;
              break;
            }
          }
        }
        if (!reachable && (deviceConfig.staticRoutes || []).some(r => r.dst === '0.0.0.0' || r.nexthop === target || r.dst.startsWith(prefix3 + '.'))) {
          reachable = true;
        }
        if (!reachable && deviceConfig.bgp && deviceConfig.bgp.peers && deviceConfig.bgp.peers[target]) {
          reachable = true;
        }
        if (!reachable && deviceConfig.ospf && deviceConfig.ospf.processId && !hasWrongOspfMask && Object.values(deviceConfig.ospf.areas || {}).some(arr => arr.length > 0)) {
          reachable = true;
        }
      }

      if (reachable) {
        labTerminalLines.value.push({
          type: 'output',
          text: `PING ${target}: 56  data bytes, press CTRL_C to break\n  Reply from ${target}: bytes=56 Sequence=1 ttl=255 time=2 ms\n  Reply from ${target}: bytes=56 Sequence=2 ttl=255 time=1 ms\n  Reply from ${target}: bytes=56 Sequence=3 ttl=255 time=2 ms\n  Reply from ${target}: bytes=56 Sequence=4 ttl=255 time=1 ms\n  Reply from ${target}: bytes=56 Sequence=5 ttl=255 time=2 ms\n\n--- ${target} ping statistics ---\n  5 packet(s) transmitted\n  5 packet(s) received\n  0.00% packet loss\n  round-trip min/avg/max = 1/1/2 ms`
        });
      } else {
        labTerminalLines.value.push({
          type: 'error',
          text: `PING ${target}: 56  data bytes, press CTRL_C to break\n  Request time out\n  Request time out\n  Request time out\n  Request time out\n  Request time out\n\n--- ${target} ping statistics ---\n  5 packet(s) transmitted, 0 packet(s) received, 100.00% packet loss\n提示：当前尚未配置到达 ${target} 的直连接口或路由，可执行 display ip interface brief / display ip routing-table 核查。`
        });
      }
    }

    function executeVrpCommand(rawCmd) {
      const cmd = expandVrpShorthand(rawCmd);
      const lower = cmd.toLowerCase().replace(/\s+/g, ' ').trim();
      const parts = cmd.split(/\s+/).filter(Boolean);
      const p0 = parts[0] ? parts[0].toLowerCase() : '';
      const mode = currentDeviceMode.value;

      // 1. 视图感知在线帮助 ?
      if (p0 === '?' || lower === 'help' || lower.endsWith(' ?')) {
        const helpByMode = {
          user: 'User View (<device>) Commands:\n system-view (sys)              进入系统配置视图\n save                           保存当前运行配置\n ping <ip>                      连通性测试\n display current-configuration  查看当前运行配置 (简写 dis cur)\n display ospf peer              查看 OSPF 邻居状态与错误告警\n display ip routing-table       查看路由表 (简写 dis ip rou)\n display vlan / vrrp / acl / nat / bfd / ipv6 / dhcp snooping',
          system: 'System View ([device]) Commands:\n vlan batch <id1> <id2>         批量创建 VLAN (支持 10 to 20)\n interface <G0/0/1|G0/0/1.10|Eth-Trunk 1|Vlanif 10>\n ipv6                           全局开启 IPv6 转发\n ospfv3 <id>                    启动 OSPFv3 进程\n dhcp enable | dhcp snooping enable | ip pool <name>\n stp mode mstp | stp instance 1 root primary | stp bpdu-protection\n ospf <id> [router-id <ip>]     启动 OSPF 进程\n bgp <as>                       启动 BGP 进程\n ip route-static <dst> <mask> <nh> [preference <n>]\n bfd | acl <2000> | firewall zone <trust|untrust> | security-policy\n nat server protocol tcp global <gip> <gp> inside <iip> <ip>\n undo <cmd>                     撤销已下发配置',
          interface: 'Interface View Commands:\n port link-type access|trunk    设置链路类型 (简写 p l a / p l t)\n port default vlan <id>         Access 口默认 VLAN (简写 p d v <id>)\n port trunk allow-pass vlan <id> Trunk 放行 VLAN (简写 p t a v <ids>)\n eth-trunk <id> | stp edged-port enable\n dhcp snooping trusted | port-isolate enable | arp anti-attack check user-bind enable\n ip address <ip> <mask>         配置 IPv4 地址 (简写 ip add)\n ipv6 enable | ipv6 address <addr/prefix> | undo ipv6 nd ra halt | ospfv3 <id> area <aId>\n nat outbound <acl> | dhcp select global|relay | dhcp relay server-ip <ip>\n undo <cmd> / quit / return',
          vlanif: 'Vlanif View Commands:\n ip address <ip> <mask>         配置三层网关 IP (简写 ip add)\n vrrp vrid <id> virtual-ip <ip> | priority <pri>\n vrrp vrid <id> track interface <if> reduced <val>\n dhcp select global | dhcp select relay | dhcp relay server-ip <ip>\n ipv6 enable | ipv6 address <addr/prefix> | undo ipv6 nd ra halt\n quit / return',
          subif: 'Sub-Interface View Commands:\n dot1q termination vid <id>     终结 802.1Q VLAN 标签\n ip address <ip> <mask>         配置单臂路由网关 IP\n arp broadcast enable           开启子接口 ARP 广播（必配！）\n quit / return',
          'eth-trunk': 'Eth-Trunk View Commands:\n mode lacp-static               启用静态 LACP 链路聚合\n port link-type trunk           设为 Trunk 模式\n port trunk allow-pass vlan <ids> 放行 VLAN\n quit / return',
          ospf: 'OSPF View Commands:\n area <id>                      进入 OSPF 区域视图\n import-route <static|direct|rip> 引入外部路由\n quit / return',
          'ospf-area': 'OSPF Area View Commands:\n network <net-ip> <wildcard>    使用反掩码宣告网段 (如 0.0.0.255)\n nssa [no-summary] | stub       配置特殊区域类型\n abr-summary <net> <mask>       配置 ABR 区域间路由汇总\n undo network / undo nssa / undo abr-summary\n quit / return',
          ospfv3: 'OSPFv3 View Commands:\n router-id <ip>                 配置 OSPFv3 32位 Router-ID（必配！）\n quit / return',
          bgp: 'BGP View Commands:\n router-id <ip>                 配置 BGP Router-ID\n peer <ip> as-number <as>       指定对等体 AS 号\n peer <ip> connect-interface LoopBack 0\n peer <ip> next-hop-local       IBGP 下一跳自修正\n import-route ospf <id>         引入 OSPF 路由',
          'fw-zone': 'USG Firewall Zone View Commands:\n add interface GigabitEthernet 1/0/1  将接口划入本安全区\n quit / return',
          'sec-policy': 'USG Security-Policy View Commands:\n rule name <name>               创建/进入安全策略规则\n quit / return',
          'sec-rule': 'USG Security Rule View Commands:\n source-zone <trust|untrust|dmz>\n destination-zone <trust|untrust|dmz>\n action permit|deny\n quit (返回 security-policy 视图)'
        };
        labTerminalLines.value.push({
          type: 'output',
          text: helpByMode[mode] || helpByMode.system
        });
        return;
      }

      // 2. display / disp / dis 命令（所有视图均可直接执行）
      if (p0 === 'display' || p0 === 'disp' || p0 === 'dis') {
        handleDisplayCommand(lower);
        return;
      }

      // 2.5 ping 与 save 命令（任意视图友好支持）
      if (p0 === 'ping') {
        handlePingCommand(parts);
        return;
      }
      if (lower === 'save' || lower === 'save force') {
        labTerminalLines.value.push({
          type: 'success',
          text: 'The current configuration will be written to the device.\nNow saving the current configuration to the slot 0..\nSave the configuration successfully.'
        });
        return;
      }

      // 3. 视图切换: system-view / sys
      if (lower === 'system-view' || lower === 'sys') {
        if (currentDeviceMode.value === 'user') {
          currentDeviceMode.value = 'system';
          labTerminalLines.value.push({ type: 'info', text: 'Enter system view, return user view with return command.' });
        }
        return;
      }

      // 4. quit / q
      if (lower === 'quit' || lower === 'q') {
        if (mode === 'sec-rule') {
          currentDeviceMode.value = 'sec-policy';
          currentSubViewParam.value = '';
        } else if (mode === 'ospf-area') {
          currentDeviceMode.value = 'ospf';
          currentSubViewParam.value = String(deviceConfig.ospf.processId || 1);
        } else if (['interface', 'subif', 'eth-trunk', 'vlanif', 'ospf', 'ospfv3', 'acl', 'pool', 'bfd', 'bgp', 'fw-zone', 'sec-policy'].includes(mode)) {
          currentDeviceMode.value = 'system';
          currentSubViewParam.value = '';
        } else if (mode === 'system') {
          currentDeviceMode.value = 'user';
          currentSubViewParam.value = '';
        }
        return;
      }

      // 5. return
      if (lower === 'return') {
        currentDeviceMode.value = 'user';
        currentSubViewParam.value = '';
        return;
      }

      // 5.5 用户视图 (<Device>) 拦截所有配置类命令并给出智能视图教学提示
      if (mode === 'user') {
        labTerminalLines.value.push({
          type: 'error',
          text: `Error: 视图位置不对！你当前在 <用户视图>，只能执行 display / ping / save 等查看命令。请先输入 "sys" (system-view) 进入 [系统视图] 后再执行配置命令！`
        });
        return;
      }

      // 6. undo 命令支持（核心排错、IPv6 RA 开启与撤销回退）
      if (p0 === 'undo') {
        const subLower = parts.slice(1).join(' ').toLowerCase();
        if (!subLower) {
          labTerminalLines.value.push({ type: 'info', text: '提示：请在 undo 后补充要撤销的命令，例如 undo network 192.168.10.0 255.255.255.0' });
          return;
        }
        if (subLower === 'shutdown') {
          labTerminalLines.value.push({ type: 'info', text: 'Info: Interface state changed to administratively UP.' });
          return;
        }
        // IPv6 RA 通告开关：华为默认 halt，必须 undo ipv6 nd ra halt 才发送 RA！
        if ((mode === 'interface' || mode === 'vlanif') && subLower === 'ipv6 nd ra halt') {
          const intKey = mode === 'vlanif' ? ('Vlanif' + currentSubViewParam.value) : currentSubViewParam.value;
          const curInt = deviceConfig.interfaces[intKey] || makeDefaultInterface();
          curInt.raHalt = false;
          deviceConfig.interfaces[intKey] = curInt;
          labTerminalLines.value.push({ type: 'info', text: `Info: IPv6 Router Advertisement (RA) enabled on ${intKey}.` });
          return;
        }
        if ((mode === 'interface' || mode === 'vlanif') && subLower.startsWith('ipv6 enable')) {
          const intKey = mode === 'vlanif' ? ('Vlanif' + currentSubViewParam.value) : currentSubViewParam.value;
          if (deviceConfig.interfaces[intKey]) deviceConfig.interfaces[intKey].ipv6Enabled = false;
          labTerminalLines.value.push({ type: 'info', text: `Info: IPv6 disabled on ${intKey}.` });
          return;
        }
        if ((mode === 'interface' || mode === 'vlanif') && subLower.startsWith('ipv6 address')) {
          const intKey = mode === 'vlanif' ? ('Vlanif' + currentSubViewParam.value) : currentSubViewParam.value;
          if (deviceConfig.interfaces[intKey]) deviceConfig.interfaces[intKey].ipv6Addr = '';
          labTerminalLines.value.push({ type: 'info', text: `Info: IPv6 address removed on ${intKey}.` });
          return;
        }
        if (subLower === 'ipv6') {
          deviceConfig.ipv6.enabled = false;
          labTerminalLines.value.push({ type: 'info', text: 'Info: Global IPv6 disabled.' });
          return;
        }
        if ((mode === 'interface' || mode === 'vlanif') && subLower.startsWith('ospfv3')) {
          const intKey = mode === 'vlanif' ? ('Vlanif' + currentSubViewParam.value) : currentSubViewParam.value;
          if (deviceConfig.interfaces[intKey]) {
            deviceConfig.interfaces[intKey].ospfv3Process = null;
            deviceConfig.interfaces[intKey].ospfv3Area = '';
          }
          labTerminalLines.value.push({ type: 'info', text: `Info: OSPFv3 removed from ${intKey}.` });
          return;
        }
        if (mode === 'ospf-area' && subLower.startsWith('network')) {
          const netIP = parts[2] || '';
          const mask = parts[3] || '';
          const areaId = currentSubViewParam.value;
          const list = deviceConfig.ospf.areas[areaId] || [];
          const beforeLen = list.length;
          deviceConfig.ospf.areas[areaId] = list.filter(n => !(n.network === netIP && (!mask || n.wildcard === mask)));
          const removed = beforeLen - deviceConfig.ospf.areas[areaId].length;
          labTerminalLines.value.push({
            type: removed > 0 ? 'success' : 'info',
            text: removed > 0 ? `Info: Removed OSPF network ${netIP} ${mask} from Area ${areaId}.` : `Info: No matching OSPF network entry found.`
          });
          return;
        }
        if (mode === 'ospf-area' && subLower.startsWith('nssa')) {
          ensureAreaOption(currentSubViewParam.value).nssa = false;
          labTerminalLines.value.push({ type: 'info', text: 'Info: NSSA area type removed.' });
          return;
        }
        if (mode === 'ospf-area' && subLower.startsWith('stub')) {
          ensureAreaOption(currentSubViewParam.value).stub = false;
          labTerminalLines.value.push({ type: 'info', text: 'Info: Stub area type removed.' });
          return;
        }
        if (mode === 'ospf-area' && subLower.startsWith('abr-summary')) {
          const net = parts[2] || '';
          const opt = ensureAreaOption(currentSubViewParam.value);
          opt.summaries = opt.summaries.filter(s => net ? s.network !== net : false);
          labTerminalLines.value.push({ type: 'info', text: 'Info: OSPF ABR summary removed.' });
          return;
        }
        if (mode === 'ospf' && subLower.startsWith('import-route')) {
          const proto = parts.slice(2).join(' ').toLowerCase();
          deviceConfig.ospf.imports = (deviceConfig.ospf.imports || []).filter(x => x !== proto);
          labTerminalLines.value.push({ type: 'info', text: `Info: Removed OSPF import-route ${proto}.` });
          return;
        }
        if (mode === 'bgp' && subLower.startsWith('import-route')) {
          const proto = parts.slice(2).join(' ').toLowerCase();
          deviceConfig.bgp.imports = (deviceConfig.bgp.imports || []).filter(x => x !== proto);
          labTerminalLines.value.push({ type: 'info', text: `Info: Removed BGP import-route ${proto}.` });
          return;
        }
        if ((mode === 'interface' || mode === 'eth-trunk') && subLower.startsWith('port trunk allow-pass vlan')) {
          const targetObj = mode === 'eth-trunk' ? deviceConfig.ethTrunks[currentSubViewParam.value] : deviceConfig.interfaces[currentSubViewParam.value];
          if (targetObj && Array.isArray(targetObj.trunkAllowPass)) {
            const toRemove = parseVlanTokens(parts.slice(5));
            targetObj.trunkAllowPass = targetObj.trunkAllowPass.filter(v => !toRemove.includes(v));
          }
          labTerminalLines.value.push({ type: 'info', text: 'Info: Removed specified VLAN(s) from trunk allow-pass list.' });
          return;
        }
        if (mode === 'interface' && subLower.startsWith('port default vlan')) {
          const curInt = deviceConfig.interfaces[currentSubViewParam.value];
          if (curInt) curInt.defaultVlan = null;
          labTerminalLines.value.push({ type: 'info', text: 'Info: Restored default VLAN on interface.' });
          return;
        }
        if (mode === 'interface' && subLower.startsWith('port link-type')) {
          const curInt = deviceConfig.interfaces[currentSubViewParam.value];
          if (curInt) curInt.linkType = '';
          labTerminalLines.value.push({ type: 'info', text: 'Info: Reset link-type on interface.' });
          return;
        }
        if (mode === 'interface' && subLower.startsWith('eth-trunk')) {
          const curInt = deviceConfig.interfaces[currentSubViewParam.value];
          if (curInt && curInt.ethTrunk) {
            const et = deviceConfig.ethTrunks[String(curInt.ethTrunk)];
            if (et && et.members) et.members = et.members.filter(m => m !== currentSubViewParam.value);
            curInt.ethTrunk = null;
          }
          labTerminalLines.value.push({ type: 'info', text: 'Info: Interface removed from Eth-Trunk.' });
          return;
        }
        if (mode === 'interface' && subLower.startsWith('stp edged-port')) {
          const curInt = deviceConfig.interfaces[currentSubViewParam.value];
          if (curInt) curInt.stpEdgedPort = false;
          labTerminalLines.value.push({ type: 'info', text: 'Info: STP edged-port disabled.' });
          return;
        }
        if (mode === 'interface' && subLower.startsWith('dhcp snooping trusted')) {
          const curInt = deviceConfig.interfaces[currentSubViewParam.value];
          if (curInt) curInt.dhcpSnoopingTrusted = false;
          labTerminalLines.value.push({ type: 'info', text: 'Info: Interface restored to DHCP Snooping untrusted.' });
          return;
        }
        if (mode === 'interface' && subLower.startsWith('port-isolate')) {
          const curInt = deviceConfig.interfaces[currentSubViewParam.value];
          if (curInt) curInt.portIsolate = false;
          labTerminalLines.value.push({ type: 'info', text: 'Info: Port isolation disabled.' });
          return;
        }
        if (subLower.startsWith('arp anti-attack check user-bind')) {
          if (mode === 'interface' && deviceConfig.interfaces[currentSubViewParam.value]) {
            deviceConfig.interfaces[currentSubViewParam.value].arpCheckUserBind = false;
          } else {
            deviceConfig.l2sec.daiEnabled = false;
          }
          labTerminalLines.value.push({ type: 'info', text: 'Info: DAI user-bind check disabled.' });
          return;
        }
        if (subLower === 'dhcp snooping enable') {
          deviceConfig.l2sec.dhcpSnooping = false;
          labTerminalLines.value.push({ type: 'info', text: 'Info: Global DHCP snooping disabled.' });
          return;
        }
        if (subLower === 'dhcp enable') {
          deviceConfig.dhcp.enabled = false;
          labTerminalLines.value.push({ type: 'info', text: 'Info: Global DHCP disabled.' });
          return;
        }
        if ((mode === 'vlanif' || mode === 'interface') && subLower.startsWith('dhcp select')) {
          const intKey = mode === 'vlanif' ? ('Vlanif' + currentSubViewParam.value) : currentSubViewParam.value;
          if (deviceConfig.interfaces[intKey]) deviceConfig.interfaces[intKey].dhcpSelect = '';
          labTerminalLines.value.push({ type: 'info', text: 'Info: DHCP select removed on interface.' });
          return;
        }
        if ((mode === 'vlanif' || mode === 'interface') && subLower.startsWith('dhcp relay server-ip')) {
          const intKey = mode === 'vlanif' ? ('Vlanif' + currentSubViewParam.value) : currentSubViewParam.value;
          if (deviceConfig.interfaces[intKey]) deviceConfig.interfaces[intKey].dhcpRelayServer = '';
          labTerminalLines.value.push({ type: 'info', text: 'Info: DHCP relay server-ip removed.' });
          return;
        }
        if ((mode === 'vlanif' || mode === 'interface') && subLower.startsWith('vrrp vrid')) {
          const intKey = mode === 'vlanif' ? ('Vlanif' + currentSubViewParam.value) : currentSubViewParam.value;
          const curInt = deviceConfig.interfaces[intKey];
          if (curInt) {
            if (subLower.includes('track')) {
              curInt.vrrpTrackIf = '';
              curInt.vrrpTrackReduced = 0;
            } else if (subLower.includes('priority')) {
              curInt.vrrpPri = 100;
            } else if (subLower.includes('virtual-ip')) {
              curInt.vrrpVip = '';
            }
          }
          labTerminalLines.value.push({ type: 'info', text: 'Info: VRRP parameter removed.' });
          return;
        }
        if ((mode === 'vlanif' || mode === 'interface') && subLower.startsWith('ip address')) {
          const intKey = mode === 'vlanif' ? ('Vlanif' + currentSubViewParam.value) : currentSubViewParam.value;
          if (deviceConfig.interfaces[intKey]) deviceConfig.interfaces[intKey].ip = '';
          labTerminalLines.value.push({ type: 'info', text: `Info: IP address removed on ${intKey}.` });
          return;
        }
        if (mode === 'interface' && subLower.startsWith('nat outbound')) {
          if (deviceConfig.interfaces[currentSubViewParam.value]) deviceConfig.interfaces[currentSubViewParam.value].natOutbound = null;
          labTerminalLines.value.push({ type: 'info', text: 'Info: NAT outbound removed.' });
          return;
        }
        if (mode === 'subif' && subLower.startsWith('arp broadcast')) {
          const s = deviceConfig.subInterfaces[currentSubViewParam.value];
          if (s) s.arpBroadcast = false;
          labTerminalLines.value.push({ type: 'info', text: 'Info: Disabled ARP broadcast on sub-interface.' });
          return;
        }
        if (subLower.startsWith('stp bpdu-protection')) {
          deviceConfig.stp.bpduProtection = false;
          labTerminalLines.value.push({ type: 'info', text: 'Info: BPDU protection disabled.' });
          return;
        }
        if (subLower.startsWith('stp instance') && subLower.includes('root')) {
          const inst = parts[3] || '0';
          delete deviceConfig.stp.roots[inst];
          labTerminalLines.value.push({ type: 'info', text: `Info: STP instance ${inst} root role removed.` });
          return;
        }
        if (subLower.startsWith('vlan')) {
          const vids = parseVlanTokens(parts[2] && parts[2].toLowerCase() === 'batch' ? parts.slice(3) : parts.slice(2));
          vids.forEach(v => { if (v !== 1) deviceConfig.vlans.delete(v); });
          labTerminalLines.value.push({ type: 'info', text: 'Info: Deleted specified VLAN(s).' });
          return;
        }
        if (subLower === 'bfd') {
          deviceConfig.bfd.enabled = false;
          labTerminalLines.value.push({ type: 'info', text: 'Info: Global BFD disabled.' });
          return;
        }
        if (subLower.startsWith('ip route-static')) {
          const dst = parts[3] || '';
          const nh = parts[5] || '';
          deviceConfig.staticRoutes = deviceConfig.staticRoutes.filter(r => !(r.dst === dst && (!nh || r.nexthop === nh)));
          labTerminalLines.value.push({ type: 'info', text: `Info: Static route ${dst} ${nh} removed.` });
          return;
        }
        labTerminalLines.value.push({ type: 'info', text: `Info: Executed "${cmd}".` });
        return;
      }

      // 7. sysname <name>
      if (p0 === 'sysname' && parts[1]) {
        currentDeviceHostname.value = parts[1];
        return;
      }

      // 7.5 全局 IPv6 / OSPFv3 / 二层安全全局开关
      if (lower === 'ipv6') {
        deviceConfig.ipv6.enabled = true;
        labTerminalLines.value.push({ type: 'info', text: 'Info: Global IPv6 forwarding is enabled.' });
        return;
      }
      if (p0 === 'ospfv3' && mode !== 'interface' && mode !== 'vlanif') {
        const procId = parseInt(parts[1], 10) || 1;
        deviceConfig.ospfv3.processId = procId;
        currentDeviceMode.value = 'ospfv3';
        currentSubViewParam.value = String(procId);
        return;
      }
      if (mode === 'ospfv3' && p0 === 'router-id' && parts[1]) {
        deviceConfig.ospfv3.routerId = parts[1];
        labTerminalLines.value.push({ type: 'info', text: `Info: OSPFv3 ${deviceConfig.ospfv3.processId} Router-ID set to ${parts[1]}.` });
        return;
      }
      if (lower === 'dhcp snooping enable') {
        deviceConfig.l2sec.dhcpSnooping = true;
        labTerminalLines.value.push({ type: 'info', text: 'Info: DHCP snooping is enabled globally.' });
        return;
      }
      if (mode === 'system' && lower === 'arp anti-attack check user-bind enable') {
        deviceConfig.l2sec.daiEnabled = true;
        labTerminalLines.value.push({ type: 'info', text: 'Info: Dynamic ARP Inspection (DAI) check user-bind enabled globally.' });
        return;
      }

      // 8. vlan batch / vlan (支持空格列举及 10 to 20 区间语法)
      if (p0 === 'vlan') {
        if (parts[1] && parts[1].toLowerCase() === 'batch') {
          const vids = parseVlanTokens(parts.slice(2));
          vids.forEach(vid => deviceConfig.vlans.add(vid));
          labTerminalLines.value.push({ type: 'info', text: 'Info: Succeeded in creating VLANs.' });
        } else if (parts[1]) {
          const vid = parseInt(parts[1], 10);
          if (!isNaN(vid)) deviceConfig.vlans.add(vid);
        }
        return;
      }

      // 9. interface / int（支持物理口、子接口 G0/0/1.10、Eth-Trunk 1、Vlanif 10、LoopBack 0、USG G1/0/1）
      if (p0 === 'interface' || p0 === 'int') {
        const parsed = normalizeIfName(parts.slice(1).join(''));
        if (parsed) {
          if (parsed.type === 'subif') {
            currentDeviceMode.value = 'subif';
            currentSubViewParam.value = parsed.name;
            if (!deviceConfig.subInterfaces[parsed.name]) {
              deviceConfig.subInterfaces[parsed.name] = { vid: null, ip: '', arpBroadcast: false };
            }
            return;
          }
          if (parsed.type === 'eth-trunk') {
            currentDeviceMode.value = 'eth-trunk';
            currentSubViewParam.value = parsed.id;
            if (!deviceConfig.ethTrunks[parsed.id]) {
              deviceConfig.ethTrunks[parsed.id] = { mode: '', linkType: '', trunkAllowPass: [], members: [] };
            }
            return;
          }
          if (parsed.type === 'vlanif') {
            currentDeviceMode.value = 'vlanif';
            currentSubViewParam.value = parsed.id;
            if (!deviceConfig.interfaces[parsed.name]) {
              deviceConfig.interfaces[parsed.name] = makeDefaultInterface();
            }
            return;
          }
          if (parsed.type === 'interface') {
            currentDeviceMode.value = 'interface';
            currentSubViewParam.value = parsed.name;
            if (!deviceConfig.interfaces[parsed.name]) {
              deviceConfig.interfaces[parsed.name] = makeDefaultInterface();
            }
            return;
          }
        }
        labTerminalLines.value.push({ type: 'error', text: `Error: Invalid interface name "${parts.slice(1).join(' ')}".` });
        return;
      }

      // 10. Eth-Trunk 视图配置
      if (mode === 'eth-trunk') {
        const et = deviceConfig.ethTrunks[currentSubViewParam.value] || { mode: '', linkType: '', trunkAllowPass: [], members: [] };
        if (lower.startsWith('mode ')) {
          et.mode = parts.slice(1).join(' ').toLowerCase();
          deviceConfig.ethTrunks[currentSubViewParam.value] = et;
          return;
        }
        if (lower.startsWith('port link-type')) {
          if (lower.includes('trunk')) et.linkType = 'trunk';
          else if (lower.includes('access')) et.linkType = 'access';
          else if (lower.includes('hybrid')) et.linkType = 'hybrid';
          deviceConfig.ethTrunks[currentSubViewParam.value] = et;
          return;
        }
        if (lower.startsWith('port trunk allow-pass vlan')) {
          if (!et.trunkAllowPass) et.trunkAllowPass = [];
          parseVlanTokens(parts.slice(4)).forEach(vid => {
            if (!et.trunkAllowPass.includes(vid)) et.trunkAllowPass.push(vid);
          });
          deviceConfig.ethTrunks[currentSubViewParam.value] = et;
          return;
        }
      }

      // 11. 单臂路由子接口视图配置
      if (mode === 'subif') {
        const sub = deviceConfig.subInterfaces[currentSubViewParam.value] || { vid: null, ip: '', arpBroadcast: false };
        if (lower.startsWith('dot1q termination vid')) {
          const vid = parseInt(parts[3], 10);
          if (!isNaN(vid)) sub.vid = vid;
          deviceConfig.subInterfaces[currentSubViewParam.value] = sub;
          return;
        }
        if (lower.startsWith('ip address')) {
          sub.ip = parts.slice(2).join(' ');
          deviceConfig.subInterfaces[currentSubViewParam.value] = sub;
          return;
        }
        if (lower === 'arp broadcast enable') {
          sub.arpBroadcast = true;
          deviceConfig.subInterfaces[currentSubViewParam.value] = sub;
          labTerminalLines.value.push({ type: 'info', text: 'Info: ARP broadcast enabled on sub-interface.' });
          return;
        }
      }

      // 12. 物理接口视图配置（交换、聚合、STP、二层安全、NAT）
      if (mode === 'interface') {
        const curInt = deviceConfig.interfaces[currentSubViewParam.value] || makeDefaultInterface();
        if (lower.startsWith('port link-type')) {
          if (lower.includes('access')) curInt.linkType = 'access';
          else if (lower.includes('trunk')) curInt.linkType = 'trunk';
          else if (lower.includes('hybrid')) curInt.linkType = 'hybrid';
          deviceConfig.interfaces[currentSubViewParam.value] = curInt;
          return;
        }
        if (lower.startsWith('port default vlan')) {
          const vid = parseInt(parts[3], 10);
          if (!isNaN(vid)) curInt.defaultVlan = vid;
          deviceConfig.interfaces[currentSubViewParam.value] = curInt;
          return;
        }
        if (lower.startsWith('port trunk allow-pass vlan')) {
          if (!curInt.trunkAllowPass) curInt.trunkAllowPass = [];
          parseVlanTokens(parts.slice(4)).forEach(vid => {
            if (!curInt.trunkAllowPass.includes(vid)) curInt.trunkAllowPass.push(vid);
          });
          deviceConfig.interfaces[currentSubViewParam.value] = curInt;
          return;
        }
        if (lower.startsWith('eth-trunk')) {
          const etId = parseInt(parts[1], 10);
          if (!isNaN(etId)) {
            curInt.ethTrunk = etId;
            const key = String(etId);
            if (!deviceConfig.ethTrunks[key]) deviceConfig.ethTrunks[key] = { mode: '', linkType: '', trunkAllowPass: [], members: [] };
            if (!deviceConfig.ethTrunks[key].members.includes(currentSubViewParam.value)) {
              deviceConfig.ethTrunks[key].members.push(currentSubViewParam.value);
            }
          }
          deviceConfig.interfaces[currentSubViewParam.value] = curInt;
          return;
        }
        if (lower === 'stp edged-port enable') {
          curInt.stpEdgedPort = true;
          deviceConfig.interfaces[currentSubViewParam.value] = curInt;
          return;
        }
        if (lower === 'dhcp snooping trusted') {
          curInt.dhcpSnoopingTrusted = true;
          deviceConfig.interfaces[currentSubViewParam.value] = curInt;
          labTerminalLines.value.push({ type: 'info', text: `Info: ${currentSubViewParam.value} set as DHCP Snooping trusted port.` });
          return;
        }
        if (lower.startsWith('port-isolate enable')) {
          curInt.portIsolate = true;
          deviceConfig.interfaces[currentSubViewParam.value] = curInt;
          labTerminalLines.value.push({ type: 'info', text: `Info: Port isolation enabled on ${currentSubViewParam.value}.` });
          return;
        }
        if (lower === 'arp anti-attack check user-bind enable') {
          curInt.arpCheckUserBind = true;
          deviceConfig.interfaces[currentSubViewParam.value] = curInt;
          labTerminalLines.value.push({ type: 'info', text: `Info: Dynamic ARP Inspection (DAI) enabled on ${currentSubViewParam.value}.` });
          return;
        }
        if (lower.startsWith('nat outbound')) {
          const aclNum = parseInt(parts[2], 10);
          if (!isNaN(aclNum)) curInt.natOutbound = aclNum;
          deviceConfig.interfaces[currentSubViewParam.value] = curInt;
          return;
        }
      }

      // 13. Vlanif / 物理口三层配置（IPv4、IPv6、OSPFv3、DHCP 中继、VRRP 与 Track 联动）
      if (mode === 'vlanif' || mode === 'interface') {
        const intKey = mode === 'vlanif' ? ('Vlanif' + currentSubViewParam.value) : currentSubViewParam.value;
        const curInt = deviceConfig.interfaces[intKey] || makeDefaultInterface();
        if (lower.startsWith('ip address')) {
          curInt.ip = parts.slice(2).join(' ');
          deviceConfig.interfaces[intKey] = curInt;
          return;
        }
        if (lower === 'ipv6 enable') {
          curInt.ipv6Enabled = true;
          deviceConfig.interfaces[intKey] = curInt;
          labTerminalLines.value.push({ type: 'info', text: `Info: IPv6 enabled on ${intKey}.` });
          return;
        }
        if (lower.startsWith('ipv6 address')) {
          curInt.ipv6Addr = parts.slice(2).join(' ');
          deviceConfig.interfaces[intKey] = curInt;
          return;
        }
        if (lower === 'ipv6 nd ra halt') {
          curInt.raHalt = true;
          deviceConfig.interfaces[intKey] = curInt;
          return;
        }
        if (p0 === 'ospfv3' && parts[2] && parts[2].toLowerCase() === 'area' && parts[3]) {
          curInt.ospfv3Process = parseInt(parts[1], 10) || 1;
          curInt.ospfv3Area = parts[3];
          deviceConfig.interfaces[intKey] = curInt;
          labTerminalLines.value.push({ type: 'info', text: `Info: ${intKey} joined OSPFv3 ${curInt.ospfv3Process} Area ${curInt.ospfv3Area}.` });
          return;
        }
        if (lower.startsWith('dhcp select')) {
          curInt.dhcpSelect = (parts[2] || '').toLowerCase();
          deviceConfig.interfaces[intKey] = curInt;
          labTerminalLines.value.push({ type: 'info', text: `Info: DHCP select ${curInt.dhcpSelect} configured on ${intKey}.` });
          return;
        }
        if (lower.startsWith('dhcp relay server-ip') && parts[3]) {
          curInt.dhcpRelayServer = parts[3];
          deviceConfig.interfaces[intKey] = curInt;
          return;
        }
        if (lower.startsWith('vrrp vrid')) {
          const vrid = parseInt(parts[2], 10);
          if (!isNaN(vrid)) curInt.vrrpVrid = vrid;
          if (lower.includes('virtual-ip')) {
            curInt.vrrpVip = parts[4] || '';
          } else if (lower.includes('priority')) {
            curInt.vrrpPri = parseInt(parts[4], 10) || 120;
          } else if (lower.includes('track')) {
            const ifIdx = parts.findIndex(p => p.toLowerCase() === 'interface');
            const redIdx = parts.findIndex(p => p.toLowerCase() === 'reduced' || p.toLowerCase() === 'increased');
            if (ifIdx !== -1) {
              const rawIf = parts.slice(ifIdx + 1, redIdx !== -1 ? redIdx : parts.length).join('');
              const norm = normalizeIfName(rawIf);
              curInt.vrrpTrackIf = norm ? norm.name : rawIf;
            }
            curInt.vrrpTrackReduced = (redIdx !== -1 && parts[redIdx + 1]) ? (parseInt(parts[redIdx + 1], 10) || 10) : 10;
            labTerminalLines.value.push({ type: 'info', text: `Info: VRRP VRID ${curInt.vrrpVrid || 1} tracking ${curInt.vrrpTrackIf} (reduced ${curInt.vrrpTrackReduced}).` });
          }
          deviceConfig.interfaces[intKey] = curInt;
          return;
        }
      }

      // 14. STP / MSTP 全局配置
      if (p0 === 'stp') {
        if (lower.startsWith('stp mode ')) {
          deviceConfig.stp.mode = parts[2].toLowerCase();
          return;
        }
        if (lower === 'stp bpdu-protection') {
          deviceConfig.stp.bpduProtection = true;
          labTerminalLines.value.push({ type: 'info', text: 'Info: Global BPDU protection is enabled.' });
          return;
        }
        if (lower.startsWith('stp instance') && lower.includes('root')) {
          const inst = parts[2] || '0';
          const role = lower.includes('primary') ? 'primary' : (lower.includes('secondary') ? 'secondary' : '');
          if (role) deviceConfig.stp.roots[inst] = role;
          return;
        }
        if (lower.startsWith('stp root')) {
          const role = lower.includes('primary') ? 'primary' : 'secondary';
          deviceConfig.stp.roots['0'] = role;
          return;
        }
      }

      // 15. BFD 全局开启与静态/浮动路由配置
      if (lower === 'bfd' || lower === 'bfd enable') {
        deviceConfig.bfd.enabled = true;
        currentDeviceMode.value = 'bfd';
        currentSubViewParam.value = '';
        labTerminalLines.value.push({ type: 'info', text: 'Info: BFD is enabled globally.' });
        return;
      }
      if (lower.startsWith('ip route-static')) {
        const dst = parts[2] || '';
        const mask = parts[3] || '';
        const nexthop = parts[4] || '';
        let pref = 60;
        const pIdx = parts.findIndex(p => p.toLowerCase() === 'preference' || p.toLowerCase() === 'pref');
        if (pIdx !== -1 && parts[pIdx + 1]) {
          const pv = parseInt(parts[pIdx + 1], 10);
          if (!isNaN(pv)) pref = pv;
        }
        if (dst && mask && nexthop) {
          deviceConfig.staticRoutes.push({ dst, mask, nexthop, preference: pref });
        }
        return;
      }

      // 16. OSPF 配置（含区域 NSSA / Stub、ABR 路由汇总、外部路由引入）
      if (p0 === 'ospf') {
        currentDeviceMode.value = 'ospf';
        const procId = parseInt(parts[1], 10) || 1;
        deviceConfig.ospf.processId = procId;
        currentSubViewParam.value = String(procId);
        if (lower.includes('router-id')) {
          const ridIdx = parts.findIndex(p => p.toLowerCase() === 'router-id');
          if (ridIdx !== -1 && parts[ridIdx + 1]) {
            deviceConfig.ospf.routerId = parts[ridIdx + 1];
          }
        }
        return;
      }

      if (mode === 'ospf') {
        if (p0 === 'router-id' && parts[1]) {
          deviceConfig.ospf.routerId = parts[1];
          labTerminalLines.value.push({ type: 'info', text: `Info: OSPF ${deviceConfig.ospf.processId || 1} Router-ID set to ${parts[1]}.` });
          return;
        }
        if (lower.startsWith('area')) {
          const areaId = parts[1] || '0';
          currentDeviceMode.value = 'ospf-area';
          currentSubViewParam.value = areaId;
          if (!deviceConfig.ospf.areas[areaId]) deviceConfig.ospf.areas[areaId] = [];
          ensureAreaOption(areaId);
          return;
        }
        if (lower.startsWith('import-route') && parts[1]) {
          const imp = parts.slice(1).join(' ').toLowerCase();
          if (!deviceConfig.ospf.imports) deviceConfig.ospf.imports = [];
          if (!deviceConfig.ospf.imports.includes(imp)) deviceConfig.ospf.imports.push(imp);
          labTerminalLines.value.push({ type: 'info', text: `Info: OSPF imported external routes (${imp}).` });
          return;
        }
      }

      if (mode === 'ospf-area') {
        const areaId = currentSubViewParam.value;
        if (lower.startsWith('network')) {
          const netIP = parts[1] || '';
          const wild = parts[2] || '';
          if (!deviceConfig.ospf.areas[areaId]) deviceConfig.ospf.areas[areaId] = [];
          if (!deviceConfig.ospf.areas[areaId].some(n => n.network === netIP && n.wildcard === wild)) {
            deviceConfig.ospf.areas[areaId].push({ network: netIP, wildcard: wild });
          }
          return;
        }
        if (p0 === 'nssa') {
          const opt = ensureAreaOption(areaId);
          opt.nssa = true;
          opt.nssaNoSummary = lower.includes('no-summary');
          labTerminalLines.value.push({ type: 'info', text: `Info: Area ${areaId} configured as NSSA${opt.nssaNoSummary ? ' (Totally NSSA)' : ''}.` });
          return;
        }
        if (p0 === 'stub') {
          const opt = ensureAreaOption(areaId);
          opt.stub = true;
          labTerminalLines.value.push({ type: 'info', text: `Info: Area ${areaId} configured as Stub.` });
          return;
        }
        if (p0 === 'abr-summary' && parts[1] && parts[2]) {
          const opt = ensureAreaOption(areaId);
          opt.summaries.push({ network: parts[1], mask: parts[2] });
          labTerminalLines.value.push({ type: 'info', text: `Info: ABR summary ${parts[1]} ${parts[2]} configured in Area ${areaId}.` });
          return;
        }
      }

      // 17. BGP 配置
      if (p0 === 'bgp' && parts[1]) {
        const asNum = parseInt(parts[1], 10);
        if (!isNaN(asNum)) {
          deviceConfig.bgp.asNumber = asNum;
          currentDeviceMode.value = 'bgp';
          currentSubViewParam.value = String(asNum);
        }
        return;
      }

      if (mode === 'bgp') {
        if (p0 === 'router-id' && parts[1]) {
          deviceConfig.bgp.routerId = parts[1];
          return;
        }
        if (p0 === 'peer' && parts[1]) {
          const peerIp = parts[1];
          if (!deviceConfig.bgp.peers[peerIp]) deviceConfig.bgp.peers[peerIp] = { asNumber: null, connectInterface: '', nextHopLocal: false };
          const subCmd = (parts[2] || '').toLowerCase();
          if (subCmd === 'as-number' && parts[3]) {
            deviceConfig.bgp.peers[peerIp].asNumber = parseInt(parts[3], 10);
          } else if (subCmd === 'connect-interface') {
            deviceConfig.bgp.peers[peerIp].connectInterface = parts.slice(3).join('').toLowerCase();
          } else if (subCmd === 'next-hop-local') {
            deviceConfig.bgp.peers[peerIp].nextHopLocal = true;
          }
          return;
        }
        if (lower.startsWith('import-route')) {
          const imp = parts.slice(1).join(' ').toLowerCase();
          if (!deviceConfig.bgp.imports.includes(imp)) deviceConfig.bgp.imports.push(imp);
          return;
        }
      }

      // 18. USG 防火墙安全域、安全策略与 NAT Server
      if (lower.startsWith('firewall zone ')) {
        const zName = (parts[2] || '').toLowerCase();
        if (['trust', 'untrust', 'dmz', 'local'].includes(zName)) {
          currentDeviceMode.value = 'fw-zone';
          currentSubViewParam.value = zName;
          if (!deviceConfig.firewall.zones[zName]) deviceConfig.firewall.zones[zName] = [];
          return;
        }
      }
      if (mode === 'fw-zone' && lower.startsWith('add interface')) {
        const zName = currentSubViewParam.value;
        const parsed = normalizeIfName(parts.slice(2).join(''));
        const ifLabel = parsed ? parsed.name : parts.slice(2).join('');
        if (!deviceConfig.firewall.zones[zName].includes(ifLabel)) {
          deviceConfig.firewall.zones[zName].push(ifLabel);
        }
        return;
      }
      if (lower === 'security-policy') {
        currentDeviceMode.value = 'sec-policy';
        currentSubViewParam.value = '';
        return;
      }
      if ((mode === 'sec-policy' || mode === 'sec-rule') && lower.startsWith('rule name')) {
        const rName = parts[2] || 'default_rule';
        currentDeviceMode.value = 'sec-rule';
        currentSubViewParam.value = rName;
        if (!deviceConfig.firewall.rules[rName]) {
          deviceConfig.firewall.rules[rName] = { sourceZone: '', destZone: '', action: '' };
        }
        return;
      }
      if (mode === 'sec-rule') {
        const rule = deviceConfig.firewall.rules[currentSubViewParam.value] || { sourceZone: '', destZone: '', action: '' };
        if (p0 === 'source-zone' && parts[1]) {
          rule.sourceZone = parts[1].toLowerCase();
          deviceConfig.firewall.rules[currentSubViewParam.value] = rule;
          return;
        }
        if (p0 === 'destination-zone' && parts[1]) {
          rule.destZone = parts[1].toLowerCase();
          deviceConfig.firewall.rules[currentSubViewParam.value] = rule;
          return;
        }
        if (p0 === 'action' && parts[1]) {
          rule.action = parts[1].toLowerCase();
          deviceConfig.firewall.rules[currentSubViewParam.value] = rule;
          return;
        }
      }
      if (lower.startsWith('nat server')) {
        const gIdx = parts.findIndex(p => p.toLowerCase() === 'global');
        const iIdx = parts.findIndex(p => p.toLowerCase() === 'inside');
        const globalIp = gIdx !== -1 ? (parts[gIdx + 1] || '') : '';
        const insideIp = iIdx !== -1 ? (parts[iIdx + 1] || '') : '';
        deviceConfig.firewall.natServers.push({ globalIp, insideIp, raw: cmd });
        return;
      }

      // 19. ACL 配置
      if (p0 === 'acl') {
        const aclNum = parseInt(parts[1], 10) || 2000;
        currentDeviceMode.value = 'acl';
        currentSubViewParam.value = String(aclNum);
        if (!deviceConfig.acl[aclNum]) deviceConfig.acl[aclNum] = [];
        return;
      }

      if (mode === 'acl' && lower.startsWith('rule')) {
        const aclNum = currentSubViewParam.value;
        if (!deviceConfig.acl[aclNum]) deviceConfig.acl[aclNum] = [];
        deviceConfig.acl[aclNum].push(cmd);
        return;
      }

      // 20. DHCP 配置
      if (lower === 'dhcp enable') {
        deviceConfig.dhcp.enabled = true;
        labTerminalLines.value.push({ type: 'info', text: 'Info: The global DHCP function is enabled.' });
        return;
      }

      if (lower.startsWith('ip pool')) {
        const poolName = parts[2] || 'office';
        currentDeviceMode.value = 'pool';
        currentSubViewParam.value = poolName;
        if (!deviceConfig.dhcp.pools[poolName]) deviceConfig.dhcp.pools[poolName] = { network: '', mask: '', gateway: '', dns: '', excluded: '' };
        return;
      }

      if (mode === 'pool') {
        const pool = deviceConfig.dhcp.pools[currentSubViewParam.value] || {};
        if (lower.startsWith('network')) {
          pool.network = parts[1];
          const maskIdx = parts.findIndex(p => p.toLowerCase() === 'mask');
          pool.mask = (maskIdx !== -1 ? parts[maskIdx + 1] : parts[2]) || '255.255.255.0';
        } else if (lower.startsWith('gateway-list')) {
          pool.gateway = parts[1];
        } else if (lower.startsWith('dns-list')) {
          pool.dns = parts.slice(1).join(' ');
        } else if (lower.startsWith('excluded-ip-address')) {
          pool.excluded = parts.slice(1).join(' ');
        }
        deviceConfig.dhcp.pools[currentSubViewParam.value] = pool;
        return;
      }

      // ===== 新增实验十八~二十：WLAN CAPWAP / SSH+AAA / IPsec VPN 命令支持 =====
      if (!deviceConfig.wlan) deviceConfig.wlan = { capwapSrc: '', secWpa2: false, ssid: '', vapDirect: false, vapVlan: 0 };
      if (!deviceConfig.ssh) deviceConfig.ssh = { stelnet: false, users: {}, vtyAaa: false, vtyInboundSsh: false };
      if (!deviceConfig.ipsec) deviceConfig.ipsec = { acl3000Match: false, proposals: {}, ikePeers: {}, policies: {}, appliedIf: {} };

      if (lower.startsWith('capwap source interface')) {
        deviceConfig.wlan.capwapSrc = lower.replace(/^capwap source interface\s+/, '').replace(/\s+/g, '');
        return;
      }
      if (lower === 'wlan') {
        currentDeviceMode.value = 'wlan';
        currentSubViewParam.value = '';
        return;
      }
      if (lower.startsWith('security-profile name') || lower.startsWith('ssid-profile name') || lower.startsWith('vap-profile name')) {
        currentDeviceMode.value = 'wlan';
        currentSubViewParam.value = parts[2] || '';
        return;
      }
      if (mode === 'wlan') {
        if (lower.includes('wpa2') && (lower.includes('aes') || lower.includes('psk'))) {
          deviceConfig.wlan.secWpa2 = true;
          return;
        }
        if (lower.startsWith('ssid ') && !lower.startsWith('ssid-profile')) {
          deviceConfig.wlan.ssid = parts.slice(1).join(' ');
          return;
        }
        if (lower.includes('forward-mode') && lower.includes('direct-forward')) {
          deviceConfig.wlan.vapDirect = true;
          return;
        }
        if (lower.startsWith('service-vlan')) {
          const m = lower.match(/(\d+)/);
          if (m) deviceConfig.wlan.vapVlan = Number(m[1]);
          return;
        }
        if (lower.startsWith('security-profile ') || lower.startsWith('ssid-profile ')) {
          return;
        }
      }

      if (lower === 'stelnet server enable') {
        deviceConfig.ssh.stelnet = true;
        return;
      }
      if (lower === 'aaa') {
        currentDeviceMode.value = 'aaa';
        currentSubViewParam.value = '';
        return;
      }
      if (mode === 'aaa' && lower.startsWith('local-user')) {
        const u = parts[1] || 'admin';
        if (!deviceConfig.ssh.users[u]) deviceConfig.ssh.users[u] = { hasPass: false, ssh: false };
        if (lower.includes('password')) deviceConfig.ssh.users[u].hasPass = true;
        if (lower.includes('service-type') && lower.includes('ssh')) deviceConfig.ssh.users[u].ssh = true;
        return;
      }
      if (lower.startsWith('user-interface vty')) {
        currentDeviceMode.value = 'vty';
        currentSubViewParam.value = parts.slice(2).join(' ');
        return;
      }
      if (mode === 'vty') {
        if (lower === 'authentication-mode aaa') { deviceConfig.ssh.vtyAaa = true; return; }
        if (lower === 'protocol inbound ssh') { deviceConfig.ssh.vtyInboundSsh = true; return; }
      }

      if (mode === 'acl' && String(currentSubViewParam.value) === '3000' && lower.includes('permit') && lower.includes('192.168.10.0') && lower.includes('192.168.20.0')) {
        deviceConfig.ipsec.acl3000Match = true;
        return;
      }
      if (lower.startsWith('ipsec proposal')) {
        const pname = parts[2] || 'p1';
        currentDeviceMode.value = 'ipsec-prop';
        currentSubViewParam.value = pname;
        if (!deviceConfig.ipsec.proposals[pname]) deviceConfig.ipsec.proposals[pname] = { aes128: false };
        return;
      }
      if (mode === 'ipsec-prop' && lower.includes('esp') && lower.includes('aes-128')) {
        const pname = currentSubViewParam.value || 'p1';
        if (!deviceConfig.ipsec.proposals[pname]) deviceConfig.ipsec.proposals[pname] = { aes128: false };
        deviceConfig.ipsec.proposals[pname].aes128 = true;
        return;
      }
      if (lower.startsWith('ike peer')) {
        const peer = parts[2] || 'peer1';
        currentDeviceMode.value = 'ike-peer';
        currentSubViewParam.value = peer;
        if (!deviceConfig.ipsec.ikePeers[peer]) deviceConfig.ipsec.ikePeers[peer] = { remote: '' };
        return;
      }
      if (mode === 'ike-peer' && lower.startsWith('remote-address')) {
        const peer = currentSubViewParam.value || 'peer1';
        if (!deviceConfig.ipsec.ikePeers[peer]) deviceConfig.ipsec.ikePeers[peer] = { remote: '' };
        deviceConfig.ipsec.ikePeers[peer].remote = parts[1] || '';
        return;
      }
      if (lower.startsWith('ipsec policy')) {
        const polName = parts[2] || 'map1';
        if (mode === 'interface') {
          const ifName = currentSubViewParam.value || '';
          deviceConfig.ipsec.appliedIf[ifName] = polName;
          return;
        }
        currentDeviceMode.value = 'ipsec-policy';
        currentSubViewParam.value = polName;
        deviceConfig.ipsec.policies[polName] = true;
        return;
      }
      if (mode === 'ipsec-policy' && (lower.startsWith('security acl') || lower.startsWith('ike-peer') || lower.startsWith('proposal'))) {
        return;
      }

      // ===== 智能视图错位教学提示（防止新手在错误视图敲命令一头雾水） =====
      const ifOnlyCmd = /^(port\s+|ip\s+address|nat\s+outbound|vrrp\s+|arp\s+broadcast|dot1q\s+|eth-trunk\s+\d|stp\s+edged-port|dhcp\s+select|dhcp\s+relay|ospfv3\s+|ipv6\s+enable|ipv6\s+address|undo\s+ipv6\s+nd)/i.test(lower);
      if (ifOnlyCmd && mode !== 'interface') {
        labTerminalLines.value.push({
          type: 'error',
          text: `Error: 视图位置不对！你当前在 [${mode}] 视图，该命令属于【接口视图】——请先输入 "interface G0/0/1"（或 Vlanif 10）进入接口后再执行。`
        });
        return;
      }
      const sysOnlyCmd = /^(vlan\s+|ospf\s+|bgp\s+|acl\s+|dhcp\s+enable|stp\s+mode|firewall\s+zone|security-policy|nat\s+server|capwap\s+|stelnet\s+|aaa$|user-interface\s+|ipsec\s+proposal|ike\s+peer)/i.test(lower);
      if (sysOnlyCmd && mode === 'user') {
        labTerminalLines.value.push({
          type: 'error',
          text: `Error: 你当前在 <用户视图>，只能执行 display / ping / save 等查看命令！请先输入 "sys" (system-view) 进入 [系统视图]。`
        });
        return;
      }

      labTerminalLines.value.push({
        type: 'error',
        text: `Error: Unrecognized command found at '^' position. (可输入 "?" 查看当前视图可用命令)`
      });
    }

    function handleDisplayCommand(cmd) {
      deviceConfig.tshootDisplayed = true;
      const sub = cmd.replace(/^(?:display|disp|dis)\s+/, '').trim();

      // 1. display current-configuration / dis cur
      if (sub.startsWith('current-configuration') || sub === 'cur' || sub.startsWith('cur ')) {
        let out = `#\nsysname ${currentDeviceHostname.value}\n#\n`;
        if (deviceConfig.ipv6 && deviceConfig.ipv6.enabled) {
          out += `ipv6\n#\n`;
        }
        if (deviceConfig.vlans && deviceConfig.vlans.size > 1) {
          const vArr = Array.from(deviceConfig.vlans).filter(v => v !== 1);
          out += `vlan batch ${vArr.join(' ')}\n#\n`;
        }
        if (deviceConfig.stp && (deviceConfig.stp.mode !== 'stp' || deviceConfig.stp.bpduProtection || Object.keys(deviceConfig.stp.roots || {}).length)) {
          out += `stp mode ${deviceConfig.stp.mode}\n`;
          for (const [inst, role] of Object.entries(deviceConfig.stp.roots || {})) {
            out += `stp instance ${inst} root ${role}\n`;
          }
          if (deviceConfig.stp.bpduProtection) out += `stp bpdu-protection\n`;
          out += `#\n`;
        }
        if (deviceConfig.bfd && deviceConfig.bfd.enabled) {
          out += `bfd\n#\n`;
        }
        if (deviceConfig.dhcp && deviceConfig.dhcp.enabled) {
          out += `dhcp enable\n`;
          if (deviceConfig.l2sec && deviceConfig.l2sec.dhcpSnooping) out += `dhcp snooping enable\n`;
          out += `#\n`;
          for (const [pName, pVal] of Object.entries(deviceConfig.dhcp.pools || {})) {
            out += `ip pool ${pName}\n`;
            if (pVal.network) out += ` network ${pVal.network} mask ${pVal.mask}\n`;
            if (pVal.gateway) out += ` gateway-list ${pVal.gateway}\n`;
            if (pVal.dns) out += ` dns-list ${pVal.dns}\n`;
            if (pVal.excluded) out += ` excluded-ip-address ${pVal.excluded}\n`;
            out += `#\n`;
          }
        } else if (deviceConfig.l2sec && deviceConfig.l2sec.dhcpSnooping) {
          out += `dhcp snooping enable\n#\n`;
        }
        if (deviceConfig.l2sec && deviceConfig.l2sec.daiEnabled) {
          out += `arp anti-attack check user-bind enable\n#\n`;
        }
        for (const [aclNum, rules] of Object.entries(deviceConfig.acl || {})) {
          out += `acl number ${aclNum}\n`;
          rules.forEach(r => { out += ` ${r}\n`; });
          out += `#\n`;
        }
        for (const [etId, et] of Object.entries(deviceConfig.ethTrunks || {})) {
          out += `interface Eth-Trunk${etId}\n`;
          if (et.mode) out += ` mode ${et.mode}\n`;
          if (et.linkType) out += ` port link-type ${et.linkType}\n`;
          if (et.trunkAllowPass && et.trunkAllowPass.length) out += ` port trunk allow-pass vlan ${et.trunkAllowPass.join(' ')}\n`;
          out += `#\n`;
        }
        for (const [iName, iVal] of Object.entries(deviceConfig.interfaces || {})) {
          const hasConfig = iVal.linkType || iVal.ip || iVal.vrrpVip || iVal.natOutbound || iVal.ethTrunk ||
            iVal.stpEdgedPort || iVal.ipv6Enabled || iVal.ipv6Addr || iVal.ospfv3Process ||
            iVal.dhcpSnoopingTrusted || iVal.portIsolate || iVal.arpCheckUserBind ||
            iVal.dhcpSelect || iVal.dhcpRelayServer || iVal.vrrpTrackIf;
          if (hasConfig) {
            out += `interface ${iName}\n`;
            if (iVal.ethTrunk) out += ` eth-trunk ${iVal.ethTrunk}\n`;
            if (iVal.linkType) out += ` port link-type ${iVal.linkType}\n`;
            if (iVal.defaultVlan) out += ` port default vlan ${iVal.defaultVlan}\n`;
            if (iVal.trunkAllowPass && iVal.trunkAllowPass.length) out += ` port trunk allow-pass vlan ${iVal.trunkAllowPass.join(' ')}\n`;
            if (iVal.stpEdgedPort) out += ` stp edged-port enable\n`;
            if (iVal.dhcpSnoopingTrusted) out += ` dhcp snooping trusted\n`;
            if (iVal.portIsolate) out += ` port-isolate enable\n`;
            if (iVal.arpCheckUserBind) out += ` arp anti-attack check user-bind enable\n`;
            if (iVal.ip) out += ` ip address ${iVal.ip}\n`;
            if (iVal.ipv6Enabled) out += ` ipv6 enable\n`;
            if (iVal.ipv6Addr) out += ` ipv6 address ${iVal.ipv6Addr}\n`;
            if (iVal.ipv6Enabled && !iVal.raHalt) out += ` undo ipv6 nd ra halt\n`;
            if (iVal.ospfv3Process) out += ` ospfv3 ${iVal.ospfv3Process} area ${iVal.ospfv3Area || '0'}\n`;
            if (iVal.dhcpSelect) out += ` dhcp select ${iVal.dhcpSelect}\n`;
            if (iVal.dhcpRelayServer) out += ` dhcp relay server-ip ${iVal.dhcpRelayServer}\n`;
            if (iVal.natOutbound) out += ` nat outbound ${iVal.natOutbound}\n`;
            if (iVal.vrrpVip) {
              const vrid = iVal.vrrpVrid || 1;
              out += ` vrrp vrid ${vrid} virtual-ip ${iVal.vrrpVip}\n`;
              if (iVal.vrrpPri && iVal.vrrpPri !== 100) out += ` vrrp vrid ${vrid} priority ${iVal.vrrpPri}\n`;
              if (iVal.vrrpTrackIf) out += ` vrrp vrid ${vrid} track interface ${iVal.vrrpTrackIf} reduced ${iVal.vrrpTrackReduced || 10}\n`;
            }
            out += `#\n`;
          }
        }
        for (const [sName, sVal] of Object.entries(deviceConfig.subInterfaces || {})) {
          out += `interface ${sName}\n`;
          if (sVal.vid) out += ` dot1q termination vid ${sVal.vid}\n`;
          if (sVal.ip) out += ` ip address ${sVal.ip}\n`;
          if (sVal.arpBroadcast) out += ` arp broadcast enable\n`;
          else out += ` ! [告警] 尚未开启 arp broadcast enable，将丢弃终端 ARP 请求\n`;
          out += `#\n`;
        }
        if (deviceConfig.ospf && deviceConfig.ospf.processId) {
          out += `ospf ${deviceConfig.ospf.processId} router-id ${deviceConfig.ospf.routerId || '1.1.1.1'}\n`;
          for (const imp of (deviceConfig.ospf.imports || [])) {
            out += ` import-route ${imp}\n`;
          }
          const areaKeys = new Set([
            ...Object.keys(deviceConfig.ospf.areas || {}),
            ...Object.keys(deviceConfig.ospf.areaOptions || {})
          ]);
          for (const area of areaKeys) {
            out += ` area ${area}\n`;
            const opt = (deviceConfig.ospf.areaOptions || {})[area];
            if (opt && opt.nssa) out += `  nssa${opt.nssaNoSummary ? ' no-summary' : ''}\n`;
            if (opt && opt.stub) out += `  stub\n`;
            if (opt && opt.summaries) {
              opt.summaries.forEach(s => { out += `  abr-summary ${s.network} ${s.mask}\n`; });
            }
            for (const n of ((deviceConfig.ospf.areas || {})[area] || [])) {
              const warn = n.wildcard === '255.255.255.0' ? '  ! [致命错误] 误填正掩码，应改为反掩码 0.0.0.255' : '';
              out += `  network ${n.network} ${n.wildcard}${warn}\n`;
            }
          }
          out += `#\n`;
        }
        if (deviceConfig.ospfv3 && deviceConfig.ospfv3.processId) {
          out += `ospfv3 ${deviceConfig.ospfv3.processId}\n`;
          if (deviceConfig.ospfv3.routerId) out += ` router-id ${deviceConfig.ospfv3.routerId}\n`;
          out += `#\n`;
        }
        if (deviceConfig.bgp && deviceConfig.bgp.asNumber) {
          out += `bgp ${deviceConfig.bgp.asNumber}\n`;
          if (deviceConfig.bgp.routerId) out += ` router-id ${deviceConfig.bgp.routerId}\n`;
          for (const [pIp, pVal] of Object.entries(deviceConfig.bgp.peers || {})) {
            if (pVal.asNumber) out += ` peer ${pIp} as-number ${pVal.asNumber}\n`;
            if (pVal.connectInterface) out += ` peer ${pIp} connect-interface ${pVal.connectInterface}\n`;
            if (pVal.nextHopLocal) out += ` peer ${pIp} next-hop-local\n`;
          }
          for (const imp of (deviceConfig.bgp.imports || [])) out += ` import-route ${imp}\n`;
          out += `#\n`;
        }
        for (const r of (deviceConfig.staticRoutes || [])) {
          out += `ip route-static ${r.dst} ${r.mask} ${r.nexthop}${r.preference !== 60 ? ' preference ' + r.preference : ''}\n`;
        }
        for (const [zName, ifs] of Object.entries((deviceConfig.firewall && deviceConfig.firewall.zones) || {})) {
          if (ifs.length) {
            out += `firewall zone ${zName}\n`;
            ifs.forEach(ifn => { out += ` add interface ${ifn}\n`; });
            out += `#\n`;
          }
        }
        const fwRules = (deviceConfig.firewall && deviceConfig.firewall.rules) || {};
        if (Object.keys(fwRules).length) {
          out += `security-policy\n`;
          for (const [rName, rVal] of Object.entries(fwRules)) {
            out += ` rule name ${rName}\n`;
            if (rVal.sourceZone) out += `  source-zone ${rVal.sourceZone}\n`;
            if (rVal.destZone) out += `  destination-zone ${rVal.destZone}\n`;
            if (rVal.action) out += `  action ${rVal.action}\n`;
          }
          out += `#\n`;
        }
        for (const ns of ((deviceConfig.firewall && deviceConfig.firewall.natServers) || [])) {
          out += `${ns.raw}\n`;
        }
        labTerminalLines.value.push({ type: 'output', text: out });
        return;
      }

      // 2. display ospfv3
      if (sub.includes('ospfv3')) {
        if (!deviceConfig.ospfv3 || !deviceConfig.ospfv3.processId) {
          labTerminalLines.value.push({ type: 'output', text: 'OSPFv3 process is not configured yet.' });
          return;
        }
        let out = `OSPFv3 Process ${deviceConfig.ospfv3.processId} with Router ID ${deviceConfig.ospfv3.routerId || '(NOT SET - 必配!)'}\n`;
        out += `Interface                 Area            IPv6 Address\n`;
        for (const [iName, iVal] of Object.entries(deviceConfig.interfaces || {})) {
          if (iVal.ospfv3Process) {
            out += `${iName.padEnd(26)}${String(iVal.ospfv3Area || '0').padEnd(16)}${iVal.ipv6Addr || 'unassigned'}\n`;
          }
        }
        labTerminalLines.value.push({ type: 'output', text: out });
        return;
      }

      // 3. display ipv6
      if (sub.includes('ipv6')) {
        let out = `Global IPv6 Forwarding: ${(deviceConfig.ipv6 && deviceConfig.ipv6.enabled) ? 'Enabled' : 'Disabled'}\n`;
        out += `Interface                 IPv6 Address/Prefix           RA Advertise   OSPFv3\n`;
        let count = 0;
        for (const [iName, iVal] of Object.entries(deviceConfig.interfaces || {})) {
          if (iVal.ipv6Enabled || iVal.ipv6Addr) {
            count++;
            out += `${iName.padEnd(26)}${(iVal.ipv6Addr || 'Link-Local Only').padEnd(30)}${(iVal.raHalt ? 'Halt(关闭)' : 'Active(开启)').padEnd(15)}${iVal.ospfv3Process ? ('P' + iVal.ospfv3Process + '/A' + iVal.ospfv3Area) : '-'}\n`;
          }
        }
        if (count === 0) out += '(No IPv6-enabled interface yet)\n';
        labTerminalLines.value.push({ type: 'output', text: out });
        return;
      }

      // 4. display ospf peer / display ospf
      if (sub.includes('ospf')) {
        const nets = (deviceConfig.ospf.areas && (deviceConfig.ospf.areas['0'] || deviceConfig.ospf.areas['0.0.0.0'])) || [];
        const hasWrongMask = nets.some(n => n.wildcard === '255.255.255.0');
        if (!deviceConfig.ospf.processId) {
          labTerminalLines.value.push({ type: 'output', text: 'OSPF process is not configured yet.' });
        } else if (hasWrongMask) {
          labTerminalLines.value.push({
            type: 'error',
            text: `OSPF Process ${deviceConfig.ospf.processId} with Router ID ${deviceConfig.ospf.routerId || '1.1.1.1'}\n Neighbors: 0 (Down)\n [WARN] 排错提示：检测到 Area 0 存在正掩码 255.255.255.0 宣告，接口无法激活 OSPF！请 undo 后改用反掩码 0.0.0.255。`
          });
        } else {
          let extra = '';
          for (const [aId, opt] of Object.entries(deviceConfig.ospf.areaOptions || {})) {
            if (opt.nssa) extra += `\n Area ${aId}: Type=NSSA${opt.nssaNoSummary ? ' (No-Summary)' : ''}`;
            if (opt.stub) extra += `\n Area ${aId}: Type=Stub`;
            if (opt.summaries && opt.summaries.length) {
              extra += `\n Area ${aId} ABR-Summary: ${opt.summaries.map(s => s.network + '/' + s.mask).join(', ')}`;
            }
          }
          if (deviceConfig.ospf.imports && deviceConfig.ospf.imports.length) {
            extra += `\n Imported External Routes: ${deviceConfig.ospf.imports.join(', ')}`;
          }
          labTerminalLines.value.push({
            type: 'output',
            text: `OSPF Process ${deviceConfig.ospf.processId} with Router ID ${deviceConfig.ospf.routerId || '1.1.1.1'}\n Area 0.0.0.0 interface 192.168.10.1's neighbors\n Router ID: 2.2.2.2   Address: 192.168.10.2   State: Full   Mode:Nbr is Master   Priority: 1${extra}`
          });
        }
        return;
      }

      // 5. display vrrp
      if (sub.includes('vrrp')) {
        let out = 'Interface         VRID  State   Priority  Virtual-IP       Track-Interface\n';
        let found = 0;
        for (const [iName, iVal] of Object.entries(deviceConfig.interfaces || {})) {
          if (iVal.vrrpVip) {
            found++;
            const vrid = iVal.vrrpVrid || 1;
            const pri = iVal.vrrpPri || 100;
            const st = pri > 100 ? 'Master' : 'Backup';
            const trk = iVal.vrrpTrackIf ? `${iVal.vrrpTrackIf} (-${iVal.vrrpTrackReduced})` : '-';
            out += `${iName.padEnd(18)}${String(vrid).padEnd(6)}${st.padEnd(8)}${String(pri).padEnd(10)}${iVal.vrrpVip.padEnd(17)}${trk}\n`;
          }
        }
        labTerminalLines.value.push({ type: 'output', text: found ? out : 'No VRRP group configured yet.' });
        return;
      }

      // 6. display dhcp snooping / display port-isolate / display ip pool / display dhcp
      if (sub.includes('dhcp snooping') || sub.includes('port-isolate')) {
        let out = `DHCP Snooping Global: ${(deviceConfig.l2sec && deviceConfig.l2sec.dhcpSnooping) ? 'Enabled' : 'Disabled'}\n`;
        const trusted = [];
        const isolated = [];
        const daiPorts = [];
        for (const [iName, iVal] of Object.entries(deviceConfig.interfaces || {})) {
          if (iVal.dhcpSnoopingTrusted) trusted.push(iName);
          if (iVal.portIsolate) isolated.push(iName);
          if (iVal.arpCheckUserBind) daiPorts.push(iName);
        }
        out += `Trusted Ports       : ${trusted.join(', ') || '(none - 上联口务必配 trusted!)'}\n`;
        out += `Port-Isolate Ports  : ${isolated.join(', ') || '(none)'}\n`;
        out += `DAI (ARP Check)     : ${daiPorts.join(', ') || ((deviceConfig.l2sec && deviceConfig.l2sec.daiEnabled) ? 'Global Enabled' : '(none)')}\n`;
        labTerminalLines.value.push({ type: 'output', text: out });
        return;
      }

      if (sub.includes('ip pool') || sub.includes('dhcp')) {
        let out = `Global DHCP Service: ${(deviceConfig.dhcp && deviceConfig.dhcp.enabled) ? 'Enabled' : 'Disabled'}\n`;
        const pools = Object.entries((deviceConfig.dhcp && deviceConfig.dhcp.pools) || {});
        if (pools.length) {
          out += '--- IP Pools ---\n';
          for (const [pName, pVal] of pools) {
            out += `Pool [${pName}]: network=${pVal.network || '-'} mask=${pVal.mask || '-'} gw=${pVal.gateway || '-'} dns=${pVal.dns || '-'} excluded=${pVal.excluded || '-'}\n`;
          }
        }
        const relays = Object.entries(deviceConfig.interfaces || {}).filter(([, v]) => v.dhcpSelect === 'relay' || v.dhcpRelayServer);
        if (relays.length) {
          out += '--- DHCP Relay Interfaces ---\n';
          relays.forEach(([iName, iVal]) => {
            out += `${iName}: mode=${iVal.dhcpSelect || '-'}  server-ip=${iVal.dhcpRelayServer || '(not set)'}\n`;
          });
        }
        labTerminalLines.value.push({ type: 'output', text: out });
        return;
      }

      // 7. display acl
      if (sub.includes('acl')) {
        const entries = Object.entries(deviceConfig.acl || {});
        if (!entries.length) {
          labTerminalLines.value.push({ type: 'output', text: 'No ACL configured yet.' });
          return;
        }
        let out = '';
        for (const [num, rules] of entries) {
          out += `Basic/Advanced ACL ${num}, ${rules.length} rule(s)\n`;
          rules.forEach((r, idx) => { out += `  ${(idx + 1) * 5}: ${r}\n`; });
        }
        labTerminalLines.value.push({ type: 'output', text: out });
        return;
      }

      // 8. display nat
      if (sub.includes('nat')) {
        let out = '--- NAT Outbound (Easy-IP) ---\n';
        let hasOut = false;
        for (const [iName, iVal] of Object.entries(deviceConfig.interfaces || {})) {
          if (iVal.natOutbound) {
            hasOut = true;
            out += `Interface: ${iName}  ACL: ${iVal.natOutbound}  Type: Easy-IP\n`;
          }
        }
        if (!hasOut) out += '(none)\n';
        out += '--- NAT Server (Static Port Mapping) ---\n';
        const servers = (deviceConfig.firewall && deviceConfig.firewall.natServers) || [];
        if (servers.length) {
          servers.forEach(s => { out += `Global ${s.globalIp}  <==>  Inside ${s.insideIp}  (${s.raw})\n`; });
        } else {
          out += '(none)\n';
        }
        labTerminalLines.value.push({ type: 'output', text: out });
        return;
      }

      // 9. display bfd
      if (sub.includes('bfd')) {
        if (!deviceConfig.bfd || !deviceConfig.bfd.enabled) {
          labTerminalLines.value.push({ type: 'output', text: 'BFD is not enabled globally.' });
          return;
        }
        let out = 'BFD Global Status: Enabled\nLocalDiscr  RemoteDiscr  PeerIpAddr       State   Interface\n';
        const primary = (deviceConfig.staticRoutes || [])[0];
        if (primary) {
          out += `1           2            ${primary.nexthop.padEnd(17)}Up      GigabitEthernet0/0/1\n`;
        } else {
          out += '(No active BFD session yet)\n';
        }
        labTerminalLines.value.push({ type: 'output', text: out });
        return;
      }

      // 10. display ip routing-table / dis ip rou
      if (sub.includes('ip routing') || sub.includes('ip rou')) {
        let out = 'Destination/Mask    Proto   Pre  Cost   NextHop         Interface\n127.0.0.0/8         Direct  0    0      127.0.0.1       InLoopBack0\n';
        for (const [iName, iVal] of Object.entries(deviceConfig.interfaces || {})) {
          if (iVal.ip) {
            out += `${iVal.ip.replace(/\s+/, '/').padEnd(20)}Direct  0    0      127.0.0.1       ${iName}\n`;
          }
        }
        const sorted = [...(deviceConfig.staticRoutes || [])].sort((a, b) => a.preference - b.preference);
        sorted.forEach((r, idx) => {
          const activeTag = idx === 0 ? ' [主用生效]' : ' [浮动备用]';
          out += `${(r.dst + '/' + (r.mask === '0.0.0.0' ? '0' : r.mask)).padEnd(20)}Static  ${String(r.preference).padEnd(5)}0      ${r.nexthop.padEnd(16)}GE0/0/${idx + 1}${activeTag}\n`;
        });
        labTerminalLines.value.push({ type: 'output', text: out });
        return;
      }

      // 11. display bgp peer
      if (sub.includes('bgp')) {
        let out = `BGP local router ID : ${deviceConfig.bgp.routerId || '0.0.0.0'}\nLocal AS number : ${deviceConfig.bgp.asNumber || 'N/A'}\nPeer            V    AS      MsgRcvd  MsgSent  State\n`;
        for (const [pIp, pVal] of Object.entries(deviceConfig.bgp.peers || {})) {
          const st = pVal.connectInterface && pVal.asNumber ? 'Established' : 'Active';
          out += `${pIp.padEnd(16)}4    ${String(pVal.asNumber || '-').padEnd(8)}12       12       ${st}\n`;
        }
        labTerminalLines.value.push({ type: 'output', text: out });
        return;
      }

      // 12. display eth-trunk
      if (sub.includes('eth-trunk')) {
        let out = '';
        for (const [etId, et] of Object.entries(deviceConfig.ethTrunks || {})) {
          out += `Eth-Trunk${etId}'s state information is:\nWorkingMode: ${(et.mode || 'NORMAL').toUpperCase()}  LinkType: ${et.linkType || '-'}  AllowVLAN: ${(et.trunkAllowPass || []).join(',') || '-'}\nMembers: ${(et.members || []).join(', ') || '(none)'}\n`;
        }
        labTerminalLines.value.push({ type: 'output', text: out || 'No Eth-Trunk interface configured.' });
        return;
      }

      // 13. display stp
      if (sub.includes('stp')) {
        let out = `STP Mode: ${(deviceConfig.stp.mode || 'stp').toUpperCase()}  |  BPDU-Protection: ${deviceConfig.stp.bpduProtection ? 'Enabled' : 'Disabled'}\n`;
        for (const [inst, role] of Object.entries(deviceConfig.stp.roots || {})) {
          out += `Instance ${inst}: Root ${role}\n`;
        }
        for (const [iName, iVal] of Object.entries(deviceConfig.interfaces || {})) {
          if (iVal.stpEdgedPort) out += `${iName}: Role=DESI  STP State=FORWARDING  (Edged-Port)\n`;
        }
        labTerminalLines.value.push({ type: 'output', text: out });
        return;
      }

      // 14. display firewall zone / security-policy
      if (sub.includes('firewall') || sub.includes('security-policy')) {
        let out = 'USG Firewall Zones:\n';
        for (const [z, ifs] of Object.entries((deviceConfig.firewall && deviceConfig.firewall.zones) || {})) {
          out += ` ${z.padEnd(10)}: ${ifs.join(', ') || '(empty)'}\n`;
        }
        out += 'Security Policies:\n';
        for (const [rn, rv] of Object.entries((deviceConfig.firewall && deviceConfig.firewall.rules) || {})) {
          out += ` rule ${rn}: ${rv.sourceZone || '*'} -> ${rv.destZone || '*'} action ${rv.action || 'deny'}\n`;
        }
        labTerminalLines.value.push({ type: 'output', text: out });
        return;
      }

      // 15. display vlan（动态映射真实 Access / Trunk / Eth-Trunk 端口归属）
      if (sub.includes('vlan')) {
        let out = 'The total number of VLANs is : ' + deviceConfig.vlans.size + '\n--------------------------------------------------------------------\nU: Up;         D: Down;         TG: Tagged;         UT: Untagged\nVID  Type    Ports\n--------------------------------------------------------------------\n';
        const sortedVids = Array.from(deviceConfig.vlans).sort((a, b) => a - b);
        for (const v of sortedVids) {
          const ports = [];
          for (const [iName, iVal] of Object.entries(deviceConfig.interfaces || {})) {
            if (iName.startsWith('Vlanif')) continue;
            const shortName = iName.replace('GigabitEthernet', 'GE').replace('Ethernet', 'Eth');
            if (iVal.linkType === 'access' && iVal.defaultVlan === v) {
              ports.push(`UT:${shortName}(U)`);
            } else if (iVal.linkType === 'trunk' && Array.isArray(iVal.trunkAllowPass) && iVal.trunkAllowPass.includes(v)) {
              ports.push(`TG:${shortName}(U)`);
            } else if (v === 1 && !iVal.defaultVlan && !iVal.linkType && (iName.startsWith('Ethernet') || iName.startsWith('GigabitEthernet0/'))) {
              ports.push(`UT:${shortName}(U)`);
            }
          }
          for (const [etId, et] of Object.entries(deviceConfig.ethTrunks || {})) {
            if (et.linkType === 'trunk' && Array.isArray(et.trunkAllowPass) && et.trunkAllowPass.includes(v)) {
              ports.push(`TG:Eth-Trunk${etId}(U)`);
            }
          }
          out += `${String(v).padEnd(5)}common  ${ports.join('  ') || '(none)'}\n`;
        }
        labTerminalLines.value.push({ type: 'output', text: out });
        return;
      }

      // 16. display ip interface brief / dis ip int b
      if (sub.includes('ip int')) {
        let out = 'Interface                         IP Address/Mask      Physical   Protocol\n';
        for (const [iName, iVal] of Object.entries(deviceConfig.interfaces || {})) {
          if (iName.startsWith('Vlanif') && !iVal.ip) continue;
          const ipLabel = iVal.ip ? iVal.ip.replace(/\s+/, '/') : 'unassigned';
          out += `${iName.padEnd(34)}${ipLabel.padEnd(21)}up         up\n`;
        }
        for (const [sName, sVal] of Object.entries(deviceConfig.subInterfaces || {})) {
          const ipLabel = sVal.ip ? sVal.ip.replace(/\s+/, '/') : 'unassigned';
          out += `${sName.padEnd(34)}${ipLabel.padEnd(21)}up         ${sVal.arpBroadcast ? 'up' : 'up(NO-ARP)'}\n`;
        }
        labTerminalLines.value.push({ type: 'output', text: out });
        return;
      }

      if (sub.includes('this')) {
        labTerminalLines.value.push({ type: 'output', text: `#\n [Current View: ${currentPrompt.value}]\n#` });
        return;
      }

      labTerminalLines.value.push({ type: 'info', text: 'Display output ready. (支持 cur/vlan/ospf/ospfv3/ipv6/vrrp/ip pool/dhcp snooping/acl/nat/bfd/ip routing-table/ip int brief)' });
    }

    function evaluateCheckpointKey(tKey) {
      if (tKey === 'vlan:10,20') {
        return deviceConfig.vlans.has(10) && deviceConfig.vlans.has(20);
      } else if (tKey === 'port:e0/0/1:access:10') {
        const i = deviceConfig.interfaces['Ethernet0/0/1'];
        return !!(i && i.linkType === 'access' && i.defaultVlan === 10);
      } else if (tKey === 'port:e0/0/2:access:20') {
        const i = deviceConfig.interfaces['Ethernet0/0/2'];
        return !!(i && i.linkType === 'access' && i.defaultVlan === 20);
      } else if (tKey === 'port:g0/0/1:trunk:10,20') {
        const i = deviceConfig.interfaces['GigabitEthernet0/0/1'];
        return !!(i && i.linkType === 'trunk' && i.trunkAllowPass && i.trunkAllowPass.includes(10) && i.trunkAllowPass.includes(20));
      } else if (tKey === 'vlanif:10:192.168.10.1') {
        const i = deviceConfig.interfaces['Vlanif10'];
        return !!(i && i.ip && i.ip.includes('192.168.10.1'));
      } else if (tKey === 'vlanif:20:192.168.20.1') {
        const i = deviceConfig.interfaces['Vlanif20'];
        return !!(i && i.ip && i.ip.includes('192.168.20.1'));
      } else if (tKey === 'ospf:1:1.1.1.1') {
        return deviceConfig.ospf.processId === 1 && deviceConfig.ospf.routerId === '1.1.1.1';
      } else if (tKey === 'ospf:area:0') {
        return !!deviceConfig.ospf.areas['0'] || !!deviceConfig.ospf.areas['0.0.0.0'];
      } else if (tKey === 'ospf:net:192.168.1.0:0.0.0.255') {
        const nets = deviceConfig.ospf.areas['0'] || deviceConfig.ospf.areas['0.0.0.0'] || [];
        return nets.some(n => n.network === '192.168.1.0' && n.wildcard === '0.0.0.255');
      } else if (tKey === 'ospf:net:10.0.0.0:0.0.0.3') {
        const nets = deviceConfig.ospf.areas['0'] || deviceConfig.ospf.areas['0.0.0.0'] || [];
        return nets.some(n => n.network === '10.0.0.0' && n.wildcard === '0.0.0.3');
      } else if (tKey === 'acl:2000') {
        return !!deviceConfig.acl[2000];
      } else if (tKey === 'acl:rule:192.168.1.0') {
        const rules = deviceConfig.acl[2000] || [];
        return rules.some(r => r.includes('192.168.1.0'));
      } else if (tKey === 'nat:outbound:2000') {
        const i = deviceConfig.interfaces['GigabitEthernet0/0/2'];
        return !!(i && i.natOutbound === 2000);
      } else if (tKey === 'vrrp:vrid1:vip:192.168.10.254') {
        const i = deviceConfig.interfaces['Vlanif10'];
        return !!(i && i.vrrpVip === '192.168.10.254');
      } else if (tKey === 'vrrp:vrid1:pri:120') {
        const i = deviceConfig.interfaces['Vlanif10'];
        return !!(i && i.vrrpPri === 120);
      } else if (tKey === 'dhcp:enable') {
        return !!deviceConfig.dhcp.enabled;
      } else if (tKey === 'dhcp:pool:office_pool') {
        const p = deviceConfig.dhcp.pools['office_pool'];
        return !!(p && p.network === '192.168.10.0' && p.gateway === '192.168.10.1');
      } else if (tKey === 'dhcp:excluded') {
        const p = deviceConfig.dhcp.pools['office_pool'];
        return !!(p && p.excluded && p.excluded.includes('192.168.10.200'));
      // ===== 实验七至十三检查点 =====
      } else if (tKey === 'ethtrunk:1:lacp-static') {
        const et = deviceConfig.ethTrunks['1'];
        return !!(et && et.mode === 'lacp-static');
      } else if (tKey === 'ethtrunk:1:trunk:10,20') {
        const et = deviceConfig.ethTrunks['1'];
        return !!(et && et.linkType === 'trunk' && et.trunkAllowPass && et.trunkAllowPass.includes(10) && et.trunkAllowPass.includes(20));
      } else if (tKey === 'ethtrunk:member:g0/0/1:1') {
        const i = deviceConfig.interfaces['GigabitEthernet0/0/1'];
        return !!(i && i.ethTrunk === 1);
      } else if (tKey === 'ethtrunk:member:g0/0/2:1') {
        const i = deviceConfig.interfaces['GigabitEthernet0/0/2'];
        return !!(i && i.ethTrunk === 1);
      } else if (tKey === 'stp:mode:mstp') {
        return !!(deviceConfig.stp && deviceConfig.stp.mode === 'mstp');
      } else if (tKey === 'stp:root:1:primary') {
        return !!(deviceConfig.stp && deviceConfig.stp.roots && deviceConfig.stp.roots['1'] === 'primary');
      } else if (tKey === 'stp:edged:e0/0/1') {
        const i = deviceConfig.interfaces['Ethernet0/0/1'];
        return !!(i && i.stpEdgedPort);
      } else if (tKey === 'stp:bpdu-protection') {
        return !!(deviceConfig.stp && deviceConfig.stp.bpduProtection);
      } else if (tKey === 'subif:g0/0/1.10:vid10:192.168.10.1') {
        const s = deviceConfig.subInterfaces['GigabitEthernet0/0/1.10'];
        return !!(s && s.vid === 10 && s.ip && s.ip.includes('192.168.10.1'));
      } else if (tKey === 'subif:g0/0/1.10:arp') {
        const s = deviceConfig.subInterfaces['GigabitEthernet0/0/1.10'];
        return !!(s && s.arpBroadcast);
      } else if (tKey === 'subif:g0/0/1.20:vid20:192.168.20.1') {
        const s = deviceConfig.subInterfaces['GigabitEthernet0/0/1.20'];
        return !!(s && s.vid === 20 && s.ip && s.ip.includes('192.168.20.1'));
      } else if (tKey === 'subif:g0/0/1.20:arp') {
        const s = deviceConfig.subInterfaces['GigabitEthernet0/0/1.20'];
        return !!(s && s.arpBroadcast);
      } else if (tKey === 'bfd:enable') {
        return !!(deviceConfig.bfd && deviceConfig.bfd.enabled);
      } else if (tKey === 'route:default:202.100.1.1') {
        return (deviceConfig.staticRoutes || []).some(r => r.dst === '0.0.0.0' && (r.mask === '0.0.0.0' || r.mask === '0') && r.nexthop === '202.100.1.1');
      } else if (tKey === 'route:default:211.90.1.1:pref100') {
        return (deviceConfig.staticRoutes || []).some(r => r.dst === '0.0.0.0' && (r.mask === '0.0.0.0' || r.mask === '0') && r.nexthop === '211.90.1.1' && r.preference === 100);
      } else if (tKey === 'bgp:65001:rid:1.1.1.1') {
        return !!(deviceConfig.bgp && deviceConfig.bgp.asNumber === 65001 && deviceConfig.bgp.routerId === '1.1.1.1');
      } else if (tKey === 'bgp:peer:2.2.2.2:65001') {
        const p = deviceConfig.bgp && deviceConfig.bgp.peers && deviceConfig.bgp.peers['2.2.2.2'];
        return !!(p && p.asNumber === 65001);
      } else if (tKey === 'bgp:peer:2.2.2.2:loopback0') {
        const p = deviceConfig.bgp && deviceConfig.bgp.peers && deviceConfig.bgp.peers['2.2.2.2'];
        return !!(p && (p.connectInterface || '').includes('loopback0'));
      } else if (tKey === 'bgp:peer:2.2.2.2:next-hop-local') {
        const p = deviceConfig.bgp && deviceConfig.bgp.peers && deviceConfig.bgp.peers['2.2.2.2'];
        return !!(p && p.nextHopLocal);
      } else if (tKey === 'bgp:import:ospf1') {
        return !!(deviceConfig.bgp && (deviceConfig.bgp.imports || []).some(x => x.replace(/\s+/g, '').toLowerCase() === 'ospf1'));
      } else if (tKey === 'fw:zone:trust:g1/0/1') {
        const z = deviceConfig.firewall && deviceConfig.firewall.zones && deviceConfig.firewall.zones.trust;
        return !!(z && z.some(x => x.toLowerCase().includes('1/0/1')));
      } else if (tKey === 'fw:zone:untrust:g1/0/2') {
        const z = deviceConfig.firewall && deviceConfig.firewall.zones && deviceConfig.firewall.zones.untrust;
        return !!(z && z.some(x => x.toLowerCase().includes('1/0/2')));
      } else if (tKey === 'fw:policy:trust:untrust:permit') {
        const rules = (deviceConfig.firewall && deviceConfig.firewall.rules) || {};
        return Object.values(rules).some(r => r.sourceZone === 'trust' && r.destZone === 'untrust' && r.action === 'permit');
      } else if (tKey === 'fw:natserver:202.100.1.10:192.168.10.100') {
        const ns = (deviceConfig.firewall && deviceConfig.firewall.natServers) || [];
        return ns.some(n => n.globalIp === '202.100.1.10' && n.insideIp === '192.168.10.100');
      } else if (tKey === 'tshoot:displayed') {
        return !!deviceConfig.tshootDisplayed;
      } else if (tKey === 'tshoot:ospf:fixed') {
        const nets = deviceConfig.ospf.areas['0'] || deviceConfig.ospf.areas['0.0.0.0'] || [];
        const hasWrong = nets.some(n => n.wildcard === '255.255.255.0');
        const hasRight = nets.some(n => n.network === '192.168.10.0' && n.wildcard === '0.0.0.255');
        return !hasWrong && hasRight;
      // ===== 实验十四至十七新增高频实验检查点 =====
      } else if (tKey === 'ipv6:enable') {
        return !!(deviceConfig.ipv6 && deviceConfig.ipv6.enabled);
      } else if (tKey === 'if:g0/0/1:ipv6:2001:db8:10::1') {
        const i = deviceConfig.interfaces['GigabitEthernet0/0/1'];
        return !!(i && i.ipv6Enabled && i.ipv6Addr && i.ipv6Addr.toLowerCase().includes('2001:db8:10::1'));
      } else if (tKey === 'if:g0/0/1:ra:enabled') {
        const i = deviceConfig.interfaces['GigabitEthernet0/0/1'];
        return !!(i && i.ipv6Enabled && i.raHalt === false);
      } else if (tKey === 'ospfv3:1:rid:1.1.1.1') {
        return !!(deviceConfig.ospfv3 && deviceConfig.ospfv3.processId === 1 && deviceConfig.ospfv3.routerId === '1.1.1.1');
      } else if (tKey === 'if:g0/0/1:ospfv3:1:area0') {
        const i = deviceConfig.interfaces['GigabitEthernet0/0/1'];
        return !!(i && i.ospfv3Process === 1 && (i.ospfv3Area === '0' || i.ospfv3Area === '0.0.0.0'));
      } else if (tKey === 'l2sec:dhcp-snooping') {
        return !!(deviceConfig.l2sec && deviceConfig.l2sec.dhcpSnooping);
      } else if (tKey === 'if:g0/0/1:dhcp-snooping:trusted') {
        const i = deviceConfig.interfaces['GigabitEthernet0/0/1'];
        return !!(i && i.dhcpSnoopingTrusted);
      } else if (tKey === 'if:e0/0/1:port-isolate') {
        const i = deviceConfig.interfaces['Ethernet0/0/1'];
        return !!(i && i.portIsolate);
      } else if (tKey === 'if:e0/0/1:dai') {
        const i = deviceConfig.interfaces['Ethernet0/0/1'];
        return !!((i && i.arpCheckUserBind) || (deviceConfig.l2sec && deviceConfig.l2sec.daiEnabled));
      } else if (tKey === 'ospf:area:1:nssa') {
        const opt = (deviceConfig.ospf.areaOptions || {})['1'] || (deviceConfig.ospf.areaOptions || {})['0.0.0.1'];
        return !!(opt && opt.nssa);
      } else if (tKey === 'ospf:area:1:summary:172.16.0.0:255.255.252.0') {
        const opt = (deviceConfig.ospf.areaOptions || {})['1'] || (deviceConfig.ospf.areaOptions || {})['0.0.0.1'];
        return !!(opt && (opt.summaries || []).some(s => s.network === '172.16.0.0' && (s.mask === '255.255.252.0' || s.mask === '22')));
      } else if (tKey === 'ospf:import:static') {
        return !!(deviceConfig.ospf && (deviceConfig.ospf.imports || []).some(x => x.includes('static')));
      } else if (tKey === 'vlanif:10:dhcp-relay:10.0.100.10') {
        const i = deviceConfig.interfaces['Vlanif10'];
        return !!(i && i.dhcpSelect === 'relay' && i.dhcpRelayServer === '10.0.100.10');
      } else if (tKey === 'vrrp:vrid10:vip:192.168.10.254:pri:120') {
        const i = deviceConfig.interfaces['Vlanif10'];
        return !!(i && i.vrrpVrid === 10 && i.vrrpVip === '192.168.10.254' && i.vrrpPri === 120);
      } else if (tKey === 'vrrp:vrid10:track:g0/0/2:30') {
        const i = deviceConfig.interfaces['Vlanif10'];
        return !!(i && i.vrrpTrackIf === 'GigabitEthernet0/0/2' && i.vrrpTrackReduced === 30);
      } else if (tKey === 'wlan:capwap:vlanif100') {
        return !!(deviceConfig.wlan && deviceConfig.wlan.capwapSrc === 'vlanif100');
      } else if (tKey === 'wlan:security:wpa2') {
        return !!(deviceConfig.wlan && deviceConfig.wlan.secWpa2);
      } else if (tKey === 'wlan:ssid:office') {
        return !!(deviceConfig.wlan && deviceConfig.wlan.ssid.toLowerCase() === 'office-wifi');
      } else if (tKey === 'wlan:vap:direct:vlan20') {
        return !!(deviceConfig.wlan && deviceConfig.wlan.vapDirect && deviceConfig.wlan.vapVlan === 20);
      } else if (tKey === 'ssh:stelnet:enable') {
        return !!(deviceConfig.ssh && deviceConfig.ssh.stelnet);
      } else if (tKey === 'ssh:aaa:user:admin') {
        const u = deviceConfig.ssh && deviceConfig.ssh.users && deviceConfig.ssh.users.admin;
        return !!(u && u.hasPass && u.ssh);
      } else if (tKey === 'ssh:vty:aaa') {
        return !!(deviceConfig.ssh && deviceConfig.ssh.vtyAaa);
      } else if (tKey === 'ssh:vty:inbound:ssh') {
        return !!(deviceConfig.ssh && deviceConfig.ssh.vtyInboundSsh);
      } else if (tKey === 'ipsec:acl:3000') {
        const rules3000 = (deviceConfig.acl && deviceConfig.acl['3000']) || [];
        return rules3000.some(r => {
          const rl = String(r).toLowerCase();
          return rl.includes('permit') && rl.includes('192.168.10.0') && rl.includes('192.168.20.0');
        });
      } else if (tKey === 'ipsec:proposal:p1') {
        const p = deviceConfig.ipsec && deviceConfig.ipsec.proposals && deviceConfig.ipsec.proposals.p1;
        return !!(p && p.aes128);
      } else if (tKey === 'ipsec:ike:peer1') {
        const p = deviceConfig.ipsec && deviceConfig.ipsec.ikePeers && deviceConfig.ipsec.ikePeers.peer1;
        return !!(p && p.remote === '202.100.2.2');
      } else if (tKey === 'ipsec:policy:applied:g0/0/1') {
        const app = deviceConfig.ipsec && deviceConfig.ipsec.appliedIf && deviceConfig.ipsec.appliedIf['GigabitEthernet0/0/1'];
        return !!(app && app.toLowerCase() === 'map1');
      }
      return false;
    }

    function evaluateLabCheckpoints() {
      const lab = activeLab.value;
      if (!lab || !lab.checkpoints) return;
      if (!labCheckResults[lab.id]) {
        labCheckResults[lab.id] = {};
      }
      const curMap = labCheckResults[lab.id];
      const perPt = Math.round(100 / Math.max(1, lab.checkpoints.length));

      for (const cp of lab.checkpoints) {
        const wasPassed = !!curMap[cp.id];
        const isPassed = evaluateCheckpointKey(cp.target_key);

        if (isPassed) {
          sessionPassedCps.add(cp.id);
          if (!wasPassed) {
            curMap[cp.id] = true;
            labTerminalLines.value.push({
              type: 'success',
              text: `[考场打分] [OK] 达成得分检查点: ${cp.title} (+${perPt}%)`
            });
          }
        } else if (!isPassed && wasPassed && sessionPassedCps.has(cp.id)) {
          sessionPassedCps.delete(cp.id);
          curMap[cp.id] = false;
          labTerminalLines.value.push({
            type: 'error',
            text: `[考场打分] [WARN] 检查点状态因撤销/变更已失效: ${cp.title}`
          });
        }
      }
      saveLabProgress();
    }

    function autoApplyLabSolution() {
      const sol = activeLab.value.reference_solution || [];
      if (!sol.length) return;
      initLabDevice();
      labCheckResults[activeLab.value.id] = {};
      for (const line of sol) {
        const clean = line.trim();
        if (clean) {
          labTerminalLines.value.push({
            type: 'cmd',
            prompt: currentPrompt.value,
            text: clean
          });
          executeVrpCommand(clean);
          evaluateLabCheckpoints();
        }
      }
      scrollTerminalBottom();
      labTerminalLines.value.push({
        type: 'success',
        text: '[PASS] [考场模拟] 满分标准配置已全部下发并成功演练！达成率: 100%！'
      });
    }

    return {
      quickCmdButtons, activeLab, completedCheckpointCount, labScore, vrpLabPassedCount, currentPrompt,
      isCpDone, getLabCompletedCount, loadLabs, switchLab, initLabDevice,
      clearTerminal, resetLabDevice, scrollTerminalBottom,
      handleLabHistoryUp, handleLabHistoryDown, handleLabTabComplete,
      runQuickCommand, handleLabCommandSubmit, normalizeIfName,
      executeVrpCommand, handleDisplayCommand, evaluateLabCheckpoints, autoApplyLabSolution
    };
  };
})(window);

export const createVrpLabEngine = window.RKQuiz.createVrpLabEngine;
