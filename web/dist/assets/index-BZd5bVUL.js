var It=Object.defineProperty;var Pt=(r,e,t)=>e in r?It(r,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):r[e]=t;var C=(r,e,t)=>Pt(r,typeof e!="symbol"?e+"":e,t);import{c as _t,a as Mt,w as We,d as Xe,r as Y,b as de,V as Et,e as jt}from"./vue-YLGEwjtv.js";import{k as Ft}from"./katex-Dc8nsIP1.js";import{C as et,r as Lt}from"./chart-BFiZxoik.js";import{D as Dt}from"./dexie-83_UouG7.js";(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const a of s)if(a.type==="childList")for(const p of a.addedNodes)p.tagName==="LINK"&&p.rel==="modulepreload"&&n(p)}).observe(document,{childList:!0,subtree:!0});function t(s){const a={};return s.integrity&&(a.integrity=s.integrity),s.referrerPolicy&&(a.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?a.credentials="include":s.crossOrigin==="anonymous"?a.credentials="omit":a.credentials="same-origin",a}function n(s){if(s.ep)return;s.ep=!0;const a=t(s);fetch(s.href,a)}})();const Bt="modulepreload",Qt=function(r){return"/"+r},$e={},q=function(e,t,n){let s=Promise.resolve();if(t&&t.length>0){let p=function(l){return Promise.all(l.map(c=>Promise.resolve(c).then(u=>({status:"fulfilled",value:u}),u=>({status:"rejected",reason:u}))))};document.getElementsByTagName("link");const i=document.querySelector("meta[property=csp-nonce]"),x=(i==null?void 0:i.nonce)||(i==null?void 0:i.getAttribute("nonce"));s=p(t.map(l=>{if(l=Qt(l),l in $e)return;$e[l]=!0;const c=l.endsWith(".css"),u=c?'[rel="stylesheet"]':"";if(document.querySelector(`link[href="${l}"]${u}`))return;const b=document.createElement("link");if(b.rel=c?"stylesheet":Bt,c||(b.as="script"),b.crossOrigin="",b.href=l,x&&b.setAttribute("nonce",x),document.head.appendChild(b),c)return new Promise((T,y)=>{b.addEventListener("load",T),b.addEventListener("error",()=>y(new Error(`Unable to preload CSS for ${l}`)))})}))}function a(p){const i=new Event("vite:preloadError",{cancelable:!0});if(i.payload=p,window.dispatchEvent(i),!i.defaultPrevented)throw p}return s.then(p=>{for(const i of p||[])i.status==="rejected"&&a(i.reason);return e().catch(a)})};function Te(){return{async:!1,breaks:!1,extensions:null,gfm:!0,hooks:null,pedantic:!1,renderer:null,silent:!1,tokenizer:null,walkTokens:null}}var U=Te();function tt(r){U=r}var se={exec:()=>null};function z(r,e=""){let t=typeof r=="string"?r:r.source;const n={replace:(s,a)=>{let p=typeof a=="string"?a:a.source;return p=p.replace(F.caret,"$1"),t=t.replace(s,p),n},getRegex:()=>new RegExp(t,e)};return n}var F={codeRemoveIndent:/^(?: {1,4}| {0,3}\t)/gm,outputLinkReplace:/\\([\[\]])/g,indentCodeCompensation:/^(\s+)(?:```)/,beginningSpace:/^\s+/,endingHash:/#$/,startingSpaceChar:/^ /,endingSpaceChar:/ $/,nonSpaceChar:/[^ ]/,newLineCharGlobal:/\n/g,tabCharGlobal:/\t/g,multipleSpaceGlobal:/\s+/g,blankLine:/^[ \t]*$/,doubleBlankLine:/\n[ \t]*\n[ \t]*$/,blockquoteStart:/^ {0,3}>/,blockquoteSetextReplace:/\n {0,3}((?:=+|-+) *)(?=\n|$)/g,blockquoteSetextReplace2:/^ {0,3}>[ \t]?/gm,listReplaceTabs:/^\t+/,listReplaceNesting:/^ {1,4}(?=( {4})*[^ ])/g,listIsTask:/^\[[ xX]\] /,listReplaceTask:/^\[[ xX]\] +/,anyLine:/\n.*\n/,hrefBrackets:/^<(.*)>$/,tableDelimiter:/[:|]/,tableAlignChars:/^\||\| *$/g,tableRowBlankLine:/\n[ \t]*$/,tableAlignRight:/^ *-+: *$/,tableAlignCenter:/^ *:-+: *$/,tableAlignLeft:/^ *:-+ *$/,startATag:/^<a /i,endATag:/^<\/a>/i,startPreScriptTag:/^<(pre|code|kbd|script)(\s|>)/i,endPreScriptTag:/^<\/(pre|code|kbd|script)(\s|>)/i,startAngleBracket:/^</,endAngleBracket:/>$/,pedanticHrefTitle:/^([^'"]*[^\s])\s+(['"])(.*)\2/,unicodeAlphaNumeric:/[\p{L}\p{N}]/u,escapeTest:/[&<>"']/,escapeReplace:/[&<>"']/g,escapeTestNoEncode:/[<>"']|&(?!(#\d{1,7}|#[Xx][a-fA-F0-9]{1,6}|\w+);)/,escapeReplaceNoEncode:/[<>"']|&(?!(#\d{1,7}|#[Xx][a-fA-F0-9]{1,6}|\w+);)/g,unescapeTest:/&(#(?:\d+)|(?:#x[0-9A-Fa-f]+)|(?:\w+));?/ig,caret:/(^|[^\[])\^/g,percentDecode:/%25/g,findPipe:/\|/g,splitPipe:/ \|/,slashPipe:/\\\|/g,carriageReturn:/\r\n|\r/g,spaceLine:/^ +$/gm,notSpaceStart:/^\S*/,endingNewline:/\n$/,listItemRegex:r=>new RegExp(`^( {0,3}${r})((?:[	 ][^\\n]*)?(?:\\n|$))`),nextBulletRegex:r=>new RegExp(`^ {0,${Math.min(3,r-1)}}(?:[*+-]|\\d{1,9}[.)])((?:[ 	][^\\n]*)?(?:\\n|$))`),hrRegex:r=>new RegExp(`^ {0,${Math.min(3,r-1)}}((?:- *){3,}|(?:_ *){3,}|(?:\\* *){3,})(?:\\n+|$)`),fencesBeginRegex:r=>new RegExp(`^ {0,${Math.min(3,r-1)}}(?:\`\`\`|~~~)`),headingBeginRegex:r=>new RegExp(`^ {0,${Math.min(3,r-1)}}#`),htmlBeginRegex:r=>new RegExp(`^ {0,${Math.min(3,r-1)}}<(?:[a-z].*>|!--)`,"i")},Nt=/^(?:[ \t]*(?:\n|$))+/,qt=/^((?: {4}| {0,3}\t)[^\n]+(?:\n(?:[ \t]*(?:\n|$))*)?)+/,Ot=/^ {0,3}(`{3,}(?=[^`\n]*(?:\n|$))|~{3,})([^\n]*)(?:\n|$)(?:|([\s\S]*?)(?:\n|$))(?: {0,3}\1[~`]* *(?=\n|$)|$)/,ae=/^ {0,3}((?:-[\t ]*){3,}|(?:_[ \t]*){3,}|(?:\*[ \t]*){3,})(?:\n+|$)/,Kt=/^ {0,3}(#{1,6})(?=\s|$)(.*)(?:\n+|$)/,Re=/(?:[*+-]|\d{1,9}[.)])/,rt=/^(?!bull |blockCode|fences|blockquote|heading|html|table)((?:.|\n(?!\s*?\n|bull |blockCode|fences|blockquote|heading|html|table))+?)\n {0,3}(=+|-+) *(?:\n+|$)/,nt=z(rt).replace(/bull/g,Re).replace(/blockCode/g,/(?: {4}| {0,3}\t)/).replace(/fences/g,/ {0,3}(?:`{3,}|~{3,})/).replace(/blockquote/g,/ {0,3}>/).replace(/heading/g,/ {0,3}#{1,6}/).replace(/html/g,/ {0,3}<[^\n>]+>\n/).replace(/\|table/g,"").getRegex(),Vt=z(rt).replace(/bull/g,Re).replace(/blockCode/g,/(?: {4}| {0,3}\t)/).replace(/fences/g,/ {0,3}(?:`{3,}|~{3,})/).replace(/blockquote/g,/ {0,3}>/).replace(/heading/g,/ {0,3}#{1,6}/).replace(/html/g,/ {0,3}<[^\n>]+>\n/).replace(/table/g,/ {0,3}\|?(?:[:\- ]*\|)+[\:\- ]*\n/).getRegex(),Ie=/^([^\n]+(?:\n(?!hr|heading|lheading|blockquote|fences|list|html|table| +\n)[^\n]+)*)/,Wt=/^[^\n]+/,Pe=/(?!\s*\])(?:\\.|[^\[\]\\])+/,$t=z(/^ {0,3}\[(label)\]: *(?:\n[ \t]*)?([^<\s][^\s]*|<.*?>)(?:(?: +(?:\n[ \t]*)?| *\n[ \t]*)(title))? *(?:\n+|$)/).replace("label",Pe).replace("title",/(?:"(?:\\"?|[^"\\])*"|'[^'\n]*(?:\n[^'\n]+)*\n?'|\([^()]*\))/).getRegex(),Ht=z(/^( {0,3}bull)([ \t][^\n]+?)?(?:\n|$)/).replace(/bull/g,Re).getRegex(),me="address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|figure|footer|form|frame|frameset|h[1-6]|head|header|hr|html|iframe|legend|li|link|main|menu|menuitem|meta|nav|noframes|ol|optgroup|option|p|param|search|section|summary|table|tbody|td|tfoot|th|thead|title|tr|track|ul",_e=/<!--(?:-?>|[\s\S]*?(?:-->|$))/,Gt=z("^ {0,3}(?:<(script|pre|style|textarea)[\\s>][\\s\\S]*?(?:</\\1>[^\\n]*\\n+|$)|comment[^\\n]*(\\n+|$)|<\\?[\\s\\S]*?(?:\\?>\\n*|$)|<![A-Z][\\s\\S]*?(?:>\\n*|$)|<!\\[CDATA\\[[\\s\\S]*?(?:\\]\\]>\\n*|$)|</?(tag)(?: +|\\n|/?>)[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$)|<(?!script|pre|style|textarea)([a-z][\\w-]*)(?:attribute)*? */?>(?=[ \\t]*(?:\\n|$))[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$)|</(?!script|pre|style|textarea)[a-z][\\w-]*\\s*>(?=[ \\t]*(?:\\n|$))[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$))","i").replace("comment",_e).replace("tag",me).replace("attribute",/ +[a-zA-Z:_][\w.:-]*(?: *= *"[^"\n]*"| *= *'[^'\n]*'| *= *[^\s"'=<>`]+)?/).getRegex(),st=z(Ie).replace("hr",ae).replace("heading"," {0,3}#{1,6}(?:\\s|$)").replace("|lheading","").replace("|table","").replace("blockquote"," {0,3}>").replace("fences"," {0,3}(?:`{3,}(?=[^`\\n]*\\n)|~{3,})[^\\n]*\\n").replace("list"," {0,3}(?:[*+-]|1[.)]) ").replace("html","</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag",me).getRegex(),Ut=z(/^( {0,3}> ?(paragraph|[^\n]*)(?:\n|$))+/).replace("paragraph",st).getRegex(),Me={blockquote:Ut,code:qt,def:$t,fences:Ot,heading:Kt,hr:ae,html:Gt,lheading:nt,list:Ht,newline:Nt,paragraph:st,table:se,text:Wt},He=z("^ *([^\\n ].*)\\n {0,3}((?:\\| *)?:?-+:? *(?:\\| *:?-+:? *)*(?:\\| *)?)(?:\\n((?:(?! *\\n|hr|heading|blockquote|code|fences|list|html).*(?:\\n|$))*)\\n*|$)").replace("hr",ae).replace("heading"," {0,3}#{1,6}(?:\\s|$)").replace("blockquote"," {0,3}>").replace("code","(?: {4}| {0,3}	)[^\\n]").replace("fences"," {0,3}(?:`{3,}(?=[^`\\n]*\\n)|~{3,})[^\\n]*\\n").replace("list"," {0,3}(?:[*+-]|1[.)]) ").replace("html","</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag",me).getRegex(),Zt={...Me,lheading:Vt,table:He,paragraph:z(Ie).replace("hr",ae).replace("heading"," {0,3}#{1,6}(?:\\s|$)").replace("|lheading","").replace("table",He).replace("blockquote"," {0,3}>").replace("fences"," {0,3}(?:`{3,}(?=[^`\\n]*\\n)|~{3,})[^\\n]*\\n").replace("list"," {0,3}(?:[*+-]|1[.)]) ").replace("html","</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag",me).getRegex()},Jt={...Me,html:z(`^ *(?:comment *(?:\\n|\\s*$)|<(tag)[\\s\\S]+?</\\1> *(?:\\n{2,}|\\s*$)|<tag(?:"[^"]*"|'[^']*'|\\s[^'"/>\\s]*)*?/?> *(?:\\n{2,}|\\s*$))`).replace("comment",_e).replace(/tag/g,"(?!(?:a|em|strong|small|s|cite|q|dfn|abbr|data|time|code|var|samp|kbd|sub|sup|i|b|u|mark|ruby|rt|rp|bdi|bdo|span|br|wbr|ins|del|img)\\b)\\w+(?!:|[^\\w\\s@]*@)\\b").getRegex(),def:/^ *\[([^\]]+)\]: *<?([^\s>]+)>?(?: +(["(][^\n]+[")]))? *(?:\n+|$)/,heading:/^(#{1,6})(.*)(?:\n+|$)/,fences:se,lheading:/^(.+?)\n {0,3}(=+|-+) *(?:\n+|$)/,paragraph:z(Ie).replace("hr",ae).replace("heading",` *#{1,6} *[^
]`).replace("lheading",nt).replace("|table","").replace("blockquote"," {0,3}>").replace("|fences","").replace("|list","").replace("|html","").replace("|tag","").getRegex()},Yt=/^\\([!"#$%&'()*+,\-./:;<=>?@\[\]\\^_`{|}~])/,Xt=/^(`+)([^`]|[^`][\s\S]*?[^`])\1(?!`)/,at=/^( {2,}|\\)\n(?!\s*$)/,er=/^(`+|[^`])(?:(?= {2,}\n)|[\s\S]*?(?:(?=[\\<!\[`*_]|\b_|$)|[^ ](?= {2,}\n)))/,fe=/[\p{P}\p{S}]/u,Ee=/[\s\p{P}\p{S}]/u,it=/[^\s\p{P}\p{S}]/u,tr=z(/^((?![*_])punctSpace)/,"u").replace(/punctSpace/g,Ee).getRegex(),ot=/(?!~)[\p{P}\p{S}]/u,rr=/(?!~)[\s\p{P}\p{S}]/u,nr=/(?:[^\s\p{P}\p{S}]|~)/u,sr=/\[[^[\]]*?\]\((?:\\.|[^\\\(\)]|\((?:\\.|[^\\\(\)])*\))*\)|`[^`]*?`|<[^<>]*?>/g,lt=/^(?:\*+(?:((?!\*)punct)|[^\s*]))|^_+(?:((?!_)punct)|([^\s_]))/,ar=z(lt,"u").replace(/punct/g,fe).getRegex(),ir=z(lt,"u").replace(/punct/g,ot).getRegex(),dt="^[^_*]*?__[^_*]*?\\*[^_*]*?(?=__)|[^*]+(?=[^*])|(?!\\*)punct(\\*+)(?=[\\s]|$)|notPunctSpace(\\*+)(?!\\*)(?=punctSpace|$)|(?!\\*)punctSpace(\\*+)(?=notPunctSpace)|[\\s](\\*+)(?!\\*)(?=punct)|(?!\\*)punct(\\*+)(?!\\*)(?=punct)|notPunctSpace(\\*+)(?=notPunctSpace)",or=z(dt,"gu").replace(/notPunctSpace/g,it).replace(/punctSpace/g,Ee).replace(/punct/g,fe).getRegex(),lr=z(dt,"gu").replace(/notPunctSpace/g,nr).replace(/punctSpace/g,rr).replace(/punct/g,ot).getRegex(),dr=z("^[^_*]*?\\*\\*[^_*]*?_[^_*]*?(?=\\*\\*)|[^_]+(?=[^_])|(?!_)punct(_+)(?=[\\s]|$)|notPunctSpace(_+)(?!_)(?=punctSpace|$)|(?!_)punctSpace(_+)(?=notPunctSpace)|[\\s](_+)(?!_)(?=punct)|(?!_)punct(_+)(?!_)(?=punct)","gu").replace(/notPunctSpace/g,it).replace(/punctSpace/g,Ee).replace(/punct/g,fe).getRegex(),cr=z(/\\(punct)/,"gu").replace(/punct/g,fe).getRegex(),pr=z(/^<(scheme:[^\s\x00-\x1f<>]*|email)>/).replace("scheme",/[a-zA-Z][a-zA-Z0-9+.-]{1,31}/).replace("email",/[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+(@)[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+(?![-_])/).getRegex(),xr=z(_e).replace("(?:-->|$)","-->").getRegex(),br=z("^comment|^</[a-zA-Z][\\w:-]*\\s*>|^<[a-zA-Z][\\w-]*(?:attribute)*?\\s*/?>|^<\\?[\\s\\S]*?\\?>|^<![a-zA-Z]+\\s[\\s\\S]*?>|^<!\\[CDATA\\[[\\s\\S]*?\\]\\]>").replace("comment",xr).replace("attribute",/\s+[a-zA-Z:_][\w.:-]*(?:\s*=\s*"[^"]*"|\s*=\s*'[^']*'|\s*=\s*[^\s"'=<>`]+)?/).getRegex(),be=/(?:\[(?:\\.|[^\[\]\\])*\]|\\.|`[^`]*`|[^\[\]\\`])*?/,ur=z(/^!?\[(label)\]\(\s*(href)(?:(?:[ \t]*(?:\n[ \t]*)?)(title))?\s*\)/).replace("label",be).replace("href",/<(?:\\.|[^\n<>\\])+>|[^ \t\n\x00-\x1f]*/).replace("title",/"(?:\\"?|[^"\\])*"|'(?:\\'?|[^'\\])*'|\((?:\\\)?|[^)\\])*\)/).getRegex(),ct=z(/^!?\[(label)\]\[(ref)\]/).replace("label",be).replace("ref",Pe).getRegex(),pt=z(/^!?\[(ref)\](?:\[\])?/).replace("ref",Pe).getRegex(),gr=z("reflink|nolink(?!\\()","g").replace("reflink",ct).replace("nolink",pt).getRegex(),je={_backpedal:se,anyPunctuation:cr,autolink:pr,blockSkip:sr,br:at,code:Xt,del:se,emStrongLDelim:ar,emStrongRDelimAst:or,emStrongRDelimUnd:dr,escape:Yt,link:ur,nolink:pt,punctuation:tr,reflink:ct,reflinkSearch:gr,tag:br,text:er,url:se},mr={...je,link:z(/^!?\[(label)\]\((.*?)\)/).replace("label",be).getRegex(),reflink:z(/^!?\[(label)\]\s*\[([^\]]*)\]/).replace("label",be).getRegex()},Ce={...je,emStrongRDelimAst:lr,emStrongLDelim:ir,url:z(/^((?:ftp|https?):\/\/|www\.)(?:[a-zA-Z0-9\-]+\.?)+[^\s<]*|^email/,"i").replace("email",/[A-Za-z0-9._+-]+(@)[a-zA-Z0-9-_]+(?:\.[a-zA-Z0-9-_]*[a-zA-Z0-9])+(?![-_])/).getRegex(),_backpedal:/(?:[^?!.,:;*_'"~()&]+|\([^)]*\)|&(?![a-zA-Z0-9]+;$)|[?!.,:;*_'"~)]+(?!$))+/,del:/^(~~?)(?=[^\s~])((?:\\.|[^\\])*?(?:\\.|[^\s~\\]))\1(?=[^~]|$)/,text:/^([`~]+|[^`~])(?:(?= {2,}\n)|(?=[a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-]+@)|[\s\S]*?(?:(?=[\\<!\[`*~_]|\b_|https?:\/\/|ftp:\/\/|www\.|$)|[^ ](?= {2,}\n)|[^a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-](?=[a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-]+@)))/},fr={...Ce,br:z(at).replace("{2,}","*").getRegex(),text:z(Ce.text).replace("\\b_","\\b_| {2,}\\n").replace(/\{2,\}/g,"*").getRegex()},ce={normal:Me,gfm:Zt,pedantic:Jt},te={normal:je,gfm:Ce,breaks:fr,pedantic:mr},vr={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},Ge=r=>vr[r];function O(r,e){if(e){if(F.escapeTest.test(r))return r.replace(F.escapeReplace,Ge)}else if(F.escapeTestNoEncode.test(r))return r.replace(F.escapeReplaceNoEncode,Ge);return r}function Ue(r){try{r=encodeURI(r).replace(F.percentDecode,"%")}catch{return null}return r}function Ze(r,e){var a;const t=r.replace(F.findPipe,(p,i,x)=>{let l=!1,c=i;for(;--c>=0&&x[c]==="\\";)l=!l;return l?"|":" |"}),n=t.split(F.splitPipe);let s=0;if(n[0].trim()||n.shift(),n.length>0&&!((a=n.at(-1))!=null&&a.trim())&&n.pop(),e)if(n.length>e)n.splice(e);else for(;n.length<e;)n.push("");for(;s<n.length;s++)n[s]=n[s].trim().replace(F.slashPipe,"|");return n}function re(r,e,t){const n=r.length;if(n===0)return"";let s=0;for(;s<n&&r.charAt(n-s-1)===e;)s++;return r.slice(0,n-s)}function hr(r,e){if(r.indexOf(e[1])===-1)return-1;let t=0;for(let n=0;n<r.length;n++)if(r[n]==="\\")n++;else if(r[n]===e[0])t++;else if(r[n]===e[1]&&(t--,t<0))return n;return t>0?-2:-1}function Je(r,e,t,n,s){const a=e.href,p=e.title||null,i=r[1].replace(s.other.outputLinkReplace,"$1");n.state.inLink=!0;const x={type:r[0].charAt(0)==="!"?"image":"link",raw:t,href:a,title:p,text:i,tokens:n.inlineTokens(i)};return n.state.inLink=!1,x}function kr(r,e,t){const n=r.match(t.other.indentCodeCompensation);if(n===null)return e;const s=n[1];return e.split(`
`).map(a=>{const p=a.match(t.other.beginningSpace);if(p===null)return a;const[i]=p;return i.length>=s.length?a.slice(s.length):a}).join(`
`)}var ue=class{constructor(r){C(this,"options");C(this,"rules");C(this,"lexer");this.options=r||U}space(r){const e=this.rules.block.newline.exec(r);if(e&&e[0].length>0)return{type:"space",raw:e[0]}}code(r){const e=this.rules.block.code.exec(r);if(e){const t=e[0].replace(this.rules.other.codeRemoveIndent,"");return{type:"code",raw:e[0],codeBlockStyle:"indented",text:this.options.pedantic?t:re(t,`
`)}}}fences(r){const e=this.rules.block.fences.exec(r);if(e){const t=e[0],n=kr(t,e[3]||"",this.rules);return{type:"code",raw:t,lang:e[2]?e[2].trim().replace(this.rules.inline.anyPunctuation,"$1"):e[2],text:n}}}heading(r){const e=this.rules.block.heading.exec(r);if(e){let t=e[2].trim();if(this.rules.other.endingHash.test(t)){const n=re(t,"#");(this.options.pedantic||!n||this.rules.other.endingSpaceChar.test(n))&&(t=n.trim())}return{type:"heading",raw:e[0],depth:e[1].length,text:t,tokens:this.lexer.inline(t)}}}hr(r){const e=this.rules.block.hr.exec(r);if(e)return{type:"hr",raw:re(e[0],`
`)}}blockquote(r){const e=this.rules.block.blockquote.exec(r);if(e){let t=re(e[0],`
`).split(`
`),n="",s="";const a=[];for(;t.length>0;){let p=!1;const i=[];let x;for(x=0;x<t.length;x++)if(this.rules.other.blockquoteStart.test(t[x]))i.push(t[x]),p=!0;else if(!p)i.push(t[x]);else break;t=t.slice(x);const l=i.join(`
`),c=l.replace(this.rules.other.blockquoteSetextReplace,`
    $1`).replace(this.rules.other.blockquoteSetextReplace2,"");n=n?`${n}
${l}`:l,s=s?`${s}
${c}`:c;const u=this.lexer.state.top;if(this.lexer.state.top=!0,this.lexer.blockTokens(c,a,!0),this.lexer.state.top=u,t.length===0)break;const b=a.at(-1);if((b==null?void 0:b.type)==="code")break;if((b==null?void 0:b.type)==="blockquote"){const T=b,y=T.raw+`
`+t.join(`
`),j=this.blockquote(y);a[a.length-1]=j,n=n.substring(0,n.length-T.raw.length)+j.raw,s=s.substring(0,s.length-T.text.length)+j.text;break}else if((b==null?void 0:b.type)==="list"){const T=b,y=T.raw+`
`+t.join(`
`),j=this.list(y);a[a.length-1]=j,n=n.substring(0,n.length-b.raw.length)+j.raw,s=s.substring(0,s.length-T.raw.length)+j.raw,t=y.substring(a.at(-1).raw.length).split(`
`);continue}}return{type:"blockquote",raw:n,tokens:a,text:s}}}list(r){let e=this.rules.block.list.exec(r);if(e){let t=e[1].trim();const n=t.length>1,s={type:"list",raw:"",ordered:n,start:n?+t.slice(0,-1):"",loose:!1,items:[]};t=n?`\\d{1,9}\\${t.slice(-1)}`:`\\${t}`,this.options.pedantic&&(t=n?t:"[*+-]");const a=this.rules.other.listItemRegex(t);let p=!1;for(;r;){let x=!1,l="",c="";if(!(e=a.exec(r))||this.rules.block.hr.test(r))break;l=e[0],r=r.substring(l.length);let u=e[2].split(`
`,1)[0].replace(this.rules.other.listReplaceTabs,X=>" ".repeat(3*X.length)),b=r.split(`
`,1)[0],T=!u.trim(),y=0;if(this.options.pedantic?(y=2,c=u.trimStart()):T?y=e[1].length+1:(y=e[2].search(this.rules.other.nonSpaceChar),y=y>4?1:y,c=u.slice(y),y+=e[1].length),T&&this.rules.other.blankLine.test(b)&&(l+=b+`
`,r=r.substring(b.length+1),x=!0),!x){const X=this.rules.other.nextBulletRegex(y),oe=this.rules.other.hrRegex(y),Z=this.rules.other.fencesBeginRegex(y),le=this.rules.other.headingBeginRegex(y),ve=this.rules.other.htmlBeginRegex(y);for(;r;){const ee=r.split(`
`,1)[0];let $;if(b=ee,this.options.pedantic?(b=b.replace(this.rules.other.listReplaceNesting,"  "),$=b):$=b.replace(this.rules.other.tabCharGlobal,"    "),Z.test(b)||le.test(b)||ve.test(b)||X.test(b)||oe.test(b))break;if($.search(this.rules.other.nonSpaceChar)>=y||!b.trim())c+=`
`+$.slice(y);else{if(T||u.replace(this.rules.other.tabCharGlobal,"    ").search(this.rules.other.nonSpaceChar)>=4||Z.test(u)||le.test(u)||oe.test(u))break;c+=`
`+b}!T&&!b.trim()&&(T=!0),l+=ee+`
`,r=r.substring(ee.length+1),u=$.slice(y)}}s.loose||(p?s.loose=!0:this.rules.other.doubleBlankLine.test(l)&&(p=!0));let j=null,P;this.options.gfm&&(j=this.rules.other.listIsTask.exec(c),j&&(P=j[0]!=="[ ] ",c=c.replace(this.rules.other.listReplaceTask,""))),s.items.push({type:"list_item",raw:l,task:!!j,checked:P,loose:!1,text:c,tokens:[]}),s.raw+=l}const i=s.items.at(-1);if(i)i.raw=i.raw.trimEnd(),i.text=i.text.trimEnd();else return;s.raw=s.raw.trimEnd();for(let x=0;x<s.items.length;x++)if(this.lexer.state.top=!1,s.items[x].tokens=this.lexer.blockTokens(s.items[x].text,[]),!s.loose){const l=s.items[x].tokens.filter(u=>u.type==="space"),c=l.length>0&&l.some(u=>this.rules.other.anyLine.test(u.raw));s.loose=c}if(s.loose)for(let x=0;x<s.items.length;x++)s.items[x].loose=!0;return s}}html(r){const e=this.rules.block.html.exec(r);if(e)return{type:"html",block:!0,raw:e[0],pre:e[1]==="pre"||e[1]==="script"||e[1]==="style",text:e[0]}}def(r){const e=this.rules.block.def.exec(r);if(e){const t=e[1].toLowerCase().replace(this.rules.other.multipleSpaceGlobal," "),n=e[2]?e[2].replace(this.rules.other.hrefBrackets,"$1").replace(this.rules.inline.anyPunctuation,"$1"):"",s=e[3]?e[3].substring(1,e[3].length-1).replace(this.rules.inline.anyPunctuation,"$1"):e[3];return{type:"def",tag:t,raw:e[0],href:n,title:s}}}table(r){var p;const e=this.rules.block.table.exec(r);if(!e||!this.rules.other.tableDelimiter.test(e[2]))return;const t=Ze(e[1]),n=e[2].replace(this.rules.other.tableAlignChars,"").split("|"),s=(p=e[3])!=null&&p.trim()?e[3].replace(this.rules.other.tableRowBlankLine,"").split(`
`):[],a={type:"table",raw:e[0],header:[],align:[],rows:[]};if(t.length===n.length){for(const i of n)this.rules.other.tableAlignRight.test(i)?a.align.push("right"):this.rules.other.tableAlignCenter.test(i)?a.align.push("center"):this.rules.other.tableAlignLeft.test(i)?a.align.push("left"):a.align.push(null);for(let i=0;i<t.length;i++)a.header.push({text:t[i],tokens:this.lexer.inline(t[i]),header:!0,align:a.align[i]});for(const i of s)a.rows.push(Ze(i,a.header.length).map((x,l)=>({text:x,tokens:this.lexer.inline(x),header:!1,align:a.align[l]})));return a}}lheading(r){const e=this.rules.block.lheading.exec(r);if(e)return{type:"heading",raw:e[0],depth:e[2].charAt(0)==="="?1:2,text:e[1],tokens:this.lexer.inline(e[1])}}paragraph(r){const e=this.rules.block.paragraph.exec(r);if(e){const t=e[1].charAt(e[1].length-1)===`
`?e[1].slice(0,-1):e[1];return{type:"paragraph",raw:e[0],text:t,tokens:this.lexer.inline(t)}}}text(r){const e=this.rules.block.text.exec(r);if(e)return{type:"text",raw:e[0],text:e[0],tokens:this.lexer.inline(e[0])}}escape(r){const e=this.rules.inline.escape.exec(r);if(e)return{type:"escape",raw:e[0],text:e[1]}}tag(r){const e=this.rules.inline.tag.exec(r);if(e)return!this.lexer.state.inLink&&this.rules.other.startATag.test(e[0])?this.lexer.state.inLink=!0:this.lexer.state.inLink&&this.rules.other.endATag.test(e[0])&&(this.lexer.state.inLink=!1),!this.lexer.state.inRawBlock&&this.rules.other.startPreScriptTag.test(e[0])?this.lexer.state.inRawBlock=!0:this.lexer.state.inRawBlock&&this.rules.other.endPreScriptTag.test(e[0])&&(this.lexer.state.inRawBlock=!1),{type:"html",raw:e[0],inLink:this.lexer.state.inLink,inRawBlock:this.lexer.state.inRawBlock,block:!1,text:e[0]}}link(r){const e=this.rules.inline.link.exec(r);if(e){const t=e[2].trim();if(!this.options.pedantic&&this.rules.other.startAngleBracket.test(t)){if(!this.rules.other.endAngleBracket.test(t))return;const a=re(t.slice(0,-1),"\\");if((t.length-a.length)%2===0)return}else{const a=hr(e[2],"()");if(a===-2)return;if(a>-1){const i=(e[0].indexOf("!")===0?5:4)+e[1].length+a;e[2]=e[2].substring(0,a),e[0]=e[0].substring(0,i).trim(),e[3]=""}}let n=e[2],s="";if(this.options.pedantic){const a=this.rules.other.pedanticHrefTitle.exec(n);a&&(n=a[1],s=a[3])}else s=e[3]?e[3].slice(1,-1):"";return n=n.trim(),this.rules.other.startAngleBracket.test(n)&&(this.options.pedantic&&!this.rules.other.endAngleBracket.test(t)?n=n.slice(1):n=n.slice(1,-1)),Je(e,{href:n&&n.replace(this.rules.inline.anyPunctuation,"$1"),title:s&&s.replace(this.rules.inline.anyPunctuation,"$1")},e[0],this.lexer,this.rules)}}reflink(r,e){let t;if((t=this.rules.inline.reflink.exec(r))||(t=this.rules.inline.nolink.exec(r))){const n=(t[2]||t[1]).replace(this.rules.other.multipleSpaceGlobal," "),s=e[n.toLowerCase()];if(!s){const a=t[0].charAt(0);return{type:"text",raw:a,text:a}}return Je(t,s,t[0],this.lexer,this.rules)}}emStrong(r,e,t=""){let n=this.rules.inline.emStrongLDelim.exec(r);if(!n||n[3]&&t.match(this.rules.other.unicodeAlphaNumeric))return;if(!(n[1]||n[2]||"")||!t||this.rules.inline.punctuation.exec(t)){const a=[...n[0]].length-1;let p,i,x=a,l=0;const c=n[0][0]==="*"?this.rules.inline.emStrongRDelimAst:this.rules.inline.emStrongRDelimUnd;for(c.lastIndex=0,e=e.slice(-1*r.length+a);(n=c.exec(e))!=null;){if(p=n[1]||n[2]||n[3]||n[4]||n[5]||n[6],!p)continue;if(i=[...p].length,n[3]||n[4]){x+=i;continue}else if((n[5]||n[6])&&a%3&&!((a+i)%3)){l+=i;continue}if(x-=i,x>0)continue;i=Math.min(i,i+x+l);const u=[...n[0]][0].length,b=r.slice(0,a+n.index+u+i);if(Math.min(a,i)%2){const y=b.slice(1,-1);return{type:"em",raw:b,text:y,tokens:this.lexer.inlineTokens(y)}}const T=b.slice(2,-2);return{type:"strong",raw:b,text:T,tokens:this.lexer.inlineTokens(T)}}}}codespan(r){const e=this.rules.inline.code.exec(r);if(e){let t=e[2].replace(this.rules.other.newLineCharGlobal," ");const n=this.rules.other.nonSpaceChar.test(t),s=this.rules.other.startingSpaceChar.test(t)&&this.rules.other.endingSpaceChar.test(t);return n&&s&&(t=t.substring(1,t.length-1)),{type:"codespan",raw:e[0],text:t}}}br(r){const e=this.rules.inline.br.exec(r);if(e)return{type:"br",raw:e[0]}}del(r){const e=this.rules.inline.del.exec(r);if(e)return{type:"del",raw:e[0],text:e[2],tokens:this.lexer.inlineTokens(e[2])}}autolink(r){const e=this.rules.inline.autolink.exec(r);if(e){let t,n;return e[2]==="@"?(t=e[1],n="mailto:"+t):(t=e[1],n=t),{type:"link",raw:e[0],text:t,href:n,tokens:[{type:"text",raw:t,text:t}]}}}url(r){var t;let e;if(e=this.rules.inline.url.exec(r)){let n,s;if(e[2]==="@")n=e[0],s="mailto:"+n;else{let a;do a=e[0],e[0]=((t=this.rules.inline._backpedal.exec(e[0]))==null?void 0:t[0])??"";while(a!==e[0]);n=e[0],e[1]==="www."?s="http://"+e[0]:s=e[0]}return{type:"link",raw:e[0],text:n,href:s,tokens:[{type:"text",raw:n,text:n}]}}}inlineText(r){const e=this.rules.inline.text.exec(r);if(e){const t=this.lexer.state.inRawBlock;return{type:"text",raw:e[0],text:e[0],escaped:t}}}},V=class ze{constructor(e){C(this,"tokens");C(this,"options");C(this,"state");C(this,"tokenizer");C(this,"inlineQueue");this.tokens=[],this.tokens.links=Object.create(null),this.options=e||U,this.options.tokenizer=this.options.tokenizer||new ue,this.tokenizer=this.options.tokenizer,this.tokenizer.options=this.options,this.tokenizer.lexer=this,this.inlineQueue=[],this.state={inLink:!1,inRawBlock:!1,top:!0};const t={other:F,block:ce.normal,inline:te.normal};this.options.pedantic?(t.block=ce.pedantic,t.inline=te.pedantic):this.options.gfm&&(t.block=ce.gfm,this.options.breaks?t.inline=te.breaks:t.inline=te.gfm),this.tokenizer.rules=t}static get rules(){return{block:ce,inline:te}}static lex(e,t){return new ze(t).lex(e)}static lexInline(e,t){return new ze(t).inlineTokens(e)}lex(e){e=e.replace(F.carriageReturn,`
`),this.blockTokens(e,this.tokens);for(let t=0;t<this.inlineQueue.length;t++){const n=this.inlineQueue[t];this.inlineTokens(n.src,n.tokens)}return this.inlineQueue=[],this.tokens}blockTokens(e,t=[],n=!1){var s,a,p;for(this.options.pedantic&&(e=e.replace(F.tabCharGlobal,"    ").replace(F.spaceLine,""));e;){let i;if((a=(s=this.options.extensions)==null?void 0:s.block)!=null&&a.some(l=>(i=l.call({lexer:this},e,t))?(e=e.substring(i.raw.length),t.push(i),!0):!1))continue;if(i=this.tokenizer.space(e)){e=e.substring(i.raw.length);const l=t.at(-1);i.raw.length===1&&l!==void 0?l.raw+=`
`:t.push(i);continue}if(i=this.tokenizer.code(e)){e=e.substring(i.raw.length);const l=t.at(-1);(l==null?void 0:l.type)==="paragraph"||(l==null?void 0:l.type)==="text"?(l.raw+=`
`+i.raw,l.text+=`
`+i.text,this.inlineQueue.at(-1).src=l.text):t.push(i);continue}if(i=this.tokenizer.fences(e)){e=e.substring(i.raw.length),t.push(i);continue}if(i=this.tokenizer.heading(e)){e=e.substring(i.raw.length),t.push(i);continue}if(i=this.tokenizer.hr(e)){e=e.substring(i.raw.length),t.push(i);continue}if(i=this.tokenizer.blockquote(e)){e=e.substring(i.raw.length),t.push(i);continue}if(i=this.tokenizer.list(e)){e=e.substring(i.raw.length),t.push(i);continue}if(i=this.tokenizer.html(e)){e=e.substring(i.raw.length),t.push(i);continue}if(i=this.tokenizer.def(e)){e=e.substring(i.raw.length);const l=t.at(-1);(l==null?void 0:l.type)==="paragraph"||(l==null?void 0:l.type)==="text"?(l.raw+=`
`+i.raw,l.text+=`
`+i.raw,this.inlineQueue.at(-1).src=l.text):this.tokens.links[i.tag]||(this.tokens.links[i.tag]={href:i.href,title:i.title});continue}if(i=this.tokenizer.table(e)){e=e.substring(i.raw.length),t.push(i);continue}if(i=this.tokenizer.lheading(e)){e=e.substring(i.raw.length),t.push(i);continue}let x=e;if((p=this.options.extensions)!=null&&p.startBlock){let l=1/0;const c=e.slice(1);let u;this.options.extensions.startBlock.forEach(b=>{u=b.call({lexer:this},c),typeof u=="number"&&u>=0&&(l=Math.min(l,u))}),l<1/0&&l>=0&&(x=e.substring(0,l+1))}if(this.state.top&&(i=this.tokenizer.paragraph(x))){const l=t.at(-1);n&&(l==null?void 0:l.type)==="paragraph"?(l.raw+=`
`+i.raw,l.text+=`
`+i.text,this.inlineQueue.pop(),this.inlineQueue.at(-1).src=l.text):t.push(i),n=x.length!==e.length,e=e.substring(i.raw.length);continue}if(i=this.tokenizer.text(e)){e=e.substring(i.raw.length);const l=t.at(-1);(l==null?void 0:l.type)==="text"?(l.raw+=`
`+i.raw,l.text+=`
`+i.text,this.inlineQueue.pop(),this.inlineQueue.at(-1).src=l.text):t.push(i);continue}if(e){const l="Infinite loop on byte: "+e.charCodeAt(0);if(this.options.silent){console.error(l);break}else throw new Error(l)}}return this.state.top=!0,t}inline(e,t=[]){return this.inlineQueue.push({src:e,tokens:t}),t}inlineTokens(e,t=[]){var i,x,l;let n=e,s=null;if(this.tokens.links){const c=Object.keys(this.tokens.links);if(c.length>0)for(;(s=this.tokenizer.rules.inline.reflinkSearch.exec(n))!=null;)c.includes(s[0].slice(s[0].lastIndexOf("[")+1,-1))&&(n=n.slice(0,s.index)+"["+"a".repeat(s[0].length-2)+"]"+n.slice(this.tokenizer.rules.inline.reflinkSearch.lastIndex))}for(;(s=this.tokenizer.rules.inline.anyPunctuation.exec(n))!=null;)n=n.slice(0,s.index)+"++"+n.slice(this.tokenizer.rules.inline.anyPunctuation.lastIndex);for(;(s=this.tokenizer.rules.inline.blockSkip.exec(n))!=null;)n=n.slice(0,s.index)+"["+"a".repeat(s[0].length-2)+"]"+n.slice(this.tokenizer.rules.inline.blockSkip.lastIndex);let a=!1,p="";for(;e;){a||(p=""),a=!1;let c;if((x=(i=this.options.extensions)==null?void 0:i.inline)!=null&&x.some(b=>(c=b.call({lexer:this},e,t))?(e=e.substring(c.raw.length),t.push(c),!0):!1))continue;if(c=this.tokenizer.escape(e)){e=e.substring(c.raw.length),t.push(c);continue}if(c=this.tokenizer.tag(e)){e=e.substring(c.raw.length),t.push(c);continue}if(c=this.tokenizer.link(e)){e=e.substring(c.raw.length),t.push(c);continue}if(c=this.tokenizer.reflink(e,this.tokens.links)){e=e.substring(c.raw.length);const b=t.at(-1);c.type==="text"&&(b==null?void 0:b.type)==="text"?(b.raw+=c.raw,b.text+=c.text):t.push(c);continue}if(c=this.tokenizer.emStrong(e,n,p)){e=e.substring(c.raw.length),t.push(c);continue}if(c=this.tokenizer.codespan(e)){e=e.substring(c.raw.length),t.push(c);continue}if(c=this.tokenizer.br(e)){e=e.substring(c.raw.length),t.push(c);continue}if(c=this.tokenizer.del(e)){e=e.substring(c.raw.length),t.push(c);continue}if(c=this.tokenizer.autolink(e)){e=e.substring(c.raw.length),t.push(c);continue}if(!this.state.inLink&&(c=this.tokenizer.url(e))){e=e.substring(c.raw.length),t.push(c);continue}let u=e;if((l=this.options.extensions)!=null&&l.startInline){let b=1/0;const T=e.slice(1);let y;this.options.extensions.startInline.forEach(j=>{y=j.call({lexer:this},T),typeof y=="number"&&y>=0&&(b=Math.min(b,y))}),b<1/0&&b>=0&&(u=e.substring(0,b+1))}if(c=this.tokenizer.inlineText(u)){e=e.substring(c.raw.length),c.raw.slice(-1)!=="_"&&(p=c.raw.slice(-1)),a=!0;const b=t.at(-1);(b==null?void 0:b.type)==="text"?(b.raw+=c.raw,b.text+=c.text):t.push(c);continue}if(e){const b="Infinite loop on byte: "+e.charCodeAt(0);if(this.options.silent){console.error(b);break}else throw new Error(b)}}return t}},ge=class{constructor(r){C(this,"options");C(this,"parser");this.options=r||U}space(r){return""}code({text:r,lang:e,escaped:t}){var a;const n=(a=(e||"").match(F.notSpaceStart))==null?void 0:a[0],s=r.replace(F.endingNewline,"")+`
`;return n?'<pre><code class="language-'+O(n)+'">'+(t?s:O(s,!0))+`</code></pre>
`:"<pre><code>"+(t?s:O(s,!0))+`</code></pre>
`}blockquote({tokens:r}){return`<blockquote>
${this.parser.parse(r)}</blockquote>
`}html({text:r}){return r}heading({tokens:r,depth:e}){return`<h${e}>${this.parser.parseInline(r)}</h${e}>
`}hr(r){return`<hr>
`}list(r){const e=r.ordered,t=r.start;let n="";for(let p=0;p<r.items.length;p++){const i=r.items[p];n+=this.listitem(i)}const s=e?"ol":"ul",a=e&&t!==1?' start="'+t+'"':"";return"<"+s+a+`>
`+n+"</"+s+`>
`}listitem(r){var t;let e="";if(r.task){const n=this.checkbox({checked:!!r.checked});r.loose?((t=r.tokens[0])==null?void 0:t.type)==="paragraph"?(r.tokens[0].text=n+" "+r.tokens[0].text,r.tokens[0].tokens&&r.tokens[0].tokens.length>0&&r.tokens[0].tokens[0].type==="text"&&(r.tokens[0].tokens[0].text=n+" "+O(r.tokens[0].tokens[0].text),r.tokens[0].tokens[0].escaped=!0)):r.tokens.unshift({type:"text",raw:n+" ",text:n+" ",escaped:!0}):e+=n+" "}return e+=this.parser.parse(r.tokens,!!r.loose),`<li>${e}</li>
`}checkbox({checked:r}){return"<input "+(r?'checked="" ':"")+'disabled="" type="checkbox">'}paragraph({tokens:r}){return`<p>${this.parser.parseInline(r)}</p>
`}table(r){let e="",t="";for(let s=0;s<r.header.length;s++)t+=this.tablecell(r.header[s]);e+=this.tablerow({text:t});let n="";for(let s=0;s<r.rows.length;s++){const a=r.rows[s];t="";for(let p=0;p<a.length;p++)t+=this.tablecell(a[p]);n+=this.tablerow({text:t})}return n&&(n=`<tbody>${n}</tbody>`),`<table>
<thead>
`+e+`</thead>
`+n+`</table>
`}tablerow({text:r}){return`<tr>
${r}</tr>
`}tablecell(r){const e=this.parser.parseInline(r.tokens),t=r.header?"th":"td";return(r.align?`<${t} align="${r.align}">`:`<${t}>`)+e+`</${t}>
`}strong({tokens:r}){return`<strong>${this.parser.parseInline(r)}</strong>`}em({tokens:r}){return`<em>${this.parser.parseInline(r)}</em>`}codespan({text:r}){return`<code>${O(r,!0)}</code>`}br(r){return"<br>"}del({tokens:r}){return`<del>${this.parser.parseInline(r)}</del>`}link({href:r,title:e,tokens:t}){const n=this.parser.parseInline(t),s=Ue(r);if(s===null)return n;r=s;let a='<a href="'+r+'"';return e&&(a+=' title="'+O(e)+'"'),a+=">"+n+"</a>",a}image({href:r,title:e,text:t,tokens:n}){n&&(t=this.parser.parseInline(n,this.parser.textRenderer));const s=Ue(r);if(s===null)return O(t);r=s;let a=`<img src="${r}" alt="${t}"`;return e&&(a+=` title="${O(e)}"`),a+=">",a}text(r){return"tokens"in r&&r.tokens?this.parser.parseInline(r.tokens):"escaped"in r&&r.escaped?r.text:O(r.text)}},Fe=class{strong({text:r}){return r}em({text:r}){return r}codespan({text:r}){return r}del({text:r}){return r}html({text:r}){return r}text({text:r}){return r}link({text:r}){return""+r}image({text:r}){return""+r}br(){return""}},W=class Ae{constructor(e){C(this,"options");C(this,"renderer");C(this,"textRenderer");this.options=e||U,this.options.renderer=this.options.renderer||new ge,this.renderer=this.options.renderer,this.renderer.options=this.options,this.renderer.parser=this,this.textRenderer=new Fe}static parse(e,t){return new Ae(t).parse(e)}static parseInline(e,t){return new Ae(t).parseInline(e)}parse(e,t=!0){var s,a;let n="";for(let p=0;p<e.length;p++){const i=e[p];if((a=(s=this.options.extensions)==null?void 0:s.renderers)!=null&&a[i.type]){const l=i,c=this.options.extensions.renderers[l.type].call({parser:this},l);if(c!==!1||!["space","hr","heading","code","table","blockquote","list","html","paragraph","text"].includes(l.type)){n+=c||"";continue}}const x=i;switch(x.type){case"space":{n+=this.renderer.space(x);continue}case"hr":{n+=this.renderer.hr(x);continue}case"heading":{n+=this.renderer.heading(x);continue}case"code":{n+=this.renderer.code(x);continue}case"table":{n+=this.renderer.table(x);continue}case"blockquote":{n+=this.renderer.blockquote(x);continue}case"list":{n+=this.renderer.list(x);continue}case"html":{n+=this.renderer.html(x);continue}case"paragraph":{n+=this.renderer.paragraph(x);continue}case"text":{let l=x,c=this.renderer.text(l);for(;p+1<e.length&&e[p+1].type==="text";)l=e[++p],c+=`
`+this.renderer.text(l);t?n+=this.renderer.paragraph({type:"paragraph",raw:c,text:c,tokens:[{type:"text",raw:c,text:c,escaped:!0}]}):n+=c;continue}default:{const l='Token with "'+x.type+'" type was not found.';if(this.options.silent)return console.error(l),"";throw new Error(l)}}}return n}parseInline(e,t=this.renderer){var s,a;let n="";for(let p=0;p<e.length;p++){const i=e[p];if((a=(s=this.options.extensions)==null?void 0:s.renderers)!=null&&a[i.type]){const l=this.options.extensions.renderers[i.type].call({parser:this},i);if(l!==!1||!["escape","html","link","image","strong","em","codespan","br","del","text"].includes(i.type)){n+=l||"";continue}}const x=i;switch(x.type){case"escape":{n+=t.text(x);break}case"html":{n+=t.html(x);break}case"link":{n+=t.link(x);break}case"image":{n+=t.image(x);break}case"strong":{n+=t.strong(x);break}case"em":{n+=t.em(x);break}case"codespan":{n+=t.codespan(x);break}case"br":{n+=t.br(x);break}case"del":{n+=t.del(x);break}case"text":{n+=t.text(x);break}default:{const l='Token with "'+x.type+'" type was not found.';if(this.options.silent)return console.error(l),"";throw new Error(l)}}}return n}},Se,pe=(Se=class{constructor(r){C(this,"options");C(this,"block");this.options=r||U}preprocess(r){return r}postprocess(r){return r}processAllTokens(r){return r}provideLexer(){return this.block?V.lex:V.lexInline}provideParser(){return this.block?W.parse:W.parseInline}},C(Se,"passThroughHooks",new Set(["preprocess","postprocess","processAllTokens"])),Se),wr=class{constructor(...r){C(this,"defaults",Te());C(this,"options",this.setOptions);C(this,"parse",this.parseMarkdown(!0));C(this,"parseInline",this.parseMarkdown(!1));C(this,"Parser",W);C(this,"Renderer",ge);C(this,"TextRenderer",Fe);C(this,"Lexer",V);C(this,"Tokenizer",ue);C(this,"Hooks",pe);this.use(...r)}walkTokens(r,e){var n,s;let t=[];for(const a of r)switch(t=t.concat(e.call(this,a)),a.type){case"table":{const p=a;for(const i of p.header)t=t.concat(this.walkTokens(i.tokens,e));for(const i of p.rows)for(const x of i)t=t.concat(this.walkTokens(x.tokens,e));break}case"list":{const p=a;t=t.concat(this.walkTokens(p.items,e));break}default:{const p=a;(s=(n=this.defaults.extensions)==null?void 0:n.childTokens)!=null&&s[p.type]?this.defaults.extensions.childTokens[p.type].forEach(i=>{const x=p[i].flat(1/0);t=t.concat(this.walkTokens(x,e))}):p.tokens&&(t=t.concat(this.walkTokens(p.tokens,e)))}}return t}use(...r){const e=this.defaults.extensions||{renderers:{},childTokens:{}};return r.forEach(t=>{const n={...t};if(n.async=this.defaults.async||n.async||!1,t.extensions&&(t.extensions.forEach(s=>{if(!s.name)throw new Error("extension name required");if("renderer"in s){const a=e.renderers[s.name];a?e.renderers[s.name]=function(...p){let i=s.renderer.apply(this,p);return i===!1&&(i=a.apply(this,p)),i}:e.renderers[s.name]=s.renderer}if("tokenizer"in s){if(!s.level||s.level!=="block"&&s.level!=="inline")throw new Error("extension level must be 'block' or 'inline'");const a=e[s.level];a?a.unshift(s.tokenizer):e[s.level]=[s.tokenizer],s.start&&(s.level==="block"?e.startBlock?e.startBlock.push(s.start):e.startBlock=[s.start]:s.level==="inline"&&(e.startInline?e.startInline.push(s.start):e.startInline=[s.start]))}"childTokens"in s&&s.childTokens&&(e.childTokens[s.name]=s.childTokens)}),n.extensions=e),t.renderer){const s=this.defaults.renderer||new ge(this.defaults);for(const a in t.renderer){if(!(a in s))throw new Error(`renderer '${a}' does not exist`);if(["options","parser"].includes(a))continue;const p=a,i=t.renderer[p],x=s[p];s[p]=(...l)=>{let c=i.apply(s,l);return c===!1&&(c=x.apply(s,l)),c||""}}n.renderer=s}if(t.tokenizer){const s=this.defaults.tokenizer||new ue(this.defaults);for(const a in t.tokenizer){if(!(a in s))throw new Error(`tokenizer '${a}' does not exist`);if(["options","rules","lexer"].includes(a))continue;const p=a,i=t.tokenizer[p],x=s[p];s[p]=(...l)=>{let c=i.apply(s,l);return c===!1&&(c=x.apply(s,l)),c}}n.tokenizer=s}if(t.hooks){const s=this.defaults.hooks||new pe;for(const a in t.hooks){if(!(a in s))throw new Error(`hook '${a}' does not exist`);if(["options","block"].includes(a))continue;const p=a,i=t.hooks[p],x=s[p];pe.passThroughHooks.has(a)?s[p]=l=>{if(this.defaults.async)return Promise.resolve(i.call(s,l)).then(u=>x.call(s,u));const c=i.call(s,l);return x.call(s,c)}:s[p]=(...l)=>{let c=i.apply(s,l);return c===!1&&(c=x.apply(s,l)),c}}n.hooks=s}if(t.walkTokens){const s=this.defaults.walkTokens,a=t.walkTokens;n.walkTokens=function(p){let i=[];return i.push(a.call(this,p)),s&&(i=i.concat(s.call(this,p))),i}}this.defaults={...this.defaults,...n}}),this}setOptions(r){return this.defaults={...this.defaults,...r},this}lexer(r,e){return V.lex(r,e??this.defaults)}parser(r,e){return W.parse(r,e??this.defaults)}parseMarkdown(r){return(t,n)=>{const s={...n},a={...this.defaults,...s},p=this.onError(!!a.silent,!!a.async);if(this.defaults.async===!0&&s.async===!1)return p(new Error("marked(): The async option was set to true by an extension. Remove async: false from the parse options object to return a Promise."));if(typeof t>"u"||t===null)return p(new Error("marked(): input parameter is undefined or null"));if(typeof t!="string")return p(new Error("marked(): input parameter is of type "+Object.prototype.toString.call(t)+", string expected"));a.hooks&&(a.hooks.options=a,a.hooks.block=r);const i=a.hooks?a.hooks.provideLexer():r?V.lex:V.lexInline,x=a.hooks?a.hooks.provideParser():r?W.parse:W.parseInline;if(a.async)return Promise.resolve(a.hooks?a.hooks.preprocess(t):t).then(l=>i(l,a)).then(l=>a.hooks?a.hooks.processAllTokens(l):l).then(l=>a.walkTokens?Promise.all(this.walkTokens(l,a.walkTokens)).then(()=>l):l).then(l=>x(l,a)).then(l=>a.hooks?a.hooks.postprocess(l):l).catch(p);try{a.hooks&&(t=a.hooks.preprocess(t));let l=i(t,a);a.hooks&&(l=a.hooks.processAllTokens(l)),a.walkTokens&&this.walkTokens(l,a.walkTokens);let c=x(l,a);return a.hooks&&(c=a.hooks.postprocess(c)),c}catch(l){return p(l)}}}onError(r,e){return t=>{if(t.message+=`
Please report this to https://github.com/markedjs/marked.`,r){const n="<p>An error occurred:</p><pre>"+O(t.message+"",!0)+"</pre>";return e?Promise.resolve(n):n}if(e)return Promise.reject(t);throw t}}},G=new wr;function A(r,e){return G.parse(r,e)}A.options=A.setOptions=function(r){return G.setOptions(r),A.defaults=G.defaults,tt(A.defaults),A};A.getDefaults=Te;A.defaults=U;A.use=function(...r){return G.use(...r),A.defaults=G.defaults,tt(A.defaults),A};A.walkTokens=function(r,e){return G.walkTokens(r,e)};A.parseInline=G.parseInline;A.Parser=W;A.parser=W.parse;A.Renderer=ge;A.TextRenderer=Fe;A.Lexer=V;A.lexer=V.lex;A.Tokenizer=ue;A.Hooks=pe;A.parse=A;A.options;A.setOptions;A.use;A.walkTokens;A.parseInline;W.parse;V.lex;et.register(...Lt);var Le={};(function r(e,t,n,s){var a=!!(e.Worker&&e.Blob&&e.Promise&&e.OffscreenCanvas&&e.OffscreenCanvasRenderingContext2D&&e.HTMLCanvasElement&&e.HTMLCanvasElement.prototype.transferControlToOffscreen&&e.URL&&e.URL.createObjectURL),p=typeof Path2D=="function"&&typeof DOMMatrix=="function",i=(function(){if(!e.OffscreenCanvas)return!1;try{var d=new OffscreenCanvas(1,1),o=d.getContext("2d");o.fillRect(0,0,1,1);var g=d.transferToImageBitmap();o.createPattern(g,"no-repeat")}catch{return!1}return!0})();function x(){}function l(d){var o=t.exports.Promise,g=o!==void 0?o:e.Promise;return typeof g=="function"?new g(d):(d(x,x),null)}var c=(function(d,o){return{transform:function(g){if(d)return g;if(o.has(g))return o.get(g);var f=new OffscreenCanvas(g.width,g.height),v=f.getContext("2d");return v.drawImage(g,0,0),o.set(g,f),f},clear:function(){o.clear()}}})(i,new Map),u=(function(){var d=Math.floor(16.666666666666668),o,g,f={},v=0;return typeof requestAnimationFrame=="function"&&typeof cancelAnimationFrame=="function"?(o=function(h){var k=Math.random();return f[k]=requestAnimationFrame(function m(w){v===w||v+d-1<w?(v=w,delete f[k],h()):f[k]=requestAnimationFrame(m)}),k},g=function(h){f[h]&&cancelAnimationFrame(f[h])}):(o=function(h){return setTimeout(h,d)},g=function(h){return clearTimeout(h)}),{frame:o,cancel:g}})(),b=(function(){var d,o,g={};function f(v){function h(k,m){v.postMessage({options:k||{},callback:m})}v.init=function(m){var w=m.transferControlToOffscreen();v.postMessage({canvas:w},[w])},v.fire=function(m,w,R){if(o)return h(m,null),o;var _=Math.random().toString(36).slice(2);return o=l(function(I){function M(E){E.data.callback===_&&(delete g[_],v.removeEventListener("message",M),o=null,c.clear(),R(),I())}v.addEventListener("message",M),h(m,_),g[_]=M.bind(null,{data:{callback:_}})}),o},v.reset=function(){v.postMessage({reset:!0});for(var m in g)g[m](),delete g[m]}}return function(){if(d)return d;if(!n&&a){var v=["var CONFETTI, SIZE = {}, module = {};","("+r.toString()+")(this, module, true, SIZE);","onmessage = function(msg) {","  if (msg.data.options) {","    CONFETTI(msg.data.options).then(function () {","      if (msg.data.callback) {","        postMessage({ callback: msg.data.callback });","      }","    });","  } else if (msg.data.reset) {","    CONFETTI && CONFETTI.reset();","  } else if (msg.data.resize) {","    SIZE.width = msg.data.resize.width;","    SIZE.height = msg.data.resize.height;","  } else if (msg.data.canvas) {","    SIZE.width = msg.data.canvas.width;","    SIZE.height = msg.data.canvas.height;","    CONFETTI = module.exports.create(msg.data.canvas);","  }","}"].join(`
`);try{d=new Worker(URL.createObjectURL(new Blob([v])))}catch(h){return typeof console<"u"&&typeof console.warn=="function"&&console.warn("🎊 Could not load worker",h),null}f(d)}return d}})(),T={particleCount:50,angle:90,spread:45,startVelocity:45,decay:.9,gravity:1,drift:0,ticks:200,x:.5,y:.5,shapes:["square","circle"],zIndex:100,colors:["#26ccff","#a25afd","#ff5e7e","#88ff5a","#fcff42","#ffa62d","#ff36ff"],disableForReducedMotion:!1,scalar:1};function y(d,o){return o?o(d):d}function j(d){return d!=null}function P(d,o,g){return y(d&&j(d[o])?d[o]:T[o],g)}function X(d){return d<0?0:Math.floor(d)}function oe(d,o){return Math.floor(Math.random()*(o-d))+d}function Z(d){return parseInt(d,16)}function le(d){return d.map(ve)}function ve(d){var o=String(d).replace(/[^0-9a-f]/gi,"");return o.length<6&&(o=o[0]+o[0]+o[1]+o[1]+o[2]+o[2]),{r:Z(o.substring(0,2)),g:Z(o.substring(2,4)),b:Z(o.substring(4,6))}}function ee(d){var o=P(d,"origin",Object);return o.x=P(o,"x",Number),o.y=P(o,"y",Number),o}function $(d){d.width=document.documentElement.clientWidth,d.height=document.documentElement.clientHeight}function xt(d){var o=d.getBoundingClientRect();d.width=o.width,d.height=o.height}function bt(d){var o=document.createElement("canvas");return o.style.position="fixed",o.style.top="0px",o.style.left="0px",o.style.pointerEvents="none",o.style.zIndex=d,o}function ut(d,o,g,f,v,h,k,m,w){d.save(),d.translate(o,g),d.rotate(h),d.scale(f,v),d.arc(0,0,1,k,m,w),d.restore()}function gt(d){var o=d.angle*(Math.PI/180),g=d.spread*(Math.PI/180);return{x:d.x,y:d.y,wobble:Math.random()*10,wobbleSpeed:Math.min(.11,Math.random()*.1+.05),velocity:d.startVelocity*.5+Math.random()*d.startVelocity,angle2D:-o+(.5*g-Math.random()*g),tiltAngle:(Math.random()*(.75-.25)+.25)*Math.PI,color:d.color,shape:d.shape,tick:0,totalTicks:d.ticks,decay:d.decay,drift:d.drift,random:Math.random()+2,tiltSin:0,tiltCos:0,wobbleX:0,wobbleY:0,gravity:d.gravity*3,ovalScalar:.6,scalar:d.scalar,flat:d.flat}}function mt(d,o){o.x+=Math.cos(o.angle2D)*o.velocity+o.drift,o.y+=Math.sin(o.angle2D)*o.velocity+o.gravity,o.velocity*=o.decay,o.flat?(o.wobble=0,o.wobbleX=o.x+10*o.scalar,o.wobbleY=o.y+10*o.scalar,o.tiltSin=0,o.tiltCos=0,o.random=1):(o.wobble+=o.wobbleSpeed,o.wobbleX=o.x+10*o.scalar*Math.cos(o.wobble),o.wobbleY=o.y+10*o.scalar*Math.sin(o.wobble),o.tiltAngle+=.1,o.tiltSin=Math.sin(o.tiltAngle),o.tiltCos=Math.cos(o.tiltAngle),o.random=Math.random()+2);var g=o.tick++/o.totalTicks,f=o.x+o.random*o.tiltCos,v=o.y+o.random*o.tiltSin,h=o.wobbleX+o.random*o.tiltCos,k=o.wobbleY+o.random*o.tiltSin;if(d.fillStyle="rgba("+o.color.r+", "+o.color.g+", "+o.color.b+", "+(1-g)+")",d.beginPath(),p&&o.shape.type==="path"&&typeof o.shape.path=="string"&&Array.isArray(o.shape.matrix))d.fill(vt(o.shape.path,o.shape.matrix,o.x,o.y,Math.abs(h-f)*.1,Math.abs(k-v)*.1,Math.PI/10*o.wobble));else if(o.shape.type==="bitmap"){var m=Math.PI/10*o.wobble,w=Math.abs(h-f)*.1,R=Math.abs(k-v)*.1,_=o.shape.bitmap.width*o.scalar,I=o.shape.bitmap.height*o.scalar,M=new DOMMatrix([Math.cos(m)*w,Math.sin(m)*w,-Math.sin(m)*R,Math.cos(m)*R,o.x,o.y]);M.multiplySelf(new DOMMatrix(o.shape.matrix));var E=d.createPattern(c.transform(o.shape.bitmap),"no-repeat");E.setTransform(M),d.globalAlpha=1-g,d.fillStyle=E,d.fillRect(o.x-_/2,o.y-I/2,_,I),d.globalAlpha=1}else if(o.shape==="circle")d.ellipse?d.ellipse(o.x,o.y,Math.abs(h-f)*o.ovalScalar,Math.abs(k-v)*o.ovalScalar,Math.PI/10*o.wobble,0,2*Math.PI):ut(d,o.x,o.y,Math.abs(h-f)*o.ovalScalar,Math.abs(k-v)*o.ovalScalar,Math.PI/10*o.wobble,0,2*Math.PI);else if(o.shape==="star")for(var S=Math.PI/2*3,L=4*o.scalar,D=8*o.scalar,B=o.x,K=o.y,H=5,N=Math.PI/H;H--;)B=o.x+Math.cos(S)*D,K=o.y+Math.sin(S)*D,d.lineTo(B,K),S+=N,B=o.x+Math.cos(S)*L,K=o.y+Math.sin(S)*L,d.lineTo(B,K),S+=N;else d.moveTo(Math.floor(o.x),Math.floor(o.y)),d.lineTo(Math.floor(o.wobbleX),Math.floor(v)),d.lineTo(Math.floor(h),Math.floor(k)),d.lineTo(Math.floor(f),Math.floor(o.wobbleY));return d.closePath(),d.fill(),o.tick<o.totalTicks}function ft(d,o,g,f,v){var h=o.slice(),k=d.getContext("2d"),m,w,R=l(function(_){function I(){m=w=null,k.clearRect(0,0,f.width,f.height),c.clear(),v(),_()}function M(){n&&!(f.width===s.width&&f.height===s.height)&&(f.width=d.width=s.width,f.height=d.height=s.height),!f.width&&!f.height&&(g(d),f.width=d.width,f.height=d.height),k.clearRect(0,0,f.width,f.height),h=h.filter(function(E){return mt(k,E)}),h.length?m=u.frame(M):I()}m=u.frame(M),w=I});return{addFettis:function(_){return h=h.concat(_),R},canvas:d,promise:R,reset:function(){m&&u.cancel(m),w&&w()}}}function Qe(d,o){var g=!d,f=!!P(o||{},"resize"),v=!1,h=P(o,"disableForReducedMotion",Boolean),k=a&&!!P(o||{},"useWorker"),m=k?b():null,w=g?$:xt,R=d&&m?!!d.__confetti_initialized:!1,_=typeof matchMedia=="function"&&matchMedia("(prefers-reduced-motion)").matches,I;function M(S,L,D){for(var B=P(S,"particleCount",X),K=P(S,"angle",Number),H=P(S,"spread",Number),N=P(S,"startVelocity",Number),wt=P(S,"decay",Number),yt=P(S,"gravity",Number),St=P(S,"drift",Number),qe=P(S,"colors",le),Ct=P(S,"ticks",Number),Oe=P(S,"shapes"),zt=P(S,"scalar"),At=!!P(S,"flat"),Ke=ee(S),Ve=B,ke=[],Tt=d.width*Ke.x,Rt=d.height*Ke.y;Ve--;)ke.push(gt({x:Tt,y:Rt,angle:K,spread:H,startVelocity:N,color:qe[Ve%qe.length],shape:Oe[oe(0,Oe.length)],ticks:Ct,decay:wt,gravity:yt,drift:St,scalar:zt,flat:At}));return I?I.addFettis(ke):(I=ft(d,ke,w,L,D),I.promise)}function E(S){var L=h||P(S,"disableForReducedMotion",Boolean),D=P(S,"zIndex",Number);if(L&&_)return l(function(N){N()});g&&I?d=I.canvas:g&&!d&&(d=bt(D),document.body.appendChild(d)),f&&!R&&w(d);var B={width:d.width,height:d.height};m&&!R&&m.init(d),R=!0,m&&(d.__confetti_initialized=!0);function K(){if(m){var N={getBoundingClientRect:function(){if(!g)return d.getBoundingClientRect()}};w(N),m.postMessage({resize:{width:N.width,height:N.height}});return}B.width=B.height=null}function H(){I=null,f&&(v=!1,e.removeEventListener("resize",K)),g&&d&&(document.body.contains(d)&&document.body.removeChild(d),d=null,R=!1)}return f&&!v&&(v=!0,e.addEventListener("resize",K,!1)),m?m.fire(S,B,H):M(S,B,H)}return E.reset=function(){m&&m.reset(),I&&I.reset()},E}var he;function Ne(){return he||(he=Qe(null,{useWorker:!0,resize:!0})),he}function vt(d,o,g,f,v,h,k){var m=new Path2D(d),w=new Path2D;w.addPath(m,new DOMMatrix(o));var R=new Path2D;return R.addPath(w,new DOMMatrix([Math.cos(k)*v,Math.sin(k)*v,-Math.sin(k)*h,Math.cos(k)*h,g,f])),R}function ht(d){if(!p)throw new Error("path confetti are not supported in this browser");var o,g;typeof d=="string"?o=d:(o=d.path,g=d.matrix);var f=new Path2D(o),v=document.createElement("canvas"),h=v.getContext("2d");if(!g){for(var k=1e3,m=k,w=k,R=0,_=0,I,M,E=0;E<k;E+=2)for(var S=0;S<k;S+=2)h.isPointInPath(f,E,S,"nonzero")&&(m=Math.min(m,E),w=Math.min(w,S),R=Math.max(R,E),_=Math.max(_,S));I=R-m,M=_-w;var L=10,D=Math.min(L/I,L/M);g=[D,0,0,D,-Math.round(I/2+m)*D,-Math.round(M/2+w)*D]}return{type:"path",path:o,matrix:g}}function kt(d){var o,g=1,f="#000000",v='"Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji", "EmojiOne Color", "Android Emoji", "Twemoji Mozilla", "system emoji", sans-serif';typeof d=="string"?o=d:(o=d.text,g="scalar"in d?d.scalar:g,v="fontFamily"in d?d.fontFamily:v,f="color"in d?d.color:f);var h=10*g,k=""+h+"px "+v,m=new OffscreenCanvas(h,h),w=m.getContext("2d");w.font=k;var R=w.measureText(o),_=Math.ceil(R.actualBoundingBoxRight+R.actualBoundingBoxLeft),I=Math.ceil(R.actualBoundingBoxAscent+R.actualBoundingBoxDescent),M=2,E=R.actualBoundingBoxLeft+M,S=R.actualBoundingBoxAscent+M;_+=M+M,I+=M+M,m=new OffscreenCanvas(_,I),w=m.getContext("2d"),w.font=k,w.fillStyle=f,w.fillText(o,E,S);var L=1/g;return{type:"bitmap",bitmap:m.transferToImageBitmap(),matrix:[L,0,0,L,-_*L/2,-I*L/2]}}t.exports=function(){return Ne().apply(this,arguments)},t.exports.reset=function(){Ne().reset()},t.exports.create=Qe,t.exports.shapeFromPath=ht,t.exports.shapeFromText=kt})((function(){return typeof window<"u"?window:typeof self<"u"?self:this||{}})(),Le,!1);const yr=Le.exports;Le.exports.create;function Sr(r={}){const{immediate:e=!1,onNeedRefresh:t,onOfflineReady:n,onRegistered:s,onRegisteredSW:a,onRegisterError:p}=r;let i,x;const l=async(u=!0)=>{await x};async function c(){if("serviceWorker"in navigator){if(i=await q(async()=>{const{Workbox:u}=await import("./workbox-window.prod.es5-BBnX5xw4.js");return{Workbox:u}},[]).then(({Workbox:u})=>new u("/sw.js",{scope:"/",type:"classic"})).catch(u=>{p==null||p(u)}),!i)return;i.addEventListener("activated",u=>{(u.isUpdate||u.isExternal)&&window.location.reload()}),i.addEventListener("installed",u=>{u.isUpdate||n==null||n()}),i.register({immediate:e}).then(u=>{a?a("/sw.js",u):s==null||s(u)}).catch(u=>{p==null||p(u)})}}return x=c(),l}const we=new Set(["dashboard","practice","review","exam","case","lab","knowledge","calc","huawei-cli","english","visual-lab","sec-lab","sec-crypto","leaderboard","manage"]),Ye={template:"<span />"},xe=_t({history:Mt(),routes:[{path:"/",name:"root",component:Ye},{path:"/:tab",name:"tab",component:Ye}]});function Cr(r){const e=window.location.pathname.replace(/^\/+/,"").split("/")[0];e&&we.has(e)&&r.currentTab!==e&&(r.currentTab=e);let t=!1;We(()=>r.currentTab,n=>{if(t||!n||!we.has(n))return;const s=n==="dashboard"?"/":`/${n}`;xe.currentRoute.value.path!==s&&xe.push(s).catch(()=>{})}),We(()=>xe.currentRoute.value.path,n=>{const s=n.replace(/^\/+/,"").split("/")[0]||"dashboard",a=we.has(s)?s:"dashboard";r.currentTab!==a&&(t=!0,r.currentTab=a,queueMicrotask(()=>{t=!1}))})}class zr extends Dt{constructor(){super("rk_quiz_dexie_v2");C(this,"questions");C(this,"wrongBook");C(this,"answerQueue");this.version(1).stores({questions:"id, subject, domain, difficulty, cachedAt",wrongBook:"id, subject, domain, updatedAt",answerQueue:"++id, question_id, synced, createdAt"})}}const Q=new zr,Ar=Xe("offline",()=>{const r=Y(typeof navigator<"u"?navigator.onLine:!0),e=Y(0),t=Y(0);async function n(){e.value=await Q.answerQueue.where("synced").equals(0).count().catch(()=>0)}return{isOnline:r,pendingCount:e,lastSyncedAt:t,refreshPending:n}}),Tr=Xe("device",()=>{const r=Y(typeof window<"u"?window.innerWidth:1280),e=Y(typeof window<"u"?window.innerHeight:800),t=Y(typeof window<"u"&&typeof window.matchMedia=="function"?window.matchMedia("(hover: none) and (pointer: coarse)").matches:!1),n=de(()=>r.value<1024),s=de(()=>r.value<768),a=de(()=>r.value>=1024),p=de(()=>s.value?"mobile":"desktop");function i(){if(typeof document>"u")return;const b=document.documentElement;b.dataset.device=p.value,b.dataset.layout=n.value?"compact":"wide",b.dataset.pointer=t.value?"coarse":"fine"}function x(){var b;typeof window>"u"||(r.value=window.innerWidth,e.value=((b=window.visualViewport)==null?void 0:b.height)||window.innerHeight,typeof window.matchMedia=="function"&&(t.value=window.matchMedia("(hover: none) and (pointer: coarse)").matches),i())}function l(b){return`${b}:${p.value}`}let c=!1;function u(){var b;c||typeof window>"u"||(c=!0,x(),window.addEventListener("resize",x,{passive:!0}),window.addEventListener("orientationchange",x,{passive:!0}),(b=window.visualViewport)==null||b.addEventListener("resize",x,{passive:!0}))}return{viewportWidth:r,viewportHeight:e,isTouch:t,isMobile:n,isPhone:s,isDesktop:a,deviceBucket:p,deviceKVKey:l,syncViewport:x,initListeners:u}}),ne=window.fetch.bind(window);function ye(r,e=200){return new Response(JSON.stringify(r),{status:e,headers:{"Content-Type":"application/json; charset=utf-8"}})}function Rr(r){return typeof r=="string"?r:r instanceof URL?r.toString():r.url}async function Ir(r){const e=await Q.answerQueue.where("synced").equals(0).toArray().catch(()=>[]);if(!e.length)return 0;const t=localStorage.getItem("rk_token")||"";if(!t)return 0;let n=0;for(const s of e)try{if(!(await ne("/api/quiz/submit",{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${t}`},body:JSON.stringify({question_id:s.question_id,user_answer:s.user_answer,mode:s.mode,rating:s.rating})})).ok)break;s.id!==void 0&&await Q.answerQueue.update(s.id,{synced:1}),n++}catch{break}return n>0&&(r==null||r(n)),n}function Pr(r){window.fetch=async(e,t)=>{const n=Rr(e),s=((t==null?void 0:t.method)||(e instanceof Request?e.method:"GET")).toUpperCase(),a=new URL(n,window.location.origin),p=a.pathname;if(s==="GET"&&p==="/api/questions")try{const i=await ne(e,t);return i.ok&&i.clone().json().then(l=>{if(Array.isArray(l)&&l.length){const c=Date.now(),u=l.map(b=>({...b,cachedAt:c}));Q.questions.bulkPut(u).catch(()=>{})}}).catch(()=>{}),i}catch(i){const x=a.searchParams.get("subject")||"",l=a.searchParams.get("domain")||"";let c=x?await Q.questions.where("subject").equals(x).toArray().catch(()=>[]):await Q.questions.toArray().catch(()=>[]);if(l&&(c=c.filter(u=>u.domain===l)),c.length)return ye(c,200);throw i}if(s==="GET"&&p==="/api/quiz/wrong-book")try{const i=await ne(e,t);if(i.ok){const x=i.clone(),l=a.searchParams.get("subject")||"软考网络工程师";x.json().then(c=>{if(Array.isArray(c)){const u=Date.now(),b=c.map(T=>({id:T.id,subject:T.subject||l,domain:T.domain||"",payload:{...T,cachedAt:u},updatedAt:u}));Q.wrongBook.where("subject").equals(l).delete().then(()=>b.length?Q.wrongBook.bulkPut(b):void 0).catch(()=>{})}}).catch(()=>{})}return i}catch(i){const x=a.searchParams.get("subject")||"软考网络工程师",l=await Q.wrongBook.where("subject").equals(x).toArray().catch(()=>[]);if(l.length)return ye(l.map(c=>c.payload),200);throw i}if(s==="POST"&&p==="/api/quiz/submit")try{return await ne(e,t)}catch(i){if(typeof(t==null?void 0:t.body)=="string")try{const x=JSON.parse(t.body),l=await Q.questions.get(x.question_id);if(l){await Q.answerQueue.add({question_id:x.question_id,user_answer:x.user_answer,mode:x.mode||"practice",rating:x.rating??2,createdAt:Date.now(),synced:0}),r==null||r();const c=(x.user_answer||"").trim().toUpperCase()===(l.answer||"").trim().toUpperCase();return ye({is_correct:c,correct_answer:l.answer,explanation:l.explanation,consecutive_correct:c?1:0,is_in_wrong_book:!c,wrong_count:c?0:1,offline:!0})}}catch{}throw i}return ne(e,t)}}const _r=`\r
    \r
    <!-- 1. 未登录：居中单卡片极简风 (Raycast 极光点阵 + Linear 亚克力质感) -->\r
    <div v-if="!isLoggedIn" class="min-h-screen login-grid-bg text-slate-100 flex flex-col justify-center items-center p-4 sm:p-6 relative overflow-hidden select-none selection:bg-indigo-500 selection:text-white">\r
      <!-- 真正肉眼可见的灵动双色极光 -->\r
      <div class="login-glow-1"></div>\r
      <div class="login-glow-2"></div>\r
\r
      <!-- 居中主体区域（卡片宽度约为 400px） -->\r
      <div class="w-full max-w-[400px] relative z-10 flex flex-col items-center">\r
        \r
        <!-- 精致考期小药丸标签（注入每日备考动力） -->\r
        <div class="inline-flex items-center gap-2 px-3.5 py-1 mb-5 rounded-full bg-indigo-950/60 border border-indigo-500/25 text-indigo-300 text-xs font-mono tracking-tight shadow-inner">\r
          <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>\r
          <span>距离 2027 上半年软考 · 还有 <strong class="text-white font-medium">{{ loginCountdownDays }}</strong> 天</span>\r
        </div>\r
\r
        <!-- 品牌标识与标题（大字号冰蓝流光，去方框去土味） -->\r
        <div class="flex flex-col items-center text-center mb-6">\r
          <img src="/static/icons/icon.svg" alt="峰的练习系统 Logo"\r
            class="logo-icon w-14 h-14 mx-auto rounded-2xl shadow-xl shadow-indigo-500/25 ring-1 ring-indigo-500/30 mb-4">\r
          <h1 class="text-3xl font-medium tracking-[0.18em] text-shimmer pt-1">\r
            峰的练习系统\r
          </h1>\r
          <p class="text-xs text-slate-400 mt-2 font-normal tracking-widest">软考网络工程师 · 备考工作台</p>\r
        </div>\r
\r
        <!-- 深色半透明亚克力卡片 (带顶部 1px 霓虹光带) -->\r
        <div class="w-full bg-slate-900/80 backdrop-blur-2xl border border-white/10 rounded-2xl p-6 sm:p-7 shadow-2xl shadow-black/90 text-slate-100 relative overflow-hidden">\r
          <!-- 卡片顶部 1px 发光霓虹丝线 -->\r
          <div class="absolute inset-x-10 -top-px h-px bg-gradient-to-r from-transparent via-sky-400/80 to-transparent"></div>\r
          \r
          <!-- 单一且克制的切换标签 (Linear 亚克力质感) -->\r
          <div class="flex p-1 bg-slate-950/70 border border-white/5 rounded-xl mb-5 text-xs font-medium">\r
            <button type="button" @click="authMode = 'login'; loginError = ''"\r
              :class="authMode === 'login' ? 'bg-indigo-600/90 text-white shadow-sm font-semibold border border-indigo-400/50' : 'text-slate-400 hover:text-slate-200 border border-transparent'"\r
              class="flex-1 py-1.5 rounded-lg transition-all cursor-pointer text-center">\r
              学员登录\r
            </button>\r
            <button type="button" @click="authMode = 'register'; loginError = ''"\r
              :class="authMode === 'register' ? 'bg-indigo-600/90 text-white shadow-sm font-semibold border border-indigo-400/50' : 'text-slate-400 hover:text-slate-200 border border-transparent'"\r
              class="flex-1 py-1.5 rounded-lg transition-all cursor-pointer text-center">\r
              新学员注册\r
            </button>\r
          </div>\r
\r
          <!-- 认证表单 -->\r
          <form @submit.prevent="handleAuthSubmit" class="space-y-4">\r
            <!-- 用户名输入框 -->\r
            <div>\r
              <label class="block text-xs font-medium text-slate-300 mb-1.5">学员昵称 / 账号</label>\r
              <input v-model="loginForm.username" type="text" autocomplete="username" required placeholder="请输入您的用户名"\r
                class="w-full px-3.5 py-2.5 rounded-xl border border-white/10 bg-slate-950/50 focus:bg-slate-950/80 focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/80 focus:outline-none transition text-sm text-white placeholder-slate-500">\r
            </div>\r
\r
            <!-- 密码输入框 -->\r
            <div>\r
              <div class="flex items-center justify-between mb-1.5">\r
                <label class="block text-xs font-medium text-slate-300">\r
                  {{ authMode === 'login' ? '登录密码' : '设置安全密码 (至少 6 位)' }}\r
                </label>\r
                <span v-if="isCapsLockOn" class="text-xs text-amber-400 font-medium inline-flex items-center gap-1">\r
                  <lucide-icon name="alert-triangle" class="w-3.5 h-3.5"></lucide-icon>\r
                  <span>大写锁定开启</span>\r
                </span>\r
              </div>\r
              <div class="relative">\r
                <input v-model="loginForm.password" :type="showPassword ? 'text' : 'password'"\r
                  :autocomplete="authMode === 'login' ? 'current-password' : 'new-password'"\r
                  @keyup="checkCapsLock" @keydown="checkCapsLock"\r
                  required placeholder="••••••••"\r
                  class="no-ms-reveal w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-white/10 bg-slate-950/50 focus:bg-slate-950/80 focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/80 focus:outline-none transition text-sm text-white placeholder-slate-500">\r
                <button type="button" @click="showPassword = !showPassword"\r
                  class="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 p-1 cursor-pointer select-none"\r
                  :title="showPassword ? '隐藏密码' : '显示密码'">\r
                  <svg v-if="showPassword" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>\r
                  <svg v-else class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>\r
                </button>\r
              </div>\r
            </div>\r
\r
            <!-- 注册模式下的确认密码 -->\r
            <div v-if="authMode === 'register'">\r
              <label class="block text-xs font-medium text-slate-300 mb-1.5">确认密码</label>\r
              <div class="relative">\r
                <input v-model="regConfirmPassword" :type="showConfirmPassword ? 'text' : 'password'"\r
                  autocomplete="new-password"\r
                  @keyup="checkCapsLock" @keydown="checkCapsLock"\r
                  required placeholder="请再次输入新密码"\r
                  class="no-ms-reveal w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-white/10 bg-slate-950/50 focus:bg-slate-950/80 focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/80 focus:outline-none transition text-sm text-white placeholder-slate-500">\r
                <button type="button" @click="showConfirmPassword = !showConfirmPassword"\r
                  class="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 p-1 cursor-pointer select-none"\r
                  :title="showConfirmPassword ? '隐藏密码' : '显示密码'">\r
                  <svg v-if="showConfirmPassword" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>\r
                  <svg v-else class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>\r
                </button>\r
              </div>\r
              <div v-if="regConfirmPassword && loginForm.password !== regConfirmPassword" class="text-xs text-rose-400 font-medium mt-1">\r
                两次输入的密码不一致\r
              </div>\r
            </div>\r
\r
            <!-- 错误提示气泡 -->\r
            <div v-if="loginError" class="p-2.5 bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs rounded-xl flex items-start gap-2">\r
              <lucide-icon name="alert-triangle" class="w-4 h-4 text-rose-400 mt-0.5 shrink-0"></lucide-icon>\r
              <div class="leading-relaxed">{{ loginError }}</div>\r
            </div>\r
\r
            <!-- 主提交按钮 (深空高光流光质感，字重降为 font-medium 笔画锐利纤细) -->\r
            <button type="submit" :disabled="isLoggingIn"\r
              class="btn-primary w-full py-2.5 rounded-xl font-semibold text-xs sm:text-sm disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer">\r
              <svg v-if="isLoggingIn" class="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">\r
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>\r
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>\r
              </svg>\r
              <span v-if="isLoggingIn">{{ authMode === 'login' ? '正在验证身份...' : '正在创建档案...' }}</span>\r
              <span v-else class="inline-flex items-center gap-1.5">\r
                <span>{{ authMode === 'login' ? '进入系统开始备战' : '立即注册并开启练习' }}</span>\r
                <lucide-icon :name="authMode === 'login' ? 'arrow-right' : 'rocket'" class="w-4 h-4"></lucide-icon>\r
              </span>\r
            </button>\r
          </form>\r
\r
          <!-- 数据安全隔离小字 -->\r
          <div class="mt-5 pt-3.5 border-t border-white/5 text-center text-xs text-slate-500 flex items-center justify-center gap-1.5">\r
            <svg class="w-3.5 h-3.5 text-slate-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>\r
            <span>账号数据独立隔离 · 仅供个人备考使用</span>\r
          </div>\r
        </div>\r
\r
        <!-- 极简底部版权 -->\r
        <footer class="mt-8 text-center text-xs text-slate-600 font-mono">\r
          <span>峰的练习系统 v2.0.8 · 专注软考网络工程师 & 信息安全工程师备考</span>\r
        </footer>\r
      </div>\r
    </div>\r
\r
    <!-- 已登录主界面 -->\r
    <template v-else>\r
      <!-- 顶部吸顶毛玻璃导航栏 (Aurora Bento 60px Sticky Glass Navbar · 三段式结构) -->\r
      <header v-show="!isZenMode" class="glass-navbar sticky top-0 z-40 h-[60px] w-full no-print">\r
        <div class="w-full max-w-[1440px] mx-auto h-full px-3 xl:px-5 flex flex-nowrap items-center justify-between gap-2 xl:gap-3">\r
          <!-- 左侧：星图节点 SVG Logo + 标题 + 版本胶囊 + 双轨一键切换 -->\r
          <div class="flex items-center gap-2.5 sm:gap-3 min-w-0 shrink-0">\r
            <button type="button" @click="currentTab = 'dashboard'; activeNavDropdown = null"\r
              class="flex items-center gap-2.5 text-left cursor-pointer group shrink-0">\r
              <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-slate-900 via-indigo-950 to-indigo-900 border border-indigo-400/35 flex items-center justify-center shadow-md shadow-indigo-500/20 shrink-0 transition-transform group-hover:scale-[1.03]">\r
                <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">\r
                  <circle cx="12" cy="12" r="9.5" stroke="#60A5FA" stroke-opacity="0.35" stroke-width="1.2"/>\r
                  <path d="M12 6.5L7.5 15.5M12 6.5L16.5 15.5M7.5 15.5L16.5 15.5" stroke="#818CF8" stroke-width="1.4" stroke-linecap="round"/>\r
                  <circle cx="12" cy="6.5" r="2" fill="#38BDF8"/>\r
                  <circle cx="7.5" cy="15.5" r="2" fill="#818CF8"/>\r
                  <circle cx="16.5" cy="15.5" r="2" fill="#A78BFA"/>\r
                  <circle cx="12" cy="12.2" r="1.4" fill="#E0E7FF"/>\r
                </svg>\r
              </div>\r
              <div class="min-w-0 hidden sm:block">\r
                <div class="flex items-center gap-2">\r
                  <span class="text-[14.5px] font-bold tracking-[-0.02em] text-slate-900 dark:text-white leading-none">峰的练习系统</span>\r
                  <span class="px-1.5 py-0.5 rounded-md text-[10.5px] font-mono font-semibold bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 border border-indigo-500/20 leading-none">v2.0.8</span>\r
                </div>\r
                <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-none hidden xl:block">\r
                  {{ activeExamTrack === 'security' ? '密码安全 · 攻防演练 · 等保合规' : '知识精讲 · 华为实操 · 仿真模考' }}\r
                </p>\r
              </div>\r
            </button>\r
\r
            <!-- 双轨备战切换胶囊 (网工 / 信安 · 桌面与移动端均保留一键切换) -->\r
            <div class="inline-flex items-center p-0.5 rounded-full bg-slate-200/70 dark:bg-slate-800/80 border border-slate-300/40 dark:border-white/[0.08] shrink-0" role="group" aria-label="备考方向切换">\r
              <button type="button" @click.stop="switchExamTrack('network')"\r
                :class="activeExamTrack === 'network' ? 'bg-indigo-600 text-white font-semibold shadow-sm' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white font-medium'"\r
                class="px-2 sm:px-2.5 py-1 rounded-full text-[11px] sm:text-[11.5px] inline-flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap">\r
                <lucide-icon name="globe" class="w-3 h-3"></lucide-icon>\r
                <span>网工</span>\r
              </button>\r
              <button type="button" @click.stop="switchExamTrack('security')"\r
                :class="activeExamTrack === 'security' ? 'bg-emerald-600 text-white font-semibold shadow-sm' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white font-medium'"\r
                class="px-2 sm:px-2.5 py-1 rounded-full text-[11px] sm:text-[11.5px] inline-flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap">\r
                <lucide-icon name="shield" class="w-3 h-3"></lucide-icon>\r
                <span>信安</span>\r
              </button>\r
            </div>\r
          </div>\r
\r
          <!-- 中间：4 视图毛玻璃分段胶囊主导航 (Segmented Glass Tab Bar) -->\r
          <nav aria-label="主导航菜单" class="hidden md:flex items-center p-1 rounded-full bg-slate-200/60 dark:bg-slate-800/75 border border-slate-300/40 dark:border-white/[0.06] shrink-0">\r
            <button type="button" @click="currentTab = 'dashboard'; activeNavDropdown = null"\r
              :class="currentTab === 'dashboard' ? 'bg-white dark:bg-slate-700/90 text-indigo-600 dark:text-indigo-300 font-semibold shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'"\r
              class="px-2.5 xl:px-3.5 py-1.5 rounded-full text-[13px] inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap">\r
              <lucide-icon name="layout-grid" class="w-3.5 h-3.5"></lucide-icon>\r
              <span>学习看板</span>\r
            </button>\r
\r
            <button type="button" @click="if (!['practice', 'case', 'exam', 'review'].includes(currentTab)) currentTab = 'practice'; activeNavDropdown = null"\r
              :class="['practice', 'case', 'exam', 'review'].includes(currentTab) ? 'bg-white dark:bg-slate-700/90 text-indigo-600 dark:text-indigo-300 font-semibold shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'"\r
              class="px-2.5 xl:px-3.5 py-1.5 rounded-full text-[13px] inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap">\r
              <lucide-icon name="file-text" class="w-3.5 h-3.5"></lucide-icon>\r
              <span>题库刷题</span>\r
              <span v-if="(stats.wrong_book_count || 0) + (stats.due_reviews_count || 0) > 0" class="ml-0.5 min-w-[18px] h-[18px] px-1 rounded-full text-[10.5px] font-mono font-bold bg-rose-500 text-white inline-flex items-center justify-center tabular-nums">{{ stats.wrong_book_count || stats.due_reviews_count }}</span>\r
            </button>\r
\r
            <button type="button" @click="if (!['lab', 'huawei-cli', 'calc', 'english', 'sec-crypto', 'sec-lab', 'visual-lab'].includes(currentTab)) currentTab = (activeExamTrack === 'security' ? 'sec-lab' : 'lab'); activeNavDropdown = null"\r
              :class="['lab', 'huawei-cli', 'calc', 'english', 'sec-crypto', 'sec-lab', 'visual-lab'].includes(currentTab) ? 'bg-white dark:bg-slate-700/90 text-indigo-600 dark:text-indigo-300 font-semibold shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'"\r
              class="px-2.5 xl:px-3.5 py-1.5 rounded-full text-[13px] inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap">\r
              <lucide-icon name="terminal" class="w-3.5 h-3.5"></lucide-icon>\r
              <span>{{ activeExamTrack === 'security' ? '信安实操' : '实操靶场' }}</span>\r
            </button>\r
\r
            <button type="button" @click="openKnowledgeSubTab(knowledgeSubTab || 'articles')"\r
              :class="currentTab === 'knowledge' ? 'bg-white dark:bg-slate-700/90 text-indigo-600 dark:text-indigo-300 font-semibold shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'"\r
              class="px-2.5 xl:px-3.5 py-1.5 rounded-full text-[13px] inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap">\r
              <lucide-icon name="graduation-cap" class="w-3.5 h-3.5"></lucide-icon>\r
              <span>知识与速背</span>\r
            </button>\r
          </nav>\r
\r
          <!-- 右侧：高频 4 控件（命令面板 + 番茄钟 + 护眼外观 + 账号与管理收拢菜单） -->\r
          <div class="flex items-center gap-1.5 xl:gap-2 shrink-0">\r
            <!-- 全局搜题 / 命令面板触发按钮 (Ctrl+K) -->\r
            <button type="button" @click="openCmdPalette" title="打开快捷搜题与命令面板 (Ctrl+K)"\r
              class="hidden lg:inline-flex items-center gap-1.5 h-8 px-2.5 rounded-xl bg-slate-100/85 dark:bg-slate-800/80 hover:bg-indigo-500/10 border border-slate-200/85 dark:border-white/[0.08] text-[12px] text-slate-500 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors cursor-pointer whitespace-nowrap">\r
              <lucide-icon name="search" class="w-3.5 h-3.5"></lucide-icon>\r
              <span class="hidden 2xl:inline">快速搜题 / 考点...</span>\r
              <kbd class="px-1.5 py-0.5 rounded bg-white/90 dark:bg-slate-900/90 border border-slate-200/90 dark:border-white/10 font-mono text-[10.5px] font-semibold text-slate-500 dark:text-slate-400">Ctrl+K</kbd>\r
            </button>\r
\r
            <!-- 独立番茄专注钟胶囊 -->\r
            <study-pomodoro-pill class="hidden md:inline-flex" @notify="handlePomodoroNotify"></study-pomodoro-pill>\r
\r
            <!-- 护眼中心（真实蓝光色温 + 柔光亮度 + 4态护眼主题 + 阅读辅助开关） -->\r
            <div class="relative nav-dropdown-container">\r
              <button type="button" @click="toggleNavDropdown('env')"\r
                :title="'护眼中心 · 当前：' + themeModeLabel + (isOpticalEyeCareActive ? ' (光学滤镜已开)' : '')"\r
                aria-label="护眼与环境设置"\r
                class="relative w-8 h-8 rounded-xl inline-flex items-center justify-center bg-slate-100/85 dark:bg-slate-800/80 border border-slate-200/85 dark:border-white/[0.08] hover:border-indigo-400/50 transition-all cursor-pointer">\r
                <lucide-icon :name="themeMode === 'dark' ? 'moon' : (themeMode === 'sepia' ? 'scroll-text' : (themeMode === 'green' ? 'sprout' : 'sun'))"\r
                  class="w-4 h-4"\r
                  :class="themeMode === 'dark' ? 'text-indigo-300' : (themeMode === 'sepia' ? 'text-amber-700' : (themeMode === 'green' ? 'text-emerald-700' : 'text-amber-500'))"></lucide-icon>\r
                <span v-if="isOpticalEyeCareActive" class="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-amber-500 ring-2 ring-white dark:ring-slate-900"></span>\r
              </button>\r
\r
              <div v-show="activeNavDropdown === 'env'" class="absolute right-0 top-full pt-2 z-50 w-72 max-h-[80dvh] overflow-y-auto modal-pop">\r
                <div class="glass-overlay rounded-2xl p-3.5 space-y-3.5 text-xs">\r
                  <!-- 日间 / 柔暗夜双态主题 -->\r
                  <div class="space-y-1.5">\r
                    <div class="font-semibold text-slate-500 dark:text-slate-400 flex items-center justify-between">\r
                      <span>外观主题模式</span>\r
                      <span class="font-mono text-indigo-600 dark:text-indigo-300">{{ themeModeLabel }}</span>\r
                    </div>\r
                    <div class="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/90">\r
                      <button type="button" @click.stop="setThemeMode('light')"\r
                        :class="themeMode === 'light' ? 'bg-white text-indigo-600 font-semibold shadow-sm' : 'text-slate-600 dark:text-slate-300'"\r
                        class="py-1.5 px-2 rounded-lg transition cursor-pointer inline-flex items-center justify-center gap-1.5">\r
                        <lucide-icon name="sun" class="w-3.5 h-3.5 text-amber-500"></lucide-icon><span>晨曦日间</span>\r
                      </button>\r
                      <button type="button" @click.stop="setThemeMode('dark')"\r
                        :class="themeMode === 'dark' ? 'bg-indigo-600 text-white font-semibold shadow-sm' : 'text-slate-600 dark:text-slate-300'"\r
                        class="py-1.5 px-2 rounded-lg transition cursor-pointer inline-flex items-center justify-center gap-1.5">\r
                        <lucide-icon name="moon" class="w-3.5 h-3.5"></lucide-icon><span>柔暗夜</span>\r
                      </button>\r
                    </div>\r
                  </div>\r
\r
                  <!-- 真实光学滤蓝光 + 柔光亮度调节 -->\r
                  <div class="pt-2.5 border-t border-slate-200/70 dark:border-white/[0.08] space-y-2.5">\r
                    <div class="flex items-center justify-between">\r
                      <span class="font-semibold text-slate-600 dark:text-slate-300 inline-flex items-center gap-1.5">\r
                        <lucide-icon name="eye" class="w-3.5 h-3.5 text-amber-600 dark:text-amber-400"></lucide-icon>\r
                        <span>防蓝光光学滤镜</span>\r
                      </span>\r
                      <span class="text-[11px] font-mono text-slate-400 tabular-nums">{{ eyeWarmth > 0 ? '暖' + eyeWarmth + '%' : '原色' }} · {{ eyeBrightness }}%亮</span>\r
                    </div>\r
                    <div class="grid grid-cols-3 gap-1">\r
                      <button type="button" @click.stop="setEyeCarePreset('off')"\r
                        :class="!isOpticalEyeCareActive ? 'bg-indigo-600 text-white font-semibold' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70'"\r
                        class="py-1 rounded-lg text-[11px] transition cursor-pointer">标准不滤</button>\r
                      <button type="button" @click.stop="setEyeCarePreset('read')"\r
                        :class="eyeWarmth === 22 && eyeBrightness === 92 ? 'bg-amber-600 text-white font-semibold' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70'"\r
                        class="py-1 rounded-lg text-[11px] transition cursor-pointer">阅读护眼</button>\r
                      <button type="button" @click.stop="setEyeCarePreset('night')"\r
                        :class="eyeWarmth === 38 && eyeBrightness === 80 ? 'bg-amber-700 text-white font-semibold' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70'"\r
                        class="py-1 rounded-lg text-[11px] transition cursor-pointer">深夜极柔</button>\r
                    </div>\r
                    <div class="space-y-1">\r
                      <div class="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">\r
                        <span>滤蓝光暖色温</span>\r
                        <span class="font-mono tabular-nums">{{ eyeWarmth }}%</span>\r
                      </div>\r
                      <input type="range" min="0" max="50" step="1" :value="eyeWarmth"\r
                        @input="updateEyeWarmth($event.target.value)"\r
                        class="w-full accent-amber-600 cursor-pointer h-1.5">\r
                    </div>\r
                    <div class="space-y-1">\r
                      <div class="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">\r
                        <span>屏幕柔光亮度</span>\r
                        <span class="font-mono tabular-nums">{{ eyeBrightness }}%</span>\r
                      </div>\r
                      <input type="range" min="65" max="100" step="1" :value="eyeBrightness"\r
                        @input="updateEyeBrightness($event.target.value)"\r
                        class="w-full accent-indigo-600 cursor-pointer h-1.5">\r
                    </div>\r
                  </div>\r
\r
                  <!-- 全站字号缩放 -->\r
                  <div class="space-y-1.5">\r
                    <div class="font-semibold text-slate-500 dark:text-slate-400">全站字号缩放</div>\r
                    <div class="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/90">\r
                      <button type="button" @click.stop="setKbFontSize('sm')"\r
                        :class="kbFontSize === 'sm' ? 'bg-white dark:bg-indigo-600 text-indigo-600 dark:text-white font-semibold shadow-sm' : 'text-slate-600 dark:text-slate-300'"\r
                        class="py-1.5 rounded-lg transition cursor-pointer">A- 紧凑</button>\r
                      <button type="button" @click.stop="setKbFontSize('base')"\r
                        :class="kbFontSize === 'base' ? 'bg-white dark:bg-indigo-600 text-indigo-600 dark:text-white font-semibold shadow-sm' : 'text-slate-600 dark:text-slate-300'"\r
                        class="py-1.5 rounded-lg transition cursor-pointer">中 标准</button>\r
                      <button type="button" @click.stop="setKbFontSize('lg')"\r
                        :class="kbFontSize === 'lg' ? 'bg-white dark:bg-indigo-600 text-indigo-600 dark:text-white font-semibold shadow-sm' : 'text-slate-600 dark:text-slate-300'"\r
                        class="py-1.5 rounded-lg transition cursor-pointer">A+ 护眼</button>\r
                    </div>\r
                  </div>\r
\r
                  <!-- 高频考场辅助工具 -->\r
                  <div class="pt-2 border-t border-slate-200/70 dark:border-white/[0.08] space-y-1">\r
                    <button type="button" @click="toggleScratchpad(); activeNavDropdown = null"\r
                      class="w-full px-2.5 py-2 rounded-xl flex items-center justify-between text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 hover:text-indigo-600 dark:hover:text-indigo-300 transition cursor-pointer">\r
                      <span class="inline-flex items-center gap-2"><lucide-icon name="pen-line" class="w-3.5 h-3.5 opacity-75"></lucide-icon><span>考场草稿纸 / 画板</span></span>\r
                      <kbd class="px-1.5 py-0.5 font-mono text-[10.5px] rounded bg-slate-100 dark:bg-slate-800 text-slate-400">Ctrl+J</kbd>\r
                    </button>\r
                    <button type="button" @click="openCmdPalette(); activeNavDropdown = null"\r
                      class="w-full px-2.5 py-2 rounded-xl flex items-center justify-between text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 hover:text-indigo-600 dark:hover:text-indigo-300 transition cursor-pointer">\r
                      <span class="inline-flex items-center gap-2"><lucide-icon name="search" class="w-3.5 h-3.5 opacity-75"></lucide-icon><span>全局搜题 / 考点</span></span>\r
                      <kbd class="px-1.5 py-0.5 font-mono text-[10.5px] rounded bg-slate-100 dark:bg-slate-800 text-slate-400">Ctrl+K</kbd>\r
                    </button>\r
                    <button type="button" @click="toggleZenMode(); activeNavDropdown = null"\r
                      class="w-full px-2.5 py-2 rounded-xl flex items-center justify-between text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 hover:text-indigo-600 dark:hover:text-indigo-300 transition cursor-pointer">\r
                      <span class="inline-flex items-center gap-2"><lucide-icon name="target" class="w-3.5 h-3.5 opacity-75"></lucide-icon><span>沉浸专注模式</span></span>\r
                      <kbd class="px-1.5 py-0.5 font-mono text-[10.5px] rounded bg-slate-100 dark:bg-slate-800 text-slate-400">F</kbd>\r
                    </button>\r
                  </div>\r
\r
                  <!-- 偏好开关 -->\r
                  <div class="pt-2 border-t border-slate-200/70 dark:border-white/[0.08] space-y-1">\r
                    <button type="button" @click="toggleReduceMotion"\r
                      class="w-full px-2.5 py-2 rounded-xl flex items-center justify-between text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 transition cursor-pointer">\r
                      <span class="inline-flex items-center gap-2"><lucide-icon name="sparkles" class="w-3.5 h-3.5 opacity-75"></lucide-icon><span>静谧无动效护眼</span></span>\r
                      <span class="font-semibold px-1.5 py-0.5 rounded-md text-[11px]" :class="isReduceMotion ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300' : 'bg-slate-100 text-slate-500 dark:bg-slate-800'">{{ isReduceMotion ? '开' : '关' }}</span>\r
                    </button>\r
                    <button type="button" @click="toggleTrackIsolation"\r
                      class="w-full px-2.5 py-2 rounded-xl flex items-center justify-between text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 transition cursor-pointer">\r
                      <span class="inline-flex items-center gap-2"><lucide-icon :name="isTrackStrict ? 'lock' : 'unlock'" class="w-3.5 h-3.5 opacity-75"></lucide-icon><span>{{ isTrackStrict ? '严格分轨隔离' : '网工/信安互通' }}</span></span>\r
                      <span class="font-semibold px-1.5 py-0.5 rounded-md text-[11px] bg-indigo-500/10 text-indigo-600 dark:text-indigo-300">切换</span>\r
                    </button>\r
                    <button type="button" @click="toggleCustomResize"\r
                      class="w-full px-2.5 py-2 rounded-xl flex items-center justify-between text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 transition cursor-pointer">\r
                      <span class="inline-flex items-center gap-2"><lucide-icon name="maximize-2" class="w-3.5 h-3.5 opacity-75"></lucide-icon><span>卡片拖拽调窗手柄</span></span>\r
                      <span class="font-semibold px-1.5 py-0.5 rounded-md text-[11px]" :class="isCustomResizeEnabled ? 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300' : 'bg-slate-100 text-slate-500 dark:bg-slate-800'">{{ isCustomResizeEnabled ? '显' : '隐' }}</span>\r
                    </button>\r
                  </div>\r
                </div>\r
              </div>\r
            </div>\r
\r
            <!-- 账号胶囊与次要管理收拢菜单 -->\r
            <div class="relative nav-dropdown-container">\r
              <button type="button" @click="toggleNavDropdown('user')"\r
                aria-label="账号与系统管理菜单"\r
                class="h-8 pl-2.5 pr-2 rounded-full bg-white/85 dark:bg-slate-800/85 border border-slate-200/85 dark:border-white/[0.1] hover:border-indigo-400/50 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-slate-700 dark:text-slate-200 transition-all cursor-pointer whitespace-nowrap">\r
                <span class="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.65)] shrink-0"></span>\r
                <span class="hidden sm:inline max-w-[78px] truncate font-mono">{{ currentUsername }}</span>\r
                <lucide-icon name="chevron-down" class="w-3.5 h-3.5 text-slate-400 transition-transform duration-200" :class="activeNavDropdown === 'user' ? 'rotate-180' : ''"></lucide-icon>\r
              </button>\r
\r
              <div v-show="activeNavDropdown === 'user'" class="absolute right-0 top-full pt-2 z-50 w-64 max-h-[82dvh] overflow-y-auto modal-pop">\r
                <div class="glass-overlay rounded-2xl p-1.5 space-y-0.5 text-[12.5px]">\r
                  <div class="px-3 py-2 border-b border-slate-200/70 dark:border-white/[0.08] mb-1">\r
                    <div class="flex items-center justify-between">\r
                      <span class="font-semibold text-slate-800 dark:text-slate-100 font-mono truncate">{{ currentUsername }}</span>\r
                      <span class="inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium shrink-0">\r
                        <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>已同步\r
                      </span>\r
                    </div>\r
                    <div class="text-[11px] text-slate-400 mt-0.5">题库管理与低频系统工具收拢于此</div>\r
                  </div>\r
\r
                  <!-- 手机端双轨与外观快切 -->\r
                  <div class="sm:hidden px-2.5 py-2 space-y-2 border-b border-slate-200/70 dark:border-white/[0.08]">\r
                    <div class="grid grid-cols-3 gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs">\r
                      <button type="button" @click.stop="switchExamTrack('network'); activeNavDropdown = null"\r
                        :class="activeExamTrack === 'network' ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-600 dark:text-slate-300'"\r
                        class="py-1 rounded-md transition cursor-pointer">网工</button>\r
                      <button type="button" @click.stop="switchExamTrack('security'); activeNavDropdown = null"\r
                        :class="activeExamTrack === 'security' ? 'bg-emerald-600 text-white font-semibold' : 'text-slate-600 dark:text-slate-300'"\r
                        class="py-1 rounded-md transition cursor-pointer">信安</button>\r
                      <button type="button" @click.stop="toggleTrackIsolation"\r
                        :class="isTrackStrict ? 'text-slate-600 dark:text-slate-300' : 'bg-amber-500/20 text-amber-600 dark:text-amber-300 font-semibold'"\r
                        class="py-1 rounded-md transition cursor-pointer">{{ isTrackStrict ? '分轨' : '互通' }}</button>\r
                    </div>\r
                  </div>\r
\r
                  <div class="px-3 pt-1.5 pb-0.5 text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">数据与题库管理</div>\r
                  <button type="button" @click="currentTab = 'manage'; activeNavDropdown = null" class="w-full px-3 py-2 rounded-xl flex items-center gap-2.5 text-left text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 hover:text-indigo-600 dark:hover:text-indigo-300 cursor-pointer transition">\r
                    <lucide-icon name="folder-kanban" class="w-4 h-4 opacity-75"></lucide-icon><span>题库管理与 JSON 导入</span>\r
                  </button>\r
                  <button type="button" @click="currentTab = 'leaderboard'; activeNavDropdown = null" class="w-full px-3 py-2 rounded-xl flex items-center gap-2.5 text-left text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 hover:text-indigo-600 dark:hover:text-indigo-300 cursor-pointer transition">\r
                    <lucide-icon name="trophy" class="w-4 h-4 opacity-75"></lucide-icon><span>学霸积分排行榜</span>\r
                  </button>\r
                  <button type="button" @click="exportStudyWeeklyReport(); activeNavDropdown = null" class="w-full px-3 py-2 rounded-xl flex items-center gap-2.5 text-left text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 hover:text-indigo-600 dark:hover:text-indigo-300 cursor-pointer transition">\r
                    <lucide-icon name="download" class="w-4 h-4 opacity-75"></lucide-icon><span>导出学情周报 (.md)</span>\r
                  </button>\r
                  <button type="button" @click="exportPersonalStudyArchive('json'); activeNavDropdown = null" class="w-full px-3 py-2 rounded-xl flex items-center gap-2.5 text-left text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 hover:text-indigo-600 dark:hover:text-indigo-300 cursor-pointer transition">\r
                    <lucide-icon name="download" class="w-4 h-4 opacity-75"></lucide-icon><span>导出个人学习档案 (.json)</span>\r
                  </button>\r
                  <button type="button" @click="triggerImportStudyArchive(); activeNavDropdown = null" class="w-full px-3 py-2 rounded-xl flex items-center gap-2.5 text-left text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 hover:text-indigo-600 dark:hover:text-indigo-300 cursor-pointer transition">\r
                    <lucide-icon name="upload" class="w-4 h-4 opacity-75"></lucide-icon><span>导入学习档案恢复 (.json)</span>\r
                  </button>\r
                  <input id="importStudyArchiveInput" type="file" accept=".json" class="hidden" @change="handleImportStudyArchive">\r
                  <button type="button" @click="exportPersonalStudyArchive('md'); activeNavDropdown = null" class="w-full px-3 py-2 rounded-xl flex items-center gap-2.5 text-left text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 hover:text-indigo-600 dark:hover:text-indigo-300 cursor-pointer transition">\r
                    <lucide-icon name="file-text" class="w-4 h-4 opacity-75"></lucide-icon><span>导出个人学习档案 (.md)</span>\r
                  </button>\r
                  <button type="button" @click="triggerA4Print('wrong'); activeNavDropdown = null" class="w-full px-3 py-2 rounded-xl flex items-center gap-2.5 text-left text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 hover:text-indigo-600 dark:hover:text-indigo-300 cursor-pointer transition">\r
                    <lucide-icon name="printer" class="w-4 h-4 opacity-75"></lucide-icon><span>导出 A4 冲刺小抄 / PDF</span>\r
                  </button>\r
                  <button type="button" v-if="isAdmin" @click="downloadDBBackup(); activeNavDropdown = null" class="w-full px-3 py-2 rounded-xl flex items-center gap-2.5 text-left text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 hover:text-indigo-600 dark:hover:text-indigo-300 cursor-pointer transition">\r
                    <lucide-icon name="database" class="w-4 h-4 opacity-75"></lucide-icon><span>备份数据库 (quiz.db)</span>\r
                  </button>\r
\r
                  <div class="px-3 pt-2 pb-0.5 text-[10.5px] font-semibold uppercase tracking-wider text-slate-400 border-t border-slate-200/70 dark:border-white/[0.08] mt-1">考场工具与交互</div>\r
                  <button type="button" @click="openScratchpad('subnet'); activeNavDropdown = null" class="w-full px-3 py-2 rounded-xl flex items-center gap-2.5 text-left text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 hover:text-indigo-600 dark:hover:text-indigo-300 cursor-pointer transition">\r
                    <lucide-icon name="zap" class="w-4 h-4 opacity-75"></lucide-icon><span>CIDR 子网速算表</span>\r
                  </button>\r
                  <button type="button" @click="toggleSound" class="w-full px-3 py-2 rounded-xl flex items-center justify-between text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 cursor-pointer transition">\r
                    <span class="inline-flex items-center gap-2.5"><lucide-icon :name="isSoundEnabled ? 'volume-2' : 'volume-x'" class="w-4 h-4 opacity-75"></lucide-icon><span>机械键盘音效</span></span>\r
                    <span class="text-[11px] font-semibold px-1.5 py-0.5 rounded-md" :class="isSoundEnabled ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300' : 'bg-slate-100 text-slate-500 dark:bg-slate-800'">{{ isSoundEnabled ? '开' : '关' }}</span>\r
                  </button>\r
                  <button type="button" @click="showShortcutsModal = true; activeNavDropdown = null" class="w-full px-3 py-2 rounded-xl flex items-center justify-between text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 hover:text-indigo-600 dark:hover:text-indigo-300 cursor-pointer transition">\r
                    <span class="inline-flex items-center gap-2.5"><lucide-icon name="keyboard" class="w-4 h-4 opacity-75"></lucide-icon><span>快捷盲操指南</span></span>\r
                    <kbd class="px-1.5 py-0.5 text-[10.5px] font-mono rounded bg-slate-100 dark:bg-slate-800 text-slate-400">?</kbd>\r
                  </button>\r
\r
                  <div class="px-3 pt-2 pb-0.5 text-[10.5px] font-semibold uppercase tracking-wider text-slate-400 border-t border-slate-200/70 dark:border-white/[0.08] mt-1">账号与系统配置</div>\r
                  <button type="button" @click="openAIMemoryModal(); activeNavDropdown = null" class="w-full px-3 py-2 rounded-xl flex items-center gap-2.5 text-left text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 hover:text-indigo-600 dark:hover:text-indigo-300 cursor-pointer transition">\r
                    <lucide-icon name="brain" class="w-4 h-4 opacity-75 text-indigo-500"></lucide-icon><span>AI 长期记忆档案</span>\r
                  </button>\r
                  <button type="button" v-if="isAdmin" @click="openAISettingsModal(); activeNavDropdown = null" class="w-full px-3 py-2 rounded-xl flex items-center gap-2.5 text-left text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 hover:text-indigo-600 dark:hover:text-indigo-300 cursor-pointer transition">\r
                    <lucide-icon name="sparkles" class="w-4 h-4 opacity-75"></lucide-icon><span>模型接口配置 (AI Key)</span>\r
                  </button>\r
                  <button type="button" @click="openExamDateModal(networkExamSubject ? networkExamSubject.name : '软考网络工程师', networkExamSubject ? networkExamSubject.exam_date : ''); activeNavDropdown = null" class="w-full px-3 py-2 rounded-xl flex items-center gap-2.5 text-left text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 hover:text-indigo-600 dark:hover:text-indigo-300 cursor-pointer transition">\r
                    <lucide-icon name="calendar" class="w-4 h-4 opacity-75"></lucide-icon><span>考期倒计时调整</span>\r
                  </button>\r
                  <button type="button" @click="showPasswordModal = true; activeNavDropdown = null" class="w-full px-3 py-2 rounded-xl flex items-center gap-2.5 text-left text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 hover:text-indigo-600 dark:hover:text-indigo-300 cursor-pointer transition">\r
                    <lucide-icon name="key-round" class="w-4 h-4 opacity-75"></lucide-icon><span>修改登录密码</span>\r
                  </button>\r
                  <button type="button" @click="showShareModal = true; activeNavDropdown = null" class="w-full px-3 py-2 rounded-xl flex items-center gap-2.5 text-left text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 hover:text-indigo-600 dark:hover:text-indigo-300 cursor-pointer transition">\r
                    <lucide-icon name="share-2" class="w-4 h-4 opacity-75"></lucide-icon><span>邀请考友与分享</span>\r
                  </button>\r
                  <div class="border-t border-slate-200/70 dark:border-white/[0.08] my-1"></div>\r
                  <button type="button" @click="handleLogout(); activeNavDropdown = null" class="w-full px-3 py-2 rounded-xl flex items-center gap-2.5 text-left text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 cursor-pointer transition font-semibold">\r
                    <lucide-icon name="log-out" class="w-4 h-4"></lucide-icon><span>退出当前登录</span>\r
                  </button>\r
                </div>\r
              </div>\r
            </div>\r
          </div>\r
        </div>\r
      </header>\r
\r
      <!-- 沉浸专注模式右上角指示浮窗（内嵌番茄专注钟，零干扰护眼计时） -->\r
      <div v-if="isZenMode" class="fixed top-4 right-4 z-50 flex items-center gap-2.5 bg-slate-900/90 dark:bg-slate-900/95 text-white px-3.5 py-1.5 rounded-full text-xs font-semibold backdrop-blur-xl shadow-lg border border-white/15 no-print animate-fadeIn">\r
        <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>\r
        <span>考场沉浸专注模式</span>\r
        <study-pomodoro-pill @notify="handlePomodoroNotify"></study-pomodoro-pill>\r
        <button type="button" @click="toggleZenMode" class="hover:text-rose-400 cursor-pointer underline text-xs">退出 (Esc / F)</button>\r
      </div>\r
\r
      <!-- 主视图容器（预留底部悬浮草稿纸安全区） -->\r
      <main class="w-full max-w-[1440px] mx-auto px-4 sm:px-6 pt-5 flex-1 pb-[calc(8.5rem+env(safe-area-inset-bottom,0px))] md:pb-24">\r
        <!-- 【刷题模式】次级页面切换条（章节刷题已内置统一顶栏，仅在下午案例 / 全真模考 / 错题复盘时展示） -->\r
        <div v-if="['case', 'exam', 'review'].includes(currentTab) && !isZenMode"\r
          class="mb-4 flex flex-wrap items-center gap-2 no-print">\r
          <div class="inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-slate-200/60 dark:bg-slate-800/75 border border-slate-300/40 dark:border-white/[0.06] backdrop-blur-md">\r
            <button type="button" v-for="qt in [\r
              {k:'practice', icon:'book-open', l:'章节刷题'},\r
              {k:'review', icon:'flame', l:'错题复盘 (SRS)', badge: stats.wrong_book_count || stats.due_reviews_count},\r
              {k:'case', icon:'briefcase', l:'下午案例'},\r
              {k:'exam', icon:'timer', l:'全真模考'}\r
            ]" :key="qt.k"\r
              @click="currentTab = qt.k"\r
              :class="currentTab === qt.k ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 font-semibold shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'"\r
              class="px-3.5 py-1.5 rounded-xl text-[12.5px] whitespace-nowrap transition-all cursor-pointer inline-flex items-center gap-1.5">\r
              <lucide-icon :name="qt.icon" class="w-3.5 h-3.5"></lucide-icon>\r
              <span>{{ qt.l }}</span>\r
              <span v-if="qt.badge > 0" class="px-1.5 py-0.2 rounded-full text-[10.5px] font-mono font-bold bg-rose-500 text-white tabular-nums">{{ qt.badge }}</span>\r
            </button>\r
          </div>\r
        </div>\r
\r
        <!-- 【实操/实验室】次级工具切换条（进入实操靶场后始终展示，方便一键直达 CLI 宝典 / 协议可视化 / 进制演练） -->\r
        <div v-if="['lab', 'calc', 'visual-lab', 'english', 'sec-lab', 'sec-crypto', 'huawei-cli'].includes(currentTab)"\r
          class="mb-4 flex flex-wrap items-center gap-2 no-print">\r
          <span class="text-[11.5px] font-semibold text-slate-400 dark:text-slate-500 select-none hidden sm:inline">核心实操</span>\r
          <button type="button" v-for="tool in coreLabTools" :key="tool.tab"\r
            @click="currentTab = tool.tab"\r
            :class="currentTab === tool.tab ? 'btn-primary font-semibold' : 'btn-secondary text-slate-700 dark:text-slate-200 font-medium'"\r
            class="px-3 py-1.5 rounded-xl text-[12.5px] whitespace-nowrap transition cursor-pointer inline-flex items-center gap-1.5">\r
            <lucide-icon :name="tool.icon" class="w-3.5 h-3.5"></lucide-icon>\r
            <span>{{ tool.title.replace('实验台','').replace('演练台','').replace('演练场','').replace('词库','') }}</span>\r
          </button>\r
\r
          <span v-if="auxLabTools.length > 0" class="h-4 w-px bg-slate-300/60 dark:bg-white/10 mx-1 hidden sm:inline-block"></span>\r
          <span v-if="auxLabTools.length > 0" class="text-[11.5px] text-slate-400 dark:text-slate-500 select-none hidden sm:inline">辅助教具</span>\r
          <button type="button" v-for="tool in auxLabTools" :key="tool.tab"\r
            @click="currentTab = tool.tab"\r
            :class="currentTab === tool.tab ? 'bg-slate-800 dark:bg-slate-100 text-white dark:text-slate-900 font-semibold shadow-sm' : 'bg-white/70 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-white/[0.08] hover:border-indigo-400/50'"\r
            class="px-3 py-1.5 rounded-xl text-[12.5px] whitespace-nowrap transition cursor-pointer inline-flex items-center gap-1.5">\r
            <lucide-icon :name="tool.icon" class="w-3.5 h-3.5"></lucide-icon>\r
            <span>{{ tool.title.replace('实验台','').replace('演练台','').replace('演练场','').replace('词库','') }}</span>\r
          </button>\r
\r
          <button type="button" @click="toggleTrackIsolation"\r
            class="ml-auto px-3 py-1.5 rounded-xl text-[12px] bg-indigo-500/10 hover:bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border border-indigo-500/20 font-semibold cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 transition">\r
            <lucide-icon :name="isTrackStrict ? 'unlock' : 'target'" class="w-3.5 h-3.5"></lucide-icon>\r
            <span>{{ isTrackStrict ? '查看双轨全部' : '仅看本轨' }}</span>\r
          </button>\r
        </div>\r
\r
        <!-- 1. 学习看板 (Aurora Bento Balanced 12-Col Grid) -->\r
        <div v-if="currentTab === 'dashboard'" class="space-y-5 pb-20">\r
\r
          <!-- 弱口令安全提醒（克制语义提示条） -->\r
          <div v-if="isDefaultPassword" class="glass-card !rounded-2xl px-4 py-2 border-l-[3px] border-l-rose-500 flex items-center justify-between gap-3 text-xs">\r
            <div class="flex items-center gap-2.5 text-rose-600 dark:text-rose-300 font-medium min-w-0">\r
              <div class="w-7 h-7 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">\r
                <lucide-icon name="shield-alert" class="w-4 h-4"></lucide-icon>\r
              </div>\r
              <span class="truncate">当前管理员仍在使用默认密码 (admin123)，公网部署建议立即修改</span>\r
            </div>\r
            <button type="button" @click="showPasswordModal = true" class="text-rose-600 dark:text-rose-300 font-semibold hover:underline shrink-0 cursor-pointer inline-flex items-center gap-1">\r
              <span>修改密码</span>\r
              <lucide-icon name="arrow-right" class="w-3.5 h-3.5"></lucide-icon>\r
            </button>\r
          </div>\r
\r
          <!-- 一键续学毛玻璃横幅（精准记住上次停在哪篇精讲 / 哪道题 / 哪关实验） -->\r
          <div v-if="lastStudyRecord"\r
            class="glass-card !rounded-2xl px-4 py-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 border-l-[3px] border-l-indigo-500 overflow-hidden">\r
            <div class="flex items-start sm:items-center gap-3 w-full max-w-full min-w-0 overflow-hidden">\r
              <div class="w-8 h-8 rounded-xl bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 flex items-center justify-center shrink-0">\r
                <lucide-icon :name="lastStudyRecord.icon || 'graduation-cap'" class="w-4 h-4"></lucide-icon>\r
              </div>\r
              <div class="min-w-0 flex-1 max-w-full flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[13px]">\r
                <span class="font-semibold text-indigo-600 dark:text-indigo-300 shrink-0">上次停在 · {{ lastStudyRecord.badge }}</span>\r
                <span class="font-medium text-slate-800 dark:text-slate-100 max-w-full truncate">{{ lastStudyRecord.title }}</span>\r
                <span v-if="lastStudyRecord.ts" class="text-[12px] text-slate-400 dark:text-slate-500 font-mono shrink-0">\r
                  ({{ formatRelativeStudyTime(lastStudyRecord.ts) }})\r
                </span>\r
              </div>\r
            </div>\r
            <div class="flex items-center gap-2 shrink-0 self-end sm:self-center">\r
              <button type="button" @click="resumeLastStudy"\r
                class="btn-primary h-8 px-3.5 rounded-full text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer">\r
                <lucide-icon name="zap" class="w-3.5 h-3.5"></lucide-icon>\r
                <span>立即续学</span>\r
                <lucide-icon name="arrow-right" class="w-3.5 h-3.5"></lucide-icon>\r
              </button>\r
              <button type="button" @click="dismissLastStudy" title="忽略本次续学提示" aria-label="关闭续学提示"\r
                class="w-7 h-7 rounded-lg inline-flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-white/10 transition-colors cursor-pointer">\r
                <lucide-icon name="x" class="w-4 h-4"></lucide-icon>\r
              </button>\r
            </div>\r
          </div>\r
\r
          <!-- 今日 15 分钟微学习（零门槛一键开学 + 可展开零基础 4 阶段通关路线图） -->\r
          <div class="glass-card !rounded-2xl p-4 sm:p-5 border border-indigo-500/20 space-y-3.5">\r
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">\r
              <div class="space-y-0.5">\r
                <div class="flex items-center gap-2 flex-wrap">\r
                  <span class="px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 text-[11px] font-bold">\r
                    今日 15 分钟微学习 · 已完成 {{ todayMicroDoneCount }}/3\r
                  </span>\r
                  <h2 class="text-sm sm:text-[15px] font-extrabold text-slate-900 dark:text-white">不知道先学什么？按下面 3 步轻松开麦</h2>\r
                </div>\r
                <p class="text-xs text-slate-500 dark:text-slate-400">每天只需 15 分钟：先看懂 1 个动态原理 → 刷 5 道题 → 动手敲 1 次代码，告别焦虑与死记硬背</p>\r
              </div>\r
              <div class="flex items-center gap-2 shrink-0 flex-wrap">\r
                <button type="button" @click="showBeginnerRoadmap = !showBeginnerRoadmap"\r
                  class="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-300 transition cursor-pointer">\r
                  {{ showBeginnerRoadmap ? '收起 4 阶段路线图 ▴' : '零基础 4 阶段路线图 ▾' }}\r
                </button>\r
                <button type="button" @click="startNextTodayMicroStep"\r
                  class="btn-primary px-4 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-sm">\r
                  <lucide-icon name="play" class="w-3.5 h-3.5"></lucide-icon>\r
                  <span>{{ todayMicroDoneCount >= 3 ? '今日已通关 · 继续刷题' : '开始今日学习 →' }}</span>\r
                </button>\r
              </div>\r
            </div>\r
\r
            <div class="grid grid-cols-1 md:grid-cols-3 gap-2.5">\r
              <button v-for="ms in todayMicroSteps" :key="ms.key"\r
                type="button" @click="startTodayMicroStep(ms.key)"\r
                :class="ms.done ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-800 dark:text-emerald-200' : 'bg-slate-50/80 dark:bg-white/[0.03] border-slate-200/80 dark:border-white/[0.08] hover:border-indigo-400/70 text-slate-800 dark:text-slate-100'"\r
                class="p-3 rounded-xl border text-left transition cursor-pointer flex items-center justify-between gap-2.5">\r
                <div class="min-w-0 space-y-0.5">\r
                  <div class="text-xs font-bold flex items-center gap-1.5">\r
                    <span :class="ms.done ? 'text-emerald-600 dark:text-emerald-400' : 'text-indigo-500'">{{ ms.done ? '✓' : '○' }}</span>\r
                    <span class="truncate">{{ ms.title }}</span>\r
                  </div>\r
                  <div class="text-[11.5px] opacity-80 truncate">{{ ms.desc }}</div>\r
                </div>\r
                <span class="px-2 py-1 rounded-lg text-[11px] font-bold shrink-0"\r
                  :class="ms.done ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300' : 'bg-indigo-500/12 text-indigo-600 dark:text-indigo-300'">\r
                  {{ ms.done ? '已完成' : ms.cta }}\r
                </span>\r
              </button>\r
            </div>\r
\r
            <!-- 零基础 4 阶段通关路线图（可折叠） -->\r
            <div v-if="showBeginnerRoadmap" class="pt-3 border-t border-slate-200/80 dark:border-white/[0.08] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">\r
              <div v-for="(st, sIdx) in beginnerRoadmapStages" :key="sIdx"\r
                class="p-3.5 rounded-xl bg-slate-50/80 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] space-y-2">\r
                <div class="text-xs font-extrabold text-indigo-700 dark:text-indigo-300">{{ st.stage }}</div>\r
                <p class="text-[11.5px] text-slate-600 dark:text-slate-300 leading-relaxed">{{ st.goal }}</p>\r
                <div class="flex flex-wrap gap-1.5 pt-1">\r
                  <button v-for="(act, aIdx) in st.actions" :key="aIdx"\r
                    type="button" @click="act.fn()"\r
                    class="px-2 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 hover:border-indigo-400 text-[11px] font-semibold text-slate-700 dark:text-slate-200 cursor-pointer transition">\r
                    {{ act.label }} →\r
                  </button>\r
                </div>\r
              </div>\r
            </div>\r
          </div>\r
\r
          <!-- Row 1：12 列等高 Bento（左 7 列 L3 黑曜石主考期焦点卡 + 右 5 列 2×2 毛玻璃 KPI 矩阵；支持可选拖拽调宽） -->\r
          <section ref="bentoRowRef" class="relative flex flex-col lg:flex-row gap-5 items-stretch group/bento">\r
\r
            <!-- 左侧：L3 黑曜石主线备考焦点卡 -->\r
            <div\r
              class="obsidian-surface p-5 sm:p-6 flex flex-col justify-between gap-6 text-white group/hero select-text lg:w-[58.333%]"\r
              :class="{ 'ring-2 ring-indigo-500/50': isDraggingHeroWidth || isDraggingHeroHeight || isDraggingHeroCorner }"\r
              :style="heroCardStyle"\r
            >\r
              <!-- 顶部信息区：考期标签 + 标题 + 毛玻璃倒计时方块 -->\r
              <div class="relative z-10 flex flex-col xl:flex-row xl:items-start justify-between gap-5">\r
                <div class="space-y-3 min-w-0">\r
                  <div class="flex flex-wrap items-center gap-2 text-[11.5px]">\r
                    <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 font-medium">\r
                      <span class="relative w-1.5 h-1.5 rounded-full pulse-ring" :class="activeExamTrack === 'security' ? 'bg-emerald-400 text-emerald-400' : 'bg-indigo-400 text-indigo-400'"></span>\r
                      {{ activeExamTrack === 'security' ? '双轨备战 · 信息安全专属' : '2027 上半年 · 核心主线' }}\r
                    </span>\r
                    <button type="button" @click="openExamDateModal(activeExamTrack === 'security' ? '信息安全工程师' : '软考网络工程师', (activeExamTrack === 'security' ? securityExamSubject : networkExamSubject).exam_date)"\r
                      class="px-2.5 py-1 rounded-full bg-white/[0.07] hover:bg-white/[0.14] border border-white/10 text-slate-200 transition-colors cursor-pointer">\r
                      调整考期\r
                    </button>\r
                    <button type="button" @click="switchExamTrack(activeExamTrack === 'security' ? 'network' : 'security')"\r
                      class="px-2.5 py-1 rounded-full bg-white/[0.07] hover:bg-white/[0.14] border border-white/10 text-slate-200 inline-flex items-center gap-1 transition-colors cursor-pointer">\r
                      <lucide-icon name="arrow-left-right" class="w-3 h-3"></lucide-icon>\r
                      <span>{{ activeExamTrack === 'security' ? '切回网络工程师' : '切换信息安全备战' }}</span>\r
                    </button>\r
                    <button type="button" @click="loadDashboard(); showToast('已按最新答题记录重新核算通关进度', 'success', 1800)"\r
                      class="px-2.5 py-1 rounded-full bg-white/[0.07] hover:bg-white/[0.14] border border-white/10 text-slate-300 inline-flex items-center gap-1 transition-colors cursor-pointer">\r
                      <lucide-icon name="refresh-cw" class="w-3 h-3"></lucide-icon>\r
                      <span>重算进度</span>\r
                    </button>\r
                    <button type="button" v-if="isHeroCustomSized" @click="resetHeroLayout"\r
                      title="已开启个性化记忆尺寸，点击重置为默认"\r
                      class="px-2.5 py-1 rounded-full bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/30 text-indigo-200 transition-colors cursor-pointer inline-flex items-center gap-1">\r
                      <lucide-icon name="rotate-ccw" class="w-3 h-3"></lucide-icon>\r
                      <span>恢复默认尺寸</span>\r
                    </button>\r
                  </div>\r
\r
                  <div>\r
                    <h1 class="text-[23px] sm:text-[27px] font-bold tracking-[-0.02em] text-white leading-tight">\r
                      {{ activeExamTrack === 'security' ? '软考信息安全工程师（中级）' : '软考网络工程师（中级）' }}\r
                    </h1>\r
                    <p class="text-[12.5px] text-slate-300/80 font-mono mt-1.5 tabular-nums">\r
                      目标考期：{{ (activeExamTrack === 'security' ? securityExamSubject.exam_date : networkExamSubject.exam_date) || '2027-05-22 09:00:00' }}\r
                    </p>\r
                  </div>\r
                </div>\r
\r
                <!-- 实时磨砂玻璃倒计时牌 -->\r
                <div class="flex items-center gap-1.5 sm:gap-2 shrink-0 self-start select-none font-mono tabular-nums">\r
                  <div class="countdown-box w-[54px] sm:w-[58px] py-2 rounded-xl text-center">\r
                    <div class="text-[20px] sm:text-[22px] font-bold text-white leading-none">{{ getCountdown(activeExamTrack === 'security' ? securityExamSubject : networkExamSubject).days }}</div>\r
                    <div class="text-[10.5px] text-slate-300/75 mt-1 font-sans">天</div>\r
                  </div>\r
                  <span class="text-indigo-300/60 font-bold">:</span>\r
                  <div class="countdown-box w-[50px] sm:w-[54px] py-2 rounded-xl text-center">\r
                    <div class="text-[20px] sm:text-[22px] font-bold text-white leading-none">{{ getCountdown(activeExamTrack === 'security' ? securityExamSubject : networkExamSubject).hours }}</div>\r
                    <div class="text-[10.5px] text-slate-300/75 mt-1 font-sans">时</div>\r
                  </div>\r
                  <span class="text-indigo-300/60 font-bold">:</span>\r
                  <div class="countdown-box w-[50px] sm:w-[54px] py-2 rounded-xl text-center">\r
                    <div class="text-[20px] sm:text-[22px] font-bold text-white leading-none">{{ getCountdown(activeExamTrack === 'security' ? securityExamSubject : networkExamSubject).minutes }}</div>\r
                    <div class="text-[10.5px] text-slate-300/75 mt-1 font-sans">分</div>\r
                  </div>\r
                  <span class="text-indigo-300/60 font-bold">:</span>\r
                  <div class="countdown-box w-[50px] sm:w-[54px] py-2 rounded-xl text-center">\r
                    <div class="text-[20px] sm:text-[22px] font-bold text-indigo-300 leading-none">{{ getCountdown(activeExamTrack === 'security' ? securityExamSubject : networkExamSubject).seconds }}</div>\r
                    <div class="text-[10.5px] text-slate-300/75 mt-1 font-sans">秒</div>\r
                  </div>\r
                </div>\r
              </div>\r
\r
              <!-- 底部通关进度条 + 主行动按钮 -->\r
              <div class="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-3.5 border-t border-white/10">\r
                <div class="flex-1 min-w-0">\r
                  <div class="flex items-center justify-between text-[12.5px] mb-2">\r
                    <span class="text-slate-300">通关题量进度 · 目标 1500 题</span>\r
                    <span class="font-mono font-semibold text-indigo-300 tabular-nums">\r
                      {{ stats.total_answered || 0 }} / 1500 ({{ Math.min(100, Math.round(((stats.total_answered || 0) / 1500) * 100)) }}%)\r
                    </span>\r
                  </div>\r
                  <div class="h-2 w-full rounded-full bg-white/10 overflow-hidden">\r
                    <div class="h-full rounded-full bg-gradient-to-r from-sky-400 via-indigo-400 to-violet-400 shadow-[0_0_12px_rgba(99,102,241,0.7)] transition-all duration-500"\r
                      :style="{ width: Math.min(100, Math.max(2, Math.round(((stats.total_answered || 0) / 1500) * 100))) + '%' }">\r
                    </div>\r
                  </div>\r
                </div>\r
\r
                <button type="button" @click="quickStart('practice')"\r
                  class="btn-primary h-10 px-5 rounded-xl text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer">\r
                  <span>继续章节刷题</span>\r
                  <lucide-icon name="arrow-right" class="w-4 h-4"></lucide-icon>\r
                </button>\r
              </div>\r
\r
              <!-- 自由拉伸边框把手（默认开启，可在护眼与工具中按需隐藏） -->\r
              <div\r
                class="rk-hero-resize-handle hidden lg:flex absolute top-0 -right-2 bottom-0 w-4 items-center justify-center cursor-col-resize z-20 group/handle select-none touch-none"\r
                @pointerdown.prevent="startDragHeroWidth($event)"\r
                @dblclick.prevent="resetHeroWidth"\r
                title="左右拖拽自由拉伸宽度 · 双击恢复默认">\r
                <div class="w-1 h-14 rounded-full bg-indigo-500/30 group-hover/handle:bg-indigo-400 group-hover/handle:w-1.5 group-hover/handle:h-24 transition-all"></div>\r
              </div>\r
              <div\r
                class="rk-hero-resize-handle hidden lg:flex absolute -bottom-2 left-0 right-0 h-4 items-center justify-center cursor-row-resize z-20 group/handle-v select-none touch-none"\r
                @pointerdown.prevent="startDragHeroHeight($event)"\r
                @dblclick.prevent="resetHeroHeight"\r
                title="上下拖拽自由拉伸高度 · 双击恢复默认">\r
                <div class="h-1 w-16 rounded-full bg-indigo-500/30 group-hover/handle-v:bg-indigo-400 group-hover/handle-v:h-1.5 group-hover/handle-v:w-28 transition-all"></div>\r
              </div>\r
              <div\r
                class="rk-hero-resize-handle hidden lg:flex absolute bottom-1 right-1 w-5 h-5 items-center justify-center cursor-nwse-resize z-20 opacity-40 hover:opacity-100 transition-opacity select-none touch-none"\r
                @pointerdown.prevent="startDragHeroCorner($event)"\r
                @dblclick.prevent="resetHeroLayout"\r
                title="斜向双向自由拉伸宽高 · 双击恢复默认">\r
                <svg class="w-3.5 h-3.5 text-indigo-300 drop-shadow" viewBox="0 0 24 24" fill="currentColor">\r
                  <circle cx="19" cy="19" r="1.75"/><circle cx="19" cy="13" r="1.75"/><circle cx="13" cy="19" r="1.75"/>\r
                </svg>\r
              </div>\r
            </div>\r
\r
            <!-- 右侧：2×2 毛玻璃 KPI Bento 矩阵 -->\r
            <div class="flex-1 min-w-[280px] grid grid-cols-2 gap-4">\r
              <!-- KPI 1: 连续打卡 -->\r
              <div class="glass-card spotlight-card p-5 flex flex-col justify-between">\r
                <div class="relative z-10 flex items-center justify-between">\r
                  <span class="text-[13px] font-medium text-slate-500 dark:text-slate-400">连续打卡</span>\r
                  <div class="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">\r
                    <lucide-icon name="calendar-check" class="w-4 h-4"></lucide-icon>\r
                  </div>\r
                </div>\r
                <div class="relative z-10 mt-3 flex items-baseline gap-1.5 tabular-nums">\r
                  <span class="text-[32px] font-bold tracking-[-0.03em] text-slate-900 dark:text-white leading-none">{{ stats.streak_days || 0 }}</span>\r
                  <span class="text-[13px] text-slate-400 font-medium">天</span>\r
                </div>\r
              </div>\r
\r
              <!-- KPI 2: 今日刷题 -->\r
              <div class="glass-card spotlight-card p-5 flex flex-col justify-between">\r
                <div class="relative z-10 flex items-center justify-between">\r
                  <span class="text-[13px] font-medium text-slate-500 dark:text-slate-400">今日刷题</span>\r
                  <div class="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">\r
                    <lucide-icon name="pen-line" class="w-4 h-4"></lucide-icon>\r
                  </div>\r
                </div>\r
                <div class="relative z-10 mt-3 flex items-baseline gap-1.5 tabular-nums">\r
                  <span class="text-[32px] font-bold tracking-[-0.03em] text-slate-900 dark:text-white leading-none">{{ stats.today_answered || 0 }}</span>\r
                  <span class="text-[13px] text-slate-400 font-medium">题</span>\r
                </div>\r
              </div>\r
\r
              <!-- KPI 3: 综合正确率 -->\r
              <div class="glass-card spotlight-card p-5 flex flex-col justify-between">\r
                <div class="relative z-10 flex items-center justify-between">\r
                  <span class="text-[13px] font-medium text-slate-500 dark:text-slate-400">综合正确率</span>\r
                  <div class="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">\r
                    <lucide-icon name="trending-up" class="w-4 h-4"></lucide-icon>\r
                  </div>\r
                </div>\r
                <div class="relative z-10 mt-3 flex items-baseline gap-1 tabular-nums">\r
                  <span class="text-[32px] font-bold tracking-[-0.03em] leading-none" :class="(stats.overall_accuracy || 0) >= 60 ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-white'">\r
                    {{ stats.overall_accuracy ? stats.overall_accuracy.toFixed(1) : '0.0' }}\r
                  </span>\r
                  <span class="text-[14px] font-semibold" :class="(stats.overall_accuracy || 0) >= 60 ? 'text-emerald-600/80 dark:text-emerald-400/80' : 'text-slate-400'">%</span>\r
                </div>\r
              </div>\r
\r
              <!-- KPI 4: 待消灭错题 (点击直达错题复盘) -->\r
              <button type="button" @click="quickStart('review')" class="glass-card glass-card-interactive spotlight-card p-5 flex flex-col justify-between text-left cursor-pointer group">\r
                <div class="relative z-10 flex items-center justify-between w-full gap-2">\r
                  <span class="text-[13px] font-medium text-slate-500 dark:text-slate-400">待消灭错题</span>\r
                  <span v-if="stats.due_reviews_count > 0" class="px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 tabular-nums">\r
                    {{ stats.due_reviews_count }} 到期\r
                  </span>\r
                  <div v-else class="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-500 dark:text-rose-400 flex items-center justify-center">\r
                    <lucide-icon name="flame" class="w-4 h-4"></lucide-icon>\r
                  </div>\r
                </div>\r
                <div class="relative z-10 mt-3 flex items-baseline justify-between w-full">\r
                  <div class="flex items-baseline gap-1.5 tabular-nums">\r
                    <span class="text-[32px] font-bold tracking-[-0.03em] leading-none" :class="stats.wrong_book_count > 0 ? 'text-rose-500 dark:text-rose-400' : 'text-slate-900 dark:text-white'">\r
                      {{ stats.wrong_book_count || 0 }}\r
                    </span>\r
                    <span class="text-[13px] text-slate-400 font-medium">题</span>\r
                  </div>\r
                  <span class="text-[11.5px] font-medium text-indigo-600 dark:text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-0.5">\r
                    <span>去复盘</span>\r
                    <lucide-icon name="chevron-right" class="w-3 h-3"></lucide-icon>\r
                  </span>\r
                </div>\r
              </button>\r
            </div>\r
          </section>\r
\r
          <!-- Row 2：等高可调宽 Bento（左双科通关评估 + 拖拽分割线 + 右今日备考 4 件套） -->\r
          <section ref="bottomBentoRowRef" class="flex flex-col lg:flex-row gap-4 lg:gap-1 items-stretch">\r
            <!-- 左侧：双科通关评估 -->\r
            <div :style="bottomLeftCardStyle" class="glass-card spotlight-card p-5 sm:p-6 flex flex-col justify-between gap-5">\r
              <div class="relative z-10 space-y-5">\r
                <div class="flex items-start justify-between gap-3">\r
                  <div>\r
                    <div class="flex items-center gap-2">\r
                      <div class="w-7 h-7 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">\r
                        <lucide-icon name="target" class="w-4 h-4"></lucide-icon>\r
                      </div>\r
                      <h2 class="text-[15.5px] font-semibold text-slate-900 dark:text-white">\r
                        {{ activeExamTrack === 'network' ? '双科通关评估（均需 ≥ 45 分）' : '当前预估考分（综合知识）' }}\r
                      </h2>\r
                    </div>\r
                    <p class="text-[12px] text-slate-500 dark:text-slate-400 mt-1.5">\r
                      {{ activeExamTrack === 'network' ? '软考单科成绩不保留 · 上午与下午须同次双过 45 分' : (examHistory.length > 0 ? '综合全真模考与知识域正确率实时测算' : '基于当前刷题基线估算') }}\r
                    </p>\r
                  </div>\r
                  <span v-if="activeExamTrack === 'network'" class="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11.5px] font-medium border"\r
                    :class="(morningExamCount > 0 && (afternoonReadiness.paper_count || 0) > 0 && estimatedExamScore >= 45 && afternoonReadiness.estimated_score >= 45)\r
                      ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20'\r
                      : ((estimatedExamScore >= 45 || afternoonReadiness.estimated_score >= 45)\r
                        ? 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20'\r
                        : 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/20')">\r
                    <span class="w-1.5 h-1.5 rounded-full"\r
                      :class="(morningExamCount > 0 && (afternoonReadiness.paper_count || 0) > 0 && estimatedExamScore >= 45 && afternoonReadiness.estimated_score >= 45) ? 'bg-emerald-500' : ((estimatedExamScore >= 45 || afternoonReadiness.estimated_score >= 45) ? 'bg-amber-500' : 'bg-sky-500')"></span>\r
                    {{ (morningExamCount > 0 && (afternoonReadiness.paper_count || 0) > 0 && estimatedExamScore >= 45 && afternoonReadiness.estimated_score >= 45)\r
                      ? '双科稳过线'\r
                      : ((estimatedExamScore >= 45 && afternoonReadiness.estimated_score >= 45)\r
                        ? '刷题达标·待真卷验证'\r
                        : ((estimatedExamScore >= 45 || afternoonReadiness.estimated_score >= 45) ? '单科短板预警' : '待摸底冲刺')) }}\r
                  </span>\r
                  <span v-else class="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11.5px] font-medium border"\r
                    :class="(morningExamCount > 0 && estimatedExamScore >= 45) ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20' : (estimatedExamScore > 0 ? 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20' : 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/20')">\r
                    <span class="w-1.5 h-1.5 rounded-full" :class="(morningExamCount > 0 && estimatedExamScore >= 45) ? 'bg-emerald-500' : (estimatedExamScore > 0 ? 'bg-amber-500' : 'bg-sky-500')"></span>\r
                    {{ (morningExamCount > 0 && estimatedExamScore >= 45) ? '已过45分线' : (estimatedExamScore >= 45 ? '刷题达标·待模考' : (estimatedExamScore > 0 ? '冲刺及格线' : '待摸底')) }}\r
                  </span>\r
                </div>\r
\r
                <!-- 科目一：综合知识 -->\r
                <div class="space-y-2">\r
                  <div class="flex items-center justify-between text-[13px] gap-2">\r
                    <div class="flex items-center gap-2 font-medium text-slate-800 dark:text-slate-100 min-w-0">\r
                      <span class="w-2.5 h-2.5 rounded-sm bg-sky-500 shrink-0"></span>\r
                      <span class="truncate">科目一 · 综合知识</span>\r
                      <span class="text-[11px] font-normal text-slate-400 shrink-0">{{ morningExamCount > 0 ? '(含' + morningExamCount + '次模考)' : '(仅刷题估算)' }}</span>\r
                    </div>\r
                    <div class="flex items-center gap-2 tabular-nums">\r
                      <span class="font-mono"><strong class="text-[15px]" :class="estimatedExamScore >= 45 ? 'text-emerald-600 dark:text-emerald-400' : 'text-indigo-600 dark:text-indigo-400'">{{ estimatedExamScore }}</strong> <span class="text-slate-400">/ 75</span></span>\r
                      <span class="px-1.5 py-0.5 rounded-md text-[11px] font-semibold"\r
                        :class="estimatedExamScore >= 45 ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' : 'bg-amber-500/10 text-amber-700 dark:text-amber-300'">\r
                        {{ estimatedExamScore >= 45 ? '+' + (estimatedExamScore - 45) + '分' : '差' + (45 - estimatedExamScore) + '分' }}\r
                      </span>\r
                    </div>\r
                  </div>\r
                  <div class="relative h-2.5 w-full rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-visible">\r
                    <div class="h-full rounded-full transition-all duration-500"\r
                      :class="estimatedExamScore >= 45 ? 'bg-gradient-to-r from-emerald-500 to-teal-400' : 'bg-gradient-to-r from-sky-500 to-indigo-500'"\r
                      :style="{ width: Math.min(100, Math.round((estimatedExamScore / 75) * 100)) + '%' }"></div>\r
                    <div class="absolute top-[-3px] bottom-[-3px] w-[2px] bg-amber-500 rounded-full z-10" style="left: 60%;" title="45分及格线"></div>\r
                  </div>\r
                </div>\r
\r
                <!-- 科目二：下午案例 -->\r
                <div v-if="activeExamTrack === 'network'" class="space-y-2">\r
                  <div class="flex items-center justify-between text-[13px] gap-2">\r
                    <div class="flex items-center gap-2 font-medium text-slate-800 dark:text-slate-100 min-w-0">\r
                      <span class="w-2.5 h-2.5 rounded-sm bg-rose-500 shrink-0"></span>\r
                      <span class="truncate">科目二 · 下午案例</span>\r
                      <span class="text-[11px] font-normal text-slate-400 shrink-0">{{ (afternoonReadiness.paper_count || 0) > 0 ? '(含' + afternoonReadiness.paper_count + '套整卷)' : (afternoonReadiness.total_attempts > 0 ? '(仅单题估算)' : '') }}</span>\r
                    </div>\r
                    <div class="flex items-center gap-2 tabular-nums">\r
                      <span class="font-mono"><strong class="text-[15px]" :class="afternoonReadiness.estimated_score >= 45 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'">{{ afternoonReadiness.estimated_score || 0 }}</strong> <span class="text-slate-400">/ 75</span></span>\r
                      <span class="px-1.5 py-0.5 rounded-md text-[11px] font-semibold"\r
                        :class="afternoonReadiness.estimated_score >= 45 ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'">\r
                        {{ afternoonReadiness.total_attempts > 0 ? (afternoonReadiness.estimated_score >= 45 ? '+' + (afternoonReadiness.estimated_score - 45) + '分' : '差' + (45 - afternoonReadiness.estimated_score) + '分') : '待测' }}\r
                      </span>\r
                    </div>\r
                  </div>\r
                  <div class="relative h-2.5 w-full rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-visible">\r
                    <div class="h-full rounded-full transition-all duration-500"\r
                      :class="afternoonReadiness.estimated_score >= 45 ? 'bg-gradient-to-r from-emerald-500 to-teal-400' : 'bg-gradient-to-r from-rose-500 to-amber-500'"\r
                      :style="{ width: Math.min(100, Math.round(((afternoonReadiness.estimated_score || 0) / 75) * 100)) + '%' }"></div>\r
                    <div class="absolute top-[-3px] bottom-[-3px] w-[2px] bg-amber-500 rounded-full z-10" style="left: 60%;" title="45分及格线"></div>\r
                  </div>\r
                  <div class="flex justify-end text-[10.5px] text-slate-400 font-mono">\r
                    <span style="margin-right: 34%;">▲ 45分及格线</span>\r
                  </div>\r
\r
                  <!-- 2×2 内嵌领域表现胶囊 -->\r
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">\r
                    <button type="button" v-for="cs in (afternoonReadiness.category_stats || [])" :key="cs.group"\r
                      @click="currentTab = 'case'"\r
                      class="inset-zone inset-zone-interactive px-3.5 py-2.5 flex items-center justify-between text-[12.5px] cursor-pointer text-left">\r
                      <span class="text-slate-600 dark:text-slate-300 truncate">{{ cs.group }}</span>\r
                      <span class="font-mono font-semibold shrink-0 ml-2 tabular-nums"\r
                        :class="cs.attempts === 0 ? 'text-slate-400' : (cs.avg_rate >= 60 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500')">\r
                        {{ cs.attempts > 0 ? Math.round(cs.avg_rate) + '%' : '--' }}\r
                      </span>\r
                    </button>\r
                  </div>\r
                </div>\r
              </div>\r
\r
              <!-- 底部动作条 -->\r
              <div v-if="activeExamTrack === 'network'" class="relative z-10 pt-3.5 border-t border-slate-200/70 dark:border-white/[0.08] flex items-center justify-between text-[12.5px]">\r
                <span class="text-slate-500 dark:text-slate-400">已完成整套下午卷 <strong class="text-slate-800 dark:text-slate-100 font-mono tabular-nums">{{ afternoonReadiness.paper_count || 0 }}</strong> 套</span>\r
                <button type="button" @click="openAfternoonPaperLobby()" class="font-semibold text-amber-600 dark:text-amber-400 hover:underline inline-flex items-center gap-1 cursor-pointer">\r
                  <span>测一套下午4题卷</span>\r
                  <lucide-icon name="arrow-right" class="w-3.5 h-3.5"></lucide-icon>\r
                </button>\r
              </div>\r
            </div>\r
\r
            <!-- 看板下排自由拖拽分割线 -->\r
            <div\r
              @pointerdown.prevent="startDragBottomSplit($event)"\r
              @dblclick.prevent="resetBottomSplit"\r
              title="左右拖拽自由分配左右看板宽度 · 双击还原默认"\r
              class="rk-hero-resize-handle hidden lg:flex w-3 self-stretch items-center justify-center cursor-col-resize group select-none shrink-0 touch-none">\r
              <div class="w-1 h-16 rounded-full bg-slate-300/60 dark:bg-white/10 group-hover:bg-indigo-500 group-hover:h-28 transition-all"></div>\r
            </div>\r
\r
            <!-- 右侧：今日备考 4 件套 -->\r
            <div class="flex-1 min-w-0 glass-card spotlight-card p-5 sm:p-6 flex flex-col justify-between gap-5">\r
              <div class="relative z-10 space-y-5">\r
                <div class="flex flex-wrap items-start justify-between gap-3">\r
                  <div>\r
                    <div class="flex flex-wrap items-center gap-2.5">\r
                      <div class="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">\r
                        <lucide-icon name="check-circle-2" class="w-4 h-4"></lucide-icon>\r
                      </div>\r
                      <h2 class="text-[15.5px] font-semibold text-slate-900 dark:text-white">今日备考 4 件套</h2>\r
                      <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border"\r
                        :class="dailyCloudSynced ? 'bg-teal-500/10 text-teal-700 dark:text-teal-300 border-teal-500/20' : 'bg-slate-200/60 dark:bg-slate-800 text-slate-500 border-slate-300/40 dark:border-white/10'">\r
                        <lucide-icon :name="dailyCloudSynced ? 'cloud' : 'hard-drive'" class="w-3 h-3"></lucide-icon>\r
                        <span>{{ dailyCloudSynced ? '已云端同步' : '本地已存' }}</span>\r
                      </span>\r
                    </div>\r
                    <p class="text-[12px] text-slate-500 dark:text-slate-400 mt-1.5">先清艾宾浩斯 SRS 抗遗忘，再刷题、翻闪卡、练实操，每天 4 步稳过线</p>\r
                  </div>\r
                  <span class="px-3 py-1 rounded-full text-[11.5px] font-semibold border tabular-nums"\r
                    :class="dailyChecklistDoneCount === 4 ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/25' : 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 border-indigo-500/20'">\r
                    {{ dailyChecklistDoneCount === 4 ? '今日已达标 (4 / 4)' : '已完成 ' + dailyChecklistDoneCount + ' / 4 项' }}\r
                  </span>\r
                </div>\r
\r
                <!-- 4 项可交互子卡（2×2 网格与左侧双科评估对称） -->\r
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">\r
                  <button type="button" @click="reviewSubTab = 'srs'; quickStart('review')"\r
                    :class="(stats.due_reviews_count || 0) === 0 ? '!bg-emerald-500/[0.08] !border-emerald-500/30' : '!bg-rose-500/[0.06] dark:!bg-rose-500/[0.10] !border-rose-500/25'"\r
                    class="inset-zone inset-zone-interactive p-4 text-left flex flex-col justify-between gap-3 cursor-pointer">\r
                    <div class="flex items-center justify-between gap-1.5">\r
                      <span class="text-[13.5px] font-semibold inline-flex items-center gap-1"\r
                        :class="(stats.due_reviews_count || 0) === 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'">\r
                        <lucide-icon v-if="(stats.due_reviews_count || 0) === 0" name="check-circle-2" class="w-3.5 h-3.5"></lucide-icon>\r
                        <span>{{ (stats.due_reviews_count || 0) === 0 ? 'SRS 清零' : '1. SRS 复习' }}</span>\r
                      </span>\r
                      <span class="text-[11.5px] font-mono font-semibold tabular-nums"\r
                        :class="(stats.due_reviews_count || 0) === 0 ? 'text-emerald-500' : 'text-rose-500'">\r
                        {{ (stats.due_reviews_count || 0) === 0 ? '已清零' : '待复 ' + stats.due_reviews_count }}\r
                      </span>\r
                    </div>\r
                    <p class="text-[12px] text-slate-500 dark:text-slate-400 leading-relaxed">艾宾浩斯到期错题清零</p>\r
                  </button>\r
\r
                  <button type="button" @click="quickStart('practice')"\r
                    :class="(stats.today_answered || 0) >= 15 ? '!bg-emerald-500/[0.08] !border-emerald-500/30' : ''"\r
                    class="inset-zone inset-zone-interactive p-4 text-left flex flex-col justify-between gap-3 cursor-pointer">\r
                    <div class="flex items-center justify-between gap-1.5">\r
                      <span class="text-[13.5px] font-semibold inline-flex items-center gap-1"\r
                        :class="(stats.today_answered || 0) >= 15 ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-800 dark:text-slate-100'">\r
                        <lucide-icon v-if="(stats.today_answered || 0) >= 15" name="check-circle-2" class="w-3.5 h-3.5"></lucide-icon>\r
                        <span>{{ (stats.today_answered || 0) >= 15 ? '刷题热身' : '2. 刷题热身' }}</span>\r
                      </span>\r
                      <span class="text-[11.5px] font-mono font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">{{ Math.min(15, stats.today_answered || 0) }}/15</span>\r
                    </div>\r
                    <p class="text-[12px] text-slate-500 dark:text-slate-400 leading-relaxed">今日完成 15 道单选</p>\r
                  </button>\r
\r
                  <button type="button" @click="openFlashcards"\r
                    :class="dailyFlashcardCount >= 5 ? '!bg-emerald-500/[0.08] !border-emerald-500/30' : ''"\r
                    class="inset-zone inset-zone-interactive p-4 text-left flex flex-col justify-between gap-3 cursor-pointer">\r
                    <div class="flex items-center justify-between gap-1.5">\r
                      <span class="text-[13.5px] font-semibold inline-flex items-center gap-1"\r
                        :class="dailyFlashcardCount >= 5 ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-800 dark:text-slate-100'">\r
                        <lucide-icon v-if="dailyFlashcardCount >= 5" name="check-circle-2" class="w-3.5 h-3.5"></lucide-icon>\r
                        <span>{{ dailyFlashcardCount >= 5 ? '闪卡记忆' : '3. 闪卡记忆' }}</span>\r
                      </span>\r
                      <span class="text-[11.5px] font-mono font-semibold text-amber-600 dark:text-amber-400 tabular-nums">{{ Math.min(5, dailyFlashcardCount) }}/5</span>\r
                    </div>\r
                    <p class="text-[12px] text-slate-500 dark:text-slate-400 leading-relaxed">翻看 5 张高频闪卡</p>\r
                  </button>\r
\r
                  <button type="button" @click="currentTab = (activeExamTrack === 'security' ? 'sec-lab' : 'case')"\r
                    :class="dailyLabDone ? '!bg-emerald-500/[0.08] !border-emerald-500/30' : ''"\r
                    class="inset-zone inset-zone-interactive p-4 text-left flex flex-col justify-between gap-3 cursor-pointer">\r
                    <div class="flex items-center justify-between gap-1.5">\r
                      <span class="text-[13.5px] font-semibold inline-flex items-center gap-1"\r
                        :class="dailyLabDone ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-800 dark:text-slate-100'">\r
                        <lucide-icon v-if="dailyLabDone" name="check-circle-2" class="w-3.5 h-3.5"></lucide-icon>\r
                        <span>{{ dailyLabDone ? '案例/实操' : '4. 案例/实操' }}</span>\r
                      </span>\r
                      <span class="text-[11.5px] font-mono font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">{{ dailyLabDone ? '1/1' : '0/1' }}</span>\r
                    </div>\r
                    <p class="text-[12px] text-slate-500 dark:text-slate-400 leading-relaxed">提交 1 套案例或 VRP</p>\r
                  </button>\r
                </div>\r
              </div>\r
\r
              <!-- 底部高频直达条 -->\r
              <div class="relative z-10 pt-3.5 border-t border-slate-200/70 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3">\r
                <div class="flex flex-wrap items-center gap-2">\r
                  <button type="button" @click="quickStart('exam')" class="h-8 px-3 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20 text-[12px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer">\r
                    <lucide-icon name="clock" class="w-3.5 h-3.5"></lucide-icon>\r
                    <span>全真连考模考</span>\r
                  </button>\r
                  <button type="button" @click="currentTab = (activeExamTrack === 'security' ? 'sec-lab' : 'lab')" class="h-8 px-3 rounded-xl bg-sky-500/10 hover:bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/20 text-[12px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer">\r
                    <lucide-icon :name="activeExamTrack === 'security' ? 'shield' : 'terminal'" class="w-3.5 h-3.5"></lucide-icon>\r
                    <span>{{ activeExamTrack === 'security' ? '信安 10 关靶场' : 'VRP 20 关实操' }}</span>\r
                  </button>\r
                  <button type="button" @click="openKnowledgeSubTab('tips')" class="h-8 px-3 rounded-xl bg-amber-500/10 hover:bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/20 text-[12px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer">\r
                    <lucide-icon name="lightbulb" class="w-3.5 h-3.5"></lucide-icon>\r
                    <span>速背锦囊 ({{ coreCheatTips.length }}条)</span>\r
                  </button>\r
                </div>\r
                <span class="text-[12px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">题库 {{ stats.total_in_bank }} 题</span>\r
              </div>\r
            </div>\r
          </section>\r
\r
          <!-- Row 3：全宽可折叠深度学情分析与名师路线图 -->\r
          <section class="glass-card p-5 space-y-4">\r
            <div class="flex flex-wrap items-center justify-between gap-3">\r
              <div class="flex flex-wrap items-center gap-3 min-w-0">\r
                <div class="w-8 h-8 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center shrink-0">\r
                  <lucide-icon name="bar-chart-3" class="w-4 h-4"></lucide-icon>\r
                </div>\r
                <h2 class="text-[15px] font-semibold text-slate-900 dark:text-white">深度学情分析与名师路线图</h2>\r
                <span class="text-[12.5px] font-medium text-indigo-600 dark:text-indigo-300 tabular-nums">\r
                  {{ coachRoadmapInfo.stageName }} · 距考 {{ coachRoadmapInfo.daysLeft }} 天\r
                </span>\r
              </div>\r
              <div class="flex flex-wrap items-center gap-2.5 shrink-0">\r
                <button type="button" @click="startAIDiagnosis"\r
                  class="btn-primary h-9 px-4 rounded-xl text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer">\r
                  <lucide-icon name="sparkles" class="w-4 h-4"></lucide-icon>\r
                  <span>AI 盲区诊断</span>\r
                </button>\r
                <button type="button" @click="toggleDashboardDeepPanel"\r
                  :aria-expanded="showDashboardDeepPanel ? 'true' : 'false'"\r
                  class="btn-secondary h-9 px-3.5 rounded-xl text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer">\r
                  <span>{{ showDashboardDeepPanel ? '收起学情分析与路线图' : '展开知识域 / 走势 / 路线图' }}</span>\r
                  <lucide-icon name="chevron-down" class="w-3.5 h-3.5 transition-transform duration-300" :class="showDashboardDeepPanel ? 'rotate-180' : ''"></lucide-icon>\r
                </button>\r
              </div>\r
            </div>\r
\r
            <!-- 折叠的深度学情与规划区（保留原有全部功能：4阶段名师路线图 + 6知识域 + 模考走势图 + AI 5分钟弱项扫雷微测） -->\r
            <div v-if="showDashboardDeepPanel" class="pt-4 border-t border-slate-200/75 dark:border-white/[0.08] space-y-5 animate-fadeIn">\r
              <!-- 名师 4 阶段备考作战路线图 -->\r
              <div class="inset-zone p-4 sm:p-5 space-y-3.5">\r
                <div class="flex flex-col md:flex-row md:items-center justify-between gap-2.5">\r
                  <div class="flex items-start gap-3 min-w-0">\r
                    <div class="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 flex items-center justify-center shrink-0 mt-0.5">\r
                      <lucide-icon name="compass" class="w-4 h-4"></lucide-icon>\r
                    </div>\r
                    <div class="min-w-0">\r
                      <div class="flex items-center gap-2 flex-wrap">\r
                        <h3 class="text-sm font-semibold text-slate-900 dark:text-white">20年软考名师 4 阶段备考路线图</h3>\r
                        <span class="px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 border border-indigo-500/25 tabular-nums">\r
                          当前：{{ coachRoadmapInfo.stageName }} · 距考试 {{ coachRoadmapInfo.daysLeft }} 天\r
                        </span>\r
                      </div>\r
                      <p class="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">\r
                        <strong class="text-indigo-600 dark:text-indigo-400">今日处方：</strong>{{ coachRoadmapInfo.prescription }}\r
                      </p>\r
                    </div>\r
                  </div>\r
                  <div class="flex items-center gap-1.5 flex-wrap shrink-0">\r
                    <button type="button" v-if="activeExamTrack === 'network'" @click="jumpToKnowledgeArticle('display-tshoot-guide')"\r
                      class="px-2.5 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/15 text-rose-600 dark:text-rose-300 border border-rose-500/20 text-xs font-semibold transition cursor-pointer inline-flex items-center gap-1">\r
                      <lucide-icon name="search" class="w-3.5 h-3.5"></lucide-icon>\r
                      <span>排错 display 秘籍</span>\r
                    </button>\r
                    <button type="button" v-if="activeExamTrack === 'network'" @click="jumpToKnowledgeArticle('vlsm-cabling-table-guide')"\r
                      class="px-2.5 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/20 text-xs font-semibold transition cursor-pointer inline-flex items-center gap-1">\r
                      <lucide-icon name="ruler" class="w-3.5 h-3.5"></lucide-icon>\r
                      <span>VLSM & 布线查表</span>\r
                    </button>\r
                    <button type="button" @click="startWrongPractice('wrong')"\r
                      class="px-2.5 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 text-xs font-semibold transition cursor-pointer inline-flex items-center gap-1">\r
                      <lucide-icon name="flame" class="w-3.5 h-3.5"></lucide-icon>\r
                      <span>错题本重练</span>\r
                    </button>\r
                  </div>\r
                </div>\r
\r
                <div class="grid grid-cols-2 lg:grid-cols-4 gap-2.5">\r
                  <div v-for="(st, sIdx) in coachRoadmapInfo.stages" :key="st.name"\r
                    class="p-3 rounded-xl border text-xs transition"\r
                    :class="sIdx === coachRoadmapInfo.stageIdx\r
                      ? 'bg-indigo-500/10 border-indigo-500/35 text-slate-900 dark:text-white'\r
                      : (sIdx < coachRoadmapInfo.stageIdx\r
                        ? 'bg-emerald-500/10 border-emerald-500/25 text-slate-600 dark:text-slate-300'\r
                        : 'bg-white/60 dark:bg-slate-900/50 border-slate-200/70 dark:border-white/[0.06] text-slate-500 dark:text-slate-400')">\r
                    <div class="flex items-center justify-between gap-1 font-semibold">\r
                      <span class="truncate inline-flex items-center gap-1">\r
                        <lucide-icon :name="sIdx < coachRoadmapInfo.stageIdx ? 'check-circle-2' : (sIdx === coachRoadmapInfo.stageIdx ? 'flame' : 'hourglass')" class="w-3.5 h-3.5 shrink-0" :class="sIdx < coachRoadmapInfo.stageIdx ? 'text-emerald-500' : (sIdx === coachRoadmapInfo.stageIdx ? 'text-indigo-500' : 'text-slate-400')"></lucide-icon>\r
                        <span class="truncate">{{ st.name }}</span>\r
                      </span>\r
                      <span class="font-mono text-[11px] opacity-80 shrink-0">{{ st.window }}</span>\r
                    </div>\r
                    <div class="text-xs opacity-85 mt-1 line-clamp-1">{{ st.focus }}</div>\r
                  </div>\r
                </div>\r
              </div>\r
\r
              <!-- 六大知识域掌握度 + 模考分数趋势并排 -->\r
              <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">\r
                <div class="lg:col-span-6 inset-zone p-4 sm:p-5 flex flex-col justify-between">\r
                  <div>\r
                    <div class="flex items-center justify-between mb-4 flex-wrap gap-2">\r
                      <div>\r
                        <h3 class="text-[13.5px] font-semibold text-slate-900 dark:text-white">六大核心知识域掌握度</h3>\r
                        <p class="text-xs text-slate-400 mt-0.5">按去重独立题统计真实掌握率（每域满 10 题计入达标评估）· 点击专项刷题</p>\r
                      </div>\r
                      <span class="text-[11.5px] font-mono px-2 py-0.5 rounded-md bg-white/70 dark:bg-slate-800/80 text-slate-500 dark:text-slate-300 border border-slate-200/70 dark:border-white/10">\r
                        目标线 ≥ 60%\r
                      </span>\r
                    </div>\r
                    <div class="space-y-3.5">\r
                      <div v-for="dom in officialDomains" :key="dom"\r
                        @click="jumpToPractice(dom)"\r
                        class="group cursor-pointer space-y-1.5">\r
                        <div class="flex items-center justify-between text-[12.5px] gap-2">\r
                          <span class="font-medium text-slate-700 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition truncate">\r
                            {{ dom }}\r
                          </span>\r
                          <div class="flex items-center gap-2 font-mono tabular-nums shrink-0">\r
                            <span class="text-xs font-semibold"\r
                              :class="getDomainStat(dom).total === 0 ? 'text-slate-400' : (getDomainStat(dom).total < 10 ? 'text-amber-600 dark:text-amber-400' : (getDomainStat(dom).accuracy >= 60 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'))">\r
                              <template v-if="getDomainStat(dom).total === 0">未开始 <span v-if="getDomainStat(dom).bank_total" class="text-[11px] font-normal opacity-75">(0/{{ getDomainStat(dom).bank_total }}题)</span></template>\r
                              <template v-else-if="getDomainStat(dom).total < 10">样本不足 <span class="text-[11px] font-normal opacity-85">(掌握 {{ getDomainStat(dom).correct }}/{{ getDomainStat(dom).total }} · 满10题评估)</span></template>\r
                              <template v-else>{{ getDomainStat(dom).accuracy }}% <span class="text-[11px] font-normal opacity-80">({{ getDomainStat(dom).correct }}/{{ getDomainStat(dom).total }}题{{ getDomainStat(dom).bank_total ? ' · 库共' + getDomainStat(dom).bank_total : '' }})</span></template>\r
                            </span>\r
                            <span class="text-[11px] text-indigo-500 opacity-0 group-hover:opacity-100 transition inline-flex items-center gap-0.5">\r
                              <span>去练</span><lucide-icon name="arrow-right" class="w-3 h-3"></lucide-icon>\r
                            </span>\r
                          </div>\r
                        </div>\r
                        <div class="w-full h-2 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">\r
                          <div class="h-full rounded-full transition-all duration-500"\r
                            :class="getDomainStat(dom).total === 0 ? 'bg-transparent' : (getDomainStat(dom).total < 10 ? 'bg-amber-400/75' : (getDomainStat(dom).accuracy >= 60 ? 'bg-gradient-to-r from-indigo-500 to-sky-400' : 'bg-rose-500'))"\r
                            :style="{ width: (getDomainStat(dom).total < 10 ? Math.min(getDomainStat(dom).total * 10, getDomainStat(dom).accuracy) : getDomainStat(dom).accuracy) + '%' }">\r
                          </div>\r
                        </div>\r
                      </div>\r
                    </div>\r
                  </div>\r
                </div>\r
\r
                <div class="lg:col-span-6 inset-zone p-4 sm:p-5 flex flex-col justify-between space-y-3">\r
                  <div class="flex items-center justify-between">\r
                    <div>\r
                      <h3 class="text-[13.5px] font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5">\r
                        <lucide-icon name="trending-up" class="w-4 h-4 text-indigo-500"></lucide-icon>\r
                        <span>全真模考分数趋势</span>\r
                      </h3>\r
                      <p class="text-xs text-slate-400 mt-0.5">近 10 次科目一模考走势 · 及格线 45 分</p>\r
                    </div>\r
                    <button type="button" @click="quickStart('exam')" class="px-2.5 py-1 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 text-xs font-semibold cursor-pointer transition inline-flex items-center gap-1 whitespace-nowrap shrink-0">\r
                      <span>去模考</span>\r
                      <lucide-icon name="arrow-right" class="w-3 h-3"></lucide-icon>\r
                    </button>\r
                  </div>\r
                  <div v-if="examHistory.length > 0" class="h-44 w-full relative">\r
                    <canvas id="examTrendChart"></canvas>\r
                  </div>\r
                  <div v-else class="h-44 flex flex-col items-center justify-center text-xs text-slate-400 bg-white/50 dark:bg-slate-900/40 rounded-xl border border-dashed border-slate-300/70 dark:border-white/10 space-y-2.5">\r
                    <lucide-icon name="bar-chart-3" class="w-6 h-6 opacity-50"></lucide-icon>\r
                    <span>暂无全真模考记录，完成一次 75 题模考即可解锁走势图</span>\r
                    <button type="button" @click="quickStart('exam')" class="btn-primary px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer">立即开始模考</button>\r
                  </div>\r
                </div>\r
              </div>\r
\r
              <!-- 今日 AI 5分钟弱项扫雷微测 -->\r
              <div class="inset-zone p-4 sm:p-5 space-y-3">\r
                <div class="flex items-center justify-between flex-wrap gap-2">\r
                  <div>\r
                    <h3 class="text-[13.5px] font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5">\r
                      <lucide-icon name="target" class="w-4 h-4 text-emerald-500"></lucide-icon>\r
                      <span>今日 5 分钟 AI 弱项扫雷微测</span>\r
                    </h3>\r
                    <p class="text-xs text-slate-400 mt-0.5">自动锁定你最薄弱的 2 个知识域，现场生成 3 道短题</p>\r
                  </div>\r
                  <button type="button" @click="startWeaknessQuiz" :disabled="isWeaknessQuizLoading"\r
                    class="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-semibold shadow-sm cursor-pointer transition disabled:opacity-50 inline-flex items-center gap-1.5">\r
                    <lucide-icon name="zap" class="w-3.5 h-3.5"></lucide-icon>\r
                    <span>{{ isWeaknessQuizLoading ? '出题中...' : '生成今日 3 题' }}</span>\r
                  </button>\r
                </div>\r
                <div v-if="!isWeaknessQuizLoading && !weaknessQuizResult" class="p-3.5 rounded-xl bg-white/50 dark:bg-slate-900/40 border border-dashed border-slate-300/70 dark:border-white/10 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">\r
                  每天花 5 分钟做 3 道针对你薄弱点的防剧透微测题，答案默认折叠，独立思考后再点击核对。\r
                </div>\r
                <div v-if="isWeaknessQuizLoading && !weaknessQuizResult" class="rc-ai-output p-3 rounded-xl text-xs text-indigo-500 flex items-center gap-2">\r
                  <span class="w-2 h-2 rounded-full bg-indigo-500 animate-ping"></span>\r
                  <span>正在分析你的知识域薄弱项并命制 3 道扫雷题...</span>\r
                </div>\r
                <div v-if="weaknessQuizResult" class="rc-ai-output p-4 rounded-xl text-sm kb-prose dark:prose-invert max-w-none max-h-[300px] overflow-y-auto">\r
                  <div v-html="renderMarkdown(weaknessQuizResult)"></div>\r
                  <span v-if="isWeaknessQuizLoading" class="inline-block w-1.5 h-3.5 bg-indigo-500 animate-pulse ml-0.5 align-middle"></span>\r
                </div>\r
              </div>\r
            </div>\r
          </section>\r
        </div>\r
\r
        <!-- 知识与速背统一中心（极简毛玻璃顶栏 + 居中精读 + 内联 3D 高频闪卡 + 锦囊与公式） -->\r
        <div v-if="currentTab === 'knowledge'"\r
          :class="knowledgeSubTab === 'articles' && isKbSidebarOpen ? 'max-w-[1320px]' : 'max-w-[960px]'"\r
          class="mx-auto space-y-5 transition-all duration-200">\r
\r
          <!-- 单行纯净毛玻璃顶栏（零巨型黑条，所有辅助能力收纳有序，z-20 确保下拉菜单浮于正文卡片上方） -->\r
          <div class="relative z-20 glass-card !rounded-2xl p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3">\r
            <!-- 左侧分段胶囊切换：考点精讲 | 高频闪卡 | 速背锦囊 | 必考公式 -->\r
            <div class="inline-flex flex-wrap items-center p-1 rounded-xl bg-slate-200/65 dark:bg-slate-800/80 border border-slate-300/40 dark:border-white/[0.06]">\r
              <button type="button" @click="openKnowledgeSubTab('articles')"\r
                :class="knowledgeSubTab === 'articles' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 font-semibold shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'"\r
                class="px-3.5 py-1.5 rounded-lg text-[13px] transition-all cursor-pointer whitespace-nowrap">\r
                考点精讲\r
              </button>\r
              <button type="button" @click="openKnowledgeSubTab('flashcards')"\r
                :class="knowledgeSubTab === 'flashcards' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 font-semibold shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'"\r
                class="px-3.5 py-1.5 rounded-lg text-[13px] transition-all cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap">\r
                <span>高频闪卡</span>\r
                <span class="px-1.5 py-0.5 rounded-full text-[11px] font-mono bg-amber-500/15 text-amber-600 dark:text-amber-300 tabular-nums">{{ flashcardMasteredCount }}/{{ examFlashcards.length }}</span>\r
              </button>\r
              <button type="button" @click="openKnowledgeSubTab('tips')"\r
                :class="knowledgeSubTab === 'tips' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 font-semibold shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'"\r
                class="px-3 py-1.5 rounded-lg text-[13px] transition-all cursor-pointer whitespace-nowrap">\r
                速背锦囊\r
              </button>\r
              <button type="button" @click="openKnowledgeSubTab('formulas')"\r
                :class="knowledgeSubTab === 'formulas' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 font-semibold shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'"\r
                class="px-3 py-1.5 rounded-lg text-[13px] transition-all cursor-pointer whitespace-nowrap">\r
                必考公式\r
              </button>\r
            </div>\r
\r
            <!-- 右侧轻量阅读控制（考点精讲态） -->\r
            <div v-if="knowledgeSubTab === 'articles'" class="flex flex-wrap items-center gap-2">\r
              <button type="button" @click="isKbMobileDrawerOpen = true"\r
                class="lg:hidden btn-secondary h-8 px-3 rounded-xl text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer">\r
                <lucide-icon name="book-open" class="w-3.5 h-3.5 text-indigo-500"></lucide-icon>\r
                <span>目录 ({{ filteredKnowledgeArticles.length }})</span>\r
              </button>\r
              <button type="button" @click="toggleKbSidebar"\r
                :class="isKbSidebarOpen ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-700 dark:text-indigo-300 font-semibold' : 'btn-secondary'"\r
                class="hidden lg:inline-flex items-center gap-1.5 h-8 px-3 rounded-xl border text-[12.5px] font-medium transition cursor-pointer">\r
                <lucide-icon name="book-open" class="w-3.5 h-3.5 text-indigo-500"></lucide-icon>\r
                <span>{{ isKbSidebarOpen ? '收起目录' : '目录 (' + (filteredKnowledgeArticles.length || knowledgeArticles.length || 40) + ')' }}</span>\r
              </button>\r
\r
              <button type="button" @click="isKbReciteMode = !isKbReciteMode"\r
                :class="isKbReciteMode ? 'bg-indigo-600 text-white border-indigo-600 font-semibold shadow-sm' : 'btn-secondary'"\r
                class="h-8 px-3 rounded-xl border text-[12.5px] font-medium inline-flex items-center gap-1.5 transition cursor-pointer">\r
                <lucide-icon :name="isKbReciteMode ? 'eye-off' : 'eye'" class="w-3.5 h-3.5" :class="isKbReciteMode ? 'text-white' : 'text-indigo-500'"></lucide-icon>\r
                <span>{{ isKbReciteMode ? '背诵遮罩：开' : '背诵遮罩：关' }}</span>\r
              </button>\r
\r
              <div class="inline-flex items-center rounded-xl bg-slate-100/85 dark:bg-slate-800/85 border border-slate-200/80 dark:border-white/[0.08] overflow-hidden text-[12px] font-mono font-semibold">\r
                <button type="button" @click="setKbFontSize('sm')"\r
                  :class="kbFontSize === 'sm' ? 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300' : 'text-slate-600 dark:text-slate-300 hover:bg-indigo-500/10'"\r
                  class="px-2.5 h-8 transition cursor-pointer">A-</button>\r
                <button type="button" @click="setKbFontSize('base')"\r
                  :class="kbFontSize === 'base' ? 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300' : 'text-slate-600 dark:text-slate-300 hover:bg-indigo-500/10'"\r
                  class="px-2.5 h-8 border-x border-slate-200/70 dark:border-white/[0.08] transition cursor-pointer">A</button>\r
                <button type="button" @click="setKbFontSize('lg')"\r
                  :class="kbFontSize === 'lg' ? 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300' : 'text-slate-600 dark:text-slate-300 hover:bg-indigo-500/10'"\r
                  class="px-2.5 h-8 transition cursor-pointer">A+</button>\r
              </div>\r
\r
              <!-- 更多助学工具收拢菜单（AI 速记/测验/大白话/生词本/专业英语/发音/专注） -->\r
              <div class="relative kb-more-menu-container">\r
                <button type="button" @click.stop="showKbMoreMenu = !showKbMoreMenu"\r
                  title="更多精讲助学工具"\r
                  class="btn-secondary h-8 w-8 rounded-xl inline-flex items-center justify-center cursor-pointer">\r
                  <lucide-icon name="sliders-horizontal" class="w-3.5 h-3.5 text-slate-500 dark:text-slate-300"></lucide-icon>\r
                </button>\r
                <div v-if="showKbMoreMenu" @click.stop class="absolute right-0 top-full mt-2 z-40 w-56 glass-overlay rounded-2xl p-1.5 space-y-0.5 text-[12.5px] modal-pop">\r
                  <button type="button" @click="callKbAI('mnemonic'); showKbMoreMenu = false" :disabled="isKbAILoading"\r
                    class="w-full px-3 py-2 rounded-xl text-left text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 hover:text-indigo-600 dark:hover:text-indigo-300 flex items-center gap-2 cursor-pointer transition">\r
                    <lucide-icon name="sparkles" class="w-3.5 h-3.5 text-indigo-500"></lucide-icon><span>AI 提炼速记口诀</span>\r
                  </button>\r
                  <button type="button" @click="callKbAI('explain'); showKbMoreMenu = false" :disabled="isKbAILoading"\r
                    class="w-full px-3 py-2 rounded-xl text-left text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 hover:text-indigo-600 dark:hover:text-indigo-300 flex items-center gap-2 cursor-pointer transition">\r
                    <lucide-icon name="lightbulb" class="w-3.5 h-3.5 text-amber-500"></lucide-icon><span>AI 大白话讲这篇</span>\r
                  </button>\r
                  <button type="button" @click="callKbAI('quiz'); showKbMoreMenu = false" :disabled="isKbAILoading"\r
                    class="w-full px-3 py-2 rounded-xl text-left text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 hover:text-indigo-600 dark:hover:text-indigo-300 flex items-center gap-2 cursor-pointer transition">\r
                    <lucide-icon name="target" class="w-3.5 h-3.5 text-emerald-500"></lucide-icon><span>AI 随堂仿真 2 题</span>\r
                  </button>\r
                  <div class="border-t border-slate-200/70 dark:border-white/[0.08] my-1"></div>\r
                  <button type="button" @click="isKbFocusMode = !isKbFocusMode; showKbMoreMenu = false"\r
                    class="w-full px-3 py-2 rounded-xl text-left text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 flex items-center justify-between cursor-pointer transition">\r
                    <span>抓重点高亮模式</span>\r
                    <span class="text-[11px] font-semibold" :class="isKbFocusMode ? 'text-indigo-600 dark:text-indigo-300' : 'text-slate-400'">{{ isKbFocusMode ? '开' : '关' }}</span>\r
                  </button>\r
                  <button type="button" @click="toggleKbCollapseMode(); showKbMoreMenu = false"\r
                    class="w-full px-3 py-2 rounded-xl text-left text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 flex items-center justify-between cursor-pointer transition">\r
                    <span>分节折叠展开</span>\r
                    <span class="text-[11px] font-semibold" :class="isKbCollapseMode ? 'text-emerald-600 dark:text-emerald-300' : 'text-slate-400'">{{ isKbCollapseMode ? '折叠' : '展开' }}</span>\r
                  </button>\r
                  <button type="button" @click="toggleClickSpeak"\r
                    class="w-full px-3 py-2 rounded-xl text-left text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 flex items-center justify-between cursor-pointer transition">\r
                    <span>点英文单词即发音</span>\r
                    <span class="text-[11px] font-semibold" :class="isClickSpeakEnabled ? 'text-emerald-600 dark:text-emerald-300' : 'text-slate-400'">{{ isClickSpeakEnabled ? '开' : '关' }}</span>\r
                  </button>\r
                  <div class="border-t border-slate-200/70 dark:border-white/[0.08] my-1"></div>\r
                  <button type="button" @click="openVocabQuiz(); showKbMoreMenu = false"\r
                    class="w-full px-3 py-2 rounded-xl text-left text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 flex items-center gap-2 cursor-pointer transition">\r
                    <lucide-icon name="library" class="w-3.5 h-3.5 opacity-75"></lucide-icon><span>生词本与闪卡复测</span>\r
                  </button>\r
                  <button type="button" @click="currentTab = 'english'; showKbMoreMenu = false"\r
                    class="w-full px-3 py-2 rounded-xl text-left text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 flex items-center gap-2 cursor-pointer transition">\r
                    <lucide-icon name="globe" class="w-3.5 h-3.5 opacity-75"></lucide-icon><span>软考专业英语词库</span>\r
                  </button>\r
                  <button type="button" @click="toggleZenMode(); showKbMoreMenu = false"\r
                    class="w-full px-3 py-2 rounded-xl text-left text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 flex items-center justify-between cursor-pointer transition">\r
                    <span>沉浸专注阅读</span>\r
                    <kbd class="px-1.5 py-0.5 text-[10.5px] font-mono rounded bg-slate-100 dark:bg-slate-800 text-slate-400">F</kbd>\r
                  </button>\r
                </div>\r
              </div>\r
            </div>\r
\r
            <!-- 右侧轻量控制（高频闪卡态） -->\r
            <div v-else-if="knowledgeSubTab === 'flashcards'" class="flex items-center gap-2">\r
              <button type="button" v-if="examFlashcards[flashcardIdx]"\r
                @click="speakZh(isFlashcardFlipped ? (examFlashcards[flashcardIdx].a + '。' + (examFlashcards[flashcardIdx].tip || '')) : examFlashcards[flashcardIdx].q)"\r
                title="朗读当前闪卡题面或答案"\r
                class="btn-secondary h-8 px-3 rounded-xl text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer">\r
                <lucide-icon name="volume-2" class="w-3.5 h-3.5 text-emerald-500"></lucide-icon>\r
                <span>朗读</span>\r
              </button>\r
              <button type="button" @click="randomFlashcard"\r
                class="btn-secondary h-8 px-3 rounded-xl text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer">\r
                <lucide-icon name="shuffle" class="w-3.5 h-3.5 text-amber-500"></lucide-icon>\r
                <span>随机抽卡</span>\r
              </button>\r
              <button type="button" @click="openVocabQuiz"\r
                class="btn-secondary h-8 px-3 rounded-xl text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer">\r
                <lucide-icon name="library" class="w-3.5 h-3.5 text-indigo-500"></lucide-icon>\r
                <span>生词本</span>\r
              </button>\r
            </div>\r
          </div>\r
\r
          <!-- 子视图 1：考点精讲（默认居中纯净排版，点击“目录”可滑出/展开 40 篇考点目录树） -->\r
          <div v-if="knowledgeSubTab === 'articles'" class="relative" @click="showKbMoreMenu = false">\r
            <!-- 手机端毛玻璃目录抽屉 -->\r
            <div v-if="isKbMobileDrawerOpen" @click="isKbMobileDrawerOpen = false"\r
              class="lg:hidden fixed inset-0 z-50 bg-slate-950/60 dark:bg-black/75 backdrop-blur-xs transition-opacity animate-fade-in"></div>\r
\r
            <aside v-if="isKbMobileDrawerOpen"\r
              class="lg:hidden fixed inset-y-0 left-0 z-50 w-[85vw] max-w-[340px] glass-overlay shadow-2xl p-4 flex flex-col pt-[calc(1rem+env(safe-area-inset-top,0px))] pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] animate-slide-right">\r
              <div class="flex items-center justify-between pb-3 border-b border-slate-200/75 dark:border-white/10 shrink-0">\r
                <div class="flex items-center gap-2">\r
                  <span class="text-sm font-bold text-slate-900 dark:text-white">考点知识大纲</span>\r
                  <span class="text-xs px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 font-mono">{{ knowledgeArticles.length }}篇</span>\r
                </div>\r
                <button type="button" @click="isKbMobileDrawerOpen = false" class="w-7 h-7 rounded-lg inline-flex items-center justify-center text-slate-500 hover:bg-slate-200/60 dark:hover:bg-white/10 cursor-pointer">\r
                  <lucide-icon name="x" class="w-4 h-4"></lucide-icon>\r
                </button>\r
              </div>\r
              <div class="my-3 space-y-2 shrink-0">\r
                <div class="relative">\r
                  <input v-model="knowledgeSearchQuery" type="text" placeholder="搜考点/公式..."\r
                    class="w-full pl-8 pr-7 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-900/80 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500">\r
                  <lucide-icon name="search" class="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400"></lucide-icon>\r
                </div>\r
                <div class="grid grid-cols-3 gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800/80 text-xs">\r
                  <button type="button" v-for="tab in [{k:'all', l:'全部'}, {k:'net', l:'网工'}, {k:'sec', l:'信安'}]" :key="tab.k"\r
                    @click="knowledgeSubjectFilter = tab.k; selectedKnowledgeCategory = ''"\r
                    :class="knowledgeSubjectFilter === tab.k ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-white font-semibold shadow-xs' : 'text-slate-500 dark:text-slate-400'"\r
                    class="py-1 rounded-md transition cursor-pointer truncate">\r
                    {{ tab.l }}\r
                  </button>\r
                </div>\r
                <select v-model="selectedKnowledgeCategory"\r
                  class="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-900/80 text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500">\r
                  <option value="">全部专题 ({{ filteredKnowledgeBySubject.length }}篇)</option>\r
                  <option v-for="cat in knowledgeCategories" :key="cat" :value="cat">{{ cat }}</option>\r
                </select>\r
              </div>\r
              <div class="space-y-1.5 overflow-y-auto rc-scroll pr-1 flex-1">\r
                <div v-for="art in filteredKnowledgeArticles" :key="art.id"\r
                  @click="activeArticleID = art.id; isKbMobileDrawerOpen = false; scrollToTop()"\r
                  :class="activeArticle && activeArticle.id === art.id ? 'bg-indigo-500/10 border-l-[3px] border-indigo-600 text-indigo-800 dark:text-indigo-200 font-semibold' : 'border-l-[3px] border-transparent text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-white/[0.05]'"\r
                  class="p-2.5 rounded-r-xl text-xs transition cursor-pointer flex flex-col gap-1">\r
                  <div class="flex items-center justify-between text-[11px]">\r
                    <span class="text-indigo-600 dark:text-indigo-400 font-medium">{{ art.category }}</span>\r
                    <span class="text-slate-400">{{ art.difficulty }}</span>\r
                  </div>\r
                  <div class="line-clamp-2 leading-snug">{{ art.title }}</div>\r
                </div>\r
              </div>\r
            </aside>\r
\r
            <div class="flex flex-col lg:flex-row gap-4 lg:gap-2 items-start">\r
              <!-- 可折叠 PC 左侧目录树（支持右侧分割线自由拖拽调宽 + 记忆） -->\r
              <aside v-if="isKbSidebarOpen"\r
                :style="{ width: kbLeftWidth + 'px' }"\r
                class="hidden lg:flex shrink-0 glass-card p-4 space-y-3 lg:sticky lg:top-20 h-[calc(100dvh-6.5rem)] flex-col overflow-hidden modal-pop">\r
                <div class="flex items-center justify-between pb-2.5 border-b border-slate-200/70 dark:border-white/[0.08] shrink-0">\r
                  <div class="flex items-center gap-1.5">\r
                    <span class="text-xs font-bold text-slate-900 dark:text-white">考点知识大纲</span>\r
                    <span class="text-[11px] px-1.5 py-0.5 rounded-md bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 font-mono">{{ filteredKnowledgeArticles.length }} 篇</span>\r
                  </div>\r
                  <button type="button" @click="toggleKbSidebar" class="w-6 h-6 rounded-lg inline-flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-white/10 cursor-pointer" title="收起左侧目录">\r
                    <lucide-icon name="x" class="w-3.5 h-3.5"></lucide-icon>\r
                  </button>\r
                </div>\r
\r
                <div class="relative shrink-0">\r
                  <lucide-icon name="search" class="w-3.5 h-3.5 absolute left-2.5 top-2 text-slate-400"></lucide-icon>\r
                  <input v-model="knowledgeSearchQuery" type="text" placeholder="搜考点/公式 (香农/OSPF/STP)..."\r
                    class="w-full pl-8 pr-7 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-slate-900/70 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500">\r
                  <button type="button" v-if="knowledgeSearchQuery" @click="knowledgeSearchQuery = ''" class="absolute right-2 top-1.5 text-slate-400 hover:text-slate-600 cursor-pointer">\r
                    <lucide-icon name="x" class="w-3.5 h-3.5"></lucide-icon>\r
                  </button>\r
                </div>\r
\r
                <div class="grid grid-cols-3 gap-1 p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 text-xs shrink-0">\r
                  <button type="button" v-for="tab in [{k:'all', l:'全部'}, {k:'net', l:'网工'}, {k:'sec', l:'信安'}]" :key="tab.k"\r
                    @click="knowledgeSubjectFilter = tab.k; selectedKnowledgeCategory = ''"\r
                    :class="knowledgeSubjectFilter === tab.k ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-white font-semibold shadow-xs' : 'text-slate-500 dark:text-slate-400'"\r
                    class="py-1 rounded-lg transition cursor-pointer truncate">\r
                    {{ tab.l }}\r
                  </button>\r
                </div>\r
\r
                <select v-model="selectedKnowledgeCategory"\r
                  class="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-slate-900/70 text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500 shrink-0 cursor-pointer">\r
                  <option value="">全部专题 ({{ filteredKnowledgeBySubject.length }}篇)</option>\r
                  <option v-for="cat in knowledgeCategories" :key="cat" :value="cat">{{ cat }}</option>\r
                </select>\r
\r
                <label class="flex items-center justify-between gap-2 text-[11.5px] text-slate-500 dark:text-slate-400 cursor-pointer select-none px-0.5 shrink-0">\r
                  <span class="inline-flex items-center gap-1.5">\r
                    <input v-model="kbOnlyWeakOrUnmastered" type="checkbox" class="rounded text-indigo-600 cursor-pointer">\r
                    <span>仅看薄弱 / 未吃透</span>\r
                  </span>\r
                  <span class="font-mono text-emerald-600 dark:text-emerald-400">{{ masteredArticleIds.length }}/{{ filteredKnowledgeArticles.length }}</span>\r
                </label>\r
\r
                <div class="space-y-1.5 overflow-y-auto rc-scroll pr-1 flex-1 min-h-0">\r
                  <div v-for="art in filteredKnowledgeArticles" :key="art.id"\r
                    @click="activeArticleID = art.id; scrollToTop()"\r
                    :class="activeArticle && activeArticle.id === art.id ? 'bg-indigo-500/10 border-l-[3px] border-indigo-600 text-indigo-900 dark:text-indigo-100 font-semibold' : 'border-l-[3px] border-transparent text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-white/[0.04]'"\r
                    class="p-2.5 rounded-r-xl text-xs transition cursor-pointer flex flex-col gap-1">\r
                    <div class="flex items-center justify-between gap-1 text-[11px]">\r
                      <span class="text-indigo-600 dark:text-indigo-400 font-medium truncate">{{ art.category }}</span>\r
                      <span v-if="isArticleMastered(art.id)" class="text-emerald-500 shrink-0 inline-flex items-center"><lucide-icon name="check-circle-2" class="w-3.5 h-3.5"></lucide-icon></span>\r
                      <span v-else-if="isWeakArticle(art)" class="text-rose-500 font-semibold shrink-0">薄弱</span>\r
                    </div>\r
                    <div class="line-clamp-2 leading-snug">{{ art.title }}</div>\r
                  </div>\r
                </div>\r
              </aside>\r
\r
              <!-- 知识库左栏自由拖拽分割线 (双击复位) -->\r
              <div v-if="isKbSidebarOpen"\r
                @pointerdown="startSplitResize('kbLeft', $event)"\r
                @dblclick="resetSplitWidth('kbLeft')"\r
                title="左右拖动调整目录宽度 · 双击还原默认"\r
                class="rk-hero-resize-handle hidden lg:flex w-2.5 self-stretch items-center justify-center cursor-col-resize group select-none shrink-0 touch-none">\r
                <div class="w-1 h-16 rounded-full bg-slate-300/60 dark:bg-white/10 group-hover:bg-indigo-500 group-hover:h-28 transition-all"></div>\r
              </div>\r
\r
              <!-- 主文章毛玻璃精读卡片（支持右下角自由缩放尺寸） -->\r
              <div class="flex-1 w-full min-w-0">\r
                <article v-if="activeArticle" v-resizable="'kb-article'" class="glass-card p-6 sm:p-8 space-y-5">\r
                  <!-- 吸顶 2px 长文阅读进度条 -->\r
                  <div class="sticky top-14 z-20 -mx-6 sm:-mx-8 -mt-6 sm:-mt-8 mb-3 h-0.5 bg-slate-200/50 dark:bg-white/[0.06] overflow-hidden rounded-t-[20px]">\r
                    <div class="h-full bg-indigo-500 transition-[width] duration-150 ease-out" :style="{ width: kbReadProgress + '%' }"></div>\r
                  </div>\r
                  <!-- 克制两行文章头部 -->\r
                  <div class="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200/70 dark:border-white/[0.08]">\r
                    <div class="min-w-0 space-y-1">\r
                      <div class="flex items-center gap-2 flex-wrap">\r
                        <span class="text-[12px] font-semibold text-indigo-600 dark:text-indigo-400">{{ activeArticle.category }} · {{ activeArticle.difficulty }}</span>\r
                        <span v-if="isWeakArticle(activeArticle) && !isArticleMastered(activeArticle.id)"\r
                          class="px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-300 text-[11px] font-semibold">错题薄弱章</span>\r
                      </div>\r
                      <h1 class="text-[19px] sm:text-[21px] font-bold text-slate-900 dark:text-white leading-snug">\r
                        {{ activeArticle.title }}\r
                      </h1>\r
                    </div>\r
                    <div class="flex items-center gap-2 flex-wrap shrink-0">\r
                      <span v-if="isKbReciteMode" class="px-2.5 py-1 rounded-full text-[11.5px] font-medium bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">\r
                        点击模糊词可单独显示\r
                      </span>\r
                      <button type="button" @click="toggleMasteredArticle(activeArticle.id)"\r
                        :class="isArticleMastered(activeArticle.id) ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 font-semibold' : 'btn-secondary text-slate-600 dark:text-slate-300'"\r
                        class="h-8 px-3 rounded-xl border text-[12px] transition cursor-pointer inline-flex items-center gap-1">\r
                        <lucide-icon name="check-circle-2" class="w-3.5 h-3.5"></lucide-icon>\r
                        <span>{{ isArticleMastered(activeArticle.id) ? '已吃透' : '标记已吃透' }}</span>\r
                      </button>\r
                      <button type="button" v-if="activeArticle.related_domain" @click="jumpToPractice(activeArticle.related_domain)"\r
                        class="btn-primary h-8 px-3 rounded-xl text-[12px] font-semibold inline-flex items-center gap-1 cursor-pointer">\r
                        <span>练考题</span>\r
                        <lucide-icon name="arrow-right" class="w-3.5 h-3.5"></lucide-icon>\r
                      </button>\r
                    </div>\r
                  </div>\r
\r
                  <!-- AI 速记/测验面板（仅在触发 AI 时自然展开） -->\r
                  <ai-assistant-panel\r
                    :title="kbAIPromptType === 'mnemonic' ? '架构师 AI 考点速记口诀与心法' : (kbAIPromptType === 'quiz' ? '考纲高仿真机考单选测验 (2道)' : '知识点架构师深度答疑')"\r
                    :result="kbAIResult"\r
                    :loading="isKbAILoading"\r
                    :history-count="kbAIChatHistory.length"\r
                    v-model="kbCustomQuestion"\r
                    placeholder="向名师追问该考点（如：8421心算法如何用于反掩码？）"\r
                    submit-text="深度追问"\r
                    :render-fn="renderMarkdown"\r
                    @stop="stopKbAI"\r
                    @clear="clearAIConversation('knowledge', activeArticle && activeArticle.id)"\r
                    @submit="callKbAI('custom', kbCustomQuestion)">\r
                  </ai-assistant-panel>\r
\r
                  <!-- 左侧紫色强调条 · 核心公式与高频速记卡片（匹配截图 4 Callout 风格） -->\r
                  <div v-if="activeArticle.key_formula" class="inset-zone p-4 border-l-[3px] border-l-indigo-500 space-y-2.5">\r
                    <div class="flex items-center justify-between gap-2 flex-wrap">\r
                      <span class="text-[12.5px] font-semibold text-indigo-600 dark:text-indigo-300">高频核心口诀与公式速记</span>\r
                      <button type="button" @click="showKbFormulaDetail = !showKbFormulaDetail"\r
                        class="text-[11.5px] font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer">\r
                        {{ showKbFormulaDetail ? '收起详解' : '展开前因后果与符号解释' }}\r
                      </button>\r
                    </div>\r
                    <div class="text-[14.5px] font-mono text-slate-800 dark:text-slate-100 leading-relaxed overflow-x-auto break-words"\r
                      v-html="renderMarkdown(cleanFormula(activeArticle.key_formula))"></div>\r
                    <div v-if="showKbFormulaDetail && activeArticleFormulaGuide" class="space-y-1.5 pt-2 border-t border-slate-200/70 dark:border-white/[0.08] text-xs text-slate-600 dark:text-slate-300">\r
                      <div><strong class="text-slate-800 dark:text-slate-100">前置铺垫：</strong>{{ activeArticleFormulaGuide.prereq }}</div>\r
                      <div><strong class="text-emerald-700 dark:text-emerald-300">核心由来：</strong>{{ activeArticleFormulaGuide.whyNeed }}</div>\r
                      <div v-if="activeArticleFormulaGuide.vars"><strong class="text-slate-800 dark:text-slate-100">符号翻译：</strong>{{ activeArticleFormulaGuide.vars }}</div>\r
                      <div v-if="activeArticleFormulaGuide.example"><strong class="text-slate-800 dark:text-slate-100">代入示例：</strong>{{ activeArticleFormulaGuide.example }}</div>\r
                      <div v-if="activeArticleFormulaGuide.trap" class="text-rose-600 dark:text-rose-300"><strong>易错坑点：</strong>{{ activeArticleFormulaGuide.trap.replace(/^注意：\\s*/, '') }}</div>\r
                    </div>\r
                  </div>\r
\r
                  <!-- 左侧翠绿强调条 · 大白话与生活比喻速览（匹配截图 4 第二 Callout 风格） -->\r
                  <div v-if="activeArticlePlainSummary" class="inset-zone p-4 border-l-[3px] border-l-emerald-500 space-y-1.5">\r
                    <div class="flex items-center justify-between gap-2">\r
                      <span class="text-[12.5px] font-semibold text-emerald-700 dark:text-emerald-300">大白话 + 生活比喻（30 秒先看懂）</span>\r
                      <button type="button" @click="speakZh(activeArticlePlainSummary)"\r
                        class="text-[11.5px] font-medium text-emerald-700 dark:text-emerald-300 hover:underline inline-flex items-center gap-1 cursor-pointer">\r
                        <lucide-icon name="volume-2" class="w-3.5 h-3.5"></lucide-icon><span>朗读</span>\r
                      </button>\r
                    </div>\r
                    <p class="text-[14px] text-slate-700 dark:text-slate-200 leading-relaxed">{{ activeArticlePlainSummary }}</p>\r
                  </div>\r
\r
                  <!-- 轻量化本篇锚点导航 -->\r
                  <div v-if="activeArticleHeadings.filter(x => x.level <= 2).length > 1" class="flex items-center gap-1.5 flex-wrap text-[12px]">\r
                    <span class="text-slate-400 font-medium mr-0.5">本篇导航:</span>\r
                    <button type="button" v-for="(h, hIdx) in activeArticleHeadings.filter(x => x.level <= 2).slice(0, 6)" :key="'nav-' + hIdx"\r
                      @click="scrollToHeading(h.text)"\r
                      class="px-2.5 py-1 rounded-lg bg-slate-100/80 dark:bg-white/[0.05] text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-300 border border-slate-200/70 dark:border-white/[0.08] transition cursor-pointer truncate max-w-[190px]">\r
                      {{ h.text }}\r
                    </button>\r
                  </div>\r
\r
                  <!-- 正文精读排版区（支持背诵遮罩模糊词 + 点击单显） -->\r
                  <div ref="kbProseRef" class="kb-prose dark:prose-invert"\r
                    :class="{ 'recite-mode': isKbReciteMode, 'kb-focus-mode': isKbFocusMode }"\r
                    v-html="renderMarkdown(activeArticle.content)">\r
                  </div>\r
\r
                  <!-- 底部清爽翻篇导航 -->\r
                  <div class="pt-5 border-t border-slate-200/70 dark:border-white/[0.08] flex items-center justify-between gap-3">\r
                    <button type="button" @click="goToAdjacentArticle(-1)" :disabled="!hasPrevArticle"\r
                      class="btn-secondary h-9 px-4 rounded-xl text-[13px] font-medium inline-flex items-center gap-1.5 cursor-pointer">\r
                      <lucide-icon name="arrow-left" class="w-3.5 h-3.5"></lucide-icon><span>上一篇</span>\r
                    </button>\r
                    <span class="text-xs text-slate-400 font-mono tabular-nums">\r
                      {{ currentArticleIndex + 1 }} / {{ filteredKnowledgeArticles.length }}\r
                    </span>\r
                    <button type="button" @click="goToAdjacentArticle(1)" :disabled="!hasNextArticle"\r
                      class="btn-primary h-9 px-4 rounded-xl text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer">\r
                      <span>下一篇</span><lucide-icon name="arrow-right" class="w-3.5 h-3.5"></lucide-icon>\r
                    </button>\r
                  </div>\r
                </article>\r
\r
                <div v-else class="glass-card py-20 text-center text-slate-400 space-y-3 flex flex-col items-center">\r
                  <div class="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center">\r
                    <lucide-icon name="book-open" class="w-6 h-6"></lucide-icon>\r
                  </div>\r
                  <div class="text-sm">正在载入知识精讲，或点击顶部「目录」选择考点文章</div>\r
                </div>\r
              </div>\r
            </div>\r
          </div>\r
\r
          <!-- 子视图 1.5：内联 3D 高频记忆闪卡（1:1 对齐用户截图 5） -->\r
          <div v-else-if="knowledgeSubTab === 'flashcards'" class="space-y-6 pt-2">\r
            <div class="flashcard-scene max-w-[660px] mx-auto">\r
              <div class="flashcard-inner cursor-pointer" :class="{ flipped: isFlashcardFlipped }" @click="isFlashcardFlipped = !isFlashcardFlipped" title="点击翻转查看答案">\r
                <!-- 正面：纯白毛玻璃考题面 -->\r
                <div class="flashcard-face glass-card p-6 sm:p-8 flex flex-col justify-between">\r
                  <div class="flex items-center justify-between gap-2 text-[12px]">\r
                    <span class="px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 font-semibold font-mono tabular-nums">\r
                      闪卡 {{ flashcardIdx + 1 }} / {{ examFlashcards.length }} · {{ (examFlashcards[flashcardIdx] && (examFlashcards[flashcardIdx].cat || examFlashcards[flashcardIdx].tag)) || '高频核心考点' }}\r
                    </span>\r
                    <span class="text-slate-400">点击卡片翻转查看解析</span>\r
                  </div>\r
                  <div class="my-auto py-8 text-center px-2">\r
                    <h3 class="text-[19px] sm:text-[22px] font-bold text-slate-900 dark:text-white leading-relaxed">\r
                      {{ examFlashcards[flashcardIdx] && examFlashcards[flashcardIdx].q }}\r
                    </h3>\r
                  </div>\r
                  <div class="flex items-center justify-center text-[12.5px] text-indigo-600 dark:text-indigo-400 font-medium">\r
                    点击翻面\r
                  </div>\r
                </div>\r
\r
                <!-- 背面：L3 黑曜石答案与速记面 -->\r
                <div class="flashcard-face flashcard-back obsidian-surface p-6 sm:p-8 flex flex-col justify-between text-white">\r
                  <div class="relative z-10 flex items-center justify-between text-[12px]">\r
                    <span class="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 font-semibold">核心答案与速记</span>\r
                    <span class="text-slate-400">再次点击翻回题面</span>\r
                  </div>\r
                  <div class="relative z-10 my-auto py-5 text-center space-y-2.5 px-2">\r
                    <div class="text-[20px] sm:text-[22px] font-bold text-indigo-200 font-mono leading-snug">\r
                      {{ examFlashcards[flashcardIdx] && examFlashcards[flashcardIdx].a }}\r
                    </div>\r
                    <p v-if="examFlashcards[flashcardIdx] && examFlashcards[flashcardIdx].tip" class="text-[13.5px] text-slate-200/90 leading-relaxed max-w-lg mx-auto">\r
                      {{ examFlashcards[flashcardIdx].tip }}\r
                    </p>\r
                  </div>\r
                  <div class="relative z-10 flex flex-wrap items-center justify-center gap-2.5">\r
                    <button type="button" @click.stop="markFlashcard('hard')"\r
                      class="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-rose-500/30 border border-white/15 text-slate-100 font-medium text-[12.5px] transition-colors cursor-pointer">\r
                      再记一次\r
                    </button>\r
                    <button type="button" @click.stop="markFlashcard('known')"\r
                      class="px-4 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-[12.5px] transition-colors cursor-pointer">\r
                      已掌握（计入今日任务）\r
                    </button>\r
                    <button type="button" v-if="examFlashcards[flashcardIdx]"\r
                      @click.stop="openArticleFromCard(examFlashcards[flashcardIdx], true)"\r
                      title="没吃透？一键直达对应深度精讲"\r
                      class="px-3 py-1.5 rounded-xl bg-indigo-500/25 hover:bg-indigo-500/40 border border-indigo-400/30 text-indigo-200 font-medium text-[12px] inline-flex items-center gap-1 transition-colors cursor-pointer">\r
                      <lucide-icon name="book-open" class="w-3.5 h-3.5"></lucide-icon>\r
                      <span>看精讲</span>\r
                    </button>\r
                  </div>\r
                </div>\r
              </div>\r
            </div>\r
\r
            <!-- 闪卡底部翻页与进度圆点 -->\r
            <div class="max-w-[660px] mx-auto flex items-center justify-between gap-3">\r
              <button type="button" @click="prevFlashcard" class="btn-secondary h-9 px-4 rounded-xl text-[13px] font-medium cursor-pointer">\r
                上一张\r
              </button>\r
              <div class="flex items-center gap-2">\r
                <button type="button" v-for="dIdx in flashcardVisibleDots" :key="dIdx"\r
                  @click="flashcardIdx = dIdx; isFlashcardFlipped = false"\r
                  :aria-label="'跳到第 ' + (dIdx + 1) + ' 张'"\r
                  :class="dIdx === flashcardIdx ? 'w-6 bg-indigo-600 dark:bg-indigo-400' : (flashcardMastery[examFlashcards[dIdx]?.q] === 'known' ? 'w-2 bg-emerald-400' : 'w-2 bg-slate-300 dark:bg-slate-600')"\r
                  class="h-2 rounded-full transition-all duration-200 cursor-pointer"></button>\r
              </div>\r
              <button type="button" @click="nextFlashcard" class="btn-primary h-9 px-5 rounded-xl text-[13px] font-semibold cursor-pointer">\r
                下一张\r
              </button>\r
            </div>\r
          </div>\r
\r
          <!-- 子视图 2：核心考点必背锦囊（原首页底部搬迁归口，宽屏更舒展） -->\r
          <div v-else-if="knowledgeSubTab === 'tips'" class="rc-card p-5 space-y-4">\r
            <div class="flex items-center justify-between gap-2 flex-wrap">\r
              <div class="flex items-center gap-2">\r
                <h3 class="text-base font-bold text-slate-900 dark:text-zinc-100"><lucide-icon name="lightbulb" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 核心考点必背锦囊</h3>\r
                <span class="text-xs font-mono text-slate-400 dark:text-zinc-500">{{ coreCheatTips.length }} 条</span>\r
              </div>\r
              <div class="flex items-center gap-2 text-xs flex-wrap">\r
                <button @click="isCheatTipReciteMode = !isCheatTipReciteMode; revealedCheatTipIds = {}"\r
                  :class="isCheatTipReciteMode ? 'bg-amber-500 text-white shadow-xs' : 'bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-white/[0.1]'"\r
                  class="px-2.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer">\r
                  {{ isCheatTipReciteMode ?'背诵遮罩中':'开启背诵遮罩'}}\r
                </button>\r
                <button @click="shuffleCheatTips" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/[0.1] text-slate-700 dark:text-zinc-300 text-xs font-semibold transition cursor-pointer">\r
                  <lucide-icon name="shuffle" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 换一批\r
                </button>\r
                <button @click="isAllCheatTipsExpanded = !isAllCheatTipsExpanded" class="px-2.5 py-1.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/20 text-xs font-bold transition cursor-pointer">\r
                  {{ isAllCheatTipsExpanded ? '只看精选' : '显示全部 ' + coreCheatTips.length + ' 条' }}\r
                </button>\r
              </div>\r
            </div>\r
\r
            <div class="flex flex-col sm:flex-row sm:items-center gap-2.5">\r
              <div class="relative sm:w-72 shrink-0">\r
                <input v-model="cheatTipSearchQuery" type="text" placeholder="搜口诀 / 协议 / 端口号 / CLI..."\r
                  class="w-full pl-7 pr-6 py-1.5 text-xs rounded-lg bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/10 focus:border-indigo-500/60 focus:outline-none text-slate-800 dark:text-zinc-100 placeholder-slate-400 dark:placeholder-zinc-500">\r
                <svg class="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>\r
                <button v-if="cheatTipSearchQuery" @click="cheatTipSearchQuery = ''" class="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 text-xs cursor-pointer">✕</button>\r
              </div>\r
              <div class="flex items-center gap-1.5 flex-wrap text-xs">\r
                <button v-for="cat in cheatTipCategories" :key="cat"\r
                  @click="selectedTipCategory = cat"\r
                  :class="selectedTipCategory === cat ? 'bg-indigo-600 text-white font-bold shadow-xs' : 'bg-slate-100/70 dark:bg-white/[0.04] text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'"\r
                  class="px-2.5 py-1 rounded-lg whitespace-nowrap transition cursor-pointer">\r
                  {{ cat }}\r
                </button>\r
              </div>\r
            </div>\r
\r
            <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">\r
              <div v-for="tip in displayedCheatTips" :key="tip.id"\r
                @click="isCheatTipReciteMode && toggleCheatTipReveal(tip.id)"\r
                :class="isCheatTipReciteMode ? 'cursor-pointer' : ''"\r
                class="p-4 rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-white/[0.025] hover:border-indigo-500/40 transition flex flex-col justify-between gap-2">\r
                <div class="flex items-center justify-between gap-2">\r
                  <div class="flex items-center gap-2 min-w-0">\r
                    <span class="text-xs font-mono font-bold text-indigo-500 dark:text-indigo-400 shrink-0">#{{ tip.id }}</span>\r
                    <span class="text-sm font-bold text-slate-900 dark:text-zinc-100 truncate">{{ tip.title }}</span>\r
                  </div>\r
                  <button @click.stop="openArticleFromCard(tip)" title="跳转到该考点的完整深度精讲"\r
                    class="px-2 py-0.5 rounded bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 text-xs font-semibold transition cursor-pointer shrink-0">\r
                    <lucide-icon name="book-open" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 精讲\r
                  </button>\r
                </div>\r
                <p v-if="!isCheatTipReciteMode || revealedCheatTipIds[tip.id]" class="text-sm text-slate-700 dark:text-zinc-200 leading-relaxed">\r
                  {{ tip.content }}\r
                </p>\r
                <p v-else class="text-sm text-amber-600 dark:text-amber-400/90 italic py-1">\r
                  <lucide-icon name="lightbulb" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 先尝试口述核心要点，点击卡片核对口诀 →\r
                </p>\r
                <div class="text-xs text-slate-400 dark:text-zinc-500">{{ tip.category }}</div>\r
              </div>\r
            </div>\r
          </div>\r
\r
          <!-- 子视图 3：软考 21 条必考计算公式速查库（一键直达精讲或计算演练场） -->\r
          <div v-else-if="knowledgeSubTab === 'formulas'" class="rc-card p-5 space-y-4">\r
            <div class="flex items-center justify-between gap-2 flex-wrap">\r
              <div>\r
                <h3 class="text-base font-bold text-slate-900 dark:text-zinc-100"><lucide-icon name="ruler" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 软考高频必考公式速查 ({{ formulaList.length }} 条)</h3>\r
                <p class="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">按考纲模块筛选浏览，默认展示公式与白话原理，点击下方展开真题例算与防坑提醒</p>\r
              </div>\r
              <button @click="currentTab = 'calc'; calcSubTab = 'formulas'"\r
                class="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition cursor-pointer">\r
                <lucide-icon name="calculator" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 去公式手算与闯关演练场 →\r
              </button>\r
            </div>\r
\r
            <!-- 考纲学科分类筛选胶囊 -->\r
            <div class="flex items-center gap-1.5 flex-wrap text-xs">\r
              <button v-for="fc in [\r
                { k: 'all', l: '全部 (' + formulaList.length + ')' },\r
                { k: 'net', l: '物理·链路·传输' },\r
                { k: 'route', l: 'IP子网·路由' },\r
                { k: 'hw', l: '硬件·存储' },\r
                { k: 'sec', l: '信安·软工' }\r
              ]" :key="fc.k"\r
                type="button"\r
                @click="formulaCategoryFilter = fc.k"\r
                :class="formulaCategoryFilter === fc.k ? 'bg-indigo-600 text-white font-semibold shadow-xs' : 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300 hover:bg-slate-200/70 dark:hover:bg-white/[0.1]'"\r
                class="px-3 py-1 rounded-xl transition cursor-pointer">\r
                {{ fc.l }}\r
              </button>\r
            </div>\r
\r
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">\r
              <div v-for="f in filteredFormulaList" :key="f.id"\r
                class="p-4 rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/60 dark:bg-white/[0.025] space-y-2.5 flex flex-col justify-between">\r
                <div class="space-y-2">\r
                  <div class="flex items-center justify-between gap-2">\r
                    <div class="flex items-center gap-2 min-w-0">\r
                      <span class="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 text-xs font-bold shrink-0">{{ f.tag }}</span>\r
                      <h4 class="text-sm font-bold text-slate-900 dark:text-white truncate">{{ f.name }}</h4>\r
                    </div>\r
                    <button @click="openArticleFromCard(f)"\r
                      class="px-2 py-0.5 rounded bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 text-xs font-semibold transition cursor-pointer shrink-0">\r
                      <lucide-icon name="book-open" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 精讲\r
                    </button>\r
                  </div>\r
                  <div class="px-3.5 py-2.5 rounded-lg bg-white dark:bg-black/40 border border-slate-200/70 dark:border-white/10 rk-formula-math text-[15px] sm:text-base font-bold text-indigo-700 dark:text-indigo-300 overflow-x-auto whitespace-pre-wrap leading-relaxed"\r
                    v-html="formatFormulaHtml((f.formula || '').replace(/\\s+·\\s+/g, '\\n'))">\r
                  </div>\r
                  <p class="text-xs text-slate-700 dark:text-zinc-200 leading-relaxed">\r
                    <strong><lucide-icon name="lightbulb" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 白话记法：</strong><span v-html="formatFormulaHtml(f.plain)"></span>\r
                  </p>\r
                  <div v-if="expandedFormulaIds[f.id]" class="pt-1.5 border-t border-slate-200/70 dark:border-white/[0.08] space-y-1.5 animate-fadeIn">\r
                    <p class="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">\r
                      <strong><lucide-icon name="pencil" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 真题例算：</strong><span v-html="formatFormulaHtml(f.example)"></span>\r
                    </p>\r
                    <p class="text-xs text-rose-600 dark:text-rose-400 leading-relaxed" v-html="formatFormulaHtml(f.trap)"></p>\r
                  </div>\r
                </div>\r
                <div class="pt-1 flex items-center justify-between text-[11.5px]">\r
                  <button type="button" @click="expandedFormulaIds[f.id] = !expandedFormulaIds[f.id]"\r
                    class="text-indigo-600 dark:text-indigo-400 hover:underline font-medium cursor-pointer inline-flex items-center gap-1">\r
                    <span>{{ expandedFormulaIds[f.id] ? '收起例算与坑点 ▴' : '展开真题例算与防坑提醒 ▾' }}</span>\r
                  </button>\r
                </div>\r
              </div>\r
            </div>\r
          </div>\r
        </div>\r
\r
        <!-- 进制换算与子网划分演练 (Calc) -->\r
        <div v-if="currentTab === 'calc'" class="space-y-6">\r
          <!-- 演练场紧凑标题栏 -->\r
          <div class="bg-slate-900 rounded-xl px-4 py-3 text-white border border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-2.5">\r
            <div class="flex items-center gap-2.5 flex-wrap">\r
              <span class="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-semibold text-[11px] border border-slate-700">专项演练</span>\r
              <h2 class="text-[15px] font-bold tracking-tight text-white">进制换算与子网划分演练</h2>\r
            </div>\r
            <div class="flex items-center gap-2 shrink-0 flex-wrap">\r
              <button @click="genCalcQuiz" class="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition cursor-pointer">\r
                <lucide-icon name="target" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 随机出 1 道计算题自测\r
              </button>\r
              <button @click="jumpToKnowledgeArticle('radix-conversion')" class="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold transition border border-slate-700">\r
                8421 换算要点\r
              </button>\r
              <button @click="jumpToKnowledgeArticle('subnet-mask-quick')" class="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold transition border border-slate-700">\r
                子网速算参考\r
              </button>\r
            </div>\r
          </div>\r
\r
          <!-- 随机计算题自测卡片 -->\r
          <div v-if="calcQuiz" class="obsidian-surface text-slate-100 p-5 space-y-3">\r
            <div class="relative z-10 flex items-center justify-between gap-2 flex-wrap">\r
              <span class="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-bold"><lucide-icon name="target" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 计算实战自测 · {{ calcQuiz.cat }}</span>\r
              <div class="flex items-center gap-2 text-xs">\r
                <span v-if="calcQuizStreak > 0" class="text-emerald-400 font-bold"><lucide-icon name="flame" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 连对 {{ calcQuizStreak }}</span>\r
                <button @click="genCalcQuiz" class="text-indigo-300 hover:underline cursor-pointer">换一题</button>\r
                <button @click="calcQuiz = null" class="text-slate-400 hover:text-white cursor-pointer inline-flex items-center"><lucide-icon name="x" class="w-3.5 h-3.5"></lucide-icon></button>\r
              </div>\r
            </div>\r
            <div class="relative z-10 text-sm font-bold leading-relaxed">{{ calcQuiz.prompt }}</div>\r
            <div class="relative z-10 flex items-center gap-2 flex-wrap">\r
              <input v-model="calcQuizInput" @keyup.enter="submitCalcQuiz" type="text" placeholder="输入纯数字答案"\r
                class="w-40 px-3 py-1.5 rounded-xl bg-white/[0.08] border border-white/15 font-mono text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-indigo-400">\r
              <span class="text-xs text-slate-400 font-mono">{{ calcQuiz.unit }}</span>\r
              <button @click="submitCalcQuiz" class="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1"><lucide-icon name="check" class="w-3.5 h-3.5"></lucide-icon> 提交核对</button>\r
            </div>\r
            <div v-if="calcQuizResult" :class="calcQuizResult.ok ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300' : 'bg-rose-500/15 border-rose-500/40 text-rose-300'"\r
              class="relative z-10 p-3 rounded-xl border text-xs space-y-1 font-mono">\r
              <div class="font-bold">{{ calcQuizResult.ok ?'完全正确！':'答案有误，正确答案是：'+ calcQuiz.answer +' '+ calcQuiz.unit }}</div>\r
              <div class="text-slate-300">推导过程：{{ calcQuiz.explain }}</div>\r
            </div>\r
          </div>\r
\r
          <!-- 计算与公式 4 合 1 分段工作台切换条 -->\r
          <div class="inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-slate-200/60 dark:bg-slate-800/75 border border-slate-300/40 dark:border-white/[0.06]">\r
            <button type="button" v-for="st in [\r
              {k:'calc', icon:'calculator', l:'子网/进制计算器'},\r
              {k:'variant', icon:'dice-5', l:'动态随机算题'},\r
              {k:'coach', icon:'graduation-cap', l:'分步手把手教练'},\r
              {k:'formula', icon:'book-open', l:'五步公式墙与闯关'}\r
            ]" :key="st.k"\r
              @click="calcSubTab = st.k"\r
              :class="calcSubTab === st.k ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 font-semibold shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'"\r
              class="px-3.5 py-1.5 rounded-xl text-xs transition cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5">\r
              <lucide-icon :name="st.icon" class="w-3.5 h-3.5"></lucide-icon>\r
              <span>{{ st.l }}</span>\r
            </button>\r
          </div>\r
\r
          <!-- 上层左右两大工具 -->\r
          <div v-show="calcSubTab === 'calc'" class="grid grid-cols-1 lg:grid-cols-2 gap-6">\r
            <!-- 1. 子网掩码与 CIDR 计算器 -->\r
            <div class="exam-paper-card p-5 flex flex-col justify-between">\r
              <div>\r
                <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/10 mb-4">\r
                  <div class="flex items-center gap-2">\r
                    <div class="w-8 h-8 rounded-lg bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-zinc-200 flex items-center justify-center font-bold text-xs border border-slate-200 dark:border-white/10">网</div>\r
                    <div>\r
                      <h3 class="font-bold text-slate-800 dark:text-zinc-100 text-sm">子网掩码与 CIDR 计算工具</h3>\r
                      <p class="text-xs text-slate-500 dark:text-zinc-400">支持 VLSM 块大小实时推导与网络/广播/范围计算</p>\r
                    </div>\r
                  </div>\r
                  <span class="text-xs font-medium px-2 py-0.5 bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300 border border-slate-200 dark:border-white/10 rounded whitespace-nowrap shrink-0">离线可用</span>\r
                </div>\r
\r
                <div class="space-y-3.5 text-xs">\r
                  <div>\r
                    <label class="block font-bold text-slate-700 dark:text-zinc-200 mb-1">目标 IP 地址</label>\r
                    <input v-model="calcIP" type="text" placeholder="例如: 192.168.10.138"\r
                      class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0e121a] font-mono text-sm text-slate-800 dark:text-zinc-100 font-bold focus:ring-2 focus:ring-indigo-500 focus:outline-none">\r
                  </div>\r
\r
                  <div>\r
                    <label class="block font-bold text-slate-700 dark:text-zinc-200 mb-1">子网掩码前缀 (CIDR Prefix)</label>\r
                    <div class="grid grid-cols-4 sm:grid-cols-7 gap-1.5">\r
                      <button v-for="p in [24, 25, 26, 27, 28, 29, 30]" :key="p"\r
                        @click="calcPrefix = p; executeSubnetCalc()"\r
                        :class="calcPrefix === p ? 'bg-indigo-600 text-white font-black shadow-xs' : 'bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/10 text-slate-700 dark:text-zinc-200 font-semibold'"\r
                        class="py-2 rounded-lg text-xs font-mono transition text-center cursor-pointer">\r
                        /{{ p }}\r
                      </button>\r
                    </div>\r
                  </div>\r
\r
                  <div class="flex gap-2 pt-1">\r
                    <button @click="executeSubnetCalc" class="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition flex items-center justify-center gap-1.5 shadow-sm cursor-pointer">\r
                      立即计算 & 步骤推导\r
                    </button>\r
                    <button @click="calcIP = '172.16.20.100'; calcPrefix = 27; executeSubnetCalc()" class="px-3 py-2.5 bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/10 text-slate-700 dark:text-zinc-200 rounded-xl font-bold transition whitespace-nowrap cursor-pointer">\r
                      示例 /27\r
                    </button>\r
                  </div>\r
                </div>\r
\r
                <!-- 计算结果展示区 -->\r
                <div v-if="calcSubnetResult" class="mt-4 pt-4 border-t border-slate-100 dark:border-white/10 space-y-3 text-xs">\r
                  <div class="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono">\r
                    <div class="p-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10 rounded-xl">\r
                      <div class="text-xs text-slate-500 dark:text-zinc-400 font-sans">子网掩码 (Mask)</div>\r
                      <div class="font-bold text-indigo-700 dark:text-indigo-300 mt-0.5 truncate">{{ calcSubnetResult.mask }}</div>\r
                    </div>\r
                    <div class="p-2.5 bg-amber-50 dark:bg-amber-500/10 border border-amber-200/70 dark:border-amber-500/25 rounded-xl">\r
                      <div class="text-xs text-amber-700 dark:text-amber-300 font-sans">块大小 (Block Size)</div>\r
                      <div class="font-extrabold text-amber-800 dark:text-amber-200 mt-0.5">{{ calcSubnetResult.block_size }} (步长)</div>\r
                    </div>\r
                    <div class="p-2.5 bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200/70 dark:border-indigo-500/25 rounded-xl">\r
                      <div class="text-xs text-indigo-600 dark:text-indigo-300 font-sans">可用主机数</div>\r
                      <div class="font-extrabold text-indigo-800 dark:text-indigo-200 mt-0.5">{{ calcSubnetResult.usable_hosts }} 台 (总共{{ calcSubnetResult.total_hosts }})</div>\r
                    </div>\r
                    <div class="p-2.5 bg-blue-50 dark:bg-blue-500/10 border border-blue-200/70 dark:border-blue-500/25 rounded-xl col-span-1 sm:col-span-1">\r
                      <div class="text-xs text-blue-600 dark:text-blue-300 font-sans">网络地址 (Net ID)</div>\r
                      <div class="font-bold text-blue-900 dark:text-blue-200 mt-0.5 truncate">{{ calcSubnetResult.network_address }}</div>\r
                    </div>\r
                    <div class="p-2.5 bg-purple-50 dark:bg-purple-500/10 border border-purple-200/70 dark:border-purple-500/25 rounded-xl col-span-1 sm:col-span-2">\r
                      <div class="text-xs text-purple-600 dark:text-purple-300 font-sans">广播地址 (Broadcast)</div>\r
                      <div class="font-bold text-purple-900 dark:text-purple-200 mt-0.5 truncate">{{ calcSubnetResult.broadcast_address }}</div>\r
                    </div>\r
                  </div>\r
\r
                  <div class="p-2.5 bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-200/70 dark:border-emerald-500/25 rounded-xl">\r
                    <div class="text-xs text-emerald-700 dark:text-emerald-300 font-sans font-bold">有效可用主机 IP 范围</div>\r
                    <div class="font-mono font-bold text-emerald-800 dark:text-emerald-200 mt-0.5 text-sm">\r
                      {{ calcSubnetResult.first_usable_host }} ~ {{ calcSubnetResult.last_usable_host }}\r
                    </div>\r
                  </div>\r
\r
                  <!-- 步骤解析 -->\r
                  <div v-if="calcSubnetResult.step_by_step_tips || calcSubnetResult.step_by_step" class="p-3.5 bg-slate-900 text-slate-200 rounded-xl font-mono text-sm leading-relaxed border border-slate-800">\r
                    <template v-if="calcSubnetResult.step_by_step_tips">\r
                      <div v-for="(tip, tIdx) in calcSubnetResult.step_by_step_tips" :key="tIdx" class="mb-1.5 last:mb-0">{{ tip }}</div>\r
                    </template>\r
                    <template v-else>\r
                      <div class="whitespace-pre-line">{{ calcSubnetResult.step_by_step }}</div>\r
                    </template>\r
                  </div>\r
                </div>\r
              </div>\r
            </div>\r
\r
            <!-- 2. 8421 二进制与十六进制换算器 -->\r
            <div class="exam-paper-card p-5 flex flex-col justify-between">\r
              <div>\r
                <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/10 mb-4">\r
                  <div class="flex items-center gap-2">\r
                    <div class="w-8 h-8 rounded-lg bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-zinc-200 flex items-center justify-center font-bold text-xs border border-slate-200 dark:border-white/10">进</div>\r
                    <div>\r
                      <h3 class="font-bold text-slate-800 dark:text-zinc-100 text-sm">8421 二进制与十六进制换算</h3>\r
                      <p class="text-xs text-slate-500 dark:text-zinc-400">Wireshark 协议分析、ToS、IPv4 字节转 Hex</p>\r
                    </div>\r
                  </div>\r
                  <span class="text-xs font-medium px-2 py-0.5 bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300 border border-slate-200 dark:border-white/10 rounded">8421 权重标尺</span>\r
                </div>\r
\r
                <div class="space-y-3.5 text-xs">\r
                  <div>\r
                    <label class="block font-bold text-slate-700 dark:text-zinc-200 mb-1">输入十进制数值 (0 ~ 255)</label>\r
                    <div class="flex gap-2">\r
                      <input v-model.number="calcDecimal" type="number" min="0" max="255" placeholder="例如: 218"\r
                        class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0e121a] font-mono text-sm text-slate-800 dark:text-zinc-100 font-bold focus:ring-2 focus:ring-indigo-500 focus:outline-none">\r
                      <button @click="executeRadixCalc" class="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition whitespace-nowrap shadow-sm cursor-pointer">\r
                        换算\r
                      </button>\r
                    </div>\r
                  </div>\r
\r
                  <div>\r
                    <label class="block text-xs font-bold text-slate-500 dark:text-zinc-400 mb-1">软考高频常考数值一键载入：</label>\r
                    <div class="flex flex-wrap gap-1.5">\r
                      <button v-for="val in [128, 192, 224, 240, 248, 252, 218, 172]" :key="val"\r
                        @click="calcDecimal = val; executeRadixCalc()"\r
                        class="px-2.5 py-1 bg-slate-100 dark:bg-white/[0.06] hover:bg-indigo-50 dark:hover:bg-indigo-500/20 text-slate-700 dark:text-zinc-200 hover:text-indigo-700 dark:hover:text-indigo-300 rounded-lg text-xs font-mono font-semibold transition cursor-pointer">\r
                        {{ val }}\r
                      </button>\r
                    </div>\r
                  </div>\r
                </div>\r
\r
                <!-- 换算结果展示区 -->\r
                <div v-if="calcRadixResult" class="mt-4 pt-4 border-t border-slate-100 dark:border-white/10 space-y-3 text-xs">\r
                  <div class="grid grid-cols-3 gap-2 font-mono text-center">\r
                    <div class="p-2.5 bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10 rounded-xl">\r
                      <div class="text-xs text-slate-500 dark:text-zinc-400 font-sans">十进制 (Dec)</div>\r
                      <div class="font-black text-slate-800 dark:text-zinc-100 text-base mt-0.5">{{ calcRadixResult.decimal }}</div>\r
                    </div>\r
                    <div class="p-2.5 bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200/70 dark:border-indigo-500/25 rounded-xl">\r
                      <div class="text-xs text-indigo-600 dark:text-indigo-300 font-sans">二进制 (8位 Bin)</div>\r
                      <div class="font-black text-indigo-700 dark:text-indigo-200 text-base mt-0.5">{{ calcRadixResult.binary }}</div>\r
                    </div>\r
                    <div class="p-2.5 bg-purple-50 dark:bg-purple-500/10 border border-purple-200/70 dark:border-purple-500/25 rounded-xl">\r
                      <div class="text-xs text-purple-600 dark:text-purple-300 font-sans">十六进制 (Hex)</div>\r
                      <div class="font-black text-purple-700 dark:text-purple-200 text-base mt-0.5">0x{{ calcRadixResult.hex }}</div>\r
                    </div>\r
                  </div>\r
\r
                  <!-- 8421 权重标尺卡片 -->\r
                  <div>\r
                    <div class="text-xs font-bold text-slate-600 dark:text-zinc-300 mb-1.5 flex items-center justify-between">\r
                      <span>8位二进制权值分解表 (128-64-32-16-8-4-2-1)：</span>\r
                      <span class="text-indigo-600 dark:text-indigo-400 font-mono">求和 = {{ calcRadixResult.decimal }}</span>\r
                    </div>\r
                    <div class="grid grid-cols-8 gap-1 font-mono text-center">\r
                      <div v-for="item in calcRadixResult.breakdown_8421" :key="item.bit_value"\r
                        :class="item.is_set ? 'bg-indigo-600 text-white font-black shadow-xs' : 'bg-slate-100 dark:bg-white/[0.06] text-slate-500 dark:text-zinc-400'"\r
                        class="p-2 rounded-lg transition">\r
                        <div class="text-xs opacity-80">{{ item.bit_value }}</div>\r
                        <div class="text-sm font-black">{{ item.is_set ? '1' : '0' }}</div>\r
                      </div>\r
                    </div>\r
                  </div>\r
\r
                  <!-- 半字节 4位 分组与十六进制映射 -->\r
                  <div class="p-3 bg-indigo-50/70 dark:bg-indigo-500/10 border border-indigo-200/60 dark:border-indigo-500/25 rounded-xl text-slate-800 dark:text-zinc-200 leading-relaxed text-sm">\r
                    <span class="font-bold">4位一组转 Hex 秘籍：</span>\r
                    高4位 <code class="font-mono font-bold bg-white dark:bg-zinc-900 px-1.5 py-0.5 rounded">{{ calcRadixResult.binary.slice(0, 4) }}</code> 对应 16进制的 <strong class="font-mono text-indigo-700 dark:text-indigo-300">{{ calcRadixResult.hex[0] }}</strong>，低4位 <code class="font-mono font-bold bg-white dark:bg-zinc-900 px-1.5 py-0.5 rounded">{{ calcRadixResult.binary.slice(4, 8) }}</code> 对应 16进制的 <strong class="font-mono text-indigo-700 dark:text-indigo-300">{{ calcRadixResult.hex[1] }}</strong>。合并为 <strong class="font-mono text-indigo-700 dark:text-indigo-300">0x{{ calcRadixResult.hex }}</strong>。\r
                  </div>\r
                </div>\r
              </div>\r
            </div>\r
          </div>\r
\r
          <!-- 下层：软考试题口算即时自测场 (随机对战题) -->\r
          <div class="exam-paper-card p-5">\r
            <div class="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 dark:border-white/10 gap-2 mb-4">\r
              <div class="flex items-center gap-2">\r
                <span class="w-8 h-8 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-300 flex items-center justify-center font-bold text-sm">测</span>\r
                <div>\r
                  <h3 class="font-extrabold text-slate-800 dark:text-zinc-100 text-sm">软考真题心算即时自测场</h3>\r
                  <p class="text-xs text-slate-500 dark:text-zinc-400">随机生成网段与掩码，不列竖式，用“块大小法”进行心算测试</p>\r
                </div>\r
              </div>\r
              <button @click="generateRandomSubnetQuiz" class="px-3 py-1.5 bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/10 text-slate-700 dark:text-zinc-200 rounded-lg text-xs font-bold transition flex items-center gap-1 self-start sm:self-auto cursor-pointer">\r
                换一道随机题目\r
              </button>\r
            </div>\r
\r
            <div class="space-y-4">\r
              <div class="p-4 bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10 rounded-xl text-sm">\r
                <div class="text-slate-500 dark:text-zinc-400 font-bold mb-1">【软考模拟心算实战】</div>\r
                <div class="text-slate-800 dark:text-zinc-100 font-medium leading-relaxed">\r
                  已知某单位主机的 IP 地址为：\r
                  <span class="font-mono font-black text-indigo-600 dark:text-indigo-300 bg-white dark:bg-zinc-900 px-2 py-0.5 rounded-md border border-indigo-200 dark:border-indigo-500/35 text-sm">\r
                    {{ quizSubnetIP }} / {{ quizSubnetPrefix }}\r
                  </span>\r
                  ，请在 15 秒内心算出该主机所在的<strong>网络地址</strong>与<strong>广播地址</strong>：\r
                </div>\r
              </div>\r
\r
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">\r
                <div>\r
                  <label class="block font-bold text-slate-700 dark:text-zinc-200 mb-1">心算的网络地址 (Network ID)</label>\r
                  <input v-model="userQuizNet" type="text" :placeholder="(quizSubnetIP || '').split('.').slice(0,3).join('.') + '.?'"\r
                    class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#0e121a] font-mono text-sm text-slate-800 dark:text-zinc-100 font-bold focus:ring-2 focus:ring-indigo-500 focus:outline-none">\r
                </div>\r
                <div>\r
                  <label class="block font-bold text-slate-700 dark:text-zinc-200 mb-1">心算的广播地址 (Broadcast ID)</label>\r
                  <input v-model="userQuizBcast" type="text" :placeholder="(quizSubnetIP || '').split('.').slice(0,3).join('.') + '.?'"\r
                    class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#0e121a] font-mono text-sm text-slate-800 dark:text-zinc-100 font-bold focus:ring-2 focus:ring-indigo-500 focus:outline-none">\r
                </div>\r
              </div>\r
\r
              <div class="flex items-center gap-3">\r
                <button @click="verifySubnetQuiz" class="px-6 py-2.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold transition shadow-xs flex items-center gap-1.5 cursor-pointer">\r
                  提交核对答案\r
                </button>\r
                <button @click="userQuizNet = quizExpectedNet; userQuizBcast = quizExpectedBcast; verifySubnetQuiz()" class="px-3 py-2 text-slate-500 dark:text-zinc-400 hover:text-slate-700 dark:hover:text-zinc-200 text-xs font-medium cursor-pointer">\r
                  查看答案与心算过程\r
                </button>\r
              </div>\r
\r
              <!-- 自测判定结果与讲解 -->\r
              <div v-if="quizCheckResult" class="p-4 rounded-xl border text-xs space-y-2 transition"\r
                :class="quizCheckResult.isAllCorrect ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900' : 'bg-rose-50/80 border-rose-200 text-rose-900'">\r
                <div class="flex items-center gap-2 font-bold text-sm">\r
                  <span>{{ quizCheckResult.isAllCorrect ?'恭喜你！完全正确！':'答案有误，请注意块大小计算：'}}</span>\r
                </div>\r
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono">\r
                  <div>网络地址 正确答案: <span class="font-bold underline">{{ quizCheckResult.expectedNet }}</span></div>\r
                  <div>广播地址 正确答案: <span class="font-bold underline">{{ quizCheckResult.expectedBcast }}</span></div>\r
                </div>\r
                <div class="text-xs leading-relaxed pt-2 border-t border-current/20 font-sans">\r
                  <strong>推导过程：</strong>{{ quizCheckResult.explanation }}\r
                </div>\r
              </div>\r
            </div>\r
          </div>\r
\r
          <!-- 3. 名师考点动态变式刷题引擎 (参数动态生成·杜绝背答案) -->\r
          <div v-show="calcSubTab === 'variant'" class="bg-white dark:bg-white/[0.03] rounded-xl border border-slate-200 dark:border-white/10 p-6 shadow-xs space-y-5">\r
            <div class="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">\r
              <div>\r
                <div class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 font-bold text-xs border border-indigo-500/25 mb-1">\r
                  名师独创 · 动态变式参数引擎\r
                </div>\r
                <h3 class="font-bold text-slate-900 dark:text-zinc-100 text-base flex items-center gap-2 flex-wrap">\r
                  <span>软考核心算法与计算题 · 杜绝死记硬背选项</span>\r
                  <span class="text-xs px-2 py-0.5 rounded bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30 font-semibold">真题考点不变·参数动态生成</span>\r
                </h3>\r
                <p class="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">针对历年上午场高频计算难点，题干数值实时随机化生成，全面考查公式原理推导，攻克“考场换个数字就不会”的通病。</p>\r
              </div>\r
              <button @click="fetchDynamicVariant(variantType)" :disabled="isVariantLoading"\r
                class="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs shrink-0 cursor-pointer">\r
                <span><lucide-icon name="dice-5" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon></span> {{ isVariantLoading ? '生成新题中...' : '换一组新参数 (随机变式)' }}\r
              </button>\r
            </div>\r
\r
            <!-- 12 大软考必考计算题型 + 全科随机轮巡 -->\r
            <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">\r
              <button v-for="vt in variantTypeOptions" :key="vt.k"\r
                @click="fetchDynamicVariant(vt.k)"\r
                :class="variantType === vt.k\r
                  ? 'bg-indigo-600 text-white shadow-sm font-bold ring-2 ring-indigo-400/40 border-indigo-500'\r
                  : 'bg-slate-50 dark:bg-white/[0.04] hover:bg-slate-100 dark:hover:bg-white/[0.08] text-slate-700 dark:text-zinc-200 border-slate-200 dark:border-white/10 font-medium'"\r
                class="p-2.5 rounded-xl border text-left transition flex items-center gap-2 text-xs cursor-pointer">\r
                <lucide-icon :name="vt.icon" class="w-4 h-4 shrink-0"></lucide-icon>\r
                <div class="min-w-0">\r
                  <div class="font-bold truncate">{{ vt.label }}</div>\r
                  <div class="text-xs opacity-75 truncate">{{ vt.desc }}</div>\r
                </div>\r
              </button>\r
            </div>\r
\r
            <!-- 动态题目渲染卡片 -->\r
            <div v-if="dynamicQuestion" class="bg-slate-50/70 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 rounded-xl p-5 space-y-4">\r
              <div class="flex items-center justify-between flex-wrap gap-2">\r
                <span class="px-2.5 py-1 rounded-md text-xs font-bold bg-indigo-100 dark:bg-indigo-500/20 text-indigo-800 dark:text-indigo-300">\r
                  {{ getVariantTypeLabel(dynamicQuestion.type) }}\r
                </span>\r
                <span class="text-xs font-mono text-slate-500 dark:text-zinc-400">\r
                  考点公式: <strong class="text-slate-800 dark:text-zinc-100 font-bold bg-white dark:bg-slate-900/80 px-2 py-0.5 rounded border border-slate-200 dark:border-white/10">{{ dynamicQuestion.formula_used }}</strong>\r
                </span>\r
              </div>\r
\r
              <div class="text-sm font-bold text-slate-900 dark:text-zinc-100 leading-relaxed bg-white dark:bg-slate-900/70 p-4 rounded-xl border border-slate-200 dark:border-white/10 shadow-2xs">\r
                {{ dynamicQuestion.title }}\r
              </div>\r
\r
              <!-- 选项按钮 -->\r
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">\r
                <button v-for="(opt, idx) in dynamicQuestion.options" :key="idx"\r
                  @click="selectVariantOption(getVariantOptKey(opt, idx))"\r
                  :disabled="variantSubmitted"\r
                  :class="[\r
                    variantSubmitted && getVariantOptKey(opt, idx) === dynamicQuestion.answer ? 'bg-emerald-500 text-white border-emerald-600 font-bold' : '',\r
                    variantSubmitted && variantUserAnswer === getVariantOptKey(opt, idx) && getVariantOptKey(opt, idx) !== dynamicQuestion.answer ? 'bg-rose-500 text-white border-rose-600 font-bold' : '',\r
                    !variantSubmitted ? 'bg-white dark:bg-white/[0.04] hover:bg-slate-100 dark:hover:bg-white/[0.08] text-slate-800 dark:text-zinc-200 border-slate-200 dark:border-white/10 cursor-pointer shadow-2xs' : 'bg-white dark:bg-white/[0.02] text-slate-400 dark:text-zinc-500 border-slate-200 dark:border-white/10'\r
                  ]"\r
                  class="p-3.5 rounded-xl border text-left text-xs transition flex items-center gap-3">\r
                  <span class="w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs shrink-0"\r
                    :class="variantSubmitted && getVariantOptKey(opt, idx) === dynamicQuestion.answer ? 'bg-white text-emerald-600' : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-zinc-200'">\r
                    {{ getVariantOptKey(opt, idx) }}\r
                  </span>\r
                  <span class="font-mono font-medium">{{ getVariantOptText(opt) }}</span>\r
                </button>\r
              </div>\r
\r
              <!-- 解题与公式推导面板 (回答后展示) -->\r
              <div v-if="variantSubmitted" class="p-4 rounded-xl border text-xs space-y-3 transition"\r
                :class="variantUserAnswer === dynamicQuestion.answer ? 'bg-emerald-50/90 dark:bg-emerald-950/35 border-emerald-300 dark:border-emerald-500/30 text-emerald-950 dark:text-emerald-100' : 'bg-amber-50/90 dark:bg-amber-950/35 border-amber-300 dark:border-amber-500/30 text-amber-950 dark:text-amber-100'">\r
                <div class="flex items-center justify-between gap-2 flex-wrap">\r
                  <div class="font-bold text-sm flex items-center gap-2">\r
                    <span>{{ variantUserAnswer === dynamicQuestion.answer ?'恭喜！回答完全正确！':'很遗憾选错了，标准正确答案是'+ dynamicQuestion.answer }}</span>\r
                  </div>\r
                  <button @click="fetchDynamicVariant(variantType)" class="px-3 py-1 bg-white dark:bg-white/10 hover:bg-slate-50 dark:hover:bg-white/20 border border-current/20 rounded-lg text-xs font-bold transition cursor-pointer">\r
                    再练一题 <lucide-icon name="dice-5" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> </button>\r
                </div>\r
\r
                <div class="pt-2 border-t border-current/20 space-y-2.5">\r
                  <!--  错因精准诊断（直指选错的那一步！） -->\r
                  <div v-if="variantUserAnswer !== dynamicQuestion.answer && dynamicQuestion.distractor_reasons && dynamicQuestion.distractor_reasons[variantUserAnswer]"\r
                    class="p-3 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-800 dark:text-rose-200 leading-relaxed">\r
                    <strong><lucide-icon name="target" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 错因精准诊断（你为什么选到 {{ variantUserAnswer }}）：</strong>{{ dynamicQuestion.distractor_reasons[variantUserAnswer] }}\r
                  </div>\r
\r
                  <!--  连对升阶提示 -->\r
                  <div v-if="variantUserAnswer === dynamicQuestion.answer && variantStreak >= 2"\r
                    class="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-800 dark:text-emerald-200 flex items-center justify-between gap-2 flex-wrap">\r
                    <span><lucide-icon name="trophy" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon><strong>已连续答对 {{ variantStreak }} 道！</strong>这类公式你基本稳了，建议换下一类高频公式巩固：</span>\r
                    <button @click="switchNextVariantType" class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer whitespace-nowrap">切换下一题型 →</button>\r
                  </div>\r
\r
                  <!--  防假懂自适应退回扫盲卡 -->\r
                  <div v-if="variantUserAnswer !== dynamicQuestion.answer && adaptiveFormulaHint"\r
                    class="p-3 rounded-xl bg-slate-100/80 dark:bg-white/[0.05] border-l-2 border-indigo-400 space-y-1 text-slate-700 dark:text-zinc-200">\r
                    <div class="font-bold text-indigo-700 dark:text-indigo-300"><lucide-icon name="sprout" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 先退回 30 秒扫盲（看懂前提再做下一题）</div>\r
                    <div><strong>前置知识：</strong>{{ adaptiveFormulaHint.prereq }}</div>\r
                    <div><strong>为什么这样算：</strong>{{ adaptiveFormulaHint.whyNeed }}</div>\r
                    <div class="text-rose-700 dark:text-rose-300"><strong>避坑提醒：</strong>{{ adaptiveFormulaHint.trap }}</div>\r
                  </div>\r
\r
                  <div class="flex items-center gap-1.5 flex-wrap text-xs">\r
                    <span class="px-2 py-0.5 rounded-full bg-slate-200/70 dark:bg-white/10 text-slate-700 dark:text-zinc-200 font-bold">① 题干抓已知数</span>\r
                    <span>→</span>\r
                    <span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300 font-bold">② 单位陷阱预警</span>\r
                    <span>→</span>\r
                    <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-bold">③ 人话原理</span>\r
                    <span>→</span>\r
                    <span class="px-2 py-0.5 rounded-full bg-slate-200/70 dark:bg-white/10 text-slate-700 dark:text-zinc-200 font-bold">④ 分步代入演算</span>\r
                  </div>\r
                  <div><strong class="font-bold">【核心考点公式】：</strong><code class="px-2 py-0.5 rounded bg-white dark:bg-slate-900 font-mono font-bold text-indigo-700 dark:text-indigo-300">{{ dynamicQuestion.formula_used }}</code></div>\r
                  <div>\r
                    <strong class="font-bold text-sm">【名师四步拆解与保姆级演练】：</strong>\r
                    <div class="mt-1.5 p-4 bg-white dark:bg-slate-950/75 rounded-xl font-sans text-sm text-slate-800 dark:text-zinc-200 leading-7 prose dark:prose-invert max-w-none border border-slate-200 dark:border-white/10"\r
                      v-html="renderStemMarkdown(dynamicQuestion.explanation)"></div>\r
                  </div>\r
                </div>\r
              </div>\r
            </div>\r
          </div>\r
\r
          <!-- 算术分步教练（手把手拆解每一步中文推导） -->\r
          <div v-show="calcSubTab === 'coach'" id="math-coach-panel" v-resizable="'math-coach'" class="rc-card p-5 sm:p-6 space-y-5">\r
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-white/10">\r
              <div>\r
                <h3 class="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">\r
                  <span><lucide-icon name="graduation-cap" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon></span> 软考高频算术题「手把手分步教练」\r
                </h3>\r
                <p class="text-xs text-slate-400 mt-0.5">改一改题目数字，立刻看懂第 1 步先算啥、第 2 步为啥这么代</p>\r
              </div>\r
              <div class="flex items-center gap-1.5 flex-wrap text-xs">\r
                <button v-for="t in [{k:'hamming',l:'海明码校验'},{k:'pipeline',l:'CPU流水线'},{k:'cache',l:'Cache命中率'},{k:'shannon',l:'香农/dB换算'},{k:'minframe',l:'最小帧长/时延'},{k:'reliability',l:'可靠性串并联'}]" :key="t.k"\r
                  @click="mathCoachTab = t.k"\r
                  :class="mathCoachTab === t.k ? 'bg-indigo-600 text-white font-bold shadow-xs' : 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300'"\r
                  class="px-3 py-1.5 rounded-lg transition cursor-pointer">\r
                  {{ t.l }}\r
                </button>\r
              </div>\r
            </div>\r
\r
            <!-- 1. 海明码校验位分步教练 -->\r
            <div v-if="mathCoachTab === 'hamming'" class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">\r
              <div class="lg:col-span-4 space-y-3 text-xs">\r
                <label class="block font-bold text-slate-700 dark:text-zinc-200">输入数据位数 k（常见考题：4 / 8 / 16 / 32）</label>\r
                <input v-model.number="coachK" type="number" min="1" max="128" class="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono text-sm">\r
                <div class="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-700 dark:text-indigo-300 leading-relaxed">\r
                  <strong><lucide-icon name="lightbulb" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 白话原理：</strong>r 个校验位共有 2^r 种编码，必须能指出“k 个数据位错 + r 个校验位错 + 1 种全对”。\r
                </div>\r
              </div>\r
              <div class="lg:col-span-8 p-4 rounded-xl obsidian-surface text-slate-200 font-mono text-xs space-y-2 border border-white/10">\r
                <div class="text-indigo-300 font-bold">【分步试算过程：寻找最小的 r 满足 2^r ≥ {{ coachK }} + r + 1】</div>\r
                <div v-for="st in hammingSteps.rows" :key="st.r" :class="st.ok ? 'text-emerald-400 font-bold' : 'text-slate-400'">\r
                  当 r = {{ st.r }} 时：左边 2^{{ st.r }} = {{ st.left }}，右边 {{ coachK }} + {{ st.r }} + 1 = {{ st.right }} → {{ st.ok ?'满足！(取此最小 r)':'不够，继续加大 r'}}\r
                </div>\r
                <div class="pt-2 border-t border-white/10 text-amber-300">\r
                  结论：{{ coachK }} 位数据至少需要 <strong>{{ hammingSteps.ans }}</strong> 位海明校验码（可检错 2 位、纠错 1 位）。\r
                </div>\r
                <!-- 动态海明码位分布图 -->\r
                <div class="pt-2">\r
                  <div class="text-slate-400 mb-1.5">动态位序分布图（橙色=2^n 校验位 P，蓝色=数据位 D）：</div>\r
                  <div class="flex flex-wrap gap-1">\r
                    <div v-for="slot in hammingSteps.slots" :key="slot.pos"\r
                      :class="slot.isCheck ? 'bg-amber-500/25 border-amber-400 text-amber-300 animate-pulse' : 'bg-indigo-500/20 border-indigo-400/50 text-indigo-200'"\r
                      class="px-1.5 py-1 rounded border text-center min-w-[34px]">\r
                      <div class="font-bold">{{ slot.label }}</div>\r
                      <div class="text-xs opacity-70">{{ slot.pos }}</div>\r
                    </div>\r
                  </div>\r
                </div>\r
              </div>\r
            </div>\r
\r
            <!-- 2. CPU 流水线分步教练 -->\r
            <div v-if="mathCoachTab === 'pipeline'" class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">\r
              <div class="lg:col-span-5 space-y-3 text-xs">\r
                <div>\r
                  <label class="block font-bold text-slate-700 dark:text-zinc-200 mb-1">各阶段耗时（英文逗号分隔，单位 ns）</label>\r
                  <input v-model="coachPipeStages" type="text" placeholder="如: 2, 2, 1" class="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono">\r
                </div>\r
                <div>\r
                  <label class="block font-bold text-slate-700 dark:text-zinc-200 mb-1">连续执行指令条数 n</label>\r
                  <input v-model.number="coachPipeN" type="number" min="1" max="10000" class="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono">\r
                </div>\r
              </div>\r
              <div class="lg:col-span-7 p-4 rounded-xl obsidian-surface text-slate-200 font-mono text-xs space-y-2 border border-white/10">\r
                <div class="text-indigo-300 font-bold">【三步秒杀 CPU 流水线】</div>\r
                <div>第 1 步（找瓶颈）：流水线周期 Δt = 最长一段耗时 = <strong class="text-amber-300">{{ pipelineStepResult.dt }} ns</strong></div>\r
                <div>第 2 步（算首条）：第 1 条指令走完全部段耗时 = {{ pipelineStepResult.sumStr }} = <strong class="text-sky-300">{{ pipelineStepResult.firstSum }} ns</strong></div>\r
                <div>第 3 步（加余下）：剩余 {{ Math.max(0, coachPipeN - 1) }} 条每拍出 1 条 → {{ pipelineStepResult.firstSum }} + ({{ coachPipeN }} - 1) × {{ pipelineStepResult.dt }} = <strong class="text-emerald-400">{{ pipelineStepResult.total }} ns</strong></div>\r
                <div class="pt-1 text-slate-400">实际吞吐率 = {{ coachPipeN }} / {{ pipelineStepResult.total }} = {{ pipelineStepResult.tp }} 条/ns；理论最大吞吐率 = 1 / {{ pipelineStepResult.dt }}。</div>\r
                <!-- 动态流水线时空甘特图 (SVG) -->\r
                <svg viewBox="0 0 420 112" class="w-full h-28 bg-black/40 rounded-lg border border-white/10 mt-2">\r
                  <text x="8" y="16" fill="#94a3b8" font-size="10">指令时空图 (琥珀色=瓶颈段 Δt={{ pipelineStepResult.dt }}ns)</text>\r
                  <g v-for="row in [0,1,2]" :key="row">\r
                    <text x="8" :y="38 + row * 24" fill="#cbd5e1" font-size="10">指令{{ row + 1 }}</text>\r
                    <g v-for="(st, sIdx) in pipelineStepResult.stages.slice(0, 5)" :key="sIdx">\r
                      <rect :x="56 + (row * pipelineStepResult.dt * 12) + (sIdx * 36)" :y="26 + row * 24"\r
                        width="32" height="16" rx="4"\r
                        :fill="st === pipelineStepResult.dt ? '#f59e0b' : '#6366f1'" opacity="0.85">\r
                        <animate attributeName="opacity" values="0.55;1;0.55" dur="2.2s" :begin="(row * 0.3 + sIdx * 0.15) + 's'" repeatCount="indefinite" />\r
                      </rect>\r
                      <text :x="72 + (row * pipelineStepResult.dt * 12) + (sIdx * 36)" :y="37 + row * 24"\r
                        text-anchor="middle" fill="#ffffff" font-size="9" font-weight="bold">{{ st }}ns</text>\r
                    </g>\r
                  </g>\r
                </svg>\r
              </div>\r
            </div>\r
\r
            <!-- 3. Cache 命中率分步教练 -->\r
            <div v-if="mathCoachTab === 'cache'" class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">\r
              <div class="lg:col-span-5 grid grid-cols-3 gap-2 text-xs">\r
                <div>\r
                  <label class="block font-bold mb-1">命中率 h(%)</label>\r
                  <input v-model.number="coachHit" type="number" min="0" max="100" class="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono">\r
                </div>\r
                <div>\r
                  <label class="block font-bold mb-1">Cache(ns)</label>\r
                  <input v-model.number="coachTc" type="number" min="1" class="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono">\r
                </div>\r
                <div>\r
                  <label class="block font-bold mb-1">主存(ns)</label>\r
                  <input v-model.number="coachTm" type="number" min="1" class="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono">\r
                </div>\r
              </div>\r
              <div class="lg:col-span-7 p-4 rounded-xl obsidian-surface text-slate-200 font-mono text-xs space-y-2 border border-white/10">\r
                <div class="text-indigo-300 font-bold">【加权平均访存时间】</div>\r
                <div>第 1 步（命中部分）：{{ coachHit }}% × {{ coachTc }}ns = <strong class="text-sky-300">{{ cacheStepResult.hitPart }} ns</strong></div>\r
                <div>第 2 步（未命中去主存）：(1 - {{ coachHit }}%) × {{ coachTm }}ns = <strong class="text-amber-300">{{ cacheStepResult.missPart }} ns</strong></div>\r
                <div>第 3 步（相加）：平均访存周期 = <strong class="text-emerald-400">{{ cacheStepResult.total }} ns</strong></div>\r
                <!-- 动态 Cache 命中分流图 (SVG) -->\r
                <svg viewBox="0 0 420 88" class="w-full h-24 bg-black/40 rounded-lg border border-white/10 mt-2">\r
                  <rect x="12" y="28" width="56" height="30" rx="6" fill="#4f46e5" />\r
                  <text x="40" y="47" text-anchor="middle" fill="#fff" font-size="11" font-weight="bold">CPU</text>\r
                  <path id="cachePathHit" d="M 68 38 L 220 20" stroke="#10b981" stroke-width="2" fill="none" stroke-dasharray="4 3" />\r
                  <path id="cachePathMiss" d="M 68 48 L 220 68" stroke="#f59e0b" stroke-width="2" fill="none" stroke-dasharray="4 3" />\r
                  <circle r="4" fill="#34d399"><animateMotion dur="1.2s" repeatCount="indefinite"><mpath href="#cachePathHit" /></animateMotion></circle>\r
                  <circle r="4" fill="#fbbf24"><animateMotion dur="2.6s" repeatCount="indefinite"><mpath href="#cachePathMiss" /></animateMotion></circle>\r
                  <rect x="220" y="8" width="185" height="24" rx="6" fill="#064e3b" stroke="#10b981" />\r
                  <text x="312" y="24" text-anchor="middle" fill="#6ee7b7" font-size="10">命中 {{ coachHit }}% → Cache ({{ coachTc }}ns)</text>\r
                  <rect x="220" y="54" width="185" height="24" rx="6" fill="#451a03" stroke="#f59e0b" />\r
                  <text x="312" y="70" text-anchor="middle" fill="#fcd34d" font-size="10">未命中 {{ 100 - coachHit }}% → 主存 ({{ coachTm }}ns)</text>\r
                </svg>\r
              </div>\r
            </div>\r
\r
            <!-- 4. 香农定理与 dB 换算教练 -->\r
            <div v-if="mathCoachTab === 'shannon'" class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">\r
              <div class="lg:col-span-5 grid grid-cols-2 gap-3 text-xs">\r
                <div>\r
                  <label class="block font-bold mb-1">信道带宽 W (MHz)</label>\r
                  <input v-model.number="coachBwMhz" type="number" min="0.1" step="0.5" class="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono">\r
                </div>\r
                <div>\r
                  <label class="block font-bold mb-1">信噪比 (dB)</label>\r
                  <input v-model.number="coachSnrDb" type="number" min="0" max="60" step="10" class="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono">\r
                </div>\r
              </div>\r
              <div class="lg:col-span-7 p-4 rounded-xl obsidian-surface text-slate-200 font-mono text-xs space-y-2 border border-white/10">\r
                <div class="text-indigo-300 font-bold">【香农定理三步推导（教程标准符号 C = W·log₂(1 + S/N)）】</div>\r
                <div>第 1 步（dB 转比值 S/N）：S/N = 10^({{ coachSnrDb }}/10) = <strong class="text-amber-300">{{ shannonStepResult.sn }}</strong></div>\r
                <div>第 2 步（求对数项）：log₂(1 + {{ shannonStepResult.sn }}) ≈ <strong class="text-sky-300">{{ shannonStepResult.logVal }}</strong></div>\r
                <div>第 3 步（乘以带宽 W）：C = {{ coachBwMhz }} MHz × {{ shannonStepResult.logVal }} ≈ <strong class="text-emerald-400">{{ shannonStepResult.cap }} Mbps</strong></div>\r
                <!-- 动态信噪比容量对比柱状图 (SVG) -->\r
                <svg viewBox="0 0 420 84" class="w-full h-22 bg-black/40 rounded-lg border border-white/10 mt-2">\r
                  <g v-for="(dbOpt, i) in [10, 20, 30, 40]" :key="dbOpt">\r
                    <rect :x="24 + i * 98" :y="64 - (dbOpt * 1.15)" width="54" :height="dbOpt * 1.15" rx="4"\r
                      :fill="Number(coachSnrDb) === dbOpt ? '#10b981' : '#334155'" />\r
                    <text :x="51 + i * 98" y="77" text-anchor="middle" fill="#cbd5e1" font-size="10">{{ dbOpt }}dB</text>\r
                    <text :x="51 + i * 98" :y="58 - (dbOpt * 1.15)" text-anchor="middle" fill="#93c5fd" font-size="9">\r
                      ×{{ Math.log2(1 + Math.pow(10, dbOpt / 10)).toFixed(1) }}\r
                    </text>\r
                  </g>\r
                </svg>\r
              </div>\r
            </div>\r
\r
            <!-- 5. 以太网最小帧长与传播时延教练 -->\r
            <div v-if="mathCoachTab === 'minframe'" class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">\r
              <div class="lg:col-span-5 grid grid-cols-2 gap-3 text-xs">\r
                <div>\r
                  <label class="block font-bold mb-1">链路距离 S (km)</label>\r
                  <input v-model.number="coachDistKm" type="number" min="0.1" step="0.5" class="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono">\r
                </div>\r
                <div>\r
                  <label class="block font-bold mb-1">链路速率 R (Mbps)</label>\r
                  <input v-model.number="coachRateMbps" type="number" min="1" class="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono">\r
                </div>\r
              </div>\r
              <div class="lg:col-span-7 p-4 rounded-xl obsidian-surface text-slate-200 font-mono text-xs space-y-2 border border-white/10">\r
                <div class="text-indigo-300 font-bold">【CSMA/CD 最小帧长推导（信号速度 v = 2×10⁸ m/s）】</div>\r
                <div>第 1 步（单程传播时延 τ）：τ = ({{ coachDistKm }}×1000m) / (2×10⁸m/s) = <strong class="text-sky-300">{{ minFrameStepResult.tauUs }} μs</strong></div>\r
                <div>第 2 步（往返争用期 2τ）：2τ = <strong class="text-amber-300">{{ minFrameStepResult.rttUs }} μs</strong></div>\r
                <div>第 3 步（最小帧长 bit→Byte）：2τ×R = {{ minFrameStepResult.bits }} bit ÷ 8 = <strong class="text-emerald-400">{{ minFrameStepResult.bytes }} 字节</strong></div>\r
                <!-- 动态碰撞信号往返动画 (SVG) -->\r
                <svg viewBox="0 0 420 72" class="w-full h-20 bg-black/40 rounded-lg border border-white/10 mt-2">\r
                  <rect x="14" y="20" width="52" height="28" rx="6" fill="#4f46e5" />\r
                  <text x="40" y="38" text-anchor="middle" fill="#fff" font-size="10" font-weight="bold">主机 A</text>\r
                  <rect x="354" y="20" width="52" height="28" rx="6" fill="#0f766e" />\r
                  <text x="380" y="38" text-anchor="middle" fill="#fff" font-size="10" font-weight="bold">主机 B</text>\r
                  <line x1="66" y1="34" x2="354" y2="34" stroke="#475569" stroke-width="3" />\r
                  <text x="210" y="22" text-anchor="middle" fill="#94a3b8" font-size="10">往返 2τ = {{ minFrameStepResult.rttUs }}μs (必须仍在发帧)</text>\r
                  <circle cy="34" r="5" fill="#38bdf8">\r
                    <animate attributeName="cx" values="70;350;70" dur="2.4s" repeatCount="indefinite" />\r
                  </circle>\r
                </svg>\r
              </div>\r
            </div>\r
\r
            <!-- 6. 系统可靠性串并联分步教练 -->\r
            <div v-if="mathCoachTab === 'reliability'" class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">\r
              <div class="lg:col-span-5 grid grid-cols-3 gap-2 text-xs">\r
                <div>\r
                  <label class="block font-bold mb-1">并联部件 R1</label>\r
                  <input v-model.number="coachRel1" type="number" min="0.1" max="0.999" step="0.05" class="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono">\r
                </div>\r
                <div>\r
                  <label class="block font-bold mb-1">并联部件 R2</label>\r
                  <input v-model.number="coachRel2" type="number" min="0.1" max="0.999" step="0.05" class="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono">\r
                </div>\r
                <div>\r
                  <label class="block font-bold mb-1">后置串联 R3</label>\r
                  <input v-model.number="coachRel3" type="number" min="0.1" max="0.999" step="0.05" class="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono">\r
                </div>\r
              </div>\r
              <div class="lg:col-span-7 p-4 rounded-xl obsidian-surface text-slate-200 font-mono text-xs space-y-2 border border-white/10">\r
                <div class="text-indigo-300 font-bold">【先算并联冗余，再算串联总乘积】</div>\r
                <div>第 1 步（并联部分 R_并）：1 - (1 - {{ coachRel1 }})(1 - {{ coachRel2 }}) = <strong class="text-sky-300">{{ reliabilityStepResult.parallel }}</strong></div>\r
                <div>第 2 步（串联总可靠度 R_总）：{{ reliabilityStepResult.parallel }} × {{ coachRel3 }} = <strong class="text-emerald-400">{{ reliabilityStepResult.total }}</strong></div>\r
                <svg viewBox="0 0 420 82" class="w-full h-22 bg-black/40 rounded-lg border border-white/10 mt-2">\r
                  <path id="relTop" d="M 20 41 L 65 41 L 85 20 L 200 20 L 220 41 L 395 41" stroke="#38bdf8" stroke-width="2" fill="none" />\r
                  <path id="relBot" d="M 65 41 L 85 62 L 200 62 L 220 41" stroke="#38bdf8" stroke-width="2" fill="none" />\r
                  <circle r="4" fill="#34d399"><animateMotion dur="2.2s" repeatCount="indefinite"><mpath href="#relTop" /></animateMotion></circle>\r
                  <rect x="105" y="9" width="76" height="22" rx="5" fill="#1e3a8a" stroke="#60a5fa" />\r
                  <text x="143" y="24" text-anchor="middle" fill="#fff" font-size="10">R1={{ coachRel1 }}</text>\r
                  <rect x="105" y="51" width="76" height="22" rx="5" fill="#1e3a8a" stroke="#60a5fa" />\r
                  <text x="143" y="66" text-anchor="middle" fill="#fff" font-size="10">R2={{ coachRel2 }}</text>\r
                  <rect x="255" y="29" width="90" height="24" rx="5" fill="#065f46" stroke="#34d399" />\r
                  <text x="300" y="45" text-anchor="middle" fill="#fff" font-size="10">串联 R3={{ coachRel3 }}</text>\r
                </svg>\r
              </div>\r
            </div>\r
          </div>\r
\r
          <!-- 公式白话口诀墙 + 挖空记忆闯关（全宽双 Tab 切换，彻底告别左长右短不对称与公式截断） -->\r
          <div v-show="calcSubTab === 'formula'" class="rc-card p-5 sm:p-6 space-y-5">\r
            <!-- 顶部统一双胶囊切换条 -->\r
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-slate-200/80 dark:border-white/[0.08]">\r
              <div class="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-white/[0.06] text-xs font-bold self-start">\r
                <button type="button" @click="formulaWallSubTab = 'wall'"\r
                  :class="formulaWallSubTab === 'wall' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white'"\r
                  class="px-3.5 py-1.5 rounded-lg transition cursor-pointer inline-flex items-center gap-1.5">\r
                  <lucide-icon name="book-open" class="w-3.5 h-3.5"></lucide-icon>\r
                  <span>五步精讲墙 ({{ formulaList.length }})</span>\r
                </button>\r
                <button type="button" @click="formulaWallSubTab = 'cloze'"\r
                  :class="formulaWallSubTab === 'cloze' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white'"\r
                  class="px-3.5 py-1.5 rounded-lg transition cursor-pointer inline-flex items-center gap-1.5">\r
                  <lucide-icon name="zap" class="w-3.5 h-3.5"></lucide-icon>\r
                  <span>公式挖空记忆闯关</span>\r
                  <span v-if="formulaClozeStreak > 0" class="px-1.5 py-0.2 rounded-full bg-emerald-500/25 text-emerald-200 font-mono text-[10.5px]">连胜 {{ formulaClozeStreak }}</span>\r
                </button>\r
              </div>\r
              <div v-if="formulaWallSubTab === 'wall'" class="flex items-center gap-1.5 flex-wrap">\r
                <button @click="formulaOnlyUnmastered = !formulaOnlyUnmastered"\r
                  :class="formulaOnlyUnmastered ? 'bg-rose-600 text-white' : 'bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-zinc-300'"\r
                  class="px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer">\r
                  {{ formulaOnlyUnmastered ?'仅看未吃透':'过滤已吃透'}}\r
                </button>\r
                <button @click="isFormulaReciteMode = !isFormulaReciteMode; revealedFormulaIds = {}"\r
                  :class="isFormulaReciteMode ? 'bg-amber-500 text-white' : 'bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-zinc-300'"\r
                  class="px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer">\r
                  {{ isFormulaReciteMode ?'遮罩自测中':'遮住公式自测'}}\r
                </button>\r
              </div>\r
              <span v-else class="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold self-start sm:self-auto">\r
                当前连胜 {{ formulaClozeStreak }}\r
              </span>\r
            </div>\r
\r
            <!-- Tab 1：手风琴单卡聚焦（全宽展示，公式完整不截断） -->\r
            <div v-if="formulaWallSubTab === 'wall'" class="space-y-4">\r
\r
              <!-- 通关进度条 + 4 大专题分组筛选 -->\r
              <div class="space-y-2.5 pb-1">\r
                <div class="flex items-center justify-between text-xs">\r
                  <span class="font-bold text-slate-600 dark:text-zinc-300"><lucide-icon name="target" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 公式通关进度：<span class="text-emerald-500 font-mono">{{ masteredFormulaIds.length }} / {{ formulaList.length }}</span></span>\r
                  <span class="text-slate-400 font-mono">{{ Math.round((masteredFormulaIds.length / formulaList.length) * 100) }}%</span>\r
                </div>\r
                <div class="w-full h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">\r
                  <div class="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-500"\r
                    :style="{ width: Math.round((masteredFormulaIds.length / formulaList.length) * 100) + '%' }"></div>\r
                </div>\r
                <div class="flex items-center gap-1.5 flex-wrap text-xs pt-0.5">\r
                  <button v-for="fg in [\r
                    {k:'all', l:'全部 (16)'},\r
                    {k:'core', l:'必考核心 (4)'},\r
                    {k:'hw', l:'硬件存储 (6)'},\r
                    {k:'net', l:'通信时延 (3)'},\r
                    {k:'sec', l:'信安软工 (3)'}\r
                  ]" :key="fg.k"\r
                    @click="formulaGroupFilter = fg.k"\r
                    :class="formulaGroupFilter === fg.k ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/[0.05] text-slate-600 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-white/10'"\r
                    class="px-2.5 py-1 rounded-lg transition cursor-pointer">\r
                    {{ fg.l }}\r
                  </button>\r
                </div>\r
              </div>\r
\r
              <!-- 手风琴公式列表：默认仅展开 1 条，其余折叠成紧凑单行 -->\r
              <div class="space-y-2">\r
                <div v-for="f in displayedFormulaList" :key="f.id"\r
                  :class="[\r
                    activeFormulaId === f.id ? 'border-indigo-500/60 bg-white dark:bg-white/[0.04] shadow-sm' : 'border-slate-200/70 dark:border-white/[0.07] bg-slate-50/70 dark:bg-white/[0.02] hover:border-indigo-400/50',\r
                    isFormulaMastered(f.id) ? 'opacity-70' : ''\r
                  ]"\r
                  class="rounded-xl border transition overflow-hidden">\r
\r
                  <!-- 标题行（点击展开/收起手风琴） -->\r
                  <div @click="selectFormulaCard(f.id)"\r
                    class="px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs cursor-pointer flex-wrap">\r
                    <div class="flex items-center gap-2 flex-wrap min-w-0">\r
                      <span class="text-slate-400 font-mono text-xs">{{ activeFormulaId === f.id ? '▼' : '▶' }}</span>\r
                      <span class="font-bold text-sm text-slate-900 dark:text-zinc-100">{{ f.name }}</span>\r
                      <span class="px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-500 dark:text-indigo-300 font-mono text-xs">{{ f.tag }}</span>\r
                      <span v-if="isWeakFormula(f) && !isFormulaMastered(f.id)" class="px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-300 font-bold text-xs"><lucide-icon name="flame" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 高危</span>\r
                      <span v-if="activeFormulaId !== f.id && !isFormulaReciteMode" class="hidden sm:inline rk-formula-math text-sm font-semibold text-emerald-600 dark:text-emerald-400 truncate max-w-[460px]" v-html="formatFormulaHtml(f.formula)"></span>\r
                    </div>\r
                    <div class="flex items-center gap-2 shrink-0">\r
                      <button @click.stop="toggleMasteredFormula(f.id)"\r
                        :class="isFormulaMastered(f.id) ? 'bg-emerald-600 text-white' : 'bg-slate-200/70 dark:bg-white/10 text-slate-600 dark:text-zinc-300 hover:bg-emerald-500/20 hover:text-emerald-500'"\r
                        class="px-2 py-0.5 rounded font-bold cursor-pointer whitespace-nowrap transition">\r
                        {{ isFormulaMastered(f.id) ?'已吃透':'吃透'}}\r
                      </button>\r
                      <button @click.stop="speakZh(f.name + '。' + f.whyNeed + '。' + f.plain)" class="text-emerald-500 hover:text-emerald-400 cursor-pointer whitespace-nowrap" title="听老师白话讲解"><lucide-icon name="volume-2" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 听</button>\r
                    </div>\r
                  </div>\r
\r
                  <!-- 展开区：公式本体 + 卡内 3 小标签页（一次只看 1 步，绝不堆满屏幕） -->\r
                  <div v-if="activeFormulaId === f.id" class="px-4 pb-4 pt-1.5 border-t border-slate-200/60 dark:border-white/[0.06] space-y-3">\r
                    <!-- 公式本体（支持遮罩自测 + 规范上下标排版） -->\r
                    <div @click.stop="isFormulaReciteMode && (revealedFormulaIds[f.id] = !revealedFormulaIds[f.id])"\r
                      :class="isFormulaReciteMode ? 'cursor-pointer' : ''">\r
                      <div v-if="!isFormulaReciteMode || revealedFormulaIds[f.id]" class="px-4 py-2.5 rounded-xl obsidian-surface text-emerald-300 rk-formula-math text-base sm:text-lg font-bold tracking-wide" v-html="formatFormulaHtml(f.formula)">\r
                      </div>\r
                      <div v-else class="px-4 py-2.5 rounded-xl bg-amber-500/15 text-amber-500 font-mono text-sm italic">\r
                        <lucide-icon name="lightbulb" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 先口述公式，点击这里显示答案 →\r
                      </div>\r
                    </div>\r
\r
                    <!-- 卡内 3 个小标签切换 -->\r
                    <div class="flex items-center gap-1.5 flex-wrap text-xs">\r
                      <button @click="activeFormulaStepTab = 'why'"\r
                        :class="activeFormulaStepTab === 'why' ? 'bg-emerald-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300'"\r
                        class="px-3 py-1.5 rounded-lg transition cursor-pointer">\r
                        <lucide-icon name="lightbulb" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 1. 先懂原理\r
                      </button>\r
                      <button @click="activeFormulaStepTab = 'example'"\r
                        :class="activeFormulaStepTab === 'example' ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300'"\r
                        class="px-3 py-1.5 rounded-lg transition cursor-pointer">\r
                        <lucide-icon name="pencil" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 2. 看代入算一遍\r
                      </button>\r
                      <button @click="activeFormulaStepTab = 'trap'"\r
                        :class="activeFormulaStepTab === 'trap' ? 'bg-rose-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300'"\r
                        class="px-3 py-1.5 rounded-lg transition cursor-pointer">\r
                        <lucide-icon name="alert-triangle" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 3. 避坑与考法\r
                      </button>\r
                      <button @click.stop="openArticleFromCard(f)"\r
                        class="ml-auto px-3 py-1.5 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 font-semibold transition cursor-pointer">\r
                        <lucide-icon name="book-open" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 看完整精讲 →\r
                      </button>\r
                    </div>\r
\r
                    <!-- 标签 1：先懂原理（前置 + ① 麻烦 + ② 符号 + ③ 来历） -->\r
                    <div v-show="activeFormulaStepTab === 'why'" class="space-y-2 text-sm leading-7">\r
                      <div v-if="f.prereq" class="text-slate-700 dark:text-zinc-200 bg-slate-100/80 dark:bg-white/[0.04] px-3 py-2 rounded-r-lg border-l-2 border-indigo-400">\r
                        <strong class="text-slate-900 dark:text-zinc-100"><lucide-icon name="sprout" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 前置知识：</strong>{{ f.prereq }}\r
                      </div>\r
                      <div v-if="f.whyNeed" class="text-slate-700 dark:text-zinc-200 bg-emerald-500/10 px-3 py-2 rounded-r-lg border-l-2 border-emerald-500">\r
                        <strong class="text-emerald-700 dark:text-emerald-300">① 它解决啥麻烦？</strong>{{ f.whyNeed }}\r
                      </div>\r
                      <div v-if="f.vars" class="text-slate-700 dark:text-zinc-200 bg-slate-100/80 dark:bg-white/[0.04] px-3 py-2 rounded-r-lg border-l-2 border-slate-400">\r
                        <strong class="text-slate-900 dark:text-zinc-100">② 符号与单位：</strong>{{ f.vars }}\r
                      </div>\r
                      <div v-if="f.logic" class="text-slate-700 dark:text-zinc-200 bg-slate-100/80 dark:bg-white/[0.04] px-3 py-2 rounded-r-lg border-l-2 border-indigo-400">\r
                        <strong class="text-slate-900 dark:text-zinc-100">③ 为什么长这样：</strong>{{ f.logic }}\r
                      </div>\r
                    </div>\r
\r
                    <!-- 标签 2：极简数字手把手代入 -->\r
                    <div v-show="activeFormulaStepTab === 'example'" class="space-y-2 text-sm leading-7">\r
                      <div v-if="f.example" class="text-slate-700 dark:text-zinc-200 bg-slate-100/80 dark:bg-white/[0.04] px-3.5 py-2.5 rounded-r-lg border-l-2 border-emerald-500 font-sans">\r
                        <strong class="text-emerald-700 dark:text-emerald-300">④ 极简数字手把手代入：</strong>{{ f.example }}\r
                      </div>\r
                      <div class="text-slate-500 dark:text-zinc-400 text-xs px-1">\r
                        <lucide-icon name="lightbulb" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 提示：看懂数字代入后，点右侧「<lucide-icon name="zap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 公式挖空记忆闯关」马上测一遍记得更牢！\r
                      </div>\r
                    </div>\r
\r
                    <!-- 标签 3：避坑与考法 -->\r
                    <div v-show="activeFormulaStepTab === 'trap'" class="space-y-2 text-sm leading-7">\r
                      <div v-if="f.trap" class="text-rose-700 dark:text-rose-300 bg-rose-500/10 px-3 py-2.5 rounded-r-lg border-l-2 border-rose-500">\r
                        <strong>⑤ 新手鬼门关（避坑）：</strong>{{ f.trap }}\r
                      </div>\r
                      <div v-if="f.examTypes" class="text-amber-800 dark:text-amber-300 bg-amber-500/10 px-3 py-2.5 rounded-r-lg border-l-2 border-amber-500">\r
                        <strong><lucide-icon name="pen-line" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 考场怎么问：</strong>{{ f.examTypes }}\r
                      </div>\r
                    </div>\r
                  </div>\r
                </div>\r
              </div>\r
            </div>\r
\r
            <!-- 右侧：公式挖空记忆闯关 -->\r
            <!-- Tab 2：公式挖空记忆闯关（居中聚焦大卡片） -->\r
            <div v-if="formulaWallSubTab === 'cloze'" class="max-w-2xl mx-auto py-2 space-y-4">\r
              <div class="text-center space-y-1">\r
                <h3 class="text-base font-bold text-slate-900 dark:text-zinc-100"><lucide-icon name="zap" class="w-4 h-4 inline-block align-[-2px] mr-0.5 text-amber-500"></lucide-icon> 公式挖空记忆闯关</h3>\r
                <p class="text-xs text-slate-500 dark:text-slate-400">每次花 1 分钟填几个空，比死盯公式看十遍记得更牢</p>\r
              </div>\r
\r
              <div v-if="formulaList[formulaClozeIdx]" class="space-y-3">\r
                <div class="p-4 rounded-xl obsidian-surface border border-white/10 space-y-2">\r
                  <div class="text-xs text-indigo-400 font-bold">{{ formulaList[formulaClozeIdx].name }}</div>\r
                  <div class="text-lg sm:text-xl rk-formula-math font-bold text-white tracking-wide" v-html="formatFormulaHtml(formulaList[formulaClozeIdx].clozePrompt)"></div>\r
                </div>\r
\r
                <div class="grid grid-cols-2 gap-2 text-xs">\r
                  <button v-for="opt in formulaList[formulaClozeIdx].clozeOpts" :key="opt"\r
                    @click="pickFormulaCloze(opt)"\r
                    :disabled="formulaClozePicked !== ''"\r
                    :class="formulaClozePicked\r
                      ? (opt === formulaList[formulaClozeIdx].clozeAns ? 'bg-emerald-500 text-white border-emerald-500 font-bold' : (formulaClozePicked === opt ? 'bg-rose-500 text-white border-rose-500' : 'border-slate-200 dark:border-white/10 opacity-50'))\r
                      : 'border-slate-200 dark:border-white/10 hover:border-indigo-500 bg-slate-50 dark:bg-white/[0.03] cursor-pointer'"\r
                    class="p-2.5 rounded-xl border font-mono font-bold transition">\r
                    {{ opt }}\r
                  </button>\r
                </div>\r
\r
                <div v-if="formulaClozePicked" class="p-3 rounded-xl text-xs space-y-2"\r
                  :class="formulaClozePicked === formulaList[formulaClozeIdx].clozeAns ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'">\r
                  <div class="font-bold">\r
                    {{ formulaClozePicked === formulaList[formulaClozeIdx].clozeAns ?'记牢了！':'正确答案：'+ formulaList[formulaClozeIdx].clozeAns }}\r
                  </div>\r
                  <div>{{ formulaList[formulaClozeIdx].plain }}</div>\r
                  <button @click="nextFormulaCloze" class="w-full py-1.5 rounded-lg bg-indigo-600 text-white font-bold cursor-pointer">\r
                    下一条公式 →\r
                  </button>\r
                </div>\r
                <button @click="genCalcQuiz(); scrollToTop()" class="w-full py-2 rounded-xl bg-emerald-600/15 hover:bg-emerald-600/25 text-emerald-500 dark:text-emerald-300 border border-emerald-500/30 text-xs font-bold transition cursor-pointer">\r
                  <lucide-icon name="target" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 练完挖空？去上面亲手算 1 道计算题巩固 ↑\r
                </button>\r
              </div>\r
            </div>\r
          </div>\r
\r
          <!--  公式深记心法：单位量纲反推 + 4组易混公式对比 -->\r
          <div v-show="calcSubTab === 'formula'" class="grid grid-cols-1 lg:grid-cols-2 gap-5">\r
            <div class="rc-card p-5 space-y-3">\r
              <div class="flex items-center justify-between">\r
                <h3 class="text-sm font-bold text-slate-900 dark:text-zinc-100"><lucide-icon name="ruler" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 单位量纲反推法（忘了也能现场推出来！）</h3>\r
                <button @click="speakZh('记不住乘除时看单位：求时间就用长度除以速率，求长度就用时间乘以速率，求吞吐量就用窗口除以RTT')" class="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-500 text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"><lucide-icon name="volume-2" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 听口诀</button>\r
              </div>\r
              <div class="space-y-2 text-xs">\r
                <div class="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10">\r
                  <strong class="text-indigo-500">1. 求时间（发送时延）：</strong> 给了 <code class="font-mono">bit</code> 和 <code class="font-mono">bit/s</code> → 只有 <strong>长度 ÷ 速率</strong>（<code class="font-mono">L/R</code>）才能消掉 bit 剩下秒！\r
                </div>\r
                <div class="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10">\r
                  <strong class="text-indigo-500">2. 求长度（最小帧长）：</strong> 给了往返时间 <code class="font-mono">2τ(秒)</code> 和速率 <code class="font-mono">bit/s</code> → 只有 <strong>时间 × 速率</strong>（<code class="font-mono">2×(S/v)×R</code>）才能算出 bit！\r
                </div>\r
                <div class="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10">\r
                  <strong class="text-indigo-500">3. 求速率（最大吞吐量）：</strong> 给了窗口 <code class="font-mono">KB</code> 和往返 <code class="font-mono">RTT(秒)</code> → <strong>窗口 ÷ RTT</strong> 直接出 <code class="font-mono">KB/s</code>！\r
                </div>\r
              </div>\r
            </div>\r
\r
            <div class="rc-card p-5 space-y-3">\r
              <div class="flex items-center justify-between">\r
                <h3 class="text-sm font-bold text-slate-900 dark:text-zinc-100"><lucide-icon name="sliders" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 考场最易混 4 组公式对比记</h3>\r
                <span class="text-xs text-amber-500 font-bold">防张冠李戴</span>\r
              </div>\r
              <div class="space-y-2 text-xs">\r
                <div class="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10">\r
                  <strong>奈氏 vs 香农：</strong> 题干给“电平数/相位数 N”用 <strong>奈氏</strong>；给“信噪比 dB”用 <strong>香农</strong>（每多 10dB 比值多一个 0：30dB→1000）。\r
                </div>\r
                <div class="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10">\r
                  <strong>发送时延 vs 传播时延：</strong> 发送看 <strong>数据多长(L/R)</strong>；传播看 <strong>路有多远(S/v，铜缆光纤取 2×10⁸m/s)</strong>。\r
                </div>\r
                <div class="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10">\r
                  <strong>RAID 5 vs RAID 6：</strong> 坏 1 盘不丢扣 1 块(<code class="font-mono">N-1</code>)；坏 2 盘不丢扣 2 块(<code class="font-mono">N-2</code>)。\r
                </div>\r
                <div class="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10">\r
                  <strong>GBN vs SR 最大窗口：</strong> k 位编号下，GBN 最多 <code class="font-mono">2^k - 1</code>；SR 收发之和 ≤ <code class="font-mono">2^k</code>（各占一半 <code class="font-mono">2^(k-1)</code>）。\r
                </div>\r
              </div>\r
            </div>\r
          </div>\r
        </div>\r
\r
        <!-- 1.6 华为 VRP 实操靶场（PC 左右双栏拖拽 + 手机端组件级动态分屏切换） -->\r
        <div v-if="currentTab === 'lab'" class="space-y-4">\r
          <!-- 手机/平板窄屏专属：复杂 UI 组件级动态切换栏（单手在任务目标与终端间一键切换） -->\r
          <div v-if="$device.isMobile" class="glass-card p-1.5 grid grid-cols-2 gap-1.5 text-xs font-semibold">\r
            <button type="button" @click="labMobilePane = 'tasks'"\r
              :class="labMobilePane === 'tasks' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'"\r
              class="mobile-touch-target py-2 px-3 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer">\r
              <lucide-icon name="clipboard-check" class="w-4 h-4"></lucide-icon>\r
              <span>任务清单 ({{ completedCheckpointCount }}/{{ (activeLab.checkpoints || []).length }})</span>\r
            </button>\r
            <button type="button" @click="labMobilePane = 'terminal'"\r
              :class="labMobilePane === 'terminal' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'"\r
              class="mobile-touch-target py-2 px-3 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer">\r
              <lucide-icon name="terminal" class="w-4 h-4"></lucide-icon>\r
              <span>VRP 终端 ({{ labScore }}%)</span>\r
            </button>\r
          </div>\r
\r
          <div class="flex flex-col lg:flex-row gap-4 lg:gap-2 items-stretch">\r
            <!-- 左侧：任务清单 / 拓扑图 / 参考配置毛玻璃卡片 -->\r
            <div v-show="$device.isMobile ? labMobilePane === 'tasks' : !isLabTerminalFullscreen" :style="{ '--lab-left-w': labLeftWidth + 'px' }" class="lg-split-lab-left glass-card p-5 sm:p-6 flex flex-col justify-between gap-5">\r
              <div class="space-y-4 min-w-0">\r
                <!-- 顶部关卡胶囊（可一键切换全部 17 关） + 实时进度 -->\r
                <div class="flex items-center justify-between gap-2 flex-wrap">\r
                  <div class="flex items-center gap-1">\r
                    <button type="button" @click="goToAdjacentLab(-1)" title="上一关"\r
                      class="w-7 h-7 rounded-full border border-slate-200/80 dark:border-white/10 text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-300 hover:bg-indigo-500/10 inline-flex items-center justify-center transition cursor-pointer">\r
                      <lucide-icon name="chevron-left" class="w-3.5 h-3.5"></lucide-icon>\r
                    </button>\r
                    <button type="button" @click="showLabSelectorModal = true"\r
                      title="点击切换全部 20 大 VRP 必考实操关卡"\r
                      class="px-3 py-1 rounded-full text-[11.5px] font-mono font-semibold bg-sky-500/10 hover:bg-sky-500/20 text-sky-700 dark:text-sky-300 border border-sky-500/20 inline-flex items-center gap-1.5 transition cursor-pointer">\r
                      <span>VRP 实操 · {{ String(activeLabIndex).padStart(2, '0') }}/{{ labs.length || 20 }}</span>\r
                      <lucide-icon name="chevron-down" class="w-3.5 h-3.5"></lucide-icon>\r
                    </button>\r
                    <button type="button" @click="goToAdjacentLab(1)" title="下一关"\r
                      class="w-7 h-7 rounded-full border border-slate-200/80 dark:border-white/10 text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-300 hover:bg-indigo-500/10 inline-flex items-center justify-center transition cursor-pointer">\r
                      <lucide-icon name="chevron-right" class="w-3.5 h-3.5"></lucide-icon>\r
                    </button>\r
                    <button type="button" @click="currentTab = 'huawei-cli'; scrollToTop()"\r
                      title="打开华为 CLI 视图层级、逐行注释与挖空默写教学宝典"\r
                      class="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-indigo-500/12 hover:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-500/25 inline-flex items-center gap-1 transition cursor-pointer">\r
                      <lucide-icon name="book-open" class="w-3 h-3"></lucide-icon>\r
                      <span>CLI 宝典</span>\r
                    </button>\r
                  </div>\r
                  <span class="text-[12.5px] font-mono font-semibold tabular-nums"\r
                    :class="labScore === 100 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'">\r
                    进度 {{ completedCheckpointCount }}/{{ (activeLab.checkpoints || []).length }}\r
                  </span>\r
                </div>\r
\r
                <!-- 关卡标题与完整考题需求 -->\r
                <div>\r
                  <h2 class="text-[18px] font-bold text-slate-900 dark:text-white leading-snug">\r
                    {{ stripUiEmoji((activeLab.title || '').split('：')[1] || activeLab.title || '加载实验关卡中...') }}\r
                  </h2>\r
                  <p class="text-[13px] text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed whitespace-pre-line">\r
                    {{ activeLab.description }}\r
                  </p>\r
                </div>\r
\r
                <!-- 内嵌极简三切条 + 盲打/提示开关 -->\r
                <div class="flex items-center justify-between gap-2 flex-wrap">\r
                  <div class="inline-flex p-0.5 rounded-xl bg-slate-200/60 dark:bg-slate-800/80 text-[12px]">\r
                    <button type="button" @click="labLeftTab = 'checklist'"\r
                      :class="labLeftTab === 'checklist' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 font-semibold shadow-xs' : 'text-slate-600 dark:text-slate-400 font-medium'"\r
                      class="px-3 py-1 rounded-lg transition cursor-pointer">任务清单</button>\r
                    <button type="button" @click="labLeftTab = 'topology'"\r
                      :class="labLeftTab === 'topology' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 font-semibold shadow-xs' : 'text-slate-600 dark:text-slate-400 font-medium'"\r
                      class="px-3 py-1 rounded-lg transition cursor-pointer">拓扑与需求</button>\r
                    <button type="button" @click="labLeftTab = 'solution'"\r
                      :class="labLeftTab === 'solution' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 font-semibold shadow-xs' : 'text-slate-600 dark:text-slate-400 font-medium'"\r
                      class="px-3 py-1 rounded-lg transition cursor-pointer">参考配置</button>\r
                  </div>\r
                  <button v-if="labLeftTab === 'checklist'" type="button" @click="toggleLabCommandHints"\r
                    :class="showLabCommandHints ? 'bg-indigo-500/12 text-indigo-600 dark:text-indigo-300 border-indigo-500/25' : 'bg-slate-100 dark:bg-white/[0.05] text-slate-500 dark:text-slate-400 border-slate-200/80 dark:border-white/10'"\r
                    class="px-2.5 py-1 rounded-lg border text-[11.5px] font-medium transition cursor-pointer"\r
                    title="关闭提示可进行考场盲打训练，开启后显示参考命令并支持点击填入">\r
                    {{ showLabCommandHints ? '命令提示: 开' : '考场盲打' }}\r
                  </button>\r
                </div>\r
\r
                <!-- 1. 默认：任务检查点清单（支持考场盲打/提示切换） -->\r
                <div v-if="labLeftTab === 'checklist'" class="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">\r
                  <div v-for="(cp, cpIdx) in (activeLab.checkpoints || [])" :key="cp.id"\r
                    @click="showLabCommandHints && (labCommandInput = cp.command_hint)"\r
                    :title="showLabCommandHints ? '点击将提示命令填入终端输入框' : '在右侧终端独立完成该配置步骤'"\r
                    :class="[\r
                      isCpDone(cp.id) ? '!bg-emerald-500/10 !border-emerald-500/35' : 'hover:border-indigo-400/45',\r
                      showLabCommandHints ? 'cursor-pointer' : ''\r
                    ]"\r
                    class="inset-zone p-3.5 rounded-2xl flex items-start gap-3 transition">\r
                    <div class="w-5 h-5 rounded-full mt-0.5 flex items-center justify-center shrink-0 transition-colors"\r
                      :class="isCpDone(cp.id) ? 'bg-emerald-500 text-white' : 'border border-slate-300 dark:border-slate-600 bg-white/70 dark:bg-slate-900/50'">\r
                      <lucide-icon v-if="isCpDone(cp.id)" name="check" class="w-3 h-3"></lucide-icon>\r
                    </div>\r
                    <div class="min-w-0 space-y-0.5">\r
                      <div class="text-[13.5px] font-semibold leading-snug"\r
                        :class="isCpDone(cp.id) ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-800 dark:text-slate-100'">\r
                        {{ cpIdx + 1 }}. {{ cp.title }}\r
                      </div>\r
                      <div v-if="showLabCommandHints" class="text-[12px] text-slate-500 dark:text-slate-400 font-mono truncate">\r
                        命令: {{ cp.command_hint }}\r
                      </div>\r
                    </div>\r
                  </div>\r
                </div>\r
\r
                <!-- 2. 拓扑图（不再重复上方已显示的考题需求，缩小字号避免横向裁切） -->\r
                <div v-else-if="labLeftTab === 'topology'" class="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">\r
                  <div class="obsidian-surface !rounded-2xl text-emerald-300 p-3 font-mono text-[10.5px] leading-[1.35] overflow-x-auto whitespace-pre">\r
                    <div class="relative z-10">{{ activeLab.topology_text }}</div>\r
                  </div>\r
                </div>\r
\r
                <!-- 3. 考场参考配置脚本与名师要点 -->\r
                <div v-else class="space-y-3 max-h-[340px] overflow-y-auto pr-1">\r
                  <div class="obsidian-surface !rounded-2xl text-slate-200 p-3.5 font-mono text-xs leading-relaxed overflow-x-auto">\r
                    <div class="relative z-10">\r
                      <div class="flex items-center justify-between flex-wrap mb-1.5 gap-2">\r
                        <span class="text-indigo-300 font-semibold whitespace-nowrap">标准配置脚本</span>\r
                        <div class="flex items-center gap-1.5 shrink-0">\r
                          <button type="button" @click="copyCliText((activeLab.reference_solution || []).join('\\n'), '参考配置脚本')" class="px-2 py-0.5 rounded-md bg-white/10 hover:bg-white/20 text-slate-200 font-sans text-[11px] font-semibold cursor-pointer transition whitespace-nowrap">\r
                            复制脚本\r
                          </button>\r
                          <button type="button" @click="autoApplyLabSolution" class="px-2 py-0.5 rounded-md bg-indigo-500/30 hover:bg-indigo-500/50 text-indigo-100 font-sans text-[11px] font-semibold cursor-pointer transition whitespace-nowrap">\r
                            一键载入\r
                          </button>\r
                        </div>\r
                      </div>\r
                      <div v-for="(line, lIdx) in (activeLab.reference_solution || [])" :key="lIdx" class="rk-cli-code whitespace-pre-wrap break-all" v-html="highlightHuaweiCli(line)"></div>\r
                    </div>\r
                  </div>\r
                  <div v-if="activeLab.exam_analysis" class="inset-zone p-3.5 border-l-[3px] border-l-amber-500 text-xs text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed">\r
                    {{ activeLab.exam_analysis }}\r
                  </div>\r
                </div>\r
              </div>\r
\r
              <!-- 底部操作栏：重置设备 + AI 排查 + 提交实操验证 -->\r
              <div class="pt-4 border-t border-slate-200/75 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2.5">\r
                <div class="flex items-center gap-2">\r
                  <button type="button" @click="resetLabDevice"\r
                    class="btn-secondary h-9 px-3.5 rounded-xl text-[12.5px] font-medium cursor-pointer">\r
                    重置设备\r
                  </button>\r
                  <button type="button" @click="callLabAI('diagnose')" :disabled="isLabAILoading"\r
                    class="btn-secondary h-9 px-3 rounded-xl text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50">\r
                    <lucide-icon name="sparkles" class="w-3.5 h-3.5 text-indigo-500"></lucide-icon>\r
                    <span>{{ isLabAILoading ? '排查中...' : 'AI 排查' }}</span>\r
                  </button>\r
                </div>\r
                <button type="button" @click="verifyLabMission"\r
                  class="btn-primary h-9 px-4 rounded-xl text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer">\r
                  <lucide-icon name="check" class="w-4 h-4"></lucide-icon>\r
                  <span>提交实操验证</span>\r
                </button>\r
              </div>\r
            </div>\r
\r
            <!-- VRP 实操工作区左右自由拖拽分割线 (双击复位) -->\r
            <div v-if="!isLabTerminalFullscreen"\r
              @pointerdown="startSplitResize('labLeft', $event)"\r
              @dblclick="resetSplitWidth('labLeft')"\r
              title="左右拖动调整实操清单与终端比例 · 双击还原默认"\r
              class="rk-hero-resize-handle hidden lg:flex w-2.5 self-stretch items-center justify-center cursor-col-resize group select-none shrink-0 touch-none">\r
              <div class="w-1 h-16 rounded-full bg-slate-300/60 dark:bg-white/10 group-hover:bg-sky-500 group-hover:h-28 transition-all"></div>\r
            </div>\r
\r
            <!-- 右侧：L3 黑曜石磨砂华为 VRP 命令行仿真终端（支持自由缩放宽高） -->\r
            <div v-show="!$device.isMobile || labMobilePane === 'terminal'" v-resizable="'lab-terminal'" class="flex-1 w-full min-w-0 obsidian-surface vrp-terminal-box flex flex-col min-h-[540px] text-slate-200">\r
              <!-- 终端顶栏 -->\r
              <div class="relative z-10 obsidian-terminal-bar px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-[12px] font-mono">\r
                <div class="flex items-center gap-2.5 min-w-0">\r
                  <span class="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.75)] shrink-0"></span>\r
                  <span class="text-slate-100 font-semibold truncate">Huawei VRPv8 · {{ currentDeviceHostname }}</span>\r
                </div>\r
                <div class="flex items-center gap-2 shrink-0">\r
                  <span class="text-slate-400 hidden sm:inline">输入 help 查看可用命令</span>\r
                  <button type="button" @click="copyLabTerminalLog" title="复制终端日志"\r
                    class="px-2 py-1 rounded-lg bg-white/[0.07] hover:bg-white/[0.15] text-slate-200 border border-white/10 font-sans text-[11px] inline-flex items-center gap-1 cursor-pointer transition">\r
                    <lucide-icon name="copy" class="w-3 h-3"></lucide-icon><span>复制日志</span>\r
                  </button>\r
                  <button type="button" @click="toggleLabTerminalFocus" :title="isLabTerminalFullscreen ? '退出全屏' : '专注终端'"\r
                    class="p-1.5 rounded-lg bg-white/[0.07] hover:bg-indigo-500/35 text-slate-200 border border-white/10 cursor-pointer transition">\r
                    <lucide-icon name="maximize-2" class="w-3.5 h-3.5"></lucide-icon>\r
                  </button>\r
                  <button type="button" @click="clearTerminal" title="清空输出"\r
                    class="p-1.5 rounded-lg bg-white/[0.07] hover:bg-white/[0.15] text-slate-300 border border-white/10 cursor-pointer transition">\r
                    <lucide-icon name="trash-2" class="w-3.5 h-3.5"></lucide-icon>\r
                  </button>\r
                </div>\r
              </div>\r
\r
              <!-- 终端磨砂输出流 -->\r
              <div ref="terminalScreenRef" :class="isLabTerminalFullscreen ? 'h-[520px]' : 'min-h-[340px]'"\r
                class="relative z-10 flex-1 min-h-0 obsidian-terminal-body p-4 font-mono text-[12.5px] leading-[1.68] overflow-y-auto space-y-1 selection:bg-indigo-500/40 selection:text-white">\r
                <div v-if="!labTerminalLines || labTerminalLines.length === 0" class="h-full flex flex-col items-center justify-center text-slate-400 gap-2 text-center">\r
                  <lucide-icon name="terminal" class="w-7 h-7 opacity-40"></lucide-icon>\r
                  <p class="text-xs font-sans">直接点击下方快捷命令芯片，或手动输入华为 VRP 命令</p>\r
                </div>\r
                <div v-for="(line, idx) in labTerminalLines" :key="idx">\r
                  <template v-if="line.type === 'cmd'">\r
                    <span class="text-emerald-400 font-semibold select-none">{{ line.prompt }}</span>\r
                    <span class="text-white font-semibold ml-1">{{ line.text }}</span>\r
                  </template>\r
                  <template v-else-if="line.type === 'info'">\r
                    <div class="text-slate-400">{{ line.text }}</div>\r
                  </template>\r
                  <template v-else-if="line.type === 'success'">\r
                    <div class="text-[#34D399] font-semibold">{{ line.text }}</div>\r
                  </template>\r
                  <template v-else-if="line.type === 'error'">\r
                    <div class="text-[#F87171]">{{ line.text }}</div>\r
                  </template>\r
                  <template v-else-if="line.type === 'output'">\r
                    <div class="text-sky-200/90 whitespace-pre">{{ line.text }}</div>\r
                  </template>\r
                </div>\r
              </div>\r
\r
              <!-- 快捷命令芯片栏 -->\r
              <div class="relative z-10 px-4 py-2.5 border-t border-white/10 bg-white/[0.025] flex flex-wrap items-center gap-1.5">\r
                <span class="text-[11px] font-mono text-slate-400 mr-1 select-none">快捷命令:</span>\r
                <button type="button" v-for="btn in quickCmdButtons" :key="btn.cmd"\r
                  @click="runQuickCommand(btn.cmd)"\r
                  class="px-2.5 py-1 rounded-lg bg-white/[0.07] hover:bg-indigo-500/30 border border-white/10 text-[11.5px] font-mono text-sky-300 transition-colors cursor-pointer">\r
                  {{ btn.label }}\r
                </button>\r
              </div>\r
\r
              <!-- 命令行输入栏 -->\r
              <div class="relative z-10 obsidian-terminal-input px-3 sm:px-4 py-3 flex items-center gap-2 font-mono text-[13px] min-w-0">\r
                <span class="text-emerald-400 font-semibold whitespace-nowrap select-none max-w-[40vw] sm:max-w-none truncate shrink-0">{{ currentPrompt }}</span>\r
                <input ref="labInputRef" v-model="labCommandInput"\r
                  @keydown.enter="handleLabCommandSubmit"\r
                  @keydown.tab.prevent="handleLabTabComplete"\r
                  @keydown.up.prevent="handleLabHistoryUp"\r
                  @keydown.down.prevent="handleLabHistoryDown"\r
                  type="text"\r
                  autocomplete="off"\r
                  autocapitalize="none"\r
                  autocorrect="off"\r
                  spellcheck="false"\r
                  enterkeyhint="send"\r
                  placeholder="键入华为 VRP 命令后按 Enter 执行..."\r
                  class="flex-1 min-w-0 bg-transparent border-0 outline-none text-white placeholder:text-slate-500">\r
                <button type="button" @click="handleLabCommandSubmit"\r
                  class="px-3 py-1 rounded-lg bg-indigo-500/35 hover:bg-indigo-500/55 text-indigo-100 text-[12px] font-sans font-semibold shrink-0 transition-colors cursor-pointer">\r
                  执行\r
                </button>\r
              </div>\r
            </div>\r
          </div>\r
\r
          <!-- 华为 VRP 实操 AI 排错教练面板（仅在触发 AI 时自然展示） -->\r
          <ai-assistant-panel\r
            title="华为 VRP 实操 AI 排错教练"\r
            :result="labAIResult"\r
            :loading="isLabAILoading"\r
            :history-count="labAIChatHistory.length"\r
            v-model="labCustomQuestion"\r
            placeholder="向 AI 教练追问命令细节（如：为什么端口没 UP？vlan batch 怎么写？）"\r
            body-class="max-h-[300px] overflow-y-auto"\r
            loading-text="AI 正在检查设备内存配置与终端命令..."\r
            :render-fn="renderMarkdown"\r
            @stop="stopLabAI"\r
            @clear="clearAIConversation('lab', activeLab && activeLab.id)"\r
            @submit="callLabAI('custom', labCustomQuestion)">\r
          </ai-assistant-panel>\r
\r
          <!-- 17 关 VRP 实操选关毛玻璃浮窗 -->\r
          <div v-if="showLabSelectorModal" @click.self="showLabSelectorModal = false"\r
            class="fixed inset-0 z-50 bg-slate-900/35 dark:bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">\r
            <div class="glass-overlay modal-pop rounded-[24px] w-full max-w-4xl max-h-[82vh] flex flex-col overflow-hidden">\r
              <div class="px-5 py-4 border-b border-slate-200/75 dark:border-white/[0.08] flex items-center justify-between gap-3">\r
                <div class="flex items-center gap-2.5">\r
                  <span class="w-8 h-8 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-300 flex items-center justify-center">\r
                    <lucide-icon name="terminal" class="w-4 h-4"></lucide-icon>\r
                  </span>\r
                  <div>\r
                    <h3 class="text-[15px] font-bold text-slate-900 dark:text-white">选择华为 VRP 实操关卡</h3>\r
                    <p class="text-[11.5px] text-slate-400">已通关 {{ vrpLabPassedCount }} / {{ labs.length || 20 }} 关 · 通关进度自动持久化</p>\r
                  </div>\r
                </div>\r
                <button type="button" @click="showLabSelectorModal = false" class="w-8 h-8 rounded-xl inline-flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-white/10 cursor-pointer">\r
                  <lucide-icon name="x" class="w-4 h-4"></lucide-icon>\r
                </button>\r
              </div>\r
              <div class="p-5 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">\r
                <button type="button" v-for="(lab, lIdx) in labs" :key="lab.id"\r
                  @click="switchLab(lab.id); showLabSelectorModal = false"\r
                  :class="activeLabId === lab.id ? 'bg-indigo-600 text-white border-indigo-500 shadow-md' : 'inset-zone hover:border-indigo-400/60 text-slate-800 dark:text-slate-100'"\r
                  class="p-3.5 rounded-2xl border text-left transition flex flex-col justify-between gap-2 cursor-pointer">\r
                  <div class="flex items-center justify-between gap-2 text-[11px] font-mono opacity-80">\r
                    <span>关卡 {{ String(lIdx + 1).padStart(2, '0') }} · {{ lab.category }}</span>\r
                    <span v-if="lab.checkpoints && lab.checkpoints.length > 0 && getLabCompletedCount(lab.id) === lab.checkpoints.length"\r
                      :class="activeLabId === lab.id ? 'text-emerald-200' : 'text-emerald-600 dark:text-emerald-400'"\r
                      class="font-semibold inline-flex items-center gap-0.5">\r
                      <lucide-icon name="check-circle-2" class="w-3 h-3"></lucide-icon>通关\r
                    </span>\r
                  </div>\r
                  <div class="text-[13px] font-semibold leading-snug line-clamp-2">{{ stripUiEmoji((lab.title || '').split('：')[1] || lab.title || '') }}</div>\r
                  <div class="text-[11px] opacity-75 flex items-center justify-between tabular-nums">\r
                    <span>难度 {{ lab.difficulty }}</span>\r
                    <span>{{ getLabCompletedCount(lab.id) }}/{{ (lab.checkpoints || []).length }} 项</span>\r
                  </div>\r
                </button>\r
              </div>\r
            </div>\r
          </div>\r
        </div>\r
\r
        <!-- 1.65 华为交换机/路由器/防火墙 CLI 代码教学宝典（视图层级 + 逐行注释 + 考场挖空默写 + 12大display排错） -->\r
        <div v-if="currentTab === 'huawei-cli'" class="space-y-5">\r
          <div class="rc-hero px-5 py-4 text-white flex flex-col gap-3">\r
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-2.5">\r
              <div class="flex items-center gap-2.5 flex-wrap">\r
                <span class="px-2.5 py-0.5 rounded-full bg-sky-500/25 border border-sky-400/40 text-[11px] font-bold text-sky-200">\r
                  <lucide-icon name="code" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 华为 VRP 代码教学\r
                </span>\r
                <h2 class="text-base font-bold">华为交换机 · 路由器 · 防火墙 CLI 教学宝典</h2>\r
              </div>\r
              <button type="button" @click="currentTab = 'lab'; scrollToTop()"\r
                class="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs cursor-pointer transition inline-flex items-center gap-1.5 self-start md:self-auto">\r
                <lucide-icon name="terminal" class="w-3.5 h-3.5"></lucide-icon>\r
                <span>进入 20 关 VRP 终端实战 →</span>\r
              </button>\r
            </div>\r
            <div class="flex items-center gap-2 flex-wrap text-xs">\r
              <button v-for="st in [\r
                { k: 'templates', l: '8 大场景代码 + 考场挖空默写' },\r
                { k: 'views', l: 'VRP 视图层级导航树' },\r
                { k: 'cheatsheet', l: '12 大 display 排错 & 高频坑点对照' }\r
              ]" :key="st.k"\r
                type="button" @click="huaweiCliSubTab = st.k"\r
                :class="huaweiCliSubTab === st.k ? 'bg-indigo-600 text-white font-bold shadow-md' : 'bg-slate-800/75 text-slate-100 border border-white/15 hover:bg-slate-700/85'"\r
                class="px-3.5 py-1.5 rounded-xl transition cursor-pointer">\r
                {{ st.l }}\r
              </button>\r
            </div>\r
          </div>\r
\r
          <!-- 子页 1：8 大高频场景代码 + 逐行注释 / 考场挖空默写 -->\r
          <div v-if="huaweiCliSubTab === 'templates'" class="space-y-4">\r
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">\r
              <button v-for="(tpl, tIdx) in huaweiCliTemplates" :key="tIdx"\r
                type="button" @click="huaweiCliActiveIdx = tIdx; resetHuaweiCliCloze()"\r
                :class="huaweiCliActiveIdx === tIdx ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm' : 'rc-card hover:border-indigo-400 text-slate-700 dark:text-slate-200'"\r
                class="p-3 rounded-xl border text-left transition cursor-pointer space-y-1">\r
                <div class="text-xs font-bold leading-snug line-clamp-2">{{ tpl.title }}</div>\r
                <div class="text-[11px] opacity-80 flex items-center justify-between gap-1">\r
                  <span class="truncate">{{ tpl.device }}</span>\r
                  <span class="shrink-0 font-mono">{{ tpl.examFreq.split('·')[1] || '' }}</span>\r
                </div>\r
              </button>\r
            </div>\r
\r
            <div v-if="huaweiCliTemplates[huaweiCliActiveIdx]" class="rc-card p-5 sm:p-6 space-y-4">\r
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-slate-200 dark:border-white/10">\r
                <div>\r
                  <div class="flex items-center gap-2 flex-wrap">\r
                    <h3 class="text-base font-extrabold text-slate-900 dark:text-white">{{ huaweiCliTemplates[huaweiCliActiveIdx].title }}</h3>\r
                    <span class="px-2 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[11px] font-bold">{{ huaweiCliTemplates[huaweiCliActiveIdx].examFreq }}</span>\r
                  </div>\r
                  <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">适用设备：{{ huaweiCliTemplates[huaweiCliActiveIdx].device }} · 每一行标明了「必须所在的视图」「简写」与「白话含义」</p>\r
                </div>\r
                <div class="flex items-center gap-2 flex-wrap text-xs shrink-0">\r
                  <button type="button" @click="copyCliText(huaweiCliTemplates[huaweiCliActiveIdx].lines.map(x => x.cmd).join('\\n'), '整段配置脚本')"\r
                    class="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-white/15 text-slate-700 dark:text-slate-200 hover:border-indigo-400 font-semibold transition cursor-pointer">\r
                    复制整段脚本\r
                  </button>\r
                  <button type="button" @click="huaweiCliClozeMode = !huaweiCliClozeMode; huaweiCliClozeChecked = false"\r
                    :class="huaweiCliClozeMode ? 'bg-amber-500 text-slate-950 font-extrabold' : 'bg-indigo-600 text-white font-bold'"\r
                    class="px-3.5 py-1.5 rounded-xl transition cursor-pointer">\r
                    {{ huaweiCliClozeMode ? '切回逐行注释教学' : '开启考场挖空默写' }}\r
                  </button>\r
                  <button type="button" @click="jumpFromCliToLab(huaweiCliTemplates[huaweiCliActiveIdx].labId)"\r
                    class="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition cursor-pointer">\r
                    去对应 VRP 终端实操 →\r
                  </button>\r
                </div>\r
              </div>\r
\r
              <!-- 为什么必须这么配？（因果原理视角：不配/配错会发生什么事故） -->\r
              <div v-if="huaweiCliTemplates[huaweiCliActiveIdx].whyFail"\r
                class="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">\r
                <strong class="text-amber-700 dark:text-amber-300">为什么必须这么配？（不配 / 配错的后果）：</strong>\r
                <span>{{ huaweiCliTemplates[huaweiCliActiveIdx].whyFail }}</span>\r
              </div>\r
\r
              <!-- 逐行代码教学 / 挖空默写列表 -->\r
              <div class="space-y-2">\r
                <div v-for="(line, lIdx) in huaweiCliTemplates[huaweiCliActiveIdx].lines" :key="lIdx"\r
                  class="p-3 rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-white/[0.025] grid grid-cols-1 lg:grid-cols-12 gap-2.5 items-center">\r
                  <div class="lg:col-span-2">\r
                    <span class="inline-block px-2.5 py-1 rounded-md bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-emerald-300 font-mono text-xs sm:text-[13px] font-bold">\r
                      {{ line.view }}\r
                    </span>\r
                  </div>\r
\r
                  <div class="lg:col-span-5 font-mono text-[15px] sm:text-base leading-relaxed">\r
                    <template v-if="huaweiCliClozeMode && line.clozeAns">\r
                      <div class="space-y-1">\r
                        <div class="flex items-center gap-2">\r
                          <input v-model="huaweiCliClozeAnswers[huaweiCliActiveIdx + '_' + lIdx]"\r
                            type="text" autocomplete="off" spellcheck="false"\r
                            :placeholder="'默写：' + line.clozeHint"\r
                            :class="huaweiCliClozeChecked\r
                              ? (isHuaweiCliBlankCorrect(huaweiCliActiveIdx, lIdx, line.clozeAns)\r
                                ? '!border-emerald-500 !bg-emerald-500/15 !text-emerald-700 dark:!text-emerald-300 ring-1 ring-emerald-500/50'\r
                                : '!border-rose-500 !bg-rose-500/15 !text-rose-700 dark:!text-rose-300 ring-1 ring-rose-500/50')\r
                              : 'border-indigo-400/60 bg-white dark:bg-slate-900 text-slate-900 dark:text-white'"\r
                            class="flex-1 min-w-0 px-3 py-1.5 rounded-lg border font-mono text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500">\r
                          <span v-if="huaweiCliClozeChecked"\r
                            :class="isHuaweiCliBlankCorrect(huaweiCliActiveIdx, lIdx, line.clozeAns) ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300' : 'bg-rose-500/20 text-rose-700 dark:text-rose-300'"\r
                            class="px-2 py-1 rounded text-[11px] font-bold shrink-0">\r
                            {{ isHuaweiCliBlankCorrect(huaweiCliActiveIdx, lIdx, line.clozeAns) ? '✓ 正确' : '✕ 有误' }}\r
                          </span>\r
                        </div>\r
                        <div v-if="huaweiCliClozeChecked && !isHuaweiCliBlankCorrect(huaweiCliActiveIdx, lIdx, line.clozeAns)"\r
                          class="text-[11px] text-emerald-600 dark:text-emerald-400">\r
                          标准命令：<strong>{{ line.clozeAns }}</strong>\r
                        </div>\r
                      </div>\r
                    </template>\r
                    <template v-else>\r
                      <div class="flex items-start justify-between gap-2">\r
                        <div class="rk-cli-code font-bold break-all" v-html="highlightHuaweiCli(line.cmd)"></div>\r
                        <button type="button" @click="copyCliText(line.cmd, '命令')" title="复制该条命令"\r
                          class="px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-white/10 hover:bg-indigo-500/20 text-[10.5px] font-sans text-slate-600 dark:text-slate-300 shrink-0 cursor-pointer">\r
                          复制\r
                        </button>\r
                      </div>\r
                      <div v-if="line.alias" class="text-xs sm:text-[13px] text-slate-500 dark:text-slate-400 mt-1">考场简写：{{ line.alias }}</div>\r
                    </template>\r
                  </div>\r
\r
                  <div class="lg:col-span-5 text-[13px] sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">\r
                    {{ line.note }}\r
                  </div>\r
                </div>\r
              </div>\r
\r
              <div v-if="huaweiCliClozeMode" class="pt-2 flex items-center gap-2.5 flex-wrap text-xs">\r
                <button type="button" @click="checkHuaweiCliCloze"\r
                  class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold cursor-pointer">\r
                  核对默写答案\r
                </button>\r
                <button type="button" @click="resetHuaweiCliCloze"\r
                  class="px-4 py-2 rounded-xl border border-slate-300 dark:border-white/15 text-slate-700 dark:text-slate-200 font-semibold cursor-pointer">\r
                  清空重默\r
                </button>\r
              </div>\r
            </div>\r
          </div>\r
\r
          <!-- 子页 2：VRP 视图层级导航树 -->\r
          <div v-if="huaweiCliSubTab === 'views'" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">\r
            <div v-for="(vw, vIdx) in huaweiCliViews" :key="vIdx"\r
              class="rc-card p-5 space-y-3 flex flex-col justify-between">\r
              <div class="space-y-2.5">\r
                <div class="flex items-center justify-between gap-2">\r
                  <span class="px-2.5 py-1 rounded-lg bg-slate-900 text-emerald-400 font-mono text-xs font-bold">{{ vw.prompt }}</span>\r
                  <span class="text-[11px] font-mono text-slate-400">层级 {{ vIdx + 1 }}</span>\r
                </div>\r
                <h3 class="text-sm font-extrabold text-slate-900 dark:text-white">{{ vw.name }}</h3>\r
                <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{{ vw.desc }}</p>\r
                <div class="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] text-[11.5px] space-y-1">\r
                  <div class="text-indigo-700 dark:text-indigo-300"><strong>进入：</strong>{{ vw.enter }}</div>\r
                  <div class="text-slate-600 dark:text-slate-400"><strong>退出：</strong>{{ vw.exit }}</div>\r
                </div>\r
                <div class="space-y-1 pt-1">\r
                  <div class="text-[11px] font-bold text-slate-500 dark:text-slate-400">该视图高频命令：</div>\r
                  <div v-for="(c, cIdx) in vw.cmds" :key="cIdx"\r
                    class="px-2.5 py-1 rounded bg-indigo-500/8 dark:bg-white/[0.04] font-mono text-[11.5px] text-slate-800 dark:text-sky-200">\r
                    {{ c }}\r
                  </div>\r
                </div>\r
              </div>\r
            </div>\r
          </div>\r
\r
          <!-- 子页 3：12 大 display 排错命令 & 高频坑点对照 -->\r
          <div v-if="huaweiCliSubTab === 'cheatsheet'" class="space-y-4">\r
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">\r
              <div class="rc-card p-5 space-y-2.5">\r
                <h3 class="text-sm font-extrabold text-slate-900 dark:text-white">高频坑点一：什么时候用「反掩码」vs「正掩码」？</h3>\r
                <div class="space-y-1.5 text-xs leading-relaxed">\r
                  <div class="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-200">\r
                    <strong>必须用反掩码（Wildcard = 255.255.255.255 - 正掩码）：</strong><br>\r
                    1. OSPF 宣告：<code>network 192.168.10.0 0.0.0.255</code><br>\r
                    2. ACL 规则：<code>rule 5 permit source 192.168.10.0 0.0.0.255</code>\r
                  </div>\r
                  <div class="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-900 dark:text-emerald-200">\r
                    <strong>必须用正掩码（或 /前缀长度）：</strong><br>\r
                    1. 接口 IP / 静态路由 / BGP network / OSPF 路由汇总 <code>abr-summary</code> / DHCP 地址池 <code>network ... mask ...</code>\r
                  </div>\r
                </div>\r
              </div>\r
\r
              <div class="rc-card p-5 space-y-2.5">\r
                <h3 class="text-sm font-extrabold text-slate-900 dark:text-white">高频坑点二：Access / Trunk / Hybrid 端口差异</h3>\r
                <div class="space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-200">\r
                  <div class="p-2 rounded-lg bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08]">\r
                    <strong>Access（接 PC）：</strong>只属 1 个 VLAN；收无标签帧打 PVID，发帧剥离标签。\r
                  </div>\r
                  <div class="p-2 rounded-lg bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08]">\r
                    <strong>Trunk（交换机互联）：</strong>允许多个 VLAN 带标签通过；仅等于 PVID（默认 VLAN 1）的帧剥标签发送。\r
                  </div>\r
                  <div class="p-2 rounded-lg bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08]">\r
                    <strong>Hybrid（华为默认模式）：</strong>既能接 PC 也能连交换机，可手工指定哪些 VLAN 带标签（tagged）、哪些剥标签（untagged）。\r
                  </div>\r
                </div>\r
              </div>\r
            </div>\r
\r
            <div class="rc-card p-5 space-y-3">\r
              <h3 class="text-sm font-extrabold text-slate-900 dark:text-white">软考下午排错 12 大黄金 display 命令速查表</h3>\r
              <div class="overflow-x-auto">\r
                <table class="w-full text-left border-collapse text-xs">\r
                  <thead>\r
                    <tr class="border-b border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400">\r
                      <th class="py-2 pr-3">完整命令</th>\r
                      <th class="py-2 pr-3">考场简写</th>\r
                      <th class="py-2 pr-3">排查用途</th>\r
                      <th class="py-2">输出重点盯防字段</th>\r
                    </tr>\r
                  </thead>\r
                  <tbody class="divide-y divide-slate-200/70 dark:divide-white/[0.06]">\r
                    <tr v-for="(dc, dIdx) in huaweiCliDisplayCmds" :key="dIdx">\r
                      <td class="py-2.5 pr-3 font-mono font-bold text-indigo-700 dark:text-sky-300 whitespace-nowrap">{{ dc.cmd }}</td>\r
                      <td class="py-2.5 pr-3 font-mono text-emerald-700 dark:text-emerald-300 whitespace-nowrap">{{ dc.alias }}</td>\r
                      <td class="py-2.5 pr-3 text-slate-700 dark:text-slate-200">{{ dc.scene }}</td>\r
                      <td class="py-2.5 text-slate-600 dark:text-slate-300">{{ dc.focus }}</td>\r
                    </tr>\r
                  </tbody>\r
                </table>\r
              </div>\r
            </div>\r
          </div>\r
        </div>\r
\r
        <!-- 1.7 软考网络工程师下午案例分析 (左侧题单 + 右侧 Word 试卷流) -->\r
        <div v-if="currentTab === 'case'" class="relative">\r
          <!-- 平板与PC悬浮恢复题单侧边栏按钮 (折叠时显示) -->\r
          <button v-if="!isCaseSidebarOpen" @click="toggleCaseSidebar"\r
            class="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-xl rc-card text-xs font-bold text-slate-700 dark:text-zinc-200 hover:text-indigo-600 dark:hover:text-indigo-400 fixed left-5 top-24 z-30 shadow-lg cursor-pointer transition border border-slate-200 dark:border-white/10">\r
            <svg class="w-4 h-4 text-indigo-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>\r
            <span>展开案例题单</span>\r
          </button>\r
\r
          <!-- 手机端悬浮「案例题单」抽屉按钮 (单手一键滑出，选完即收) -->\r
          <button v-show="!isMobileKeyboardOpen" @click="isCaseMobileDrawerOpen = true"\r
            class="lg:hidden fixed right-4 bottom-[calc(4.6rem+env(safe-area-inset-bottom,0px))] z-30 flex items-center gap-1.5 px-3 py-2 rounded-full bg-amber-600/90 text-white font-bold text-xs shadow-lg backdrop-blur-md border border-white/20 active:scale-95 transition cursor-pointer">\r
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>\r
            <span>案例题单 ({{ cases.length }})</span>\r
          </button>\r
\r
          <!-- 手机端半透明毛玻璃抽屉（自适应柔纸浅色与深色双主题） -->\r
          <div v-if="isCaseMobileDrawerOpen" @click="isCaseMobileDrawerOpen = false"\r
            class="lg:hidden fixed inset-0 z-50 bg-slate-950/60 dark:bg-black/75 backdrop-blur-xs transition-opacity animate-fade-in"></div>\r
\r
          <aside v-if="isCaseMobileDrawerOpen"\r
            class="lg:hidden fixed inset-y-0 left-0 z-50 w-[85vw] max-w-[340px] glass-overlay shadow-2xl p-4 flex flex-col pt-[calc(1rem+env(safe-area-inset-top,0px))] pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] animate-slide-right">\r
            <div class="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10 shrink-0">\r
              <div>\r
                <h2 class="text-sm font-bold text-slate-900 dark:text-zinc-100">下午案例真题库</h2>\r
                <p class="text-xs text-slate-500 dark:text-zinc-400">共 {{ cases.length }} 套 · 点击即刻作答</p>\r
              </div>\r
              <button @click="isCaseMobileDrawerOpen = false" class="p-1.5 text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white rounded-lg text-sm cursor-pointer">✕</button>\r
            </div>\r
\r
            <!-- 手机端快捷模考与 VRP 实操入口（对齐 PC 端左侧边栏功能） -->\r
            <div class="grid grid-cols-2 gap-2 mt-3 shrink-0">\r
              <button type="button" @click="openAfternoonPaperLobby(selectedCaseYear); isCaseMobileDrawerOpen = false"\r
                class="text-xs px-2.5 py-2 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 active:scale-95 font-bold cursor-pointer text-center">\r
                整套75分模考\r
              </button>\r
              <button type="button" @click="currentTab = 'lab'; isCaseMobileDrawerOpen = false"\r
                class="text-xs px-2.5 py-2 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 active:scale-95 font-semibold cursor-pointer text-center">\r
                VRP实操\r
              </button>\r
            </div>\r
\r
            <!-- 按考期年份快速筛选 -->\r
            <div class="flex items-center gap-1 flex-wrap text-xs my-3 shrink-0">\r
              <button @click="selectedCaseYear = ''"\r
                :class="selectedCaseYear === '' ? 'bg-amber-600 text-white font-bold' : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400'"\r
                class="px-2 py-0.5 rounded-md whitespace-nowrap cursor-pointer">全部</button>\r
              <button v-for="yr in caseYears" :key="yr"\r
                @click="selectedCaseYear = yr"\r
                :class="selectedCaseYear === yr ? 'bg-amber-600 text-white font-bold' : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400'"\r
                class="px-2 py-0.5 rounded-md whitespace-nowrap cursor-pointer">{{ yr }}</button>\r
            </div>\r
\r
            <!-- 移动端题单滚动列表 -->\r
            <div class="space-y-1.5 overflow-y-auto pr-1 flex-1">\r
              <div v-for="c in filteredCases" :key="c.id"\r
                @click="selectCase(c.id); isCaseMobileDrawerOpen = false; scrollToTop()"\r
                :class="activeCaseId === c.id ? 'bg-amber-50 dark:bg-amber-950/60 border-l-4 border-amber-500 text-amber-900 dark:text-amber-100 font-semibold' : 'border-l-4 border-transparent text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800/60'"\r
                class="p-2.5 rounded-r-xl text-xs transition cursor-pointer space-y-1">\r
                <div class="flex items-center justify-between text-xs">\r
                  <span class="font-mono text-amber-600 dark:text-amber-400 font-bold">{{ c.year }} · 试题{{ c.paper_number }}</span>\r
                  <span class="font-mono text-slate-400 dark:text-zinc-500">{{ c.total_score }}分</span>\r
                </div>\r
                <div class="text-xs leading-snug line-clamp-2">{{ c.title }}</div>\r
              </div>\r
            </div>\r
          </aside>\r
\r
          <div class="flex flex-col lg:flex-row gap-3 lg:gap-2 items-start">\r
            <!-- 左侧固定题单目录（PC/平板端：支持右侧分割线自由拖拽调宽，sticky top-20 + 视口满高独立滚动 + 一键折叠；手机端进抽屉） -->\r
            <aside v-if="isCaseSidebarOpen"\r
              :style="{ width: caseLeftWidth + 'px' }"\r
              class="hidden lg:flex shrink-0 rc-card p-4 space-y-3 lg:sticky lg:top-20 h-auto lg:h-[calc(100dvh-9.5rem)] flex-col overflow-hidden">\r
              <div class="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200/80 dark:border-white/[0.08] shrink-0">\r
                <div class="flex items-center gap-2 min-w-0">\r
                  <h2 class="text-sm font-bold text-slate-900 dark:text-zinc-100 truncate">下午案例题库</h2>\r
                  <span class="text-[11px] font-mono px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-white/[0.06] text-slate-500 dark:text-zinc-400 shrink-0">{{ cases.length }}套</span>\r
                </div>\r
                <button @click="toggleCaseSidebar" class="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] rounded-lg text-xs cursor-pointer transition shrink-0" title="收起左侧题单，开启专注全屏答题">\r
                  <lucide-icon name="x" class="w-4 h-4"></lucide-icon>\r
                </button>\r
              </div>\r
\r
              <!-- 单行考期年份下拉筛选，释放纵向题单空间 -->\r
              <div class="shrink-0">\r
                <select v-model="selectedCaseYear" aria-label="按考期筛选案例"\r
                  class="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.04] text-xs font-medium text-slate-700 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 cursor-pointer">\r
                  <option value="">全部考期真题（{{ cases.length }} 套）</option>\r
                  <option v-for="yr in caseYears" :key="yr" :value="yr">{{ yr }}</option>\r
                </select>\r
              </div>\r
\r
              <!-- 紧凑滚动题单 -->\r
              <div class="space-y-1.5 overflow-y-auto pr-1 flex-1 min-h-0">\r
                <div v-for="c in filteredCases" :key="c.id"\r
                  v-memo="[activeCaseId === c.id]"\r
                  @click="selectCase(c.id)"\r
                  :class="activeCaseId === c.id ? 'bg-indigo-600/12 border-indigo-500 text-indigo-700 dark:text-indigo-200 font-semibold' : 'border-transparent text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-white/[0.04]'"\r
                  class="p-2.5 rounded-xl border-l-4 transition cursor-pointer space-y-1">\r
                  <div class="flex items-center justify-between text-xs">\r
                    <span class="font-mono text-amber-600 dark:text-amber-400 font-bold">{{ c.year }} · 试题{{ c.paper_number }}</span>\r
                    <span class="font-mono text-slate-400 dark:text-zinc-500">{{ c.total_score }}分</span>\r
                  </div>\r
                  <div class="text-xs leading-snug line-clamp-2">{{ c.title }}</div>\r
                </div>\r
              </div>\r
\r
              <!-- 底部快捷双入口 -->\r
              <div class="pt-2.5 border-t border-slate-200/80 dark:border-white/[0.08] grid grid-cols-2 gap-2 shrink-0">\r
                <button @click="openAfternoonPaperLobby(selectedCaseYear)"\r
                  class="px-2 py-1.5 rounded-xl bg-amber-500/12 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 text-[11.5px] font-semibold cursor-pointer transition text-center whitespace-nowrap"\r
                  title="按考期整套 4 题 75 分限时模考">\r
                  整套75分模考\r
                </button>\r
                <button @click="currentTab = 'lab'"\r
                  class="px-2 py-1.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/20 text-[11.5px] font-semibold cursor-pointer transition text-center whitespace-nowrap">\r
                  VRP 实操\r
                </button>\r
              </div>\r
            </aside>\r
\r
            <!-- 下午案例左栏自由拖拽分割线 (双击复位) -->\r
            <div v-if="isCaseSidebarOpen"\r
              @pointerdown="startSplitResize('caseLeft', $event)"\r
              @dblclick="resetSplitWidth('caseLeft')"\r
              title="左右拖动调整题单宽度 · 双击还原默认"\r
              class="hidden lg:flex w-2.5 self-stretch items-center justify-center cursor-col-resize group select-none shrink-0 touch-none">\r
              <div class="w-1 h-16 rounded-full bg-slate-300/60 dark:bg-white/10 group-hover:bg-amber-500 group-hover:h-28 transition-all"></div>\r
            </div>\r
\r
          <!-- 右侧 Word 试卷流工作台（支持自由拉伸大小，手机端紧凑留白） -->\r
          <div v-if="activeCase" v-resizable="'case-workbench'" class="flex-1 w-full min-w-0 rc-card p-4 sm:p-8 lg:p-10 space-y-6 sm:space-y-8">\r
\r
            <!-- Word 风格试卷抬头（标题全宽独占，工具栏独立成行不挤压标题） -->\r
            <div class="pb-5 border-b border-slate-200 dark:border-white/[0.08] space-y-3">\r
              <div class="space-y-2">\r
                <div class="flex items-center gap-2 flex-wrap text-xs">\r
                  <span class="px-2.5 py-0.5 rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-300 font-bold border border-amber-500/30">\r
                    {{ activeCase.year }} · 试题{{ activeCase.paper_number }}\r
                  </span>\r
                  <span class="px-2.5 py-0.5 rounded-md bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300">\r
                    {{ activeCase.category }}\r
                  </span>\r
                  <span class="font-mono text-slate-400 dark:text-zinc-500">\r
                    满分 {{ activeCase.total_score }} 分 / 及格 {{ Math.round(activeCase.total_score * 0.6) }} 分\r
                  </span>\r
                </div>\r
                <h1 class="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug tracking-tight">\r
                  {{ activeCase.title }}\r
                </h1>\r
              </div>\r
              <div class="flex items-center justify-between gap-2 flex-wrap pt-1">\r
                <div class="flex items-center gap-2 flex-wrap">\r
                  <button @click="callCaseAI('topo')" :disabled="isCaseAILoading"\r
                    class="px-3 py-1.5 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/18 text-indigo-600 dark:text-indigo-300 border border-indigo-500/20 text-xs font-semibold flex items-center gap-1.5 transition shrink-0 cursor-pointer">\r
                    <lucide-icon name="map" class="w-3.5 h-3.5"></lucide-icon>\r
                    <span>AI 拓扑解构</span>\r
                  </button>\r
                  <button @click="callCaseAI('cli')" :disabled="isCaseAILoading"\r
                    class="px-3 py-1.5 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/18 text-indigo-600 dark:text-indigo-300 border border-indigo-500/20 text-xs font-semibold flex items-center gap-1.5 transition shrink-0 cursor-pointer">\r
                    <lucide-icon name="terminal" class="w-3.5 h-3.5"></lucide-icon>\r
                    <span>华为 CLI 答疑</span>\r
                  </button>\r
                </div>\r
                <div class="flex items-center gap-2 flex-wrap">\r
                  <!-- 下午考场 120 分钟限时倒计时器 -->\r
                  <div class="flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-xs font-mono"\r
                    :class="caseExamSeconds < 900 ? 'bg-rose-500/15 border-rose-500/40 text-rose-500 animate-pulse' : 'bg-slate-50 dark:bg-white/[0.04] border-slate-200 dark:border-white/10 text-slate-700 dark:text-zinc-200'">\r
                    <span class="inline-flex items-center gap-1"><lucide-icon name="timer" class="w-3.5 h-3.5"></lucide-icon> {{ formatExamTime(caseExamSeconds) }}</span>\r
                    <button @click="toggleCaseTimer" class="px-2 py-0.5 rounded-lg bg-slate-800 dark:bg-indigo-600 text-white text-[11px] font-sans font-semibold cursor-pointer">\r
                      {{ isCaseTimerRunning ? '暂停' : '计时' }}\r
                    </button>\r
                    <button v-if="caseExamSeconds < 7200" @click="resetCaseTimer" class="text-slate-400 hover:text-rose-500 cursor-pointer" title="重置120分钟">↺</button>\r
                  </div>\r
                  <button @click="toggleCaseSidebar" class="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/[0.06] text-xs text-slate-600 dark:text-zinc-300 font-medium cursor-pointer transition">\r
                    <lucide-icon name="panel-left" class="w-3.5 h-3.5"></lucide-icon>\r
                    <span>{{ isCaseSidebarOpen ? '专注答题' : '展开题单' }}</span>\r
                  </button>\r
                  <button @click="resetCaseAnswers" class="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 hover:bg-rose-500/10 hover:border-rose-300 hover:text-rose-600 text-slate-600 dark:text-zinc-300 text-xs font-medium transition shrink-0 cursor-pointer">\r
                    清空重练\r
                  </button>\r
                </div>\r
              </div>\r
            </div>\r
\r
            <!-- 下午案例 AI 辅助导师分析面版（全站统一组件） -->\r
            <ai-assistant-panel\r
 :title="caseAIPromptType ==='cli'?'华为 VRP 命令行填空精讲': (caseAIPromptType ==='topo'?'案例网络拓扑与背景架构深度解构':'架构师案例深度答疑')":result="caseAIResult":loading="isCaseAILoading":history-count="caseAIChatHistory.length"v-model="caseCustomQuestion"placeholder="针对本案例追问 AI（如：为什么这题的 OSPF 不能配在 Area 0？华为该配置命令有什么坑？）"submit-text="追问案例":render-fn="renderMarkdown"@stop="stopCaseAI"@clear="clearAIConversation('case', activeCase && activeCase.id)"@submit="callCaseAI('custom', caseCustomQuestion)">\r
            </ai-assistant-panel>\r
\r
            <!-- 一、试题背景与拓扑说明（全宽铺满，不再左缩留白） -->\r
            <section class="space-y-4">\r
              <h2 class="text-base font-bold text-slate-900 dark:text-zinc-100 pl-3 border-l-4 border-indigo-500">\r
                一、试题背景与网络拓扑\r
              </h2>\r
              <div class="kb-prose dark:prose-invert !max-w-none w-full !p-0 leading-8 text-slate-700 dark:text-zinc-300"\r
                v-html="renderMarkdown(activeCase.background)">\r
              </div>\r
\r
              <div v-if="activeCase.topology_text" class="pt-2 w-full">\r
                <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">逻辑拓扑结构参考：</div>\r
                <pre class="obsidian-surface !rounded-2xl text-emerald-300 p-4 font-mono text-xs overflow-x-auto leading-relaxed select-all w-full">{{ activeCase.topology_text }}</pre>\r
              </div>\r
            </section>\r
\r
            <!-- 吸顶可折叠题干/拓扑速查条 -->\r
            <div :class="isZenMode ? 'top-2' : 'top-16 md:top-20'"\r
              class="sticky z-20 px-3.5 py-2 rounded-xl bg-slate-50/95 dark:bg-zinc-900/95 backdrop-blur-md border border-slate-200/85 dark:border-white/10 text-slate-700 dark:text-slate-200 shadow-sm">\r
              <div class="flex items-center justify-between gap-2">\r
                <button @click="showStickyCaseStem = !showStickyCaseStem" class="flex-1 flex items-center gap-2 text-left text-xs font-bold cursor-pointer">\r
                  <span><lucide-icon name="pin" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon></span>\r
                  <span class="truncate">{{ showStickyCaseStem ? '收起试题背景与拓扑参数' : '吸顶速查：展开题干背景 / 拓扑图' }}</span>\r
                  <span class="text-indigo-600 dark:text-indigo-300 shrink-0">{{ showStickyCaseStem ? '▴' : '▾' }}</span>\r
                </button>\r
              </div>\r
              <div v-if="showStickyCaseStem" class="mt-2.5 pt-2.5 border-t border-slate-200 dark:border-white/10 max-h-[50vh] overflow-y-auto space-y-3 text-xs">\r
                <div class="kb-prose dark:prose-invert !max-w-none !p-0 !text-[0.84rem] leading-relaxed" v-html="renderMarkdown(activeCase.background)"></div>\r
                <pre v-if="activeCase.topology_text" class="obsidian-surface text-emerald-400 p-3 rounded-lg font-mono text-xs overflow-x-auto border border-slate-800 dark:border-white/10 leading-relaxed">{{ activeCase.topology_text }}</pre>\r
              </div>\r
            </div>\r
\r
            <!-- 二、分小题作答区（按 Word 试卷顺序自然分段） -->\r
            <section class="space-y-8 pt-2">\r
              <div v-for="subQ in (activeCase.questions || [])" :key="subQ.sub_index"\r
                class="pt-6 border-t border-slate-200 dark:border-white/[0.08] space-y-4">\r
                <div class="flex items-center justify-between flex-wrap gap-2">\r
                  <h3 class="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">\r
                    <span class="px-2.5 py-0.5 rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 text-xs font-bold">\r
                      问题 {{ subQ.sub_index }}\r
                    </span>\r
                    <span>{{ subQ.title }}</span>\r
                  </h3>\r
                  <div class="flex items-center gap-2 flex-wrap">\r
                    <span v-if="subQChecked[subQ.sub_index] && subQCheckResults[subQ.sub_index]"\r
                      class="px-2 py-0.5 rounded-md text-xs font-mono font-bold"\r
                      :class="subQCheckResults[subQ.sub_index].earned_score === subQCheckResults[subQ.sub_index].total_score ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'">\r
                      得分 {{ subQCheckResults[subQ.sub_index].earned_score }}/{{ subQCheckResults[subQ.sub_index].total_score }}\r
                    </span>\r
                    <button v-if="subQChecked[subQ.sub_index]" @click="toggleSubQCheck(subQ.sub_index, true)"\r
                      :disabled="subQChecking[subQ.sub_index]"\r
                      class="px-2.5 py-1 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 border border-indigo-500/30 text-xs font-bold transition cursor-pointer disabled:opacity-50">\r
                      {{ subQChecking[subQ.sub_index] ? '核对中...' : '↻ 重新核对' }}\r
                    </button>\r
                    <button @click="toggleSubQCheck(subQ.sub_index)"\r
                      :disabled="subQChecking[subQ.sub_index]"\r
                      class="px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 text-xs font-bold transition cursor-pointer disabled:opacity-50">\r
                      {{ subQChecking[subQ.sub_index] ? '判分中...' : (subQChecked[subQ.sub_index] ? '收起核对' : '✓ 核对本小题') }}\r
                    </button>\r
                    <span class="text-xs font-mono text-slate-400 dark:text-zinc-500">\r
                      本小题共 {{ subQ.blanks ? subQ.blanks.reduce((sum, b) => sum + b.score, 0) : 0 }} 分\r
                    </span>\r
                  </div>\r
                </div>\r
\r
                <!-- 题干与配置代码 -->\r
                <pre v-if="subQ.question" class="text-[14px] text-slate-800 dark:text-zinc-200 leading-7 font-mono whitespace-pre-wrap bg-slate-50 dark:bg-white/[0.03] p-5 rounded-xl border border-slate-200/80 dark:border-white/[0.08] select-all">{{ subQ.question }}</pre>\r
\r
                <!-- 填空答题区 -->\r
                <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">\r
                  <div v-for="b in (subQ.blanks || [])" :key="b.index"\r
                    class="p-3.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/50 dark:bg-white/[0.02] space-y-2">\r
                    <div class="flex items-center justify-between text-xs">\r
                      <label class="font-bold text-slate-800 dark:text-zinc-200">\r
                        空 ({{ b.index }}) <span v-if="b.prompt" class="font-normal text-slate-500 dark:text-zinc-400">· {{ b.prompt }}</span>\r
                      </label>\r
                      <span class="text-xs font-mono text-slate-400 shrink-0 ml-2">{{ b.score }}分</span>\r
                    </div>\r
                    <input v-model="caseAnswers['q' + subQ.sub_index + '_b' + b.index]"\r
                      type="text"\r
                      autocomplete="off"\r
                      autocapitalize="none"\r
                      autocorrect="off"\r
                      spellcheck="false"\r
                      :placeholder="'输入空 (' + b.index + ') 答案...'"\r
                      class="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-950 border border-slate-300 dark:border-white/10 rounded-lg font-mono text-sm text-slate-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition">\r
                    <div v-if="subQChecked[subQ.sub_index]" class="p-2.5 rounded-lg text-xs space-y-1.5 border"\r
                      :class="isSubQBlankCorrect(subQ.sub_index, b) ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300' : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'">\r
                      <div class="font-bold flex items-center justify-between gap-2">\r
                        <span>{{ isSubQBlankCorrect(subQ.sub_index, b) ?'匹配正确（与正式交卷同源判分）':'参考答案：'+ (b.answers || []).join('或') }}</span>\r
                        <span class="font-mono shrink-0">{{ isSubQBlankCorrect(subQ.sub_index, b) ? '+' + b.score : '0' }}/{{ b.score }}分</span>\r
                      </div>\r
                      <div v-if="b.explanation" class="opacity-90 leading-relaxed">{{ b.explanation }}</div>\r
                      <!-- P2: 中文主观简答题支持按采分点 AI / 离线部分给分 -->\r
                      <div v-if="isChineseEssayBlank(b.answers)" class="pt-1.5 border-t border-current/15 space-y-2">\r
                        <div class="flex items-center justify-between gap-2 flex-wrap">\r
                          <span class="text-xs opacity-80">中文简答题支持语义等价与按点给分：</span>\r
                          <button @click="gradeCaseEssayBlank(activeCase.id, subQ.sub_index, b.index, caseAnswers['q' + subQ.sub_index + '_b' + b.index], b.answers, b.score)"\r
                            :disabled="essayGrading['q' + subQ.sub_index + '_b' + b.index]"\r
                            class="px-2.5 py-1 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition cursor-pointer disabled:opacity-50">\r
                            {{ essayGrading['q'+ subQ.sub_index +'_b'+ b.index] ?'AI 阅卷中...':'AI 采分点阅卷（支持部分得分）'}}\r
                          </button>\r
                        </div>\r
                        <div v-if="essayGradeResults['q' + subQ.sub_index + '_b' + b.index]"\r
                          class="p-2.5 rounded-lg bg-white/85 dark:bg-zinc-950/75 border border-indigo-500/30 text-slate-800 dark:text-zinc-200 space-y-1.5">\r
                          <div class="flex items-center justify-between gap-2 font-bold">\r
                            <span class="text-indigo-600 dark:text-indigo-300">\r
                              <lucide-icon name="medal" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 采分点评分：{{ essayGradeResults['q' + subQ.sub_index + '_b' + b.index].score }} / {{ essayGradeResults['q' + subQ.sub_index + '_b' + b.index].max_score }} 分\r
                            </span>\r
                            <span class="text-xs font-normal text-slate-400">{{ essayGradeResults['q' + subQ.sub_index + '_b' + b.index].engine }}</span>\r
                          </div>\r
                          <div v-if="essayGradeResults['q' + subQ.sub_index + '_b' + b.index].matched_points && essayGradeResults['q' + subQ.sub_index + '_b' + b.index].matched_points.length" class="text-xs text-emerald-700 dark:text-emerald-400">\r
                            <strong><lucide-icon name="check-circle-2" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 命中采分点：</strong>{{ essayGradeResults['q' + subQ.sub_index + '_b' + b.index].matched_points.join('；') }}\r
                          </div>\r
                          <div v-if="essayGradeResults['q' + subQ.sub_index + '_b' + b.index].missed_points && essayGradeResults['q' + subQ.sub_index + '_b' + b.index].missed_points.length" class="text-xs text-amber-700 dark:text-amber-400">\r
                            <strong><lucide-icon name="alert-triangle" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 遗漏采分词：</strong>{{ essayGradeResults['q' + subQ.sub_index + '_b' + b.index].missed_points.join('；') }}\r
                          </div>\r
                          <div class="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">\r
                            <strong><lucide-icon name="message-square" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 阅卷点评：</strong>{{ essayGradeResults['q' + subQ.sub_index + '_b' + b.index].feedback }}\r
                          </div>\r
                        </div>\r
                      </div>\r
                    </div>\r
                  </div>\r
                </div>\r
\r
                <!-- P3: 本问整体破题思路与答题策略（核对本小题或提交试卷后展开，绝不剧透） -->\r
                <div v-if="(subQChecked[subQ.sub_index] || caseResult) && subQ.explanation"\r
                  class="p-4 rounded-xl bg-indigo-50/80 dark:bg-indigo-950/35 border border-indigo-200/80 dark:border-indigo-500/30 text-sm text-slate-700 dark:text-zinc-200 leading-7 space-y-1">\r
                  <div class="text-xs font-bold text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">\r
                    <span><lucide-icon name="compass" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon></span> 本问破题思路与答题策略\r
                  </div>\r
                  <div class="whitespace-pre-line">{{ subQ.explanation }}</div>\r
                </div>\r
              </div>\r
            </section>\r
\r
            <!-- 提交按钮栏 -->\r
            <div class="pt-6 border-t border-slate-200 dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">\r
              <p class="text-xs text-slate-500 dark:text-zinc-400">\r
                支持华为 CLI 缩写容错与中文简答题关键词语义判分，答错的空位会自动沉淀进错题本。\r
              </p>\r
              <button @click="submitCase" :disabled="isSubmittingCase"\r
                class="px-7 py-3 bg-gradient-to-r from-indigo-500 to-blue-500 hover:from-indigo-400 hover:to-blue-400 disabled:opacity-50 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-500/25 transition shrink-0 cursor-pointer">\r
                {{ isSubmittingCase ? '机考评分中...' : '提交试卷自动评分 →' }}\r
              </button>\r
            </div>\r
\r
            <!-- 评分诊断报告（提交后展开） -->\r
            <div v-if="caseResult" class="pt-6 border-t border-slate-200 dark:border-white/[0.08] space-y-5">\r
              <div class="p-5 rounded-xl flex items-center justify-between gap-4 border"\r
                :class="caseResult.pass_rate >= 60 ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300' : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'">\r
                <div class="space-y-1">\r
                  <div class="text-lg font-bold">\r
                    本次得分：{{ caseResult.earned_score }} / {{ caseResult.total_score }} 分（{{ Math.round(caseResult.pass_rate) }}%）\r
                  </div>\r
                  <p class="text-xs opacity-90">{{ caseResult.overall_analysis }}</p>\r
                </div>\r
              </div>\r
\r
              <div class="space-y-3">\r
                <div v-for="br in (caseResult.blank_details || [])" :key="br.blank_key"\r
                  class="p-4 rounded-xl border text-sm space-y-2.5"\r
                  :class="br.is_correct ? 'bg-emerald-500/5 border-emerald-500/25' : 'bg-rose-500/5 border-rose-500/25'">\r
                  <div class="font-bold flex items-center justify-between">\r
                    <span :class="br.is_correct ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'">\r
                      {{ br.is_correct ? '✓' : '✕' }} 空 ({{ br.blank_index }})：{{ br.score }} / {{ br.max_score }} 分\r
                    </span>\r
                  </div>\r
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono text-xs">\r
                    <div class="p-2 rounded bg-slate-100 dark:bg-white/[0.04]">\r
                      <span class="text-slate-400">你的作答：</span>\r
                      <span :class="br.is_correct ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'" class="font-bold">{{ br.user_answer || '(未填)' }}</span>\r
                    </div>\r
                    <div class="p-2 rounded bg-slate-100 dark:bg-white/[0.04]">\r
                      <span class="text-slate-400">参考答案：</span>\r
                      <span class="text-indigo-600 dark:text-indigo-400 font-bold">{{ br.standard_ans ? br.standard_ans.join(' 或 ') : '' }}</span>\r
                    </div>\r
                  </div>\r
                  <div class="text-sm text-slate-700 dark:text-zinc-200 leading-7 pt-1">\r
                    <strong>【解析】：</strong>{{ br.explanation }}\r
                  </div>\r
                  <div v-if="isChineseEssayBlank(br.standard_ans)" class="pt-2 border-t border-slate-200/70 dark:border-white/[0.08] space-y-2">\r
                    <div class="flex items-center justify-between gap-2 flex-wrap">\r
                      <span class="text-xs text-slate-500 dark:text-zinc-400">主观中文简答可申请采分点细评（语义等价给部分分）：</span>\r
                      <button @click="gradeCaseEssayBlank(activeCase.id, getSubIndexFromBlankKey(br.blank_key), br.blank_index, br.user_answer, br.standard_ans, br.max_score)"\r
                        :disabled="essayGrading[br.blank_key]"\r
                        class="px-2.5 py-1 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition cursor-pointer disabled:opacity-50">\r
                        {{ essayGrading[br.blank_key] ?'AI 阅卷中...':'AI 采分点阅卷（部分给分）'}}\r
                      </button>\r
                    </div>\r
                    <div v-if="essayGradeResults[br.blank_key]"\r
                      class="p-2.5 rounded-lg bg-white dark:bg-zinc-950/80 border border-indigo-500/30 text-slate-800 dark:text-zinc-200 space-y-1.5">\r
                      <div class="flex items-center justify-between gap-2 font-bold">\r
                        <span class="text-indigo-600 dark:text-indigo-300">\r
                          <lucide-icon name="medal" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 采分点评分：{{ essayGradeResults[br.blank_key].score }} / {{ essayGradeResults[br.blank_key].max_score }} 分\r
                        </span>\r
                        <span class="text-xs font-normal text-slate-400">{{ essayGradeResults[br.blank_key].engine }}</span>\r
                      </div>\r
                      <div v-if="essayGradeResults[br.blank_key].matched_points && essayGradeResults[br.blank_key].matched_points.length" class="text-xs text-emerald-700 dark:text-emerald-400">\r
                        <strong><lucide-icon name="check-circle-2" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 命中采分点：</strong>{{ essayGradeResults[br.blank_key].matched_points.join('；') }}\r
                      </div>\r
                      <div v-if="essayGradeResults[br.blank_key].missed_points && essayGradeResults[br.blank_key].missed_points.length" class="text-xs text-amber-700 dark:text-amber-400">\r
                        <strong><lucide-icon name="alert-triangle" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 遗漏采分词：</strong>{{ essayGradeResults[br.blank_key].missed_points.join('；') }}\r
                      </div>\r
                      <div class="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">\r
                        <strong><lucide-icon name="message-square" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 阅卷点评：</strong>{{ essayGradeResults[br.blank_key].feedback }}\r
                      </div>\r
                    </div>\r
                  </div>\r
                </div>\r
              </div>\r
            </div>\r
\r
          </div>\r
        </div>\r
      </div>\r
\r
        <!-- 2. 题库刷题（Aurora Bento 极简居中试卷流 · 统一单行顶栏 + 可选答题卡） -->\r
        <div v-if="currentTab === 'practice'"\r
          :class="showPracticeSheetSidebar ? 'max-w-[1220px]' : 'max-w-[920px]'"\r
          class="mx-auto space-y-5 pb-20 md:pb-6 transition-all duration-200">\r
\r
          <!-- 错题本重练专属横幅（仅在错题重练模式下出现） -->\r
          <div v-if="practiceMode !== 'normal'"\r
            class="glass-card !rounded-2xl px-4 py-3 border-l-[3px] border-l-rose-500 flex items-center justify-between flex-wrap gap-3">\r
            <div class="text-xs sm:text-sm min-w-0">\r
              <div class="font-semibold text-rose-700 dark:text-rose-300">\r
                {{ practiceMode === 'wrong_stubborn' ? '顽固错题攻坚模式（仅错 ≥ 3 次）' : '错题本重练模式（连续做对 2 次自动移出）' }}\r
              </div>\r
              <div class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">\r
                共 {{ questions.length }} 道待消灭错题 · 每次答对累加连对进度，不覆盖正常章节断点\r
              </div>\r
            </div>\r
            <div class="flex items-center gap-2 shrink-0">\r
              <button type="button" @click="startWrongPractice(practiceMode === 'wrong_stubborn' ? 'wrong' : 'wrong_stubborn')"\r
                class="btn-secondary h-8 px-3 rounded-xl text-xs font-semibold cursor-pointer">\r
                {{ practiceMode === 'wrong_stubborn' ? '切换全部错题' : '仅练顽固错题' }}\r
              </button>\r
              <button type="button" @click="exitWrongPractice()"\r
                class="h-8 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold transition cursor-pointer">\r
                退出重练\r
              </button>\r
            </div>\r
          </div>\r
\r
          <!-- 统一单行毛玻璃顶栏（1:1 对齐截图 2 · 筛选/背题/专注全部收拢进“筛选”折叠条） -->\r
          <div class="glass-card !rounded-2xl p-3.5 sm:p-4 space-y-3">\r
            <div class="flex flex-wrap items-center justify-between gap-3">\r
              <div class="flex flex-wrap items-center gap-2.5">\r
                <div class="inline-flex flex-wrap items-center p-1 rounded-xl bg-slate-200/65 dark:bg-slate-800/80 border border-slate-300/40 dark:border-white/[0.06]">\r
                  <button type="button" @click="practiceMode = 'normal'"\r
                    class="px-3 py-1 rounded-lg text-[12.5px] font-semibold bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-sm transition-all cursor-pointer whitespace-nowrap">\r
                    章节刷题\r
                  </button>\r
                  <button type="button" @click="currentTab = 'review'"\r
                    class="px-3 py-1 rounded-lg text-[12.5px] font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all cursor-pointer whitespace-nowrap">\r
                    错题复盘 (SRS)\r
                  </button>\r
                  <button type="button" @click="currentTab = 'case'"\r
                    class="px-3 py-1 rounded-lg text-[12.5px] font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all cursor-pointer whitespace-nowrap">\r
                    下午案例\r
                  </button>\r
                  <button type="button" @click="currentTab = 'exam'"\r
                    class="px-3 py-1 rounded-lg text-[12.5px] font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all cursor-pointer whitespace-nowrap">\r
                    全真模考\r
                  </button>\r
                </div>\r
                <span class="px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 font-mono text-[12px] font-semibold tabular-nums">\r
                  已答 {{ answeredQuestionCount }} / {{ questions.length }}\r
                </span>\r
              </div>\r
\r
              <div class="flex items-center gap-2">\r
                <button type="button" @click="showPracticePrefs = !showPracticePrefs"\r
                  :class="showPracticePrefs || selectedDomain || selectedDifficulty || isReciteMode ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-700 dark:text-indigo-300 font-semibold' : 'btn-secondary'"\r
                  class="h-8 px-2.5 rounded-xl border text-[12px] font-medium inline-flex items-center gap-1.5 transition cursor-pointer">\r
                  <lucide-icon name="sliders-horizontal" class="w-3.5 h-3.5 text-indigo-500"></lucide-icon>\r
                  <span class="max-w-[96px] truncate">{{ selectedDomain || (isReciteMode ? '背题中' : '筛选') }}</span>\r
                </button>\r
                <button type="button" @click="showAnswerSheet = true"\r
                  class="btn-secondary h-8 px-3 rounded-xl text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer">\r
                  <lucide-icon name="layout-grid" class="w-3.5 h-3.5 text-indigo-500"></lucide-icon>\r
                  <span class="font-mono tabular-nums">答题卡 {{ currentIndex + 1 }} / {{ questions.length }}</span>\r
                </button>\r
                <button type="button" @click="resetCurrentPracticeProgress"\r
                  class="h-8 px-2.5 rounded-xl text-[12px] font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer whitespace-nowrap">\r
                  重置进度\r
                </button>\r
              </div>\r
            </div>\r
\r
            <!-- 折叠的章节筛选与刷题模式面板（默认隐藏保持界面极简） -->\r
            <div v-if="showPracticePrefs" class="pt-3 border-t border-slate-200/70 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2.5 modal-pop">\r
              <div class="flex flex-wrap items-center gap-2">\r
                <select v-model="selectedSubject" @change="loadDomainsAndQuestions"\r
                  class="px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-white/10 rounded-xl text-xs font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500">\r
                  <option v-for="cat in categories" :key="cat.subject" :value="cat.subject">{{ cat.subject }}</option>\r
                </select>\r
                <select v-model="selectedDomain" @change="practiceMode = 'normal'; loadQuestions()"\r
                  class="px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-white/10 rounded-xl text-xs font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 max-w-[220px]">\r
                  <option value="">全部知识域</option>\r
                  <option v-for="dom in currentDomains" :key="dom.name" :value="dom.name">\r
                    {{ dom.name }} ({{ dom.done_count }}/{{ dom.total }})\r
                  </option>\r
                </select>\r
                <select v-model="selectedDifficulty" @change="practiceMode = 'normal'; loadQuestions()"\r
                  class="px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-white/10 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500">\r
                  <option value="">全部难度</option>\r
                  <option value="1">Lv.1 基础过渡</option>\r
                  <option value="2">Lv.2 核心高频</option>\r
                  <option value="3">Lv.3 压轴冲刺</option>\r
                </select>\r
                <select v-model="selectedOrder" @change="practiceMode = 'normal'; loadQuestions()"\r
                  class="px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-white/10 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500">\r
                  <option value="default">默认题号排序</option>\r
                  <option value="diff_asc">从易到难</option>\r
                  <option value="diff_desc">从难到易</option>\r
                </select>\r
              </div>\r
              <div class="flex items-center gap-1.5 flex-wrap">\r
                <button type="button" @click="isReciteMode = !isReciteMode"\r
                  :class="isReciteMode ? 'bg-amber-500 text-white font-semibold' : 'btn-secondary text-slate-700 dark:text-slate-200'"\r
                  class="h-7 px-2.5 rounded-lg text-xs transition cursor-pointer">\r
                  {{ isReciteMode ? '背题：开' : '背题模式' }}\r
                </button>\r
                <button type="button" @click="toggleZenMode"\r
                  :class="isZenMode ? 'bg-indigo-600 text-white font-semibold' : 'btn-secondary text-slate-700 dark:text-slate-200'"\r
                  class="hidden sm:inline-flex items-center h-7 px-2.5 rounded-lg text-xs transition cursor-pointer">\r
                  {{ isZenMode ? '退出专注' : '专注模式' }}\r
                </button>\r
                <button type="button" @click="togglePracticeSheetSidebar"\r
                  :class="showPracticeSheetSidebar ? 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30 font-semibold' : 'btn-secondary text-slate-600 dark:text-slate-300'"\r
                  class="hidden lg:inline-flex items-center h-7 px-2.5 rounded-lg border text-xs transition cursor-pointer">\r
                  {{ showPracticeSheetSidebar ? '收起侧边题卡' : '固定侧边题卡' }}\r
                </button>\r
              </div>\r
            </div>\r
          </div>\r
\r
          <!-- 暂无题目 -->\r
          <div v-if="questions.length === 0" class="glass-card p-12 text-center text-slate-500 dark:text-slate-400">\r
            <div class="font-semibold text-base text-slate-700 dark:text-slate-200">当前分类暂无题目</div>\r
            <div class="text-sm mt-1">可在“题库管理”中批量导入或切换其他知识域</div>\r
          </div>\r
\r
          <!-- 试卷主卡片区（支持右下角自由缩放尺寸与右侧答题卡分栏拖拽调宽） -->\r
          <div v-else class="flex flex-col lg:flex-row gap-4 lg:gap-2 items-start">\r
            <div v-resizable="'practice-main'" @touchstart.passive="practiceSwipe.onStart($event)" @touchend.passive="practiceSwipe.onEnd($event)"\r
              class="flex-1 w-full min-w-0 glass-card p-6 sm:p-8 space-y-5 relative">\r
              <!-- 克制题头元信息 -->\r
              <div class="flex flex-wrap items-center justify-between gap-2">\r
                <div class="flex items-center gap-2 flex-wrap">\r
                  <span class="px-2.5 py-0.5 rounded-full text-[11.5px] font-mono font-semibold bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 tabular-nums">\r
                    第 {{ currentIndex + 1 }} 题\r
                  </span>\r
                  <span class="px-2.5 py-0.5 rounded-full text-[11.5px] font-medium bg-slate-200/75 dark:bg-slate-800 text-slate-600 dark:text-slate-300">\r
                    {{ currentQuestion.domain || '综合考点' }}\r
                  </span>\r
                  <span v-if="practiceSessionStreak >= 2" class="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-[11px] font-semibold inline-flex items-center gap-0.5">\r
                    <lucide-icon name="flame" class="w-3 h-3"></lucide-icon>连对 {{ practiceSessionStreak }}\r
                  </span>\r
                  <span v-if="currentQuestion.user_state && currentQuestion.user_state.last_answered_at"\r
                    :class="currentQuestion.user_state.last_result === 1 ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25' : 'bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/25'"\r
                    class="px-2 py-0.5 rounded-full border text-[11px] font-semibold inline-flex items-center gap-1">\r
                    <lucide-icon :name="currentQuestion.user_state.last_result === 1 ? 'check-circle-2' : 'clock'" class="w-3 h-3"></lucide-icon>\r
                    <span>{{ currentQuestion.user_state.last_result === 1 ? '已做 · 上次正确' : '已做 · 上次答错' }}<template v-if="practiceMode === 'normal' && currentSavedChoiceLabel">（{{ currentSavedChoiceLabel === '已作答' ? '已填命令' : '选 ' + currentSavedChoiceLabel }}）</template></span>\r
                  </span>\r
                  <button type="button" v-if="practiceMode === 'normal' && answeredState.hasAnswered && currentQuestion.user_state && currentQuestion.user_state.last_answered_at"\r
                    @click="retryCurrentQuestion"\r
                    class="px-2 py-0.5 rounded-full bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-500/25 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer transition">\r
                    <lucide-icon name="rotate-ccw" class="w-3 h-3"></lucide-icon><span>重做此题</span>\r
                  </button>\r
                  <span v-if="currentQuestion.user_state && currentQuestion.user_state.wrong_count >= 3" class="px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-300 text-[11px] font-semibold">\r
                    错 {{ currentQuestion.user_state.wrong_count }} 次\r
                  </span>\r
                </div>\r
                <div class="flex items-center gap-2">\r
                  <button type="button" v-if="currentQuestion.word_audio_text || currentQuestion.subject === '英语专项'"\r
                    @click="speakText(currentQuestion.word_audio_text || currentQuestion.title)"\r
                    class="px-2.5 py-1 bg-sky-500/10 hover:bg-sky-500/20 text-sky-700 dark:text-sky-300 rounded-lg text-xs font-medium inline-flex items-center gap-1 cursor-pointer transition">\r
                    <lucide-icon name="volume-2" class="w-3.5 h-3.5"></lucide-icon><span>朗读</span>\r
                  </button>\r
                  <span class="text-[12px] text-slate-400 font-mono">\r
                    {{ difficultyLabel(currentQuestion.difficulty) }}\r
                  </span>\r
                </div>\r
              </div>\r
\r
              <!-- 题干 -->\r
              <div class="text-[16.5px] sm:text-[18px] font-semibold text-slate-900 dark:text-white leading-[1.7] prose dark:prose-invert max-w-none"\r
                v-html="renderStemMarkdown(currentQuestion.title)"></div>\r
\r
              <div v-if="currentQuestion.word_phonetic" class="text-sm font-mono text-indigo-700 dark:text-indigo-300 font-semibold bg-indigo-500/10 px-3 py-1.5 rounded-lg w-fit">\r
                音标: {{ currentQuestion.word_phonetic }}\r
              </div>\r
\r
              <!-- 选项列表（大圆角毛玻璃行 + 圆角方块 A/B/C/D 键帽 · 1:1 对齐截图 2） -->\r
              <div v-if="currentQuestion.type !== 'spell' && currentQuestion.type !== 'case_fill'" class="space-y-2.5">\r
                <div v-for="opt in currentDisplayOptions" :key="opt.displayKey"\r
                  @click="selectOption(opt.displayKey)"\r
                  :class="getOptionStyle(opt.displayKey)"\r
                  class="px-4 py-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3">\r
                  <div class="flex items-center gap-3.5 min-w-0">\r
                    <span class="w-7 h-7 rounded-lg bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-white/10 shadow-2xs text-xs font-mono font-semibold text-slate-600 dark:text-slate-200 inline-flex items-center justify-center shrink-0">\r
                      {{ opt.displayKey }}\r
                    </span>\r
                    <span class="text-[14.5px] leading-relaxed" v-html="formatOptionHtml(opt.text)"></span>\r
                  </div>\r
                  <span v-if="shouldShowOptionBadge(opt.displayKey)" class="font-semibold text-xs shrink-0 whitespace-nowrap">\r
                    {{ getOptionBadge(opt.displayKey) }}\r
                  </span>\r
                </div>\r
              </div>\r
\r
              <!-- 下午案例命令填空实操专区 -->\r
              <div v-else-if="currentQuestion.type === 'case_fill'" class="inset-zone p-5 space-y-4">\r
                <div class="flex items-center justify-between flex-wrap gap-2">\r
                  <div class="font-semibold text-sm text-slate-800 dark:text-slate-100">下午案例 · CLI 核心命令填空</div>\r
                  <div class="text-xs text-slate-400">支持多空格容错与小写自适应</div>\r
                </div>\r
                <div class="space-y-3">\r
                  <div v-for="(hint, idx) in currentQuestion.options" :key="idx" class="space-y-1.5">\r
                    <label class="block text-sm font-semibold text-slate-700 dark:text-slate-200 font-mono">{{ hint }}</label>\r
                    <div class="flex items-center gap-2">\r
                      <input v-model="caseFillInputs[idx]" :disabled="answeredState.hasAnswered" type="text"\r
                        autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false"\r
                        placeholder="在此输入对应命令，如 port link-type trunk" :class="getCaseFillInputClass(idx)"\r
                        class="flex-1 min-w-0 px-4 py-2.5 rounded-xl border font-mono text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none transition">\r
                      <span v-if="answeredState.hasAnswered && answeredState.blankResults && answeredState.blankResults[idx] !== undefined" class="text-xs font-bold whitespace-nowrap">\r
                        <span v-if="answeredState.blankResults[idx]" class="text-emerald-600 dark:text-emerald-400">正确</span>\r
                        <span v-else class="text-rose-600 dark:text-rose-400">错误</span>\r
                      </span>\r
                    </div>\r
                    <div v-if="answeredState.hasAnswered && answeredState.targetBlanks && answeredState.targetBlanks[idx]" class="text-xs font-mono text-slate-500 pl-1">\r
                      标准参考: <code class="text-indigo-700 dark:text-indigo-300 font-bold bg-white dark:bg-slate-900 px-1.5 py-0.5 rounded border border-slate-200 dark:border-white/10">{{ answeredState.targetBlanks[idx] }}</code>\r
                    </div>\r
                  </div>\r
                </div>\r
                <div v-if="!answeredState.hasAnswered" class="pt-1">\r
                  <button type="button" @click="submitCaseFill" class="btn-primary w-full py-2.5 rounded-xl font-semibold text-sm cursor-pointer">\r
                    提交命令并核对\r
                  </button>\r
                </div>\r
              </div>\r
\r
              <!-- 拼写模式输入框 -->\r
              <div v-else class="space-y-3">\r
                <div class="flex gap-2">\r
                  <input v-model="spellingInput" @keyup.enter="submitSpelling" type="text"\r
                    autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="done"\r
                    placeholder="输入正确英文单词拼写..."\r
                    :disabled="answeredState.hasAnswered"\r
                    class="flex-1 min-w-0 px-4 py-3 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-mono text-base focus:ring-2 focus:ring-indigo-500 focus:outline-none">\r
                  <button type="button" @click="submitSpelling" :disabled="answeredState.hasAnswered || !spellingInput.trim()"\r
                    class="btn-primary px-6 py-3 rounded-xl font-semibold text-sm cursor-pointer">\r
                    确认拼写\r
                  </button>\r
                </div>\r
              </div>\r
\r
              <!-- 作答结果反馈与 L2 内嵌官方解析区（内嵌 AI 讲解按钮，零遮挡） -->\r
              <div v-if="answeredState.hasAnswered || isReciteMode" class="space-y-4 pt-2">\r
                <div v-if="!isReciteMode"\r
                  :class="answeredState.isCorrect ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-200' : 'bg-rose-500/10 border-rose-500/30 text-rose-800 dark:text-rose-200'"\r
                  class="p-4 rounded-2xl border space-y-2">\r
                  <div class="flex items-center justify-between flex-wrap gap-2">\r
                    <div class="flex items-center gap-2 font-semibold text-sm">\r
                      <lucide-icon :name="answeredState.isCorrect ? 'check-circle-2' : 'circle-x'" class="w-4 h-4"></lucide-icon>\r
                      <span>{{ answeredState.isCorrect ? '回答正确' : '回答错误' }}</span>\r
                      <span class="font-normal text-xs opacity-90">正确答案：<strong class="font-mono text-sm underline">{{ currentDisplayCorrectAnswer }}</strong></span>\r
                    </div>\r
                    <span v-if="answeredState.isInWrongBook" class="text-xs text-rose-600 dark:text-rose-300 font-semibold">已收录错题本</span>\r
                    <span v-else-if="answeredState.consecutiveCorrect >= 2" class="text-xs text-emerald-600 dark:text-emerald-300 font-semibold">连对 2 次，已移出错题本</span>\r
                  </div>\r
                  <button type="button" v-if="!answeredState.isCorrect" @click="showPracticeAiPanel = true; callAI('wrong_reason', answeredState.userAnswer)"\r
                    :disabled="isAILoading"\r
                    class="w-full py-2 px-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-500/25 text-xs font-semibold flex items-center justify-between transition cursor-pointer">\r
                    <span class="inline-flex items-center gap-1.5 text-left">\r
                      <lucide-icon name="lightbulb" class="w-3.5 h-3.5"></lucide-icon>\r
                      <span>AI 错因归因：为什么不能选「{{ answeredState.displayUserAnswer }}」？点击剖析陷阱</span>\r
                    </span>\r
                    <span class="text-xs px-2 py-0.5 rounded-md bg-rose-600 text-white shrink-0">诊断</span>\r
                  </button>\r
                </div>\r
\r
                <!-- 官方详解（L2 内嵌解析区 + 头部集成 AI 讲解） -->\r
                <div class="inset-zone p-4 sm:p-5 space-y-3">\r
                  <div class="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200/75 dark:border-white/[0.08]">\r
                    <div class="flex items-center gap-2">\r
                      <lucide-icon name="book-open" class="w-4 h-4 text-indigo-600 dark:text-indigo-400"></lucide-icon>\r
                      <span class="text-[13.5px] font-semibold text-slate-800 dark:text-slate-100">官方解析与考点精析</span>\r
                      <span class="px-2 py-0.5 rounded-md text-[11px] bg-slate-200/70 dark:bg-slate-800 text-slate-500 dark:text-slate-400">标准解法</span>\r
                    </div>\r
                    <button v-if="isAILoading" type="button" @click="stopAI"\r
                      class="h-7 px-3 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition">\r
                      <lucide-icon name="square" class="w-3 h-3"></lucide-icon><span>停止生成</span>\r
                    </button>\r
                    <button v-else type="button" @click="showPracticeAiPanel = true; callAI('explain')" :disabled="isAILoading"\r
                      class="btn-primary h-7 px-3 rounded-lg text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer">\r
                      <lucide-icon name="sparkles" class="w-3.5 h-3.5"></lucide-icon><span>AI 讲解</span>\r
                    </button>\r
                  </div>\r
                  <div class="text-[13.5px] leading-relaxed text-slate-700 dark:text-slate-200 prose dark:prose-invert max-w-none"\r
                    v-html="renderStemMarkdown(cleanExplanation(currentQuestion.explanation, currentQuestion))"></div>\r
\r
                  <!-- 以错带学：按题目考点自动挂载对应动态流程图与华为 CLI 实操一键直达 -->\r
                  <div v-if="getQuestionLearningLinks(currentQuestion).length > 0"\r
                    class="pt-2.5 mt-2 border-t border-slate-200/70 dark:border-white/[0.08] flex items-center gap-2 flex-wrap">\r
                    <span class="text-[11.5px] font-bold text-indigo-600 dark:text-indigo-300">搞懂原理 · 联动实操：</span>\r
                    <button v-for="(lnk, lIdx) in getQuestionLearningLinks(currentQuestion)" :key="lIdx"\r
                      type="button" @click="lnk.action()"\r
                      class="px-2.5 py-1 rounded-lg bg-indigo-500/12 hover:bg-indigo-500/20 text-indigo-700 dark:text-indigo-200 border border-indigo-500/25 text-[11.5px] font-semibold inline-flex items-center gap-1 transition cursor-pointer">\r
                      <lucide-icon :name="lnk.icon" class="w-3 h-3"></lucide-icon>\r
                      <span>{{ lnk.label }} →</span>\r
                    </button>\r
                  </div>\r
                </div>\r
\r
                <!-- 低噪进阶工具条（笔记 / AI 复算 / 变式 / 追问） -->\r
                <div class="flex items-center gap-2 flex-wrap">\r
                  <button type="button" @click="showPracticeNotePanel = !showPracticeNotePanel"\r
                    :class="showPracticeNotePanel || (userNote && userNote.trim()) ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/35 font-semibold' : 'btn-secondary text-slate-600 dark:text-slate-300'"\r
                    class="px-3 py-1.5 rounded-xl border text-xs transition inline-flex items-center gap-1.5 cursor-pointer">\r
                    <lucide-icon name="pen-line" class="w-3.5 h-3.5"></lucide-icon>\r
                    <span>{{ userNote && userNote.trim() ? (showPracticeNotePanel ? '收起笔记' : '查看笔记') : '记笔记/口诀' }}</span>\r
                  </button>\r
                  <button type="button" @click="showPracticeAiPanel = true; callAI('custom', '我对这道题的标准答案有些存疑，请你按软考网络工程师第6版教程重新推导并核对答案是否正确，如果原答案有误请明确指出。')" :disabled="isAILoading"\r
                    class="btn-secondary px-3 py-1.5 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer">\r
                    <lucide-icon name="shield-check" class="w-3.5 h-3.5 text-amber-500"></lucide-icon><span>AI 复算核对</span>\r
                  </button>\r
                  <button type="button" @click="showPracticeAiPanel = true; callAI('variant')" :disabled="isAILoading"\r
                    class="btn-secondary px-3 py-1.5 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer">\r
                    <lucide-icon name="target" class="w-3.5 h-3.5 text-indigo-500"></lucide-icon><span>{{ isAILoading && aiPromptType === 'variant' ? '出题中...' : '变式训练' }}</span>\r
                  </button>\r
                  <button type="button" v-if="currentQuestion.subject === '英语专项'" @click="showPracticeAiPanel = true; callAI('grammar')" :disabled="isAILoading"\r
                    class="btn-secondary px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer">长难句拆解</button>\r
                  <button type="button" @click="showPracticeAiPanel = !showPracticeAiPanel"\r
                    class="btn-secondary px-3 py-1.5 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer">\r
                    <lucide-icon name="message-square" class="w-3.5 h-3.5"></lucide-icon>\r
                    <span>{{ showPracticeAiPanel ? '收起追问' : '自定义追问' }}</span>\r
                    <span v-if="aiChatHistory.length >= 2" class="px-1.5 py-0.2 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 font-mono text-[10.5px]">{{ Math.floor(aiChatHistory.length / 2) }}轮</span>\r
                  </button>\r
                </div>\r
\r
                <!-- 个人笔记面板 -->\r
                <div v-if="showPracticeNotePanel" class="inset-zone p-4 border-l-[3px] border-l-amber-500 space-y-2 modal-pop">\r
                  <div class="text-xs font-semibold text-amber-800 dark:text-amber-300 flex items-center justify-between">\r
                    <span class="inline-flex items-center gap-1.5"><lucide-icon name="pen-line" class="w-3.5 h-3.5"></lucide-icon>我的做题笔记 / 速算口诀</span>\r
                    <button type="button" @click="saveNote" class="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-900 dark:text-amber-200 font-semibold transition cursor-pointer">\r
                      {{ isSavingNote ? '保存中...' : '保存笔记' }}\r
                    </button>\r
                  </div>\r
                  <textarea v-model="userNote" rows="2" placeholder="写下你的记忆口诀（如：子网掩码速算、BGP选路口诀...）"\r
                    class="w-full text-sm p-2.5 rounded-xl border border-amber-200/80 dark:border-amber-500/30 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"></textarea>\r
                </div>\r
\r
                <!-- AI 解析与多轮追问区 -->\r
                <div v-if="showPracticeAiPanel || isAILoading || aiResult" class="space-y-3 modal-pop">\r
                  <div v-if="!isAILoading && !aiResult" class="flex items-center gap-2">\r
                    <input v-model="customQuestionText" @keyup.enter="!isAILoading && customQuestionText.trim() && callAI('custom', customQuestionText)"\r
                      type="text" placeholder="向 AI 导师深度追问（如：为什么不能选 C？请推导数据包流向...）"\r
                      class="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:border-indigo-500">\r
                    <button type="button" @click="callAI('custom', customQuestionText)" :disabled="isAILoading || !customQuestionText.trim()"\r
                      class="btn-primary px-3.5 py-2 rounded-xl text-xs font-semibold shrink-0 cursor-pointer">追问</button>\r
                  </div>\r
                  <ai-assistant-panel\r
                    title="架构师解析"\r
                    :result="aiResult"\r
                    :loading="isAILoading"\r
                    :history-count="aiChatHistory.length"\r
                    v-model="customQuestionText"\r
                    placeholder="继续追问 AI 导师（支持连续多轮上下文对话）..."\r
                    loading-text="AI 正在研读题目、分析网络拓扑图并推导考点原理..."\r
                    :render-fn="renderMarkdown"\r
                    @stop="stopAI"\r
                    @clear="clearAIConversation('question', currentQuestion && currentQuestion.id)"\r
                    @submit="callAI('custom', customQuestionText)">\r
                    <template #actions>\r
                      <button type="button" v-if="!isAILoading && aiResult" @click="saveAIResultToNote"\r
                        class="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-xs font-semibold transition cursor-pointer inline-flex items-center gap-1">\r
                        <lucide-icon name="pen-line" class="w-3 h-3"></lucide-icon><span>存为笔记</span>\r
                      </button>\r
                    </template>\r
                  </ai-assistant-panel>\r
                </div>\r
              </div>\r
\r
              <!-- 底部纯净三段式操作条（1:1 对齐截图 2） -->\r
              <div class="pt-4 border-t border-slate-200/75 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3">\r
                <button type="button" @click="prevQuestion" :disabled="currentIndex === 0"\r
                  class="btn-secondary h-9 px-4 rounded-xl text-[13px] font-medium inline-flex items-center gap-1.5 cursor-pointer">\r
                  <lucide-icon name="arrow-left" class="w-4 h-4"></lucide-icon>\r
                  <span>上一题</span>\r
                </button>\r
                <button type="button" @click="autoNextOnCorrect = !autoNextOnCorrect"\r
                  :class="autoNextOnCorrect ? 'bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-300 font-semibold' : 'bg-white/75 dark:bg-slate-800/75 border-slate-200/80 dark:border-white/10 text-slate-600 dark:text-slate-300 font-medium'"\r
                  class="h-9 px-3.5 rounded-xl text-[12.5px] inline-flex items-center gap-1.5 border transition-colors cursor-pointer">\r
                  <lucide-icon name="zap" class="w-3.5 h-3.5"></lucide-icon>\r
                  <span>{{ autoNextOnCorrect ? '连刷：开' : '连刷：关' }}</span>\r
                </button>\r
                <button type="button" @click="nextQuestion" :disabled="currentIndex >= questions.length - 1"\r
                  class="btn-primary h-9 px-5 rounded-xl text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer">\r
                  <span>下一题</span>\r
                  <lucide-icon name="arrow-right" class="w-4 h-4"></lucide-icon>\r
                </button>\r
              </div>\r
\r
              <!-- 手机端拇指区快捷操作条 -->\r
              <div v-if="questions.length > 0 && !showAnswerSheet && !isImagePreviewOpen && !isMobileKeyboardOpen"\r
                :class="isZenMode ? 'bottom-[calc(0.5rem+env(safe-area-inset-bottom,0px))]' : 'bottom-[calc(4.4rem+env(safe-area-inset-bottom,0px))]'"\r
                class="md:hidden fixed left-3 right-3 z-30 glass-overlay rounded-2xl px-2.5 py-2 flex items-center justify-between gap-1.5 no-print">\r
                <button type="button" @click="prevQuestion" :disabled="currentIndex === 0"\r
                  class="btn-secondary px-3 py-2 rounded-xl text-xs font-semibold">上题</button>\r
                <button type="button" @click="showAnswerSheet = true"\r
                  class="px-2.5 py-2 rounded-xl bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20 text-xs font-mono font-semibold tabular-nums">\r
                  {{ currentIndex + 1 }}/{{ questions.length }}\r
                </button>\r
                <button type="button" @click="autoNextOnCorrect = !autoNextOnCorrect"\r
                  :class="autoNextOnCorrect ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30' : 'btn-secondary'"\r
                  class="px-2.5 py-2 rounded-xl border text-xs font-semibold">\r
                  {{ autoNextOnCorrect ? '连刷开' : '连刷' }}\r
                </button>\r
                <button type="button" @click="nextQuestion" :disabled="currentIndex >= questions.length - 1"\r
                  class="btn-primary px-3.5 py-2 rounded-xl text-xs font-semibold">下题</button>\r
              </div>\r
            </div>\r
\r
            <!-- 刷题右侧答题卡自由拖拽分割线 (双击复位) -->\r
            <div v-if="showPracticeSheetSidebar"\r
              @pointerdown="startSplitResize('practiceSheet', $event)"\r
              @dblclick="resetSplitWidth('practiceSheet')"\r
              title="左右拖动调整答题卡宽度 · 双击还原默认"\r
              class="rk-hero-resize-handle hidden lg:flex w-2.5 self-stretch items-center justify-center cursor-col-resize group select-none shrink-0 touch-none">\r
              <div class="w-1 h-16 rounded-full bg-slate-300/60 dark:bg-white/10 group-hover:bg-indigo-500 group-hover:h-28 transition-all"></div>\r
            </div>\r
\r
            <!-- 可选右侧固定答题卡（支持左边缘调宽） -->\r
            <aside v-if="showPracticeSheetSidebar"\r
              :style="{ width: practiceSheetWidth + 'px' }"\r
              class="hidden lg:flex shrink-0 sticky top-20 glass-card p-4 flex-col gap-3 max-h-[calc(100dvh-6rem)]">\r
              <div class="flex items-center justify-between pb-2.5 border-b border-slate-200/70 dark:border-white/[0.08]">\r
                <span class="font-semibold text-sm text-slate-800 dark:text-slate-100">答题卡</span>\r
                <span class="text-xs font-mono text-slate-500 tabular-nums">{{ currentIndex + 1 }} / {{ questions.length }}</span>\r
              </div>\r
              <div class="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">\r
                <span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm bg-indigo-600"></span>当前</span>\r
                <span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm bg-emerald-500/30 border border-emerald-500/50"></span>做对</span>\r
                <span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm bg-rose-500/30 border border-rose-500/50"></span>错题</span>\r
                <span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm bg-slate-200 dark:bg-white/10"></span>未答</span>\r
              </div>\r
              <div class="overflow-y-auto rc-scroll grid grid-cols-5 gap-1.5 pr-1 flex-1 min-h-0">\r
                <button type="button" v-for="(q, idx) in questions" :key="q.id"\r
                  @click="jumpToQuestion(idx)" :class="practiceSheetBtnClass(q, idx)"\r
                  class="h-8 rounded-lg text-xs font-mono font-semibold transition flex items-center justify-center cursor-pointer">\r
                  {{ idx + 1 }}\r
                </button>\r
              </div>\r
            </aside>\r
          </div>\r
        </div>\r
\r
        <!-- 3. 全真机考连考仿真（240 分钟上下午连考 + 整套下午 4 题 75 分仿真 + 疑难标旗 + 草稿纸 + 断点恢复） -->\r
        <div v-if="currentTab === 'exam'" class="space-y-6">\r
          <!-- 官方软考机考 30 秒交卷确认弹窗 -->\r
          <div v-if="officialSubmitConfirm.show"\r
            class="fixed inset-0 z-[100] bg-slate-900/65 backdrop-blur-[2px] flex items-center justify-center p-4">\r
            <div class="w-full max-w-3xl bg-white dark:bg-[#161B28] rounded-xl overflow-hidden border border-[#B8D4F0] dark:border-slate-700 shadow-2xl">\r
              <div class="bg-gradient-to-r from-[#0D7BE5] to-[#1078E0] text-white px-5 py-3 flex items-center justify-between">\r
                <span class="font-extrabold text-sm sm:text-base tracking-wide">\r
                  交卷确认 · {{ officialSubmitConfirm.kind === 'paper' ? '科目二（应用技术）' : '科目一（综合知识）' }}\r
                </span>\r
                <button @click="cancelOfficialSubmitConfirm()" class="text-white/80 hover:text-white text-sm font-bold cursor-pointer">✕</button>\r
              </div>\r
\r
              <div class="bg-[#FFFCE6] dark:bg-amber-950/50 border-b border-[#F3E19D] dark:border-amber-700/50 px-5 py-2.5 text-xs text-amber-900 dark:text-amber-200 font-semibold flex items-center gap-2">\r
                <lucide-icon name="alert-triangle" class="w-4 h-4 text-[#EA6A15] shrink-0"></lucide-icon>\r
                <span>请仔细核对您的答题情况，确认无误后点击“确认正常并交卷”。30 秒倒计时结束后系统将自动为您提交试卷。</span>\r
              </div>\r
\r
              <div class="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-start">\r
                <!-- 左侧：作答情况总览网格 -->\r
                <div class="md:col-span-7 space-y-2.5">\r
                  <div class="text-xs font-extrabold text-slate-700 dark:text-slate-200">答题卡状态核对</div>\r
                  <div v-if="officialSubmitConfirm.kind === 'morning'"\r
                    class="grid grid-cols-10 gap-1 max-h-[260px] overflow-y-auto rc-scroll p-2 bg-[#F8FAFC] dark:bg-slate-900/70 rounded border border-slate-200 dark:border-slate-700">\r
                    <div v-for="(q, idx) in examQuestions" :key="q.id"\r
                      :class="examDisplayAnswers[q.id] ? 'bg-[#1D8A43] text-white border-[#1D8A43]' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-600'"\r
                      class="h-7 rounded-xs border text-[11px] font-mono font-bold flex items-center justify-center relative">\r
                      {{ String(idx + 1).padStart(2, '0') }}\r
                      <span v-if="examFlaggedMap[q.id]"\r
                        class="absolute top-0 right-0 w-0 h-0 border-t-[7px] border-t-[#EA6A15] border-l-[7px] border-l-transparent"></span>\r
                    </div>\r
                  </div>\r
                  <div v-else class="space-y-2 max-h-[260px] overflow-y-auto rc-scroll p-2 bg-[#F8FAFC] dark:bg-slate-900/70 rounded border border-slate-200 dark:border-slate-700">\r
                    <div v-for="c in paperExamState.cases" :key="c.id"\r
                      class="p-2.5 bg-white dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2 text-xs">\r
                      <span class="font-bold text-slate-800 dark:text-slate-100 truncate">试题 {{ c.paper_number }} · {{ c.title }}</span>\r
                      <span :class="getPaperCaseFilledCount(c) >= getPaperCaseTotalBlanks(c) && getPaperCaseTotalBlanks(c) > 0 ? 'bg-[#1D8A43] text-white' : (getPaperCaseFilledCount(c) > 0 ? 'bg-[#1976D2] text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200')"\r
                        class="px-2 py-0.5 rounded font-mono font-bold shrink-0">\r
                        {{ getPaperCaseFilledCount(c) }}/{{ getPaperCaseTotalBlanks(c) }} 空\r
                      </span>\r
                    </div>\r
                  </div>\r
                </div>\r
\r
                <!-- 右侧：#DCEAF8 汇总统计与 30s 倒计时 -->\r
                <div class="md:col-span-5 bg-[#DCEAF8] dark:bg-[#1A2639] rounded-lg p-4 border border-[#B8D4F0] dark:border-sky-800/60 space-y-3">\r
                  <div class="text-sm font-extrabold text-[#0A4D94] dark:text-sky-300">作答统计</div>\r
                  <div v-if="officialSubmitConfirm.kind === 'morning'" class="space-y-1.5 text-xs text-slate-800 dark:text-slate-200 font-medium">\r
                    <div class="flex justify-between"><span>总题数：</span><span class="font-mono font-bold text-slate-900 dark:text-white">{{ examQuestions.length }} 题</span></div>\r
                    <div class="flex justify-between"><span>已作答：</span><span class="font-mono font-bold text-[#1D8A43] dark:text-emerald-400">{{ examAnsweredCount }} 题</span></div>\r
                    <div class="flex justify-between"><span>未作答：</span><span class="font-mono font-bold text-[#EA6A15] dark:text-orange-400">{{ examQuestions.length - examAnsweredCount }} 题</span></div>\r
                    <div class="flex justify-between"><span>标记复查：</span><span class="font-mono font-bold text-amber-700 dark:text-amber-300">{{ examFlaggedCount }} 题</span></div>\r
                  </div>\r
                  <div v-else class="space-y-1.5 text-xs text-slate-800 dark:text-slate-200 font-medium">\r
                    <div class="flex justify-between"><span>大题总数：</span><span class="font-mono font-bold text-slate-900 dark:text-white">{{ paperExamState.cases.length }} 题</span></div>\r
                    <div class="flex justify-between"><span>填空总数：</span><span class="font-mono font-bold text-slate-900 dark:text-white">{{ paperExamTotalBlanks }} 空</span></div>\r
                    <div class="flex justify-between"><span>已填答案：</span><span class="font-mono font-bold text-[#1D8A43] dark:text-emerald-400">{{ paperExamFilledCount }} 空</span></div>\r
                    <div class="flex justify-between"><span>未填答案：</span><span class="font-mono font-bold text-[#EA6A15] dark:text-orange-400">{{ paperExamTotalBlanks - paperExamFilledCount }} 空</span></div>\r
                  </div>\r
\r
                  <div class="p-2.5 rounded bg-white dark:bg-slate-900 border border-[#B8D4F0] dark:border-slate-700 text-center">\r
                    <div class="text-xs font-bold text-[#EA6A15] dark:text-orange-400">\r
                      自动提交中，浏览时间剩余 <span class="font-mono text-base font-black">{{ officialSubmitConfirm.secondsLeft }}</span> 秒\r
                    </div>\r
                  </div>\r
\r
                  <div class="flex flex-col gap-2 pt-1">\r
                    <button @click="confirmOfficialSubmitNow()"\r
                      class="w-full py-2 bg-[#1677D2] hover:bg-[#1262B0] text-white rounded font-extrabold text-xs sm:text-sm shadow cursor-pointer transition">\r
                      确认正常并交卷\r
                    </button>\r
                    <button @click="cancelOfficialSubmitConfirm()"\r
                      class="w-full py-2 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-600 rounded font-bold text-xs sm:text-sm cursor-pointer transition">\r
                      返回继续作答\r
                    </button>\r
                  </div>\r
                </div>\r
              </div>\r
            </div>\r
          </div>\r
\r
          <!-- 考前准备大厅 -->\r
          <div v-if="!examState.isStarted && !examState.isSubmitted && !paperExamState.isStarted && !paperExamState.isSubmitted"\r
            class="rc-card p-6 sm:p-8 text-center max-w-3xl mx-auto space-y-6">\r
\r
            <!-- 防刷新断点恢复横幅 -->\r
            <div v-if="savedExamDraftInfo" class="p-4 rounded-xl bg-amber-500/15 border border-amber-500/40 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-3">\r
              <div class="text-xs space-y-0.5">\r
                <div class="font-black text-amber-700 dark:text-amber-300 flex items-center gap-1.5">\r
                  <span><lucide-icon name="refresh-cw" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon></span> 检测到未完成的机考断点（{{ savedExamDraftInfo.label }}）\r
                </div>\r
                <div class="text-slate-600 dark:text-zinc-300">\r
                  已答 {{ savedExamDraftInfo.answered }} · 剩余时间 {{ formatExamTime(savedExamDraftInfo.remainingSeconds) }} · 可直接恢复继续作答\r
                </div>\r
              </div>\r
              <div class="flex items-center gap-2 shrink-0">\r
                <button @click="resumeSavedExamSession()" class="px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold cursor-pointer">\r
                  继续上次考试 →\r
                </button>\r
                <button @click="discardSavedExamSession()" class="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-zinc-300 text-xs font-bold cursor-pointer">\r
                  放弃重开\r
                </button>\r
              </div>\r
            </div>\r
\r
            <div class="w-14 h-14 bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 border border-indigo-500/25 rounded-2xl flex items-center justify-center mx-auto">\r
              <lucide-icon name="file-text" class="w-7 h-7"></lucide-icon>\r
            </div>\r
            <div>\r
              <div class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 font-bold text-xs border border-indigo-500/30 mb-2">\r
                2026 全国软考官方 240 分钟机考连考全真仿真\r
              </div>\r
              <h2 class="text-xl font-black text-slate-900 dark:text-white">软考网络工程师 · 上下午连考机考考场</h2>\r
              <p class="text-xs text-slate-500 dark:text-zinc-400 mt-2 leading-relaxed">\r
                严格还原机考连考规则：<strong><span class="whitespace-nowrap">科目一（75题·120分钟）</span>满 90 分钟可提前交卷，省下最多 30 分钟自动结转累加至<span class="whitespace-nowrap">科目二（4道案例大题·75分）</span></strong>。<br>\r
                两科须同次均 ≥ 45 分方为合格；第 71~75 题采用<strong>整篇真题英文完形原子抽题</strong>；内置疑难标旗、防刷新恢复与纯白草稿纸。\r
              </p>\r
            </div>\r
\r
            <!-- 三种机考模式选择器 -->\r
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">\r
              <button @click="examLaunchMode = 'linked'"\r
                :class="examLaunchMode === 'linked' ? 'border-purple-500 bg-purple-500/10 ring-2 ring-purple-500/40' : 'border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/[0.04]'"\r
                class="p-4 rounded-xl border transition cursor-pointer space-y-1">\r
                <div class="text-xs font-black text-purple-600 dark:text-purple-300"><lucide-icon name="flame" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 240 分钟双科连考</div>\r
                <div class="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">上午75题 → 自动结转省余时间 → 下午4题75分 → 出双科拿证成绩单</div>\r
              </button>\r
              <button @click="examLaunchMode = 'morning'"\r
                :class="examLaunchMode === 'morning' ? 'border-indigo-500 bg-indigo-500/10 ring-2 ring-indigo-500/40' : 'border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/[0.04]'"\r
                class="p-4 rounded-xl border transition cursor-pointer space-y-1">\r
                <div class="text-xs font-black text-indigo-600 dark:text-indigo-300"><lucide-icon name="book-open" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 仅考科目一（上午）</div>\r
                <div class="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">75 题考纲分层仿真卷 · 120 分钟 · 45 分及格 · 交卷逐题复盘</div>\r
              </button>\r
              <button @click="examLaunchMode = 'afternoon'"\r
                :class="examLaunchMode === 'afternoon' ? 'border-amber-500 bg-amber-500/10 ring-2 ring-amber-500/40' : 'border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/[0.04]'"\r
                class="p-4 rounded-xl border transition cursor-pointer space-y-1">\r
                <div class="text-xs font-black text-amber-600 dark:text-amber-300"><lucide-icon name="book-marked" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 仅考科目二（下午整套）</div>\r
                <div class="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">完整 4 道大题（75 分制）· 120 分钟 · 45 分及格 · 攻克挂科重灾区</div>\r
              </button>\r
            </div>\r
\r
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">\r
              <div v-if="examLaunchMode !== 'afternoon'" class="space-y-1.5">\r
                <label class="block text-xs font-bold text-slate-600 dark:text-zinc-300">科目一模考科目：</label>\r
                <select v-model="selectedExamSubject"\r
                  class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-900 text-xs font-bold text-slate-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-purple-500">\r
                  <option v-for="sub in examSubjectOptions" :key="sub.name" :value="sub.name">\r
                    {{ sub.display_name || sub.name }}\r
                  </option>\r
                </select>\r
              </div>\r
              <div v-if="examLaunchMode !== 'morning'" class="space-y-1.5" :class="examLaunchMode === 'afternoon' ? 'sm:col-span-2' : ''">\r
                <label class="block text-xs font-bold text-slate-600 dark:text-zinc-300">科目二下午 4 题 75 分套卷（2023~2026 真题）：</label>\r
                <select v-model="selectedAfternoonYear"\r
                  class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-900 text-xs font-bold text-slate-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-amber-500">\r
                  <option value="">随机抽取 1 套完整 75 分下午真题卷</option>\r
                  <option v-for="p in afternoonPaperSets" :key="p.year" :value="p.year">\r
                    {{ p.year }} · 4道大题（满分 {{ p.total_score }} 分）\r
                  </option>\r
                </select>\r
              </div>\r
            </div>\r
\r
            <!-- 考纪开关 -->\r
            <div v-if="examLaunchMode !== 'afternoon'" class="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-zinc-800/60 rounded-xl border border-slate-200 dark:border-zinc-700 text-left text-xs">\r
              <div>\r
                <div class="font-bold text-slate-800 dark:text-zinc-100 flex items-center gap-1.5">\r
                  <lucide-icon name="timer" class="w-3.5 h-3.5 text-purple-500"></lucide-icon> 严格遵循 90 分钟禁交卷纪律\r
                </div>\r
                <div class="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">模拟官方真实考场硬性规则（平时练习或快速验证连考流程时可取消勾选）</div>\r
              </div>\r
              <input v-model="isEnforce90MinLimit" type="checkbox" class="w-4 h-4 text-purple-600 rounded cursor-pointer">\r
            </div>\r
\r
            <button @click="launchSelectedExamMode()"\r
              class="w-full py-4 text-white rounded-xl font-black text-base shadow-lg transition transform hover:-translate-y-0.5 cursor-pointer"\r
              :class="examLaunchMode === 'afternoon' ? 'bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 shadow-amber-600/30' : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 shadow-purple-600/30'">\r
              {{ examLaunchMode ==='linked'?'进入 240 分钟双科连考考场（从科目一开始）': (examLaunchMode ==='afternoon'?'进入科目二整套 4 题 75 分考场（开始 120 分钟计时）':'进入科目一全真考场（开始 120 分钟计时）') }}\r
            </button>\r
          </div>\r
\r
          <!-- 科目一：官方软考机考全真模拟界面（#0D7BE5 湛蓝顶栏 + #EBF4E3 护眼绿工作区 + 左侧可折叠答题卡） -->\r
          <div v-else-if="examState.isStarted && !examState.isSubmitted"\r
            class="max-w-[1260px] mx-auto rounded-xl border border-[#B8D0B0] dark:border-slate-700/80 shadow-lg bg-[#EBF4E3] dark:bg-[#131823]">\r
            <!-- 官方湛蓝考试顶栏（外层不设 overflow-hidden，确保 sticky 贴合全局 60px 导航下方不遮挡内容） -->\r
            <div class="bg-gradient-to-r from-[#0D7BE5] to-[#1078E0] text-white px-4 py-2.5 flex items-center justify-between flex-wrap gap-3 lg:sticky lg:top-[60px] z-30 rounded-t-xl shadow-sm">\r
              <div class="flex items-center gap-2.5 min-w-0">\r
                <div class="w-9 h-9 rounded-full bg-white/20 border border-white/40 flex items-center justify-center shrink-0">\r
                  <lucide-icon name="user" class="w-5 h-5 text-white"></lucide-icon>\r
                </div>\r
                <div class="leading-tight min-w-0">\r
                  <div class="text-xs font-bold truncate">{{ currentUsername || '考生' }}</div>\r
                  <div class="text-[11px] text-white/85 font-mono">准考证：RK2027-001</div>\r
                </div>\r
              </div>\r
\r
              <div class="text-center hidden md:block">\r
                <div class="text-[11px] text-white/85 tracking-wide">计算机技术与软件专业技术资格（水平）考试</div>\r
                <div class="text-sm font-extrabold tracking-wide">\r
                  {{ examState.isLinkedMode ? '网络工程师 · 综合知识（240分钟连考）' : '网络工程师 · 基础知识（科目一）' }}\r
                </div>\r
              </div>\r
\r
              <div class="flex items-center gap-2.5 sm:gap-3 flex-wrap">\r
                <span class="hidden sm:inline-block text-xs bg-white/15 px-2.5 py-1 rounded border border-white/25 font-mono">\r
                  机位号：001\r
                </span>\r
                <div class="px-3 py-1 rounded bg-[#084B94]/80 border border-white/25 font-mono text-sm sm:text-base font-extrabold text-[#FFE57F] tabular-nums">\r
                  剩余时间：{{ formatOfficialHMS(examState.remainingSeconds) }}\r
                </div>\r
                <button @click="openOfficialSubmitConfirm('morning')" :disabled="examState.isSubmitting"\r
                  :class="isEnforce90MinLimit && examState.elapsedSeconds < examState.minAdvanceSeconds\r
                    ? 'bg-slate-700 hover:bg-slate-600 text-slate-100 border border-white/30'\r
                    : 'bg-[#EA6A15] hover:bg-[#D95D0B] text-white shadow-sm'"\r
                  class="px-4 py-1.5 rounded text-xs sm:text-sm font-extrabold transition cursor-pointer disabled:opacity-50">\r
                  <span v-if="examState.isSubmitting">提交中...</span>\r
                  <span v-else-if="isEnforce90MinLimit && examState.elapsedSeconds < examState.minAdvanceSeconds">交卷锁 ({{ Math.ceil((examState.minAdvanceSeconds - examState.elapsedSeconds)/60) }}m)</span>\r
                  <span v-else>交卷</span>\r
                </button>\r
              </div>\r
            </div>\r
\r
            <!-- 软考机考主体：左侧可折叠题号卡 + 右侧白色试题区 -->\r
            <div v-if="examQuestions.length > 0" class="p-2.5 sm:p-3.5 flex flex-col lg:flex-row gap-3 items-start">\r
              <!-- 左侧：官方 5 列题号导航侧栏 -->\r
              <aside v-if="!isExamNavCollapsed"\r
                class="w-full lg:w-[272px] shrink-0 bg-white dark:bg-[#1A202E] rounded-lg border border-[#C6DEC0] dark:border-slate-700/80 shadow-xs p-3 flex flex-col gap-2.5 lg:sticky lg:top-[126px]">\r
                <div class="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-700">\r
                  <div class="flex items-center gap-1.5">\r
                    <span class="w-2 h-4 rounded-xs bg-[#0D7BE5] inline-block"></span>\r
                    <span class="font-extrabold text-sm text-slate-800 dark:text-slate-100">答题卡</span>\r
                    <span class="text-xs font-mono text-slate-500 dark:text-slate-400">({{ examAnsweredCount }}/{{ examQuestions.length }})</span>\r
                  </div>\r
                  <button @click="isExamNavCollapsed = true" title="收起左侧答题卡"\r
                    class="px-2 py-0.5 text-xs text-slate-500 dark:text-slate-400 hover:text-[#0D7BE5] hover:bg-slate-100 dark:hover:bg-slate-800 rounded cursor-pointer">\r
                    收起 ◀\r
                  </button>\r
                </div>\r
\r
                <!-- 绿色作答进度条 -->\r
                <div class="space-y-1">\r
                  <div class="flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-300">\r
                    <span>作答进度</span>\r
                    <span class="font-mono text-[#1CA54C] dark:text-emerald-400">{{ examQuestions.length ? Math.round((examAnsweredCount / examQuestions.length) * 100) : 0 }}%</span>\r
                  </div>\r
                  <div class="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">\r
                    <div class="h-full bg-[#1CA54C] transition-all duration-300"\r
                      :style="{ width: (examQuestions.length ? Math.round((examAnsweredCount / examQuestions.length) * 100) : 0) + '%' }"></div>\r
                  </div>\r
                </div>\r
\r
                <!-- 5 列官方题号方格（v-memo 隔离每秒倒计时，避免 75 格无谓 diff） -->\r
                <div class="grid grid-cols-10 lg:grid-cols-5 gap-1.5 max-h-[50vh] overflow-y-auto rc-scroll pr-1">\r
                  <button v-for="(q, idx) in examQuestions" :key="q.id"\r
                    v-memo="[examCurrentIndex === idx, !!examDisplayAnswers[q.id], !!examFlaggedMap[q.id]]"\r
                    @click="examCurrentIndex = idx"\r
                    :class="officialExamSheetBtnClass(q.id, idx)"\r
                    class="h-8 rounded-xs text-xs font-mono font-bold transition flex items-center justify-center relative cursor-pointer">\r
                    {{ String(idx + 1).padStart(2, '0') }}\r
                    <span v-if="examFlaggedMap[q.id]"\r
                      class="absolute top-0 right-0 w-0 h-0 border-t-[9px] border-t-[#EA6A15] border-l-[9px] border-l-transparent"></span>\r
                  </button>\r
                </div>\r
\r
                <!-- 官方图例：□未答 ■已答 □当前 ▲标记 -->\r
                <div class="pt-2 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-300 flex-wrap gap-1.5">\r
                  <span class="flex items-center gap-1"><span class="w-3 h-3 rounded-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 inline-block"></span>未答</span>\r
                  <span class="flex items-center gap-1"><span class="w-3 h-3 rounded-xs bg-[#1D8A43] inline-block"></span>已答</span>\r
                  <span class="flex items-center gap-1"><span class="w-3 h-3 rounded-xs bg-white dark:bg-slate-800 border-2 border-[#EA6A15] inline-block"></span>当前</span>\r
                  <span class="flex items-center gap-1 text-[#EA6A15] font-bold">▲标记</span>\r
                </div>\r
\r
                <button v-if="examFlaggedCount > 0" @click="jumpToNextFlaggedExamQ()"\r
                  class="w-full py-1.5 rounded bg-[#FFF4E5] dark:bg-amber-950/50 hover:bg-[#FFE8CC] dark:hover:bg-amber-900/50 text-[#C2510A] dark:text-amber-300 border border-[#F5B971] dark:border-amber-700/60 text-xs font-bold transition cursor-pointer">\r
                  跳至下一标记题 ({{ examFlaggedCount }}) →\r
                </button>\r
              </aside>\r
\r
              <!-- 右侧：白色试卷主区 -->\r
              <div class="flex-1 w-full min-w-0 bg-white dark:bg-[#1A202E] rounded-lg border border-[#C6DEC0] dark:border-slate-700/80 shadow-xs overflow-hidden flex flex-col">\r
                <!-- 可折叠作答说明提示条 -->\r
                <div v-if="showExamInstructionStrip"\r
                  class="bg-[#EAF5E4] dark:bg-emerald-950/40 border-b border-[#D2E6C8] dark:border-emerald-800/50 px-4 py-2 flex items-center justify-between gap-2 text-xs text-[#2B5B2E] dark:text-emerald-200">\r
                  <span>答题说明：本科目共 {{ examQuestions.length }} 道单项选择题，每题 1 分，满分 75 分。点击选项直接保存，可点击“标记”待复查。</span>\r
                  <button @click="showExamInstructionStrip = false" class="text-[#2B5B2E]/70 dark:text-emerald-300/80 hover:text-[#2B5B2E] dark:hover:text-emerald-100 font-bold shrink-0 cursor-pointer">收起 ✕</button>\r
                </div>\r
\r
                <!-- 浅蓝题号标题条 -->\r
                <div class="bg-[#EEF5FC] dark:bg-[#1C283B] border-b border-[#D4E4F4] dark:border-slate-700 px-4 py-2.5 flex items-center justify-between flex-wrap gap-2">\r
                  <div class="flex items-center gap-2 flex-wrap">\r
                    <button v-if="isExamNavCollapsed" @click="isExamNavCollapsed = false"\r
                      class="px-2.5 py-1 bg-white dark:bg-slate-800 border border-[#B8D4F0] dark:border-slate-600 text-[#0D7BE5] dark:text-sky-300 rounded text-xs font-bold hover:bg-[#F5FAFF] dark:hover:bg-slate-700 cursor-pointer">\r
                      展开答题卡 ▶\r
                    </button>\r
                    <span class="px-2.5 py-0.5 bg-[#0D7BE5] text-white rounded text-xs font-mono font-extrabold">\r
                      {{ String(examCurrentIndex + 1).padStart(2, '0') }}\r
                    </span>\r
                    <span class="text-sm font-bold text-slate-800 dark:text-slate-100">\r
                      第 {{ examCurrentIndex + 1 }} / {{ examQuestions.length }} 题\r
                    </span>\r
                    <span class="px-2 py-0.5 bg-white dark:bg-slate-800 border border-[#D4E4F4] dark:border-slate-600 text-slate-600 dark:text-slate-300 rounded text-xs font-medium">\r
                      {{ currentExamQuestion.domain }}\r
                    </span>\r
                  </div>\r
                  <div class="flex items-center gap-2">\r
                    <button v-if="!showExamInstructionStrip" @click="showExamInstructionStrip = true"\r
                      class="text-xs text-[#0D7BE5] dark:text-sky-400 hover:underline cursor-pointer">说明</button>\r
                    <button @click="toggleExamFlag(currentExamQuestion.id)"\r
                      :class="examFlaggedMap[currentExamQuestion.id]\r
                        ? 'bg-[#EA6A15] text-white border-[#EA6A15]'\r
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-[#CBD5E1] dark:border-slate-600 hover:border-[#EA6A15] hover:text-[#EA6A15]'"\r
                      class="px-3 py-1 rounded border text-xs font-bold transition cursor-pointer">\r
                      {{ examFlaggedMap[currentExamQuestion.id] ? '★ 已标记' : '☆ 标记' }}\r
                    </button>\r
                  </div>\r
                </div>\r
\r
                <!-- 考场手算草稿区（不带自动计算器） -->\r
                <div v-if="showExamDraftPad" class="bg-[#FFFCE6] dark:bg-amber-950/40 border-b border-[#F3E19D] dark:border-amber-700/50 p-3.5 space-y-2">\r
                  <div class="flex items-center justify-between text-xs">\r
                    <span class="font-bold text-amber-800 dark:text-amber-300">考场演算草稿纸（适合手算 8421 / 子网步长 / IP分片 / PERT）</span>\r
                    <div class="flex items-center gap-3">\r
                      <button @click="examDraftPadText = ''" class="text-slate-600 dark:text-slate-300 hover:text-rose-600 cursor-pointer">清空草稿</button>\r
                      <button @click="showExamDraftPad = false" class="text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer">收起 ✕</button>\r
                    </div>\r
                  </div>\r
                  <textarea v-model="examDraftPadText" rows="4"\r
                    placeholder="例如：/21 => 256-248=8，第3字节 128~135，广播 135.255，最大主机 135.254..."\r
                    class="w-full p-2.5 rounded border border-[#E5D38E] dark:border-amber-700/50 bg-white dark:bg-slate-900 font-mono text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0D7BE5]"></textarea>\r
                </div>\r
\r
                <!-- 题干与 A/B/C/D 选项（受 examFontZoom 缩放控制） -->\r
                <div class="p-5 sm:p-7 space-y-5 flex-1" :style="{ fontSize: (15 * examFontZoom / 100) + 'px' }">\r
                  <div class="font-semibold text-slate-900 dark:text-slate-100 prose dark:prose-invert max-w-none leading-relaxed" v-html="renderStemMarkdown(currentExamQuestion.title)"></div>\r
\r
                  <div class="space-y-2.5">\r
                    <div v-for="opt in currentExamDisplayOptions" :key="opt.displayKey"\r
                      @click="selectExamOption(opt.displayKey)"\r
                      :class="examDisplayAnswers[currentExamQuestion.id] === opt.displayKey\r
                        ? 'border-[#0D7BE5] bg-[#EEF6FF] dark:bg-sky-950/50 text-[#0A4D94] dark:text-sky-200 font-semibold'\r
                        : 'border-slate-200 dark:border-slate-700 hover:border-[#60A5FA] hover:bg-slate-50 dark:hover:bg-slate-800/70 text-slate-800 dark:text-slate-200 bg-white dark:bg-[#1E2536]'"\r
                      class="px-4 py-3 rounded-md border transition cursor-pointer flex items-center justify-between gap-3">\r
                      <div class="flex items-start gap-3 min-w-0">\r
                        <span class="w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono font-bold shrink-0 mt-0.5"\r
                          :class="examDisplayAnswers[currentExamQuestion.id] === opt.displayKey\r
                            ? 'bg-[#0D7BE5] text-white border border-[#0D7BE5]'\r
                            : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-400 dark:border-slate-500'">\r
                          {{ opt.displayKey }}\r
                        </span>\r
                        <span class="leading-relaxed" v-html="formatOptionHtml(opt.text)"></span>\r
                      </div>\r
                      <span v-if="examDisplayAnswers[currentExamQuestion.id] === opt.displayKey" class="text-xs text-[#0D7BE5] dark:text-sky-300 font-bold shrink-0">已选</span>\r
                    </div>\r
                  </div>\r
                </div>\r
\r
                <!-- 底部官方操作栏 -->\r
                <div class="bg-[#F4F7FA] dark:bg-[#151B27] border-t border-[#E2E8F0] dark:border-slate-700 px-4 py-3 flex items-center justify-between flex-wrap gap-2">\r
                  <div class="flex items-center gap-2">\r
                    <button @click="examCurrentIndex = Math.max(0, examCurrentIndex - 1)" :disabled="examCurrentIndex === 0"\r
                      class="px-4 py-1.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 cursor-pointer">\r
                      上一题\r
                    </button>\r
                    <button @click="examCurrentIndex = Math.min(examQuestions.length - 1, examCurrentIndex + 1)" :disabled="examCurrentIndex >= examQuestions.length - 1"\r
                      class="px-5 py-1.5 bg-[#1677D2] hover:bg-[#1262B0] text-white rounded text-xs sm:text-sm font-bold transition disabled:opacity-40 cursor-pointer">\r
                      下一题\r
                    </button>\r
                    <button @click="toggleExamFlag(currentExamQuestion.id)"\r
                      :class="examFlaggedMap[currentExamQuestion.id] ? 'bg-[#FFF4E5] dark:bg-amber-950/60 text-[#C2510A] dark:text-amber-300 border-[#F5B971] dark:border-amber-700/60' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700'"\r
                      class="px-3.5 py-1.5 rounded border text-xs font-semibold transition cursor-pointer">\r
                      {{ examFlaggedMap[currentExamQuestion.id] ? '★ 取消标记' : '☆ 标记' }}\r
                    </button>\r
                  </div>\r
\r
                  <div class="flex items-center gap-2">\r
                    <button @click="showExamDraftPad = !showExamDraftPad"\r
                      :class="showExamDraftPad ? 'bg-[#FFFCE6] dark:bg-amber-950/60 border-[#E5D38E] dark:border-amber-700 text-amber-900 dark:text-amber-200 font-bold' : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'"\r
                      class="px-3 py-1.5 rounded border text-xs font-semibold transition cursor-pointer">\r
                      草稿纸\r
                    </button>\r
                    <div class="inline-flex items-center bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded overflow-hidden text-xs">\r
                      <button @click="examFontZoom = Math.max(85, examFontZoom - 10)" title="缩小字号"\r
                        class="px-2.5 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold cursor-pointer">⊖ 缩小</button>\r
                      <span class="px-2 py-1.5 border-x border-slate-200 dark:border-slate-600 font-mono text-slate-600 dark:text-slate-300">{{ examFontZoom }}%</span>\r
                      <button @click="examFontZoom = Math.min(140, examFontZoom + 10)" title="放大字号"\r
                        class="px-2.5 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold cursor-pointer">⊕ 放大</button>\r
                    </div>\r
                  </div>\r
                </div>\r
              </div>\r
            </div>\r
          </div>\r
\r
          <!-- 科目一交卷报告（含官方“交卷成功！请您不要关机！”连考过渡横幅 + 一键进入整套 4 题下午卷） -->\r
          <div v-else-if="examState.isSubmitted && !paperExamState.isStarted && !paperExamState.isSubmitted" class="space-y-6">\r
            <!-- 官方软考机考连考过渡横幅 -->\r
            <div class="rounded-2xl overflow-hidden border border-[#B8D4F0] shadow-md bg-white">\r
              <div class="bg-gradient-to-b from-[#0D7BE5] to-[#1078E0] text-white px-6 py-7 text-center rounded-b-[2rem] shadow-xs space-y-2">\r
                <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-xs font-semibold">\r
                  <lucide-icon name="check-circle-2" class="w-4 h-4 text-[#FFE57F]"></lucide-icon>\r
                  科目一已成功提交 · 机位号 001\r
                </div>\r
                <h2 class="text-2xl sm:text-3xl font-black tracking-wide">交卷成功！请您不要关机！</h2>\r
                <p class="text-xs sm:text-sm text-white/90 max-w-2xl mx-auto">\r
                  {{ selectedExamSubject === '软考网络工程师'\r
                    ? '本场为 240 分钟双科连考，您可点击下方“继续作答下一科”直接进入科目二（应用技术），也可先查看下方科目一成绩与逐题复盘。'\r
                    : '您的答卷已安全上传并完成自动阅卷，请核对下方成绩报告与错题复盘。' }}\r
                </p>\r
                <div class="pt-3 flex items-center justify-center flex-wrap gap-3">\r
                  <button v-if="selectedExamSubject === '软考网络工程师'"\r
                    @click="startAfternoonPaperExam(selectedAfternoonYear, examCarryoverSeconds, examResult.score)"\r
                    class="px-6 py-2.5 bg-[#1677D2] hover:bg-[#0D5DB0] text-white border border-white/40 rounded-lg text-sm font-extrabold shadow cursor-pointer transition">\r
                    继续作答下一科（+{{ Math.floor(examCarryoverSeconds / 60) }}m 结转）→\r
                  </button>\r
                  <button @click="resetExamToLobby()"\r
                    class="px-5 py-2.5 bg-[#EA6A15] hover:bg-[#D95D0B] text-white rounded-lg text-sm font-extrabold shadow cursor-pointer transition">\r
                    交卷离场（返回大厅）\r
                  </button>\r
                </div>\r
              </div>\r
            </div>\r
\r
            <div class="rc-card p-6 sm:p-8 text-center space-y-6">\r
              <div :class="examResult.is_pass ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30'"\r
                class="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto shadow-md">\r
                <lucide-icon :name="examResult.is_pass ? 'trophy' : 'flame'" class="w-8 h-8"></lucide-icon>\r
              </div>\r
\r
              <div>\r
                <div :class="examResult.is_pass ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'" class="text-3xl font-black font-mono">\r
                  {{ examResult.score }} <span class="text-base font-normal text-slate-500 dark:text-zinc-400">/ {{ examResult.total }} 分</span>\r
                </div>\r
                <div class="text-base font-extrabold text-slate-800 dark:text-zinc-100 mt-1">\r
                  {{ examResult.is_pass ?'恭喜！科目一达到及格线（≥45分）':'科目一尚未达标（标准 45 分及格线），请务必下方逐题复盘！'}}\r
                </div>\r
                <div class="text-xs text-slate-500 dark:text-zinc-400 mt-1.5 flex items-center justify-center flex-wrap gap-2">\r
                  <span class="inline-flex items-center gap-1"><lucide-icon name="timer" class="w-3.5 h-3.5"></lucide-icon> 用时 {{ Math.floor(examResult.duration_seconds / 60) }} 分 {{ examResult.duration_seconds % 60 }} 秒</span>\r
                  <span>·</span>\r
                  <span class="text-emerald-600 dark:text-emerald-400 font-bold"><lucide-icon name="check-circle-2" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 做对 {{ examResult.correct_count }} 题</span>\r
                  <span>·</span>\r
                  <span class="text-rose-600 dark:text-rose-400 font-bold"><lucide-icon name="circle-x" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 错误/未答 {{ examResult.wrong_count }} 题</span>\r
                  <span v-if="examResult.unanswered_count > 0" class="px-2 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-400 font-bold">\r
                    含未作答 {{ examResult.unanswered_count }} 题\r
                  </span>\r
                </div>\r
              </div>\r
\r
              <!-- 240 分钟连考时间结转提示条 -->\r
              <div v-if="selectedExamSubject === '软考网络工程师'" class="max-w-xl mx-auto p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-800 dark:text-amber-200 space-y-1">\r
                <div class="font-bold flex items-center justify-center gap-1.5"><lucide-icon name="timer" class="w-3.5 h-3.5"></lucide-icon> 240 分钟机考连考·时间结转计算</div>\r
                <div>\r
                  上午提前交卷省余时间已按官方上限（最多 30 分钟）自动结转：<strong class="font-mono text-amber-600 dark:text-amber-300">+{{ Math.floor(examCarryoverSeconds / 60) }} 分 {{ examCarryoverSeconds % 60 }} 秒</strong>，\r
                  切入科目二整套 4 题卷可用总时长 <strong class="font-mono">{{ Math.floor((7200 + examCarryoverSeconds) / 60) }} 分钟</strong>！\r
                </div>\r
              </div>\r
\r
              <!-- 各知识域得分与雷达图 -->\r
              <div class="max-w-md mx-auto h-64">\r
                <canvas id="examRadarChart"></canvas>\r
              </div>\r
\r
              <div class="flex justify-center flex-wrap gap-3">\r
                <button v-if="selectedExamSubject === '软考网络工程师'"\r
                  @click="startAfternoonPaperExam(selectedAfternoonYear, examCarryoverSeconds, examResult.score)"\r
                  class="px-6 py-2.5 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white rounded-xl text-xs font-bold transition shadow-md cursor-pointer flex items-center gap-1.5">\r
                  <span><lucide-icon name="arrow-right" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 连考切入科目二：整套 4 题 75 分仿真卷 (+{{ Math.floor(examCarryoverSeconds / 60) }}m结转)</span>\r
                </button>\r
                <button @click="resetExamToLobby()" class="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold transition shadow cursor-pointer">\r
                  返回考场大厅\r
                </button>\r
                <button @click="startWrongPractice('wrong')" class="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition shadow cursor-pointer">\r
                  <lucide-icon name="flame" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 立即重练本卷错题\r
                </button>\r
              </div>\r
            </div>\r
\r
            <!-- 模考逐题深度复盘区 -->\r
            <div v-if="examResult.review_items && examResult.review_items.length > 0" class="rc-card p-5 sm:p-6 space-y-5">\r
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-white/10">\r
                <div>\r
                  <h3 class="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">\r
                    <span><lucide-icon name="search" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon></span> 科目一逐题深度复盘\r
                  </h3>\r
                  <p class="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">\r
                    对照“你的选择”与“标准答案”，每一道错题与未答题均已自动归入错题本并排入艾宾浩斯复习\r
                  </p>\r
                </div>\r
                <div class="flex items-center gap-1.5 flex-wrap text-xs">\r
                  <button @click="examReviewFilter = 'wrong'"\r
                    :class="examReviewFilter === 'wrong' ? 'bg-rose-600 text-white font-bold shadow-xs' : 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300'"\r
                    class="px-3 py-1.5 rounded-lg transition cursor-pointer">\r
                    <lucide-icon name="circle-x" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 仅看错题/未答 ({{ examResult.wrong_count }})\r
                  </button>\r
                  <button v-if="examResult.unanswered_count > 0" @click="examReviewFilter = 'unanswered'"\r
                    :class="examReviewFilter === 'unanswered' ? 'bg-amber-600 text-white font-bold shadow-xs' : 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300'"\r
                    class="px-3 py-1.5 rounded-lg transition cursor-pointer">\r
                    <lucide-icon name="circle-dot" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 仅看未作答 ({{ examResult.unanswered_count }})\r
                  </button>\r
                  <button @click="examReviewFilter = 'all'"\r
                    :class="examReviewFilter === 'all' ? 'bg-indigo-600 text-white font-bold shadow-xs' : 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300'"\r
                    class="px-3 py-1.5 rounded-lg transition cursor-pointer">\r
                    <lucide-icon name="clipboard-list" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 查看全卷 ({{ examResult.review_items.length }})\r
                  </button>\r
                </div>\r
              </div>\r
\r
              <div v-if="filteredExamReviews.length === 0" class="py-10 text-center text-sm text-emerald-600 dark:text-emerald-400 font-bold">\r
                <lucide-icon name="sparkles" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 当前筛选下没有错题，全卷表现非常扎实！可切换「查看全卷」回看全部解析。\r
              </div>\r
\r
              <div v-else class="space-y-4">\r
                <div v-for="item in filteredExamReviews" :key="item.question.id"\r
                  class="p-4 sm:p-5 rounded-2xl border space-y-3"\r
                  :class="item.is_correct ? 'border-emerald-500/25 bg-emerald-500/[0.03]' : (!item.is_answered ? 'border-amber-500/30 bg-amber-500/[0.04]' : 'border-rose-500/30 bg-rose-500/[0.04]')">\r
                  <div class="flex items-center justify-between flex-wrap gap-2">\r
                    <div class="flex items-center gap-2 flex-wrap text-xs">\r
                      <span class="px-2 py-0.5 rounded-md bg-slate-200/80 dark:bg-white/10 text-slate-800 dark:text-zinc-200 font-mono font-bold">\r
                        第 {{ item.index }} 题\r
                      </span>\r
                      <span class="px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 font-bold">\r
                        {{ item.question.domain }}\r
                      </span>\r
                      <span v-if="item.is_correct" class="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold">\r
                        <lucide-icon name="check-circle-2" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 答对 (+1分)\r
                      </span>\r
                      <span v-else-if="!item.is_answered" class="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400 font-bold">\r
                        <lucide-icon name="circle-dot" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 未作答 (0分)\r
                      </span>\r
                      <span v-else class="px-2 py-0.5 rounded-md bg-rose-500/15 text-rose-600 dark:text-rose-400 font-bold">\r
                        <lucide-icon name="circle-x" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 答错 (0分)\r
                      </span>\r
                    </div>\r
                    <div class="text-xs font-mono">\r
                      <span class="text-slate-500 dark:text-zinc-400">你的作答：</span>\r
                      <strong :class="item.is_correct ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'">\r
                        {{ item.is_answered ? getExamDisplayKey(item.question, item.user_answer) : '未作答' }}\r
                      </strong>\r
                      <span class="mx-2 text-slate-400">|</span>\r
                      <span class="text-slate-500 dark:text-zinc-400">正确答案：</span>\r
                      <strong class="text-emerald-600 dark:text-emerald-400">{{ item.question._displayCorrectAnswer || item.question.answer }}</strong>\r
                    </div>\r
                  </div>\r
\r
                  <div class="text-sm font-bold text-slate-900 dark:text-zinc-100 leading-relaxed prose dark:prose-invert max-w-none"\r
                    v-html="renderStemMarkdown(item.question.title)"></div>\r
\r
                  <div v-if="item.question._displayOptions && item.question._displayOptions.length" class="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">\r
                    <div v-for="opt in item.question._displayOptions" :key="opt.displayKey"\r
                      class="px-3 py-2 rounded-xl border flex items-start gap-2"\r
                      :class="opt.displayKey === item.question._displayCorrectAnswer\r
                        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200 font-bold'\r
                        : (item.is_answered && opt.displayKey === getExamDisplayKey(item.question, item.user_answer)\r
                          ? 'border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300 font-bold'\r
                          : 'border-slate-200/70 dark:border-white/[0.08] text-slate-600 dark:text-zinc-400')">\r
                      <span class="font-mono font-bold shrink-0">{{ opt.displayKey }}.</span>\r
                      <span class="leading-relaxed" v-html="formatOptionHtml(opt.text)"></span>\r
                    </div>\r
                  </div>\r
\r
                  <div class="p-4 rounded-xl bg-white/80 dark:bg-zinc-950/60 border border-slate-200/70 dark:border-white/[0.08] text-sm space-y-1.5">\r
                    <div class="font-bold text-indigo-600 dark:text-indigo-400"><lucide-icon name="book-open" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 官方考点解析</div>\r
                    <div class="text-slate-700 dark:text-zinc-200 leading-7 prose dark:prose-invert max-w-none"\r
                      v-html="renderStemMarkdown(cleanExplanation(item.question.explanation, item.question))"></div>\r
                  </div>\r
                </div>\r
              </div>\r
            </div>\r
          </div>\r
\r
          <!-- 科目二：官方软考机考全真模拟界面（#0D7BE5 湛蓝顶栏 + #EBF4E3 护眼绿工作区 + 上下左右分栏） -->\r
          <div v-else-if="paperExamState.isStarted && !paperExamState.isSubmitted"\r
            class="max-w-[1260px] mx-auto rounded-xl border border-[#B8D0B0] dark:border-slate-700/80 shadow-lg bg-[#EBF4E3] dark:bg-[#131823]">\r
            <!-- 官方湛蓝考试顶栏（外层不设 overflow-hidden，确保 sticky 贴合全局 60px 导航下方不遮挡内容） -->\r
            <div class="bg-gradient-to-r from-[#0D7BE5] to-[#1078E0] text-white px-4 py-2.5 flex items-center justify-between flex-wrap gap-3 lg:sticky lg:top-[60px] z-30 rounded-t-xl shadow-sm">\r
              <div class="flex items-center gap-2.5 min-w-0">\r
                <div class="w-9 h-9 rounded-full bg-white/20 border border-white/40 flex items-center justify-center shrink-0">\r
                  <lucide-icon name="user" class="w-5 h-5 text-white"></lucide-icon>\r
                </div>\r
                <div class="leading-tight min-w-0">\r
                  <div class="text-xs font-bold truncate">{{ currentUsername || '考生' }}</div>\r
                  <div class="text-[11px] text-white/85 font-mono">准考证：RK2027-001</div>\r
                </div>\r
              </div>\r
\r
              <div class="text-center hidden md:block">\r
                <div class="text-[11px] text-white/85 tracking-wide">\r
                  计算机技术与软件专业技术资格（水平）考试\r
                  <span v-if="paperExamState.carryoverSeconds > 0" class="ml-1 px-1.5 py-0.5 rounded bg-white/20 text-[#FFE57F] font-mono">+{{ Math.floor(paperExamState.carryoverSeconds / 60) }}m结转</span>\r
                </div>\r
                <div class="text-sm font-extrabold tracking-wide">\r
                  {{ paperExamState.morningScore >= 0 ? '240m 连考 · 网络工程师 · 应用技术' : '网络工程师 · 应用技术（科目二 · ' + paperExamState.year + '）' }}\r
                </div>\r
              </div>\r
\r
              <div class="flex items-center gap-2.5 sm:gap-3 flex-wrap">\r
                <span class="hidden sm:inline-block text-xs bg-white/15 px-2.5 py-1 rounded border border-white/25 font-mono">\r
                  机位号：001\r
                </span>\r
                <div class="px-3 py-1 rounded bg-[#084B94]/80 border border-white/25 font-mono text-sm sm:text-base font-extrabold text-[#FFE57F] tabular-nums">\r
                  剩余时间：{{ formatOfficialHMS(paperExamState.remainingSeconds) }}\r
                </div>\r
                <button @click="openOfficialSubmitConfirm('paper')" :disabled="paperExamState.isSubmitting"\r
                  class="px-4 py-1.5 bg-[#EA6A15] hover:bg-[#D95D0B] disabled:opacity-50 text-white rounded text-xs sm:text-sm font-extrabold shadow-sm transition cursor-pointer">\r
                  {{ paperExamState.isSubmitting ? '阅卷中...' : '交卷' }}\r
                </button>\r
              </div>\r
            </div>\r
\r
            <!-- 科目二主体：左侧大题导航 + 右侧上下左右分栏 -->\r
            <div class="p-2.5 sm:p-3.5 flex flex-col lg:flex-row gap-3 items-start">\r
              <!-- 左侧：试题一 ~ 试题四导航卡 -->\r
              <aside v-if="!isExamNavCollapsed"\r
                class="w-full lg:w-[272px] shrink-0 bg-white dark:bg-[#1A202E] rounded-lg border border-[#C6DEC0] dark:border-slate-700/80 shadow-xs p-3 flex flex-col gap-2.5 lg:sticky lg:top-[126px]">\r
                <div class="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-700">\r
                  <div class="flex items-center gap-1.5">\r
                    <span class="w-2 h-4 rounded-xs bg-[#0D7BE5] inline-block"></span>\r
                    <span class="font-extrabold text-sm text-slate-800 dark:text-slate-100">案例答题卡</span>\r
                    <span class="text-xs font-mono text-slate-500 dark:text-slate-400">({{ paperExamFilledCount }}/{{ paperExamTotalBlanks }})</span>\r
                  </div>\r
                  <button @click="isExamNavCollapsed = true" title="收起左侧答题卡"\r
                    class="px-2 py-0.5 text-xs text-slate-500 dark:text-slate-400 hover:text-[#0D7BE5] hover:bg-slate-100 dark:hover:bg-slate-800 rounded cursor-pointer">\r
                    收起 ◀\r
                  </button>\r
                </div>\r
\r
                <!-- 绿色填答进度条 -->\r
                <div class="space-y-1">\r
                  <div class="flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-300">\r
                    <span>填空进度</span>\r
                    <span class="font-mono text-[#1CA54C] dark:text-emerald-400">{{ paperExamTotalBlanks ? Math.round((paperExamFilledCount / paperExamTotalBlanks) * 100) : 0 }}%</span>\r
                  </div>\r
                  <div class="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">\r
                    <div class="h-full bg-[#1CA54C] transition-all duration-300"\r
                      :style="{ width: (paperExamTotalBlanks ? Math.round((paperExamFilledCount / paperExamTotalBlanks) * 100) : 0) + '%' }"></div>\r
                  </div>\r
                </div>\r
\r
                <!-- 试题一 ~ 试题四列表（含小题圆点状态） -->\r
                <div class="space-y-2">\r
                  <button v-for="(c, cIdx) in paperExamState.cases" :key="c.id"\r
                    @click="paperExamState.activeIdx = cIdx; scrollToTop()"\r
                    :class="[\r
                      getPaperCaseFilledCount(c) >= getPaperCaseTotalBlanks(c) && getPaperCaseTotalBlanks(c) > 0\r
                        ? 'bg-[#1D8A43] text-white'\r
                        : (getPaperCaseFilledCount(c) > 0 ? 'bg-[#1976D2] text-white' : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700'),\r
                      paperExamState.activeIdx === cIdx ? 'border-2 border-[#EA6A15] shadow-xs' : 'border border-slate-300 dark:border-slate-600'\r
                    ]"\r
                    class="w-full p-2.5 rounded text-left transition cursor-pointer space-y-1.5">\r
                    <div class="flex items-center justify-between text-xs font-mono">\r
                      <span class="font-extrabold">试题 {{ c.paper_number }} ({{ c.total_score }}分)</span>\r
                      <span class="font-bold">{{ getPaperCaseFilledCount(c) }}/{{ getPaperCaseTotalBlanks(c) }}</span>\r
                    </div>\r
                    <div class="text-[11px] line-clamp-1 opacity-90">{{ c.title }}</div>\r
                    <div class="flex items-center gap-1.5 flex-wrap pt-0.5">\r
                      <span v-for="sq in (c.questions || [])" :key="sq.sub_index"\r
                        class="inline-flex items-center gap-0.5 text-[10px] font-mono opacity-95">\r
                        <span>{{ (sq.blanks || []).length > 0 && (sq.blanks || []).every(b => (getPaperBlankAnswer(c.id, sq.sub_index, b.index) || '').trim() !== '') ? '●' : '○' }}</span>\r
                        <span>Q{{ sq.sub_index }}</span>\r
                      </span>\r
                    </div>\r
                  </button>\r
                </div>\r
\r
                <!-- 图例 -->\r
                <div class="pt-2 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-300 flex-wrap gap-1">\r
                  <span class="flex items-center gap-1"><span class="w-3 h-3 rounded-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 inline-block"></span>未答</span>\r
                  <span class="flex items-center gap-1"><span class="w-3 h-3 rounded-xs bg-[#1976D2] inline-block"></span>部分</span>\r
                  <span class="flex items-center gap-1"><span class="w-3 h-3 rounded-xs bg-[#1D8A43] inline-block"></span>已答</span>\r
                  <span class="flex items-center gap-1"><span class="w-3 h-3 rounded-xs bg-white dark:bg-slate-800 border-2 border-[#EA6A15] inline-block"></span>当前</span>\r
                </div>\r
              </aside>\r
\r
              <!-- 右侧：官方分栏作答区 -->\r
              <div v-if="activePaperCase" class="flex-1 w-full min-w-0 bg-white dark:bg-[#1A202E] rounded-lg border border-[#C6DEC0] dark:border-slate-700/80 shadow-xs overflow-hidden flex flex-col">\r
                <!-- 浅蓝题头与缩放工具栏 -->\r
                <div class="bg-[#EEF5FC] dark:bg-[#1C283B] border-b border-[#D4E4F4] dark:border-slate-700 px-4 py-2.5 flex items-center justify-between flex-wrap gap-2">\r
                  <div class="flex items-center gap-2 flex-wrap min-w-0">\r
                    <button v-if="isExamNavCollapsed" @click="isExamNavCollapsed = false"\r
                      class="px-2.5 py-1 bg-white dark:bg-slate-800 border border-[#B8D4F0] dark:border-slate-600 text-[#0D7BE5] dark:text-sky-300 rounded text-xs font-bold hover:bg-[#F5FAFF] dark:hover:bg-slate-700 cursor-pointer">\r
                      展开答题卡 ▶\r
                    </button>\r
                    <span class="px-2.5 py-0.5 bg-[#0D7BE5] text-white rounded text-xs font-extrabold">\r
                      {{ activePaperCase.year }} · 试题 {{ activePaperCase.paper_number }}\r
                    </span>\r
                    <span class="text-sm font-extrabold text-slate-900 dark:text-slate-100 truncate">{{ activePaperCase.title }}</span>\r
                    <span class="px-2 py-0.5 bg-white dark:bg-slate-800 border border-[#D4E4F4] dark:border-slate-600 text-slate-600 dark:text-slate-300 rounded text-xs font-mono">满分 {{ activePaperCase.total_score }} 分</span>\r
                  </div>\r
\r
                  <div class="flex items-center gap-2">\r
                    <button @click="showExamDraftPad = !showExamDraftPad"\r
                      :class="showExamDraftPad ? 'bg-[#FFFCE6] dark:bg-amber-950/60 border-[#E5D38E] dark:border-amber-700 text-amber-900 dark:text-amber-200 font-bold' : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'"\r
                      class="px-2.5 py-1 rounded border text-xs font-semibold transition cursor-pointer">\r
                      草稿纸\r
                    </button>\r
                    <div class="inline-flex items-center bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded overflow-hidden text-xs">\r
                      <button @click="examFontZoom = Math.max(85, examFontZoom - 10)" title="缩小字号"\r
                        class="px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold cursor-pointer">⊖ 缩小</button>\r
                      <span class="px-1.5 py-1 border-x border-slate-200 dark:border-slate-600 font-mono text-slate-600 dark:text-slate-300">{{ examFontZoom }}%</span>\r
                      <button @click="examFontZoom = Math.min(140, examFontZoom + 10)" title="放大字号"\r
                        class="px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold cursor-pointer">⊕ 放大</button>\r
                    </div>\r
                  </div>\r
                </div>\r
\r
                <!-- 科目二草稿区 -->\r
                <div v-if="showExamDraftPad" class="bg-[#FFFCE6] dark:bg-amber-950/40 border-b border-[#F3E19D] dark:border-amber-700/50 p-3.5 space-y-2">\r
                  <div class="flex items-center justify-between text-xs">\r
                    <span class="font-bold text-amber-800 dark:text-amber-300">科目二案例演算草稿纸（可记录 VLSM 网段表、VLAN 规划、端口对应关系）</span>\r
                    <button @click="showExamDraftPad = false" class="text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer">收起 ✕</button>\r
                  </div>\r
                  <textarea v-model="examDraftPadText" rows="4"\r
                    placeholder="在这里梳理拓扑接口、子网划分草稿、OSPF 反掩码..."\r
                    class="w-full p-2.5 rounded border border-[#E5D38E] dark:border-amber-700/50 bg-white dark:bg-slate-900 font-mono text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0D7BE5]"></textarea>\r
                </div>\r
\r
                <!-- 上部：可滚动题干背景与拓扑图 -->\r
                <div class="max-h-[42vh] overflow-y-auto rc-scroll p-4 sm:p-5 border-b-2 border-[#CBD5E1] dark:border-slate-700 bg-white dark:bg-[#1A202E] space-y-4"\r
                  :style="{ fontSize: (14 * examFontZoom / 100) + 'px' }">\r
                  <div class="kb-prose dark:prose-invert !max-w-none !p-0 leading-7 text-slate-800 dark:text-slate-200"\r
                    v-html="renderMarkdown(activePaperCase.background)"></div>\r
                  <pre v-if="activePaperCase.topology_text" class="obsidian-surface text-emerald-400 p-4 rounded-lg font-mono text-xs overflow-x-auto border border-slate-700 leading-relaxed">{{ activePaperCase.topology_text }}</pre>\r
                </div>\r
\r
                <!-- 下部：左题右空分栏作答区 -->\r
                <div class="divide-y divide-slate-200 dark:divide-slate-700">\r
                  <div v-for="subQ in (activePaperCase.questions || [])" :key="subQ.sub_index"\r
                    class="grid grid-cols-1 lg:grid-cols-12">\r
                    <!-- 左栏：小题题干 -->\r
                    <div class="lg:col-span-6 p-4 bg-[#FAFCFF] dark:bg-[#151B27] lg:border-r border-slate-200 dark:border-slate-700 space-y-2.5"\r
                      :style="{ fontSize: (14 * examFontZoom / 100) + 'px' }">\r
                      <div class="flex items-center justify-between gap-2">\r
                        <h4 class="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">\r
                          <span class="px-2 py-0.5 rounded bg-[#0D7BE5] text-white text-xs font-bold shrink-0">问题 {{ subQ.sub_index }}</span>\r
                          <span>{{ subQ.title }}</span>\r
                        </h4>\r
                        <span class="text-xs font-mono text-slate-500 dark:text-slate-400 shrink-0">{{ subQ.blanks ? subQ.blanks.reduce((s, b) => s + b.score, 0) : 0 }} 分</span>\r
                      </div>\r
                      <pre v-if="subQ.question" class="text-[13px] text-slate-800 dark:text-slate-200 leading-6 font-mono whitespace-pre-wrap bg-white dark:bg-[#1E2536] p-3 rounded border border-slate-200 dark:border-slate-700">{{ subQ.question }}</pre>\r
                    </div>\r
\r
                    <!-- 右栏：作答填空框 -->\r
                    <div class="lg:col-span-6 p-4 bg-white dark:bg-[#1A202E] space-y-2.5">\r
                      <div v-for="b in (subQ.blanks || [])" :key="b.index"\r
                        class="p-2.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 space-y-1.5">\r
                        <div class="flex items-center justify-between text-xs">\r
                          <label class="font-bold text-slate-800 dark:text-slate-100">\r
                            空 ({{ b.index }}) <span v-if="b.prompt" class="font-normal text-slate-500 dark:text-slate-400">· {{ b.prompt }}</span>\r
                          </label>\r
                          <span class="font-mono text-slate-500 dark:text-slate-400 shrink-0 ml-2">{{ b.score }}分</span>\r
                        </div>\r
                        <input :value="getPaperBlankAnswer(activePaperCase.id, subQ.sub_index, b.index)"\r
                          @input="setPaperBlankAnswer(activePaperCase.id, subQ.sub_index, b.index, $event.target.value)"\r
                          type="text"\r
                          autocomplete="off"\r
                          autocapitalize="none"\r
                          autocorrect="off"\r
                          spellcheck="false"\r
                          :placeholder="'输入空 (' + b.index + ') 答案...'"\r
                          class="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded font-mono text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0D7BE5]">\r
                      </div>\r
                    </div>\r
                  </div>\r
                </div>\r
\r
                <!-- 底部官方操作栏 -->\r
                <div class="bg-[#F4F7FA] dark:bg-[#151B27] border-t border-[#E2E8F0] dark:border-slate-700 px-4 py-3 flex items-center justify-between flex-wrap gap-2">\r
                  <button @click="paperExamState.activeIdx = Math.max(0, paperExamState.activeIdx - 1); scrollToTop()"\r
                    :disabled="paperExamState.activeIdx === 0"\r
                    class="px-4 py-1.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 cursor-pointer">\r
                    上一道大题\r
                  </button>\r
                  <div class="flex items-center gap-2">\r
                    <button v-if="paperExamState.activeIdx < paperExamState.cases.length - 1"\r
                      @click="paperExamState.activeIdx++; scrollToTop()"\r
                      class="px-5 py-1.5 bg-[#1677D2] hover:bg-[#1262B0] text-white rounded text-xs sm:text-sm font-bold cursor-pointer">\r
                      下一道大题\r
                    </button>\r
                    <button @click="openOfficialSubmitConfirm('paper')" :disabled="paperExamState.isSubmitting"\r
                      class="px-5 py-1.5 bg-[#EA6A15] hover:bg-[#D95D0B] disabled:opacity-50 text-white rounded text-xs sm:text-sm font-extrabold cursor-pointer">\r
                      {{ paperExamState.isSubmitting ? '阅卷中...' : '交卷' }}\r
                    </button>\r
                  </div>\r
                </div>\r
              </div>\r
            </div>\r
          </div>\r
\r
          <!-- 科目二整套卷交卷报告 & 240 分钟双科连考总成绩单 -->\r
          <div v-else-if="paperExamState.isSubmitted && paperExamResult" class="space-y-6">\r
            <div class="rc-card p-6 sm:p-8 text-center space-y-5">\r
              <div :class="(paperExamResult.morning_score >= 0 ? paperExamResult.both_passed : paperExamResult.is_pass)\r
                ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30'\r
                : 'bg-rose-500/15 text-rose-500 border border-rose-500/30'"\r
                class="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto shadow-md">\r
                <lucide-icon :name="(paperExamResult.morning_score >= 0 ? paperExamResult.both_passed : paperExamResult.is_pass) ? 'trophy' : 'flame'" class="w-8 h-8"></lucide-icon>\r
              </div>\r
\r
              <h3 class="text-xl font-black text-slate-900 dark:text-white">\r
                {{ paperExamResult.morning_score >= 0 ? '全国软考网络工程师 · 双科连考总成绩单' : (paperExamResult.year + ' · 科目二整套 4 题模考成绩单') }}\r
              </h3>\r
\r
              <!-- 双科成绩并排卡片 -->\r
              <div class="grid gap-3 max-w-xl mx-auto" :class="paperExamResult.morning_score >= 0 ? 'grid-cols-2' : 'grid-cols-1'">\r
                <div v-if="paperExamResult.morning_score >= 0" class="p-4 rounded-2xl border"\r
                  :class="paperExamResult.morning_score >= 45 ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-rose-500/10 border-rose-500/30'">\r
                  <div class="text-xs font-bold text-slate-500 dark:text-zinc-400"><lucide-icon name="book-open" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 科目一·综合知识</div>\r
                  <div class="text-3xl font-black font-mono mt-1" :class="paperExamResult.morning_score >= 45 ? 'text-emerald-500' : 'text-rose-500'">\r
                    {{ paperExamResult.morning_score }} <span class="text-sm font-normal text-slate-400">/ 75</span>\r
                  </div>\r
                  <div class="text-xs font-bold mt-1 inline-flex items-center gap-1" :class="paperExamResult.morning_score >= 45 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'">\r
                    <lucide-icon :name="paperExamResult.morning_score >= 45 ? 'check-circle-2' : 'circle-x'" class="w-3.5 h-3.5"></lucide-icon>\r
                    <span>{{ paperExamResult.morning_score >= 45 ? '合格 (≥45)' : '未达标 (<45)' }}</span>\r
                  </div>\r
                </div>\r
                <div class="p-4 rounded-2xl border"\r
                  :class="paperExamResult.is_pass ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-rose-500/10 border-rose-500/30'">\r
                  <div class="text-xs font-bold text-slate-500 dark:text-zinc-400"><lucide-icon name="book-marked" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 科目二·应用技术（4题）</div>\r
                  <div class="text-3xl font-black font-mono mt-1" :class="paperExamResult.is_pass ? 'text-emerald-500' : 'text-rose-500'">\r
                    {{ paperExamResult.earned_score }} <span class="text-sm font-normal text-slate-400">/ {{ paperExamResult.total_score }}</span>\r
                  </div>\r
                  <div class="text-xs font-bold mt-1 inline-flex items-center gap-1" :class="paperExamResult.is_pass ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'">\r
                    <lucide-icon :name="paperExamResult.is_pass ? 'check-circle-2' : 'circle-x'" class="w-3.5 h-3.5"></lucide-icon>\r
                    <span>{{ paperExamResult.is_pass ? '合格 (≥45)' : '未达标 (<45)' }}</span>\r
                  </div>\r
                </div>\r
              </div>\r
\r
              <p class="max-w-2xl mx-auto text-xs sm:text-sm font-semibold text-slate-700 dark:text-zinc-200 leading-relaxed">\r
                {{ paperExamResult.overall_analysis }}\r
              </p>\r
\r
              <div class="flex justify-center flex-wrap gap-3">\r
                <button @click="resetExamToLobby()" class="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold cursor-pointer">\r
                  返回机考大厅\r
                </button>\r
                <button @click="startWrongPractice('wrong')" class="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold cursor-pointer">\r
                  <lucide-icon name="flame" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 去错题本重练错空\r
                </button>\r
                <button @click="currentTab = 'dashboard'" class="px-5 py-2.5 bg-slate-100 dark:bg-white/[0.08] text-slate-700 dark:text-zinc-200 rounded-xl text-xs font-bold cursor-pointer">\r
                  查看双科看板\r
                </button>\r
              </div>\r
            </div>\r
\r
            <!-- 4 道大题逐题得分与逐空复盘 -->\r
            <div class="space-y-4">\r
              <div v-for="cr in (paperExamResult.case_results || [])" :key="cr.case_id" class="rc-card p-5 space-y-4">\r
                <div class="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-slate-200 dark:border-white/10">\r
                  <div>\r
                    <div class="text-xs text-amber-600 dark:text-amber-400 font-bold">试题 {{ cr.paper_number }} · {{ cr.category }}</div>\r
                    <div class="text-sm sm:text-base font-black text-slate-900 dark:text-white mt-0.5">{{ cr.title }}</div>\r
                  </div>\r
                  <div class="flex items-center gap-3">\r
                    <span class="text-base font-black font-mono" :class="cr.pass_rate >= 60 ? 'text-emerald-500' : 'text-rose-500'">\r
                      {{ cr.earned_score }} / {{ cr.total_score }} 分 ({{ Math.round(cr.pass_rate) }}%)\r
                    </span>\r
                    <button @click="paperResultExpanded[cr.case_id] = !paperResultExpanded[cr.case_id]"\r
                      class="px-3 py-1 rounded-lg bg-slate-100 dark:bg-white/[0.06] text-xs font-bold text-slate-600 dark:text-zinc-300 cursor-pointer">\r
                      {{ paperResultExpanded[cr.case_id] ? '收起逐空解析 ▴' : '展开逐空解析 ▾' }}\r
                    </button>\r
                  </div>\r
                </div>\r
\r
                <div v-if="paperResultExpanded[cr.case_id]" class="space-y-3">\r
                  <div v-if="paperExamState.cases && paperExamState.cases.find(x => x.id === cr.case_id)"\r
                    class="space-y-2">\r
                    <div v-for="sq in (paperExamState.cases.find(x => x.id === cr.case_id).questions || []).filter(x => x.explanation)"\r
                      :key="'pe-exp-' + sq.sub_index"\r
                      class="p-3.5 rounded-xl bg-indigo-50/80 dark:bg-indigo-950/30 border border-indigo-200/70 dark:border-indigo-500/25 text-xs text-slate-700 dark:text-zinc-200 leading-relaxed space-y-1">\r
                      <div class="font-bold text-indigo-700 dark:text-indigo-300"><lucide-icon name="compass" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 问题 {{ sq.sub_index }} 破题思路（{{ sq.title }}）</div>\r
                      <div class="prose prose-sm dark:prose-invert max-w-none leading-relaxed" v-html="renderMarkdown(sq.explanation)"></div>\r
                    </div>\r
                  </div>\r
                  <div v-for="br in (cr.blank_details || [])" :key="br.blank_key"\r
                    class="p-3.5 rounded-xl border text-xs space-y-1.5"\r
                    :class="br.is_correct ? 'bg-emerald-500/5 border-emerald-500/25' : 'bg-rose-500/5 border-rose-500/25'">\r
                    <div class="font-bold flex items-center justify-between">\r
                      <span :class="br.is_correct ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'">\r
                        {{ br.is_correct ? '✓' : '✕' }} {{ br.blank_key }} · 空 ({{ br.blank_index }})：{{ br.score }}/{{ br.max_score }} 分\r
                      </span>\r
                    </div>\r
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono">\r
                      <div class="p-2 rounded bg-slate-100 dark:bg-white/[0.04]">你的作答：<strong :class="br.is_correct ? 'text-emerald-500' : 'text-rose-500'">{{ br.user_answer || '(未填)' }}</strong></div>\r
                      <div class="p-2 rounded bg-slate-100 dark:bg-white/[0.04]">参考答案：<strong class="text-indigo-600 dark:text-indigo-400">{{ (br.standard_ans || []).join(' 或 ') }}</strong></div>\r
                    </div>\r
                    <div class="text-slate-600 dark:text-zinc-300 leading-relaxed"><strong>【解析】：</strong>{{ br.explanation }}</div>\r
                  </div>\r
                </div>\r
              </div>\r
            </div>\r
          </div>\r
        </div>\r
\r
        <!-- 4. 智能复习与错题本 (Review) -->\r
        <div v-if="currentTab === 'review'" class="space-y-5">\r
          <!-- 子标签切换 -->\r
          <div class="flex items-center justify-between border-b border-slate-200 dark:border-zinc-800 pb-3 flex-wrap gap-2">\r
            <div class="flex items-center gap-2">\r
              <button @click="reviewSubTab = 'wrong'"\r
                :class="reviewSubTab === 'wrong' ? 'bg-rose-500 text-white font-bold' : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800'"\r
                class="px-4 py-2 rounded-xl text-xs transition flex items-center gap-1.5 cursor-pointer">\r
                <span><lucide-icon name="book-marked" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon></span> 顽固错题本 ({{ wrongBookList.length }})\r
              </button>\r
              <button @click="reviewSubTab = 'srs'"\r
                :class="reviewSubTab === 'srs' ? 'bg-blue-600 text-white font-bold' : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800'"\r
                class="px-4 py-2 rounded-xl text-xs transition flex items-center gap-1.5 cursor-pointer">\r
                <lucide-icon name="clock" class="w-3.5 h-3.5"></lucide-icon> 艾宾浩斯到期复习 ({{ srsList.length }})\r
              </button>\r
            </div>\r
            <div class="flex items-center gap-2 flex-wrap">\r
              <button @click="startAIDiagnosis" title="AI 全科智能会诊：综合错题本、六大知识域盲区归因与考前抢分策略"\r
                class="px-3.5 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-md shadow-indigo-500/20 cursor-pointer active:scale-95">\r
                <span><lucide-icon name="stethoscope" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon></span>\r
                <span>AI 错题全科会诊</span>\r
              </button>\r
              <!-- 导出个人错题与笔记 Markdown -->\r
              <button @click="exportWrongBookMarkdown" :disabled="wrongBookList.length === 0"\r
                title="导出错题题干、答案、解析与个人笔记为 .md 文档"\r
                :class="wrongBookList.length > 0 ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border-emerald-200 dark:border-emerald-800/60 shadow-xs' : 'bg-transparent text-slate-400 dark:text-zinc-500 border-slate-200 dark:border-white/10 opacity-60 cursor-not-allowed'"\r
                class="px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border cursor-pointer">\r
                <span><lucide-icon name="download" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon></span>\r
                <span>导出错题笔记 (.md)</span>\r
              </button>\r
              <!-- 导出 A4 考前冲刺背诵小抄 -->\r
              <button @click="triggerA4Print('wrong')" :disabled="wrongBookList.length === 0"\r
                title="格式化为双栏 A4 排版并呼出系统打印或导出为 PDF"\r
                :class="wrongBookList.length > 0 ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 border-indigo-200 dark:border-indigo-800/60 shadow-xs' : 'bg-transparent text-slate-400 dark:text-zinc-500 border-slate-200 dark:border-white/10 opacity-60 cursor-not-allowed'"\r
                class="px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border cursor-pointer">\r
                <span><lucide-icon name="printer" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon></span>\r
                <span>导出考前冲刺小抄 (A4 排版打印 / PDF)</span>\r
              </button>\r
            </div>\r
          </div>\r
\r
          <!-- 错题本列表 -->\r
          <div v-if="reviewSubTab === 'wrong'" class="space-y-4">\r
            <!-- 错题本一键实战重练操作栏 -->\r
            <div v-if="wrongBookList.length > 0" class="rc-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">\r
              <div class="space-y-0.5">\r
                <div class="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">\r
                  <span><lucide-icon name="target" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon></span> 错题闭环重练（连续做对 2 次自动移出）\r
                </div>\r
                <p class="text-xs text-slate-500 dark:text-zinc-400">\r
                  光看解析容易产生“看懂了就会了”的错觉，必须亲手遮住答案重做 2 遍才算真掌握！\r
                </p>\r
              </div>\r
              <div class="flex items-center gap-2 flex-wrap shrink-0">\r
                <button @click="startWrongPractice('wrong')"\r
                  class="px-4 py-2 bg-gradient-to-r from-rose-600 to-orange-600 hover:from-rose-500 hover:to-orange-500 text-white rounded-xl text-xs font-bold shadow-md shadow-rose-500/20 transition cursor-pointer">\r
                  <lucide-icon name="flame" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 一键进入错题重练 ({{ wrongBookList.length }} 题)\r
                </button>\r
                <button v-if="stubbornWrongCount > 0" @click="startWrongPractice('wrong_stubborn')"\r
                  class="px-3.5 py-2 bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 border border-amber-500/30 rounded-xl text-xs font-bold transition cursor-pointer">\r
                  <lucide-icon name="shield-alert" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 专攻顽固错题 ({{ stubbornWrongCount }})\r
                </button>\r
              </div>\r
            </div>\r
\r
            <div v-if="wrongBookList.length === 0" class="glass-card p-10 text-center text-slate-400 flex flex-col items-center">\r
              <div class="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mb-3">\r
                <lucide-icon name="check-circle-2" class="w-6 h-6"></lucide-icon>\r
              </div>\r
              <div class="font-semibold text-base text-slate-700 dark:text-slate-200">太棒了！错题本目前空空如也</div>\r
              <div class="text-xs text-slate-400 mt-1">做错的题目会自动收录至此，做对 2 次即可毕业自动移出</div>\r
              <div class="mt-5 flex items-center justify-center gap-2.5 flex-wrap">\r
                <button type="button" @click="practiceMode = 'normal'; currentTab = 'practice'"\r
                  class="btn-primary h-9 px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">\r
                  <lucide-icon name="book-open" class="w-3.5 h-3.5"></lucide-icon><span>去章节刷题</span>\r
                </button>\r
                <button type="button" @click="currentTab = 'exam'"\r
                  class="btn-secondary h-9 px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">\r
                  <lucide-icon name="trophy" class="w-3.5 h-3.5 text-amber-500"></lucide-icon><span>开始全真模考</span>\r
                </button>\r
              </div>\r
            </div>\r
\r
            <div v-for="(item, idx) in wrongBookList" :key="item.id"\r
              class="rc-card perf-auto-vis p-5 sm:p-6 space-y-4">\r
              <div class="flex items-center justify-between flex-wrap gap-2">\r
                <div class="flex items-center gap-2 flex-wrap">\r
                  <span class="px-2.5 py-1 bg-rose-500/10 text-rose-600 dark:text-rose-400 rounded-lg text-xs font-bold">\r
                    错题 #{{ idx + 1 }}\r
                  </span>\r
                  <span class="px-2.5 py-1 bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300 rounded-lg text-xs font-bold">{{ item.domain }}</span>\r
                  <span v-if="item.user_state && item.user_state.wrong_count >= 3" class="px-2 py-0.5 bg-rose-600 text-white rounded text-xs font-black">\r
                    顽固错题 (累计错{{ item.user_state.wrong_count }}次)\r
                  </span>\r
                  <span class="text-xs text-slate-500 dark:text-zinc-400 font-mono">连续做对: {{ item.user_state ? item.user_state.consecutive_correct : 0 }}/2</span>\r
                </div>\r
                <div class="flex items-center gap-2">\r
                  <button @click="repracticeSingleWrong(item.id)"\r
                    class="px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition cursor-pointer">\r
                    <lucide-icon name="target" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 重做此题\r
                  </button>\r
                  <button @click="toggleWrongReveal(item.id)"\r
                    class="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/10 text-slate-600 dark:text-zinc-300 text-xs font-bold transition cursor-pointer">\r
                    {{ wrongRevealedMap[item.id] ?'收起解析':'看答案解析'}}\r
                  </button>\r
                  <button @click="removeWrongBook(item.id)" class="text-xs text-slate-400 hover:text-rose-500 transition cursor-pointer">\r
                    手动移出\r
                  </button>\r
                </div>\r
              </div>\r
\r
              <div class="text-sm font-bold text-slate-900 dark:text-zinc-100 prose dark:prose-invert max-w-none" v-html="renderStemMarkdown(item.title)"></div>\r
\r
              <!-- 默认折叠解析防剧透，点击可展开核对 -->\r
              <div v-if="wrongRevealedMap[item.id]" class="p-4 bg-slate-50 dark:bg-zinc-900/70 rounded-xl text-xs space-y-2 border border-slate-200/70 dark:border-white/10">\r
                <div v-if="item.options && item.options.length && item.type !== 'case_fill'" class="space-y-1 pb-2 border-b border-slate-200/60 dark:border-white/10">\r
                  <div v-for="(opt, oIdx) in item.options" :key="oIdx" class="text-slate-600 dark:text-zinc-300">{{ opt }}</div>\r
                </div>\r
                <div class="font-bold text-slate-700 dark:text-zinc-200">正确答案：<span class="font-mono text-emerald-600 dark:text-emerald-400 text-sm">{{ item.answer }}</span></div>\r
                <div class="text-slate-600 dark:text-zinc-300 prose dark:prose-invert max-w-none" v-html="renderStemMarkdown(item.explanation)"></div>\r
                <div v-if="item.user_state && item.user_state.note" class="pt-2 border-t border-slate-200 dark:border-white/10 text-amber-700 dark:text-amber-300">\r
                  <span class="font-bold">我的笔记：</span> {{ item.user_state.note }}\r
                </div>\r
              </div>\r
            </div>\r
          </div>\r
\r
          <!-- 艾宾浩斯复习卡片（支持真实做题核对 + 翻转答案遮罩） -->\r
          <div v-if="reviewSubTab === 'srs'" class="space-y-4">\r
            <div v-if="srsList.length === 0" class="glass-card p-12 text-center text-slate-400 flex flex-col items-center">\r
              <div class="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center mb-3">\r
                <lucide-icon name="coffee" class="w-6 h-6"></lucide-icon>\r
              </div>\r
              <div class="font-semibold text-base text-slate-700 dark:text-slate-200">今日到期复习已全部完成</div>\r
              <div class="text-xs text-slate-400 mt-1">系统将根据记忆衰减曲线在最佳时间点再次提醒您复习</div>\r
            </div>\r
\r
            <div v-else class="space-y-4">\r
              <div class="rc-card p-3.5 flex items-center justify-between flex-wrap gap-2 text-xs">\r
                <span class="font-bold text-slate-700 dark:text-zinc-200 inline-flex items-center gap-1.5 flex-wrap">\r
                  <lucide-icon name="clock" class="w-3.5 h-3.5 text-indigo-500"></lucide-icon> 今日到期需复习 <strong class="text-indigo-600 dark:text-indigo-400 font-mono text-sm">{{ srsList.length }}</strong> 题：先独立作答或默想，核对答案后再评定记忆熟练度\r
                </span>\r
                <span class="text-slate-400">抗遗忘铁律：做错题切忌点「秒杀」</span>\r
              </div>\r
\r
              <div v-for="(q, sIdx) in srsList" :key="q.id" class="rc-card perf-auto-vis p-5 sm:p-6 space-y-4">\r
                <div class="flex items-center justify-between flex-wrap gap-2">\r
                  <div class="flex items-center gap-2 flex-wrap">\r
                    <span class="px-2 py-0.5 bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 rounded-md text-xs font-mono font-bold">#{{ sIdx + 1 }}</span>\r
                    <span class="px-2.5 py-1 bg-blue-500/10 text-blue-600 dark:text-blue-300 rounded-lg text-xs font-bold">{{ q.domain }}</span>\r
                    <span v-if="q.user_state && q.user_state.wrong_count > 0" class="px-2 py-0.5 bg-rose-500/15 text-rose-600 dark:text-rose-400 rounded text-xs font-bold">\r
                      历史错 {{ q.user_state.wrong_count }} 次\r
                    </span>\r
                  </div>\r
                  <span class="text-xs text-slate-400 font-mono">当前记忆间隔: {{ q.user_state ? q.user_state.interval_days.toFixed(1) : 0 }} 天</span>\r
                </div>\r
\r
                <div class="text-sm sm:text-base font-bold text-slate-900 dark:text-zinc-100 leading-relaxed prose dark:prose-invert max-w-none" v-html="renderStemMarkdown(q.title)"></div>\r
\r
                <!-- 交互式选项区（单选/多选题显示打乱后的真实 A/B/C/D 选项，直接作答核对！） -->\r
                <div v-if="q.type !== 'spell' && q.type !== 'case_fill' && q._displayOptions && q._displayOptions.length" class="space-y-2">\r
                  <button v-for="opt in q._displayOptions" :key="opt.displayKey"\r
                    @click="pickSRSOption(q, opt.displayKey)"\r
                    :disabled="getSRSState(q.id).revealed"\r
                    class="w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm transition flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default"\r
                    :class="getSRSOptionClass(q, opt.displayKey)">\r
                    <div class="flex items-start gap-2.5">\r
                      <kbd class="px-2 py-0.5 text-xs font-mono font-bold rounded bg-slate-100 dark:bg-zinc-800 border border-slate-300 dark:border-zinc-700 text-slate-700 dark:text-zinc-300 shrink-0">{{ opt.displayKey }}</kbd>\r
                      <span class="leading-relaxed" v-html="formatOptionHtml(opt.text)"></span>\r
                    </div>\r
                    <span v-if="getSRSState(q.id).revealed && opt.displayKey === (q._displayCorrectAnswer || q.answer)" class="text-xs font-bold text-emerald-600 dark:text-emerald-400 shrink-0">✓ 正确</span>\r
                    <span v-else-if="getSRSState(q.id).revealed && getSRSState(q.id).pickedDisplayKey === opt.displayKey && !getSRSState(q.id).isCorrect" class="text-xs font-bold text-rose-600 dark:text-rose-400 shrink-0">✕ 误选</span>\r
                  </button>\r
                </div>\r
\r
                <!-- 案例命令填空或拼写题提示 -->\r
                <div v-else-if="q.options && q.options.length" class="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 text-xs font-mono text-slate-600 dark:text-zinc-300 space-y-1">\r
                  <div class="font-bold text-slate-500 dark:text-zinc-400">先在脑中或纸上写出以下命令/词条，再点击下方核对：</div>\r
                  <div v-for="(h, hi) in q.options" :key="hi">• {{ h }}</div>\r
                </div>\r
\r
                <!-- 未展开答案前：提供“翻开答案与解析”遮罩按钮 -->\r
                <div v-if="!getSRSState(q.id).revealed" class="pt-1 flex items-center justify-between flex-wrap gap-2">\r
                  <button @click="revealSRSCard(q)"\r
                    class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-sm cursor-pointer">\r
                    <lucide-icon name="eye" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 翻开答案与解析（默背自测）\r
                  </button>\r
                  <span class="text-xs text-slate-400">直接点击上方选项也会自动判分并展开解析</span>\r
                </div>\r
\r
                <!-- 展开后的核对解析与 4 档艾宾浩斯反馈按钮 -->\r
                <div v-else class="space-y-3 pt-2 border-t border-slate-200/70 dark:border-white/10">\r
                  <div v-if="getSRSState(q.id).pickedDisplayKey"\r
                    class="px-3.5 py-2.5 rounded-xl border text-xs font-bold flex items-center justify-between flex-wrap gap-2"\r
                    :class="getSRSState(q.id).isCorrect ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300' : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'">\r
                    <span>\r
                      {{ getSRSState(q.id).isCorrect ?'自测回答正确！':'自测回答错误（你选了'+ getSRSState(q.id).pickedDisplayKey +'，建议点下方「忘记/做错」强化）'}}\r
                    </span>\r
                    <span class="font-mono">正确答案：{{ q._displayCorrectAnswer || q.answer }}</span>\r
                  </div>\r
\r
                  <div class="p-4 bg-slate-50 dark:bg-zinc-900/70 rounded-xl text-sm space-y-2 border border-slate-200/70 dark:border-white/10">\r
                    <div class="font-bold text-slate-700 dark:text-zinc-200">\r
                      <lucide-icon name="book-open" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 标准答案：<span class="font-mono text-emerald-600 dark:text-emerald-400 text-base">{{ q._displayCorrectAnswer || q.answer }}</span>\r
                    </div>\r
                    <div class="text-slate-700 dark:text-zinc-200 leading-7 prose dark:prose-invert max-w-none" v-html="renderStemMarkdown(cleanExplanation(q.explanation, q))"></div>\r
                    <div v-if="q.user_state && q.user_state.note" class="pt-2 border-t border-slate-200 dark:border-white/10 text-amber-700 dark:text-amber-300">\r
                      <strong><lucide-icon name="pen-line" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 我的笔记：</strong>{{ q.user_state.note }}\r
                    </div>\r
                  </div>\r
\r
                  <div class="grid grid-cols-2 md:grid-cols-4 gap-2 pt-1">\r
                    <button @click="submitSRS(q.id, 0)"\r
                      :class="getSRSState(q.id).isCorrect === false ? 'ring-2 ring-rose-500 bg-rose-600 text-white' : 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-500/30'"\r
                      class="p-2.5 rounded-xl text-xs font-bold transition cursor-pointer">\r
                      <lucide-icon name="circle-x" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 忘记/做错 (15分钟后)\r
                    </button>\r
                    <button @click="submitSRS(q.id, 1)"\r
                      class="p-2.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30 rounded-xl text-xs font-bold transition cursor-pointer">\r
                      <lucide-icon name="help-circle" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 犹豫/困难 (3天后)\r
                    </button>\r
                    <button @click="submitSRS(q.id, 2)"\r
                      :disabled="getSRSState(q.id).isCorrect === false"\r
                      class="p-2.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 rounded-xl text-xs font-bold transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed">\r
                      <lucide-icon name="check-circle-2" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 熟悉/做对 (7-15天后)\r
                    </button>\r
                    <button @click="submitSRS(q.id, 3)"\r
                      :disabled="getSRSState(q.id).isCorrect === false"\r
                      class="p-2.5 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30 rounded-xl text-xs font-bold transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed">\r
                      <lucide-icon name="zap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 秒杀掌握 (30天后)\r
                    </button>\r
                  </div>\r
                </div>\r
              </div>\r
            </div>\r
          </div>\r
        </div>\r
\r
        <!-- 5. 英语特训 (English) -->\r
        <div v-if="currentTab === 'english'" class="space-y-4">\r
          <div class="bg-slate-900 text-white px-4 py-3 rounded-xl border border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-2.5">\r
            <div class="flex items-center gap-2.5 flex-wrap">\r
              <span class="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-semibold text-[11px] border border-indigo-500/40">71~75 题突破</span>\r
              <h2 class="text-[15px] font-bold">网络工程专业英语 · RFC 与真题完形</h2>\r
            </div>\r
            <!-- 子标签切换 -->\r
            <div class="flex items-center gap-2 bg-slate-800 p-1 rounded-xl border border-slate-700 shrink-0">\r
              <button @click="englishSubTab = 'terms'"\r
                :class="englishSubTab === 'terms' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-300 hover:text-white'"\r
                class="px-3.5 py-1.5 rounded-lg text-xs transition cursor-pointer">\r
                <lucide-icon name="file-text" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 核心高频术语词库\r
              </button>\r
              <button @click="englishSubTab = 'cloze'"\r
                :class="englishSubTab === 'cloze' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-300 hover:text-white'"\r
                class="px-3.5 py-1.5 rounded-lg text-xs transition cursor-pointer">\r
                <lucide-icon name="book-open" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 历年 71~75 真题完形\r
              </button>\r
            </div>\r
          </div>\r
\r
          <!-- 模式一：核心高频专业词汇对照库 (见词知意) -->\r
          <div v-if="englishSubTab === 'terms'" class="space-y-4">\r
            <!-- 搜索与分类过滤栏 -->\r
            <div class="bg-white dark:bg-white/[0.03] p-4 rounded-2xl border border-slate-200/80 dark:border-white/10 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">\r
              <!-- 分类 Pills -->\r
              <div class="flex items-center gap-1.5 flex-wrap py-0.5">\r
                <button @click="englishSelectedCat = ''"\r
                  :class="englishSelectedCat === '' ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-white/10'"\r
                  class="px-3 py-1.5 rounded-xl text-xs transition shrink-0 cursor-pointer">\r
                  全部术语 ({{ englishTerms.length }})\r
                </button>\r
                <button v-for="cat in englishCategories" :key="cat"\r
                  @click="englishSelectedCat = cat"\r
                  :class="englishSelectedCat === cat ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-white/10'"\r
                  class="px-3 py-1.5 rounded-xl text-xs transition shrink-0 cursor-pointer">\r
                  {{ cat }}\r
                </button>\r
              </div>\r
\r
              <!-- 搜索输入框与内联发音控制条（不再悬浮遮挡卡片正文） -->\r
              <div class="flex items-center gap-2 flex-wrap">\r
                <div class="relative flex-1 sm:flex-none sm:w-56">\r
                  <input v-model="englishSearchTerm" type="text" placeholder="搜索术语、中文释义或考点..."\r
                    class="w-full pl-8 pr-3 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-slate-800 dark:text-zinc-200 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:bg-white dark:focus:bg-slate-900 focus:outline-none transition">\r
                  <span class="absolute left-2.5 top-2 text-slate-400 text-xs"><lucide-icon name="search" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon></span>\r
                </div>\r
                <div class="flex items-center gap-1.5 flex-wrap text-xs">\r
                  <button type="button" @click="toggleClickSpeak"\r
                    :class="isClickSpeakEnabled ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/25 font-bold' : 'text-slate-500 dark:text-slate-400 bg-slate-900/5 dark:bg-white/10 border-transparent'"\r
                    class="px-2 py-1 rounded-lg border transition cursor-pointer">\r
                    {{ isClickSpeakEnabled ? '点词发音开' : '点词已关' }}\r
                  </button>\r
                  <button type="button" v-if="isClickSpeakEnabled" @click="toggleSpeechRate"\r
                    class="px-2 py-1 rounded-lg bg-slate-900/5 dark:bg-white/10 hover:bg-slate-900/10 dark:hover:bg-white/20 text-indigo-700 dark:text-indigo-300 font-mono font-bold transition cursor-pointer"\r
                    title="切换朗读语速">\r
                    {{ speechRate < 0.85 ? '0.75x慢' : '0.9x' }}\r
                  </button>\r
                  <button type="button" v-if="isClickSpeakEnabled" @click="toggleSpeakFullName"\r
                    :class="isSpeakFullName ? 'bg-indigo-500/15 dark:bg-indigo-500/30 text-indigo-700 dark:text-indigo-200 border-indigo-400/40' : 'bg-slate-900/5 dark:bg-white/10 text-slate-600 dark:text-slate-400 border-transparent'"\r
                    class="px-2 py-1 rounded-lg border font-bold transition cursor-pointer inline-flex items-center gap-1"\r
                    title="开启后，点缩写词会先读缩写，再连读它的英文全称"><lucide-icon name="book-open" class="w-3.5 h-3.5"></lucide-icon>{{ isSpeakFullName ? '连读全称' : '仅读词' }}</button>\r
                  <button type="button" @click="openVocabQuiz"\r
                    class="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 font-bold transition cursor-pointer inline-flex items-center gap-1"\r
                    title="打开生词本与1分钟闪卡复测">\r
                    <lucide-icon name="library" class="w-3.5 h-3.5"></lucide-icon>生词本 ({{ vocabBook.length }})\r
                  </button>\r
                </div>\r
              </div>\r
            </div>\r
\r
            <!-- 词库卡片流 -->\r
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">\r
              <div v-for="term in filteredEnglishTerms" :key="term.id"\r
                class="perf-auto-vis bg-white dark:bg-white/[0.03] rounded-2xl border border-slate-200 dark:border-white/10 p-4 shadow-2xs hover:shadow-sm hover:border-indigo-300 dark:hover:border-indigo-500/40 transition flex flex-col justify-between space-y-2.5">\r
                <div>\r
                  <div class="flex items-center justify-between gap-2">\r
                    <span class="px-2 py-0.5 rounded text-xs font-bold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-500/30">\r
                      {{ term.category }}\r
                    </span>\r
                    <span class="text-xs text-amber-600 dark:text-amber-400 font-mono font-bold">{{ term.frequency }}</span>\r
                  </div>\r
                  <div class="flex items-baseline gap-2 mt-2">\r
                    <h4 class="text-base font-black text-slate-900 dark:text-zinc-100 tracking-tight font-sans">{{ term.term }}</h4>\r
                    <span v-if="term.phonetic" class="text-xs font-mono text-slate-400">{{ term.phonetic }}</span>\r
                    <button @click="speakText(term.term)" title="朗读发音" class="text-slate-400 hover:text-indigo-600 transition text-xs cursor-pointer"><lucide-icon name="volume-2" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon></button>\r
                    <button @click="toggleVocabBook(term.term, term.translation)"\r
                      :class="isInVocabBook(term.term) ? 'text-amber-500 font-bold' : 'text-slate-400 hover:text-amber-500'"\r
                      class="ml-auto text-xs transition cursor-pointer inline-flex items-center gap-1 whitespace-nowrap shrink-0"\r
                      :title="isInVocabBook(term.term) ? '移出生词本' : '加入生词本'">\r
                      <lucide-icon name="star" class="w-3.5 h-3.5"></lucide-icon>\r
                      <span>{{ isInVocabBook(term.term) ? '已藏' : '收藏' }}</span>\r
                    </button>\r
                  </div>\r
                  <div class="text-sm font-bold text-slate-800 dark:text-zinc-100 mt-1.5 leading-relaxed">\r
                    {{ term.translation }}\r
                  </div>\r
                  <div v-if="term.exam_point" class="text-sm text-slate-700 dark:text-zinc-200 mt-2 bg-slate-50 dark:bg-white/[0.04] p-3 rounded-xl border border-slate-200/70 dark:border-white/10 leading-relaxed">\r
                    <strong class="text-slate-900 dark:text-zinc-100">【真题考法】：</strong>{{ term.exam_point }}\r
                  </div>\r
                </div>\r
\r
                <div v-if="term.example_usage || term.example_sentence" class="text-sm font-mono text-slate-600 dark:text-zinc-300 border-t border-slate-200/70 dark:border-white/10 pt-2.5 leading-relaxed">\r
                  <span class="text-indigo-600 dark:text-indigo-400 font-bold">RFC 例句：</span>{{ term.example_usage || term.example_sentence }}\r
                </div>\r
              </div>\r
            </div>\r
\r
            <div v-if="filteredEnglishTerms.length === 0 && (englishTerms.length > 0 || (englishSearchQuery && englishSearchQuery.trim()))" class="exam-paper-card p-8 text-center text-sm text-slate-500 dark:text-zinc-400">\r
              未匹配到相关术语，可尝试更换关键词搜索。\r
            </div>\r
          </div>\r
\r
          <!-- 模式二：历年 71~75 真题完形精练 -->\r
          <div v-if="englishSubTab === 'cloze'" class="space-y-5">\r
            <!-- 名师点拨 Banner -->\r
            <div class="bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-500/30 rounded-2xl p-5 text-sm text-indigo-950 dark:text-indigo-200 space-y-2">\r
              <div class="font-bold text-sm text-indigo-900 dark:text-indigo-100 flex items-center gap-2">\r
                <span><lucide-icon name="lightbulb" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon></span> 20年软考名师指路：上午场 71~75 题拿满 5 分的独门秘籍\r
              </div>\r
              <p class="leading-relaxed">\r
                软考英语题从不考英文语法或拼写，而是直接节选 <strong>IETF RFC 官方标准规范、IEEE 802.3 协议白皮书或著名计算机教材原版段落</strong>。题型固定为 5 处完形填空。\r
                考查的核心就是两点：<strong>① 协议专业术语（如 convergence, throughput, latency）</strong>；<strong>② 协议工作机制（如 connection-oriented, handshaking）</strong>。只要掌握核心 300 词，这 5 分就是白送！\r
              </p>\r
            </div>\r
\r
            <!-- 英语分类快捷刷题卡片 -->\r
            <div class="grid grid-cols-2 md:grid-cols-4 gap-3">\r
              <button @click="loadEnglishDomain('核心高频词汇')" class="p-4 exam-paper-card hover:border-indigo-500 text-left transition cursor-pointer">\r
                <div class="text-sm font-bold text-slate-800 dark:text-zinc-100">核心高频词汇</div>\r
                <div class="text-xs text-slate-500 dark:text-zinc-400 mt-1">吞吐量、抖动、收敛...</div>\r
              </button>\r
              <button @click="loadEnglishDomain('固定搭配与介词')" class="p-4 exam-paper-card hover:border-indigo-500 text-left transition cursor-pointer">\r
                <div class="text-sm font-bold text-slate-800 dark:text-zinc-100">固定搭配与介词</div>\r
                <div class="text-xs text-slate-500 dark:text-zinc-400 mt-1">compliant with, adhere to...</div>\r
              </button>\r
              <button @click="loadEnglishDomain('长难句语法')" class="p-4 exam-paper-card hover:border-indigo-500 text-left transition cursor-pointer">\r
                <div class="text-sm font-bold text-slate-800 dark:text-zinc-100">长难句语法拆解</div>\r
                <div class="text-xs text-slate-500 dark:text-zinc-400 mt-1">BGP/OSPF 标准原版句子分析</div>\r
              </button>\r
              <button @click="loadEnglishDomain('历年真题英文专项')" class="p-4 exam-paper-card hover:border-indigo-500 text-left transition cursor-pointer">\r
                <div class="text-sm font-bold text-slate-800 dark:text-zinc-100">历年真题英文专项</div>\r
                <div class="text-xs text-slate-500 dark:text-zinc-400 mt-1">软考上午场第 71~75 题</div>\r
              </button>\r
            </div>\r
\r
            <div class="exam-paper-card p-6 text-center space-y-3">\r
              <h4 class="font-bold text-slate-900 dark:text-zinc-100 text-base">一键开启 71~75 题全真专项真题练习</h4>\r
              <p class="text-sm text-slate-600 dark:text-zinc-400">直接调取近 5 年全国真题第 71~75 题，进行浸入式真题完形填空对标训练。</p>\r
              <button @click="loadEnglishDomain('历年真题英文专项')" class="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-bold transition cursor-pointer">\r
                进入真题专项刷题模式\r
              </button>\r
            </div>\r
\r
            <!-- 71~75 整篇英文完形填空实战模考 -->\r
            <div class="rc-card p-5 space-y-4">\r
              <div class="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-slate-200 dark:border-white/10">\r
                <div>\r
                  <h4 class="font-bold text-slate-900 dark:text-zinc-100 text-sm"><lucide-icon name="pen-line" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 整篇英文完形填空实战（真实考场 71~75 题型）</h4>\r
                  <p class="text-xs text-slate-400 mt-0.5">结合上下文协议语义完成 5 个空位选择，提交后立即核对双语精解</p>\r
                </div>\r
                <div class="flex items-center gap-1.5">\r
                  <button v-for="(p, pIdx) in englishClozePassages" :key="p.id"\r
                    @click="activeClozeIdx = pIdx; clozeAnswers = {}; clozeSubmitted = false"\r
                    :class="activeClozeIdx === pIdx ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300'"\r
                    class="px-3 py-1 rounded-lg text-xs cursor-pointer transition">\r
                    {{ p.label }}\r
                  </button>\r
                </div>\r
              </div>\r
\r
              <div v-if="englishClozePassages[activeClozeIdx]" class="space-y-4">\r
                <div class="p-4 rounded-xl bg-slate-50 dark:bg-zinc-900/70 border border-slate-200 dark:border-white/10 text-sm leading-8 font-serif text-slate-800 dark:text-zinc-200">\r
                  {{ englishClozePassages[activeClozeIdx].passage }}\r
                </div>\r
\r
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">\r
                  <div v-for="blank in englishClozePassages[activeClozeIdx].blanks" :key="blank.num"\r
                    class="p-3.5 rounded-xl border border-slate-200 dark:border-white/10 space-y-2 text-xs">\r
                    <div class="font-bold text-indigo-600 dark:text-indigo-400">第 ({{ blank.num }}) 空</div>\r
                    <div class="space-y-1.5">\r
                      <button v-for="opt in blank.options" :key="opt.k"\r
                        @click="!clozeSubmitted && (clozeAnswers[blank.num] = opt.k)"\r
                        :class="clozeSubmitted\r
                          ? (opt.k === blank.ans ? 'bg-emerald-500/20 border-emerald-500 text-emerald-600 dark:text-emerald-300 font-bold' : (clozeAnswers[blank.num] === opt.k ? 'bg-rose-500/20 border-rose-500 text-rose-500' : 'border-slate-200 dark:border-white/10 opacity-60'))\r
                          : (clozeAnswers[blank.num] === opt.k ? 'bg-indigo-600 text-white border-indigo-600 font-bold' : 'border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/[0.04]')"\r
                        class="w-full text-left px-2.5 py-1.5 rounded-lg border transition cursor-pointer">\r
                        {{ opt.k }}. {{ opt.t }}\r
                      </button>\r
                    </div>\r
                    <div v-if="clozeSubmitted" class="pt-1 text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">\r
                      <strong>解析：</strong>{{ blank.exp }}\r
                    </div>\r
                  </div>\r
                </div>\r
\r
                <div class="flex items-center justify-between pt-2">\r
                  <button v-if="!clozeSubmitted" @click="clozeSubmitted = true"\r
                    class="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer transition">\r
                    提交本篇完形评分\r
                  </button>\r
                  <div v-else class="text-sm font-bold text-emerald-600 dark:text-emerald-400">\r
                    得分：{{ englishClozePassages[activeClozeIdx].blanks.filter(b => clozeAnswers[b.num] === b.ans).length }} / 5 分\r
                  </div>\r
                  <button @click="clozeAnswers = {}; clozeSubmitted = false" class="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.06] text-xs font-bold cursor-pointer">\r
                    清空重做\r
                  </button>\r
                </div>\r
              </div>\r
            </div>\r
          </div>\r
        </div>\r
\r
        <!-- 备考战力排行榜 (Leaderboard) -->\r
        <div v-if="currentTab === 'leaderboard'" class="space-y-6">\r
          <div class="obsidian-surface text-white p-5 sm:p-6 flex items-center justify-between flex-wrap gap-4">\r
            <div class="relative z-10">\r
              <div class="flex items-center gap-2">\r
                <lucide-icon name="trophy" class="w-5 h-5 text-amber-400"></lucide-icon>\r
                <h2 class="text-base sm:text-lg font-bold">学员练习榜单</h2>\r
              </div>\r
              <p class="text-xs text-slate-300/90 mt-1">\r
                各用户答题记录与错题数据独立隔离；榜单综合统计做对题数、模考最高分与连续学习天数。\r
              </p>\r
            </div>\r
            <div class="relative z-10 flex items-center gap-3 tabular-nums">\r
              <div class="countdown-box px-3.5 py-2 rounded-xl text-center">\r
                <div class="text-[11px] text-slate-300/80 font-medium">注册学员</div>\r
                <div class="text-base font-bold text-white font-mono">{{ leaderboardData.total_users }} 人</div>\r
              </div>\r
              <div class="countdown-box px-3.5 py-2 rounded-xl text-center">\r
                <div class="text-[11px] text-slate-300/80 font-medium">我的排名</div>\r
                <div class="text-base font-bold text-amber-300 font-mono">第 {{ leaderboardData.my_rank || '-' }} 名</div>\r
              </div>\r
              <button type="button" @click="showShareModal = true" class="btn-primary px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">\r
                <lucide-icon name="share-2" class="w-3.5 h-3.5"></lucide-icon>\r
                <span>邀请好友</span>\r
              </button>\r
            </div>\r
          </div>\r
\r
          <!-- 排行榜表格 -->\r
          <div class="exam-paper-card overflow-hidden">\r
            <div class="p-4 bg-slate-50 dark:bg-white/[0.03] border-b border-slate-200/70 dark:border-white/10 flex items-center justify-between">\r
              <div class="font-bold text-sm text-slate-800 dark:text-zinc-100">综合战力榜单</div>\r
              <button @click="loadLeaderboard" class="text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-bold cursor-pointer">\r
                刷新排名\r
              </button>\r
            </div>\r
\r
            <div class="overflow-x-auto">\r
              <table class="w-full text-left border-collapse">\r
                <thead>\r
                  <tr class="border-b border-slate-200/70 dark:border-white/10 text-xs font-bold uppercase text-slate-500 dark:text-zinc-400 bg-slate-50/50 dark:bg-white/[0.02]">\r
                    <th class="py-3 px-4">排名</th>\r
                    <th class="py-3 px-4">学员昵称</th>\r
                    <th class="py-3 px-4">综合战力分</th>\r
                    <th class="py-3 px-4">刷题总量</th>\r
                    <th class="py-3 px-4">综合正确率</th>\r
                    <th class="py-3 px-4">模考最高分</th>\r
                    <th class="py-3 px-4">连续打卡</th>\r
                  </tr>\r
                </thead>\r
                <tbody class="divide-y divide-slate-100 dark:divide-white/[0.06] text-sm">\r
                  <tr v-for="user in leaderboardData.rankings" :key="user.user_id"\r
                    :class="user.is_current_user ? 'bg-indigo-500/10 font-semibold text-indigo-900 dark:text-indigo-200' : 'hover:bg-slate-50/60 dark:hover:bg-white/[0.03] text-slate-700 dark:text-zinc-200'">\r
                    <td class="py-3.5 px-4 font-bold">\r
                      <span v-if="user.rank === 1" class="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-amber-500/15 text-amber-500"><lucide-icon name="trophy" class="w-4 h-4"></lucide-icon></span>\r
                      <span v-else-if="user.rank === 2" class="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-slate-400/15 text-slate-400"><lucide-icon name="medal" class="w-4 h-4"></lucide-icon></span>\r
                      <span v-else-if="user.rank === 3" class="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-orange-500/15 text-orange-500"><lucide-icon name="award" class="w-4 h-4"></lucide-icon></span>\r
                      <span v-else class="text-slate-500 dark:text-slate-400 font-mono ml-1.5 tabular-nums">#{{ user.rank }}</span>\r
                    </td>\r
                    <td class="py-3.5 px-4 font-bold flex items-center gap-2">\r
                      <span>{{ user.username }}</span>\r
                      <span v-if="user.is_current_user" class="px-1.5 py-0.5 bg-indigo-600 text-white text-xs rounded-md font-bold">我</span>\r
                    </td>\r
                    <td class="py-3.5 px-4">\r
                      <span class="font-extrabold text-amber-600 dark:text-amber-400 font-mono">{{ user.power_score }}</span> 分\r
                    </td>\r
                    <td class="py-3.5 px-4 font-mono">{{ user.total_answered }} 题</td>\r
                    <td class="py-3.5 px-4 font-mono">\r
                      <span :class="user.accuracy >= 60 ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-slate-600 dark:text-zinc-300'">\r
                        {{ user.accuracy.toFixed(1) }}%\r
                      </span>\r
                    </td>\r
                    <td class="py-3.5 px-4 font-mono">\r
                      <span v-if="user.best_exam_score >= 45" class="text-emerald-600 dark:text-emerald-400 font-bold">\r
                        {{ user.best_exam_score }}分 (及格)\r
                      </span>\r
                      <span v-else-if="user.best_exam_score > 0" class="text-amber-600 dark:text-amber-400 font-bold">\r
                        {{ user.best_exam_score }}分\r
                      </span>\r
                      <span v-else class="text-slate-400 dark:text-zinc-500">暂无</span>\r
                    </td>\r
                    <td class="py-3.5 px-4 font-mono text-orange-600 dark:text-orange-400 font-bold">\r
                      {{ user.streak_days }} 天\r
                    </td>\r
                  </tr>\r
                  <tr v-if="leaderboardData.rankings.length === 0">\r
                    <td colspan="7" class="py-8 text-center text-slate-500 dark:text-zinc-400">\r
                      暂无学员上榜，快分享链接给好友一起刷题吧！\r
                    </td>\r
                  </tr>\r
                </tbody>\r
              </table>\r
            </div>\r
          </div>\r
        </div>\r
\r
        <!-- 6. 题库管理与维护 (Manage · Aurora Bento) -->\r
        <div v-if="currentTab === 'manage'" class="max-w-[1040px] mx-auto space-y-5">\r
          <div class="glass-card p-6 sm:p-7 space-y-5">\r
            <div class="flex items-center justify-between flex-wrap gap-3 pb-4 border-b border-slate-200/70 dark:border-white/[0.08]">\r
              <div class="flex items-center gap-3">\r
                <div class="w-10 h-10 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 flex items-center justify-center shrink-0">\r
                  <lucide-icon name="folder-kanban" class="w-5 h-5"></lucide-icon>\r
                </div>\r
                <div>\r
                  <h3 class="text-[16px] font-bold text-slate-900 dark:text-white">题库与数据维护中心</h3>\r
                  <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">支持手工单题录入、批量 JSON/CSV 导入、富文本截图上传与数据库热备份</p>\r
                </div>\r
              </div>\r
              <div class="flex gap-2 flex-wrap">\r
                <button type="button" @click="openAddModal" class="btn-primary h-9 px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">\r
                  <lucide-icon name="plus" class="w-3.5 h-3.5"></lucide-icon><span>手工录入单题</span>\r
                </button>\r
                <button type="button" @click="showImportModal = true" class="h-9 px-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer shadow-sm">\r
                  <lucide-icon name="upload" class="w-3.5 h-3.5"></lucide-icon><span>AI 批量 JSON 导入</span>\r
                </button>\r
                <button type="button" v-if="isAdmin" @click="downloadDBBackup" class="btn-secondary h-9 px-3.5 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer">\r
                  <lucide-icon name="database" class="w-3.5 h-3.5 text-indigo-500"></lucide-icon><span>热备份 quiz.db</span>\r
                </button>\r
                <button type="button" @click="showPasswordModal = true" class="btn-secondary h-9 px-3.5 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer">\r
                  <lucide-icon name="key-round" class="w-3.5 h-3.5 text-slate-500"></lucide-icon><span>修改密码</span>\r
                </button>\r
              </div>\r
            </div>\r
\r
            <!-- 数据运维提示 -->\r
            <div class="inset-zone p-4 border-l-[3px] border-l-indigo-500 text-[13px] text-slate-700 dark:text-slate-200 space-y-1.5">\r
              <div class="font-semibold text-indigo-700 dark:text-indigo-300 inline-flex items-center gap-1.5">\r
                <lucide-icon name="database" class="w-4 h-4"></lucide-icon>\r
                <span>服务器热备份与安全性指南</span>\r
              </div>\r
              <p>• 数据库采用纯 Go 编译嵌入式 SQLite（WAL 模式），支持优雅停机自动刷盘，数据全部保存在 <code class="bg-slate-200/80 dark:bg-slate-800 px-1.5 py-0.5 rounded font-mono text-xs">quiz.db</code> 中。</p>\r
              <p>• 点击「热备份 quiz.db」通过认证请求头拉取最新全量快照（不在 URL 暴露 Token），也可配合 <code class="bg-slate-200/80 dark:bg-slate-800 px-1.5 py-0.5 rounded font-mono text-xs">deploy/</code> 定时脚本冷备。</p>\r
            </div>\r
\r
            <!-- 考期规划与备考科目调度管理 -->\r
            <div class="pt-2 space-y-3">\r
              <div class="flex items-center justify-between flex-wrap gap-2">\r
                <h4 class="font-semibold text-slate-900 dark:text-white text-sm inline-flex items-center gap-2">\r
                  <lucide-icon name="calendar" class="w-4 h-4 text-indigo-500"></lucide-icon>\r
                  <span>软考考期与备考科目调度中心</span>\r
                </h4>\r
                <span class="text-xs text-slate-400">支持独立控制各科目的启动与休眠状态</span>\r
              </div>\r
\r
              <div class="space-y-2.5">\r
                <div v-for="sub in subjects" :key="sub.name" class="inset-zone p-4 rounded-2xl flex items-center justify-between flex-wrap gap-3 hover:border-indigo-400/45 transition">\r
                  <div>\r
                    <div class="font-semibold text-sm text-slate-900 dark:text-white flex items-center gap-2">\r
                      <span>{{ sub.display_name }}</span>\r
                      <span :class="sub.is_active ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-slate-200/70 dark:bg-slate-800 text-slate-500 dark:text-slate-400'" class="text-[11px] px-2 py-0.5 rounded-full font-semibold inline-flex items-center gap-1">\r
                        <span class="w-1.5 h-1.5 rounded-full" :class="sub.is_active ? 'bg-emerald-500' : 'bg-slate-400'"></span>\r
                        {{ sub.is_active ? '运行中' : '休眠中' }}\r
                      </span>\r
                    </div>\r
                    <div class="text-xs text-slate-500 dark:text-slate-400 mt-1">\r
                      目标考试时间：<span class="font-mono text-slate-800 dark:text-slate-200 font-semibold tabular-nums">{{ sub.exam_date || '无特定考期' }}</span>\r
                      <span v-if="sub.exam_date" class="ml-2 text-indigo-600 dark:text-indigo-400 font-semibold tabular-nums">\r
                        (倒计时约 {{ sub.remaining_days }} 天)\r
                      </span>\r
                    </div>\r
                    <div class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{{ sub.description }}</div>\r
                  </div>\r
\r
                  <div class="flex items-center gap-2">\r
                    <button type="button" v-if="sub.exam_date" @click="openExamDateModal(sub.name, sub.exam_date)" class="btn-secondary h-8 px-3 rounded-xl text-xs font-medium inline-flex items-center gap-1 cursor-pointer">\r
                      <lucide-icon name="calendar" class="w-3.5 h-3.5"></lucide-icon><span>修改考期</span>\r
                    </button>\r
                    <button type="button" @click="handleToggleSubject(sub.name, !sub.is_active)"\r
                      :class="sub.is_active ? 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 border border-amber-500/30' : 'btn-primary'"\r
                      class="h-8 px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1 transition cursor-pointer">\r
                      <lucide-icon name="power" class="w-3.5 h-3.5"></lucide-icon>\r
                      <span>{{ sub.is_active ? '暂停/休眠' : '手动启动' }}</span>\r
                    </button>\r
                  </div>\r
                </div>\r
              </div>\r
            </div>\r
          </div>\r
        </div>\r
\r
        <!-- 10. 信息安全专属：密码学与编码演练台 (sec-crypto) -->\r
        <div v-if="currentTab === 'sec-crypto'" class="space-y-6">\r
          <div class="rc-hero p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">\r
            <div>\r
              <span class="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-xs font-bold text-emerald-200"><lucide-icon name="shield" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 信息安全专属工具</span>\r
              <h2 class="text-xl font-bold mt-2">密码学手算推导与编码哈希演练台</h2>\r
              <p class="text-xs text-slate-300 mt-1">攻克信安上午必考 RSA 公私钥推导、模幂运算、凯撒移位、Base64/Hex 转换与 SHA-256 摘要校验。</p>\r
            </div>\r
            <button @click="currentTab = 'sec-lab'" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shrink-0 cursor-pointer">\r
              切换安全攻防实验台 →\r
            </button>\r
          </div>\r
\r
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">\r
            <!-- RSA 手算推导器 -->\r
            <div v-resizable="'sec-rsa-card'" class="rc-card p-5 space-y-4">\r
              <div class="flex items-center justify-between">\r
                <h3 class="text-sm font-bold text-slate-900 dark:text-zinc-100"><lucide-icon name="lock" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> RSA 小数值手算推导器</h3>\r
                <span class="text-xs text-slate-400 font-mono">c = m^e mod n</span>\r
              </div>\r
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">\r
                <div>\r
                  <label class="block text-slate-500 dark:text-zinc-400 mb-1">素数 p</label>\r
                  <input v-model.number="rsaP" type="number" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono">\r
                </div>\r
                <div>\r
                  <label class="block text-slate-500 dark:text-zinc-400 mb-1">素数 q</label>\r
                  <input v-model.number="rsaQ" type="number" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono">\r
                </div>\r
                <div>\r
                  <label class="block text-slate-500 dark:text-zinc-400 mb-1">公钥指数 e</label>\r
                  <input v-model.number="rsaE" type="number" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono">\r
                </div>\r
                <div>\r
                  <label class="block text-slate-500 dark:text-zinc-400 mb-1">明文 m</label>\r
                  <input v-model.number="rsaM" type="number" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono">\r
                </div>\r
              </div>\r
              <button @click="computeRSA" class="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition cursor-pointer">\r
                <lucide-icon name="zap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 推导公私钥与加解密过程\r
              </button>\r
              <div v-if="rsaResult" class="p-3.5 rounded-xl obsidian-surface text-emerald-300 font-mono text-xs space-y-1.5 border border-white/10">\r
                <div v-if="rsaResult.error" class="text-rose-400"><lucide-icon name="circle-x" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon>{{ rsaResult.error }}</div>\r
                <template v-else>\r
                  <div>1. 模数 n = p × q = <strong>{{ rsaResult.n }}</strong></div>\r
                  <div>2. 欧拉函数 φ(n) = (p-1)(q-1) = <strong>{{ rsaResult.phi }}</strong></div>\r
                  <div>3. 私钥 d (满足 e×d ≡ 1 mod φ(n)) = <strong class="text-amber-300">{{ rsaResult.d }}</strong></div>\r
                  <div>4. 加密密文 c = {{ rsaM }}^{{ rsaE }} mod {{ rsaResult.n }} = <strong class="text-sky-300">{{ rsaResult.cipher }}</strong></div>\r
                  <div>5. 解密还原 m' = {{ rsaResult.cipher }}^{{ rsaResult.d }} mod {{ rsaResult.n }} = <strong class="text-emerald-400">{{ rsaResult.plain }}</strong></div>\r
                </template>\r
              </div>\r
            </div>\r
\r
            <!-- 编码、古典密码与哈希计算 -->\r
            <div v-resizable="'sec-encode-card'" class="rc-card p-5 space-y-4">\r
              <div class="flex items-center justify-between">\r
                <h3 class="text-sm font-bold text-slate-900 dark:text-zinc-100"><lucide-icon name="flask-conical" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 编码、古典密码与 SHA-256 演练</h3>\r
                <div class="flex items-center gap-1.5 text-xs">\r
                  <span class="text-slate-400">凯撒偏移:</span>\r
                  <input v-model.number="caesarShift" type="number" min="1" max="25" class="w-12 px-1.5 py-0.5 rounded border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono text-center">\r
                </div>\r
              </div>\r
              <textarea v-model="cryptoInput" rows="3" placeholder="输入待编码或加密的文本，如：Hello InfoSec"\r
                class="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"></textarea>\r
              <div class="flex flex-wrap gap-2 text-xs">\r
                <button @click="runCryptoTool('b64_enc')" class="px-2.5 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 font-bold cursor-pointer">Base64 编码</button>\r
                <button @click="runCryptoTool('b64_dec')" class="px-2.5 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 font-bold cursor-pointer">Base64 解码</button>\r
                <button @click="runCryptoTool('hex_enc')" class="px-2.5 py-1.5 rounded-lg bg-sky-500/15 text-sky-600 dark:text-sky-300 font-bold cursor-pointer">转 Hex</button>\r
                <button @click="runCryptoTool('caesar_enc')" class="px-2.5 py-1.5 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-300 font-bold cursor-pointer">凯撒加密</button>\r
                <button @click="runCryptoTool('caesar_dec')" class="px-2.5 py-1.5 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-300 font-bold cursor-pointer">凯撒解密</button>\r
                <button @click="runCryptoTool('sha256')" class="px-2.5 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 font-bold cursor-pointer">SHA-256 摘要</button>\r
              </div>\r
              <div v-if="cryptoResult" class="p-3 rounded-xl obsidian-surface text-sky-300 font-mono text-xs break-all border border-white/10 select-all">\r
                {{ cryptoResult }}\r
              </div>\r
            </div>\r
          </div>\r
\r
          <!-- 哈希雪崩效应实时对比 -->\r
          <div class="rc-card p-5 space-y-4">\r
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">\r
              <div>\r
                <h3 class="text-sm font-bold text-slate-900 dark:text-zinc-100"><lucide-icon name="snowflake" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> SHA-256 哈希“雪崩效应”实时对比</h3>\r
                <p class="text-xs text-slate-400 mt-0.5">只改 1 个字符，观察 64 位十六进制摘要有多少位发生剧烈翻转（防篡改原理）</p>\r
              </div>\r
              <span v-if="avalancheResult" class="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-400 text-xs font-mono font-bold shrink-0">\r
                十六进制变化 {{ avalancheResult.diffHex }} / 64 位 ({{ avalancheResult.diffPct }}%)\r
              </span>\r
            </div>\r
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">\r
              <div>\r
                <label class="text-slate-400 block mb-1">原文 A</label>\r
                <input v-model="avalancheA" @input="computeAvalanche" type="text" class="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono">\r
              </div>\r
              <div>\r
                <label class="text-slate-400 block mb-1">微调原文 B（默认仅改最后 1 字母）</label>\r
                <input v-model="avalancheB" @input="computeAvalanche" type="text" class="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono">\r
              </div>\r
            </div>\r
            <div v-if="avalancheResult" class="p-3.5 rounded-xl obsidian-surface border border-white/10 font-mono text-xs space-y-2 break-all">\r
              <div><span class="text-slate-400">SHA256(A): </span><span class="text-sky-300">{{ avalancheResult.hashA }}</span></div>\r
              <div>\r
                <span class="text-slate-400">SHA256(B): </span>\r
                <span v-for="(ch, ci) in avalancheResult.hashBChars" :key="ci" :class="ch.diff ? 'text-rose-400 font-bold bg-rose-500/20 px-[1px] rounded' : 'text-emerald-400'">{{ ch.c }}</span>\r
              </div>\r
            </div>\r
          </div>\r
        </div>\r
\r
        <!-- 11. 信息安全专属：安全攻防与防火墙策略实验台 (sec-lab) -->\r
        <div v-if="currentTab === 'sec-lab'" class="space-y-4">\r
          <div class="rc-hero px-5 py-3.5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">\r
            <div class="flex items-center gap-2.5 flex-wrap">\r
              <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-[11px] font-bold text-emerald-200"><lucide-icon name="shield" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 信安靶场 · {{ secLabPassedCount }}/{{ secLabScenarios.length }} 关</span>\r
              <h2 class="text-[15.5px] font-bold">安全攻防、防火墙策略与合规命令实验台</h2>\r
            </div>\r
            <button @click="currentTab = 'sec-crypto'" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shrink-0 cursor-pointer">\r
              切换密码学演练台 →\r
            </button>\r
          </div>\r
\r
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">\r
            <aside class="lg:col-span-4 rc-card p-4 space-y-2">\r
              <div class="text-xs font-bold text-slate-500 dark:text-zinc-400 pb-2 border-b border-slate-200 dark:border-white/10 flex items-center justify-between">\r
                <span>信安实操训练任务 ({{ secLabScenarios.length }} 关)</span>\r
                <span class="text-emerald-600 dark:text-emerald-400 font-mono">{{ secLabPassedCount }}/{{ secLabScenarios.length }}</span>\r
              </div>\r
              <button v-for="(sc, idx) in secLabScenarios" :key="sc.id"\r
                @click="activeSecLabIdx = idx; secLabInput = ''; secLabResult = null; showSecLabAnswer = false"\r
                :class="activeSecLabIdx === idx ? 'bg-emerald-500/15 border-emerald-500 text-emerald-700 dark:text-emerald-300 font-bold' : 'border-transparent text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-white/[0.04]'"\r
                class="w-full text-left p-3 rounded-xl border-l-4 transition text-xs space-y-1 cursor-pointer">\r
                <div class="flex items-center justify-between">\r
                  <span class="font-mono text-emerald-500 font-bold">#{{ idx + 1 }} {{ sc.tag }}</span>\r
                  <span v-if="secLabPassed[sc.id]" class="text-emerald-500 font-bold"><lucide-icon name="check-circle-2" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 已通关</span>\r
                </div>\r
                <div>{{ sc.title }}</div>\r
              </button>\r
            </aside>\r
\r
            <div v-if="secLabScenarios[activeSecLabIdx]" v-resizable="'sec-lab-main'" class="lg:col-span-8 rc-card p-5 space-y-4">\r
              <div class="space-y-2">\r
                <div class="flex items-center justify-between gap-2 flex-wrap">\r
                  <span class="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 text-xs font-bold">{{ secLabScenarios[activeSecLabIdx].tag }}</span>\r
                  <button @click="openArticleFromCard(secLabScenarios[activeSecLabIdx])"\r
                    class="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30 text-xs font-bold transition cursor-pointer">\r
                    <lucide-icon name="book-open" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 看对应深度精讲 →\r
                  </button>\r
                </div>\r
                <h3 class="text-base font-bold text-slate-900 dark:text-white">{{ secLabScenarios[activeSecLabIdx].title }}</h3>\r
                <p class="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">{{ secLabScenarios[activeSecLabIdx].prompt }}</p>\r
              </div>\r
              <div class="obsidian-surface !rounded-2xl p-3">\r
                <textarea v-model="secLabInput" rows="4" :placeholder="secLabScenarios[activeSecLabIdx].placeholder"\r
                  class="relative z-10 w-full bg-transparent text-emerald-300 font-mono text-xs leading-relaxed placeholder:text-slate-500 focus:outline-none resize-y"></textarea>\r
              </div>\r
              <div class="flex items-center gap-2 flex-wrap">\r
                <button @click="checkSecLabAnswer" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition cursor-pointer">\r
                  <lucide-icon name="rocket" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 提交策略校验\r
                </button>\r
                <button @click="showSecLabAnswer = !showSecLabAnswer" class="px-3 py-2 rounded-xl bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-zinc-300 text-xs font-bold cursor-pointer">\r
                  {{ showSecLabAnswer ? '隐藏参考答案与解析' : '查看参考配置与解析' }}\r
                </button>\r
              </div>\r
              <div v-if="secLabResult" :class="secLabResult.ok ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300' : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'"\r
                class="p-3 rounded-xl border text-xs font-bold">\r
                {{ secLabResult.msg }}\r
              </div>\r
              <pre v-if="showSecLabAnswer" class="p-3.5 rounded-xl obsidian-surface text-sky-300 font-mono text-xs overflow-x-auto border border-white/10">{{ secLabScenarios[activeSecLabIdx].solution }}</pre>\r
              <div v-if="(showSecLabAnswer || (secLabResult && secLabResult.ok)) && secLabScenarios[activeSecLabIdx].explanation"\r
                class="p-4 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-500/30 text-xs text-amber-950 dark:text-amber-100 leading-relaxed whitespace-pre-line space-y-1">\r
                <div class="font-extrabold text-amber-800 dark:text-amber-300"><lucide-icon name="book-open" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 逐行原理解析与考场易错坑</div>\r
                <div>{{ secLabScenarios[activeSecLabIdx].explanation }}</div>\r
              </div>\r
            </div>\r
          </div>\r
        </div>\r
\r
        <!-- 12. 协议可视化与互动实验室 (visual-lab) -->\r
        <div v-if="currentTab === 'visual-lab'"\r
          :class="['vl-wrap space-y-4', kbFontSize === 'sm' ? 'vl-font-sm' : (kbFontSize === 'lg' ? 'vl-font-lg' : 'vl-font-base')]">\r
          <div class="rc-hero px-5 py-3.5 text-white flex flex-col gap-2.5">\r
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-2.5">\r
              <div class="flex items-center gap-2.5 flex-wrap">\r
                <span class="px-2 py-0.5 rounded-full bg-purple-500/20 border border-purple-400/30 text-[11px] font-bold text-purple-200"><lucide-icon name="film" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 27 大模型</span>\r
                <h2 class="text-[15.5px] font-bold">网络协议动态可视化与知识流程图实验室</h2>\r
              </div>\r
              <div class="flex items-center gap-2 flex-wrap shrink-0">\r
                <div class="flex items-center gap-1 bg-white/10 rounded-xl p-0.5 text-xs font-bold">\r
                  <button @click="setKbFontSize('sm')" :class="kbFontSize === 'sm' ? 'bg-white text-slate-900' : 'text-slate-200'" class="px-2 py-1 rounded-lg cursor-pointer transition">A-</button>\r
                  <button @click="setKbFontSize('base')" :class="kbFontSize === 'base' ? 'bg-white text-slate-900' : 'text-slate-200'" class="px-2 py-1 rounded-lg cursor-pointer transition">A</button>\r
                  <button @click="setKbFontSize('lg')" :class="kbFontSize === 'lg' ? 'bg-white text-slate-900' : 'text-slate-200'" class="px-2 py-1 rounded-lg cursor-pointer transition">A+</button>\r
                </div>\r
                <span v-if="visualQuizStreak > 0" class="px-2.5 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-bold"><lucide-icon name="flame" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 挑战连胜 {{ visualQuizStreak }}</span>\r
                <button @click="toggleVisualAutoPlay"\r
                  :class="visualAutoTimer ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-white/15 text-white hover:bg-white/25'"\r
                  class="px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer inline-flex items-center gap-1.5">\r
                  <lucide-icon :name="visualAutoTimer ? 'pause' : 'play'" class="w-3.5 h-3.5"></lucide-icon>\r
                  <span>{{ visualAutoTimer ? '暂停自动演示' : '自动演示当前实验' }}</span>\r
                </button>\r
              </div>\r
            </div>\r
            <!-- 5 大专题分组筛选，告别 23 个按钮平铺拥挤 -->\r
            <div class="space-y-2.5">\r
              <div class="flex items-center gap-1.5 flex-wrap text-xs">\r
                <button v-for="grp in [\r
                  {k:'all', l:'全部模型 (27)'},\r
                  {k:'flow', l:'进阶流程图 (10)'},\r
                  {k:'base', l:'基础与编码'},\r
                  {k:'tcp', l:'TCP 与传输'},\r
                  {k:'route', l:'路由与交换'},\r
                  {k:'app', l:'应用与安全'}\r
                ]" :key="grp.k"\r
                  @click="visualLabGroup = grp.k"\r
                  :class="visualLabGroup === grp.k ? 'bg-indigo-500 text-white font-bold' : 'bg-white/10 text-slate-300 hover:bg-white/20'"\r
                  class="px-2.5 py-1 rounded-lg transition cursor-pointer">\r
                  {{ grp.l }}\r
                </button>\r
              </div>\r
              <div class="flex items-center gap-1.5 flex-wrap text-xs">\r
                <button v-for="vt in filteredVisualLabModels" :key="vt.k"\r
                  @click="switchVisualLabTab(vt.k)"\r
                  :class="visualLabTab === vt.k ? 'bg-indigo-600 text-white font-bold shadow-md' : 'bg-white/10 text-slate-200 hover:bg-white/20'"\r
                  class="px-3 py-1.5 rounded-xl transition cursor-pointer">\r
                  {{ vt.l }}\r
                </button>\r
              </div>\r
            </div>\r
          </div>\r
\r
          <!-- 1. 报文封装动画 -->\r
          <div v-if="visualLabTab === 'encap'" class="rc-card p-5 sm:p-6 space-y-5">\r
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">\r
              <div>\r
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="film" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> OSI / TCP-IP 报文逐层封装动态演示</h3>\r
                <p class="text-xs text-slate-400 mt-0.5">每经过一层就加上对应头部并改变 PDU 名称，彻底分清 段(Segment) / 包(Packet) / 帧(Frame)</p>\r
              </div>\r
              <div class="flex items-center gap-2 text-xs flex-wrap">\r
                <input v-model="encapPayload" type="text" maxlength="20" placeholder="输入应用数据" class="w-32 sm:w-36 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono">\r
                <button @click="encapStep = Math.max(0, encapStep - 1)" :disabled="encapStep === 0" class="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-zinc-700 font-bold disabled:opacity-40 cursor-pointer whitespace-nowrap shrink-0">← 拆包</button>\r
                <button @click="encapStep = Math.min(4, encapStep + 1)" :disabled="encapStep === 4" class="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white font-bold disabled:opacity-40 cursor-pointer whitespace-nowrap shrink-0">封装下一层 →</button>\r
                <button @click="encapStep = 0" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.06] font-bold cursor-pointer">↺</button>\r
              </div>\r
            </div>\r
\r
            <div class="p-5 rounded-2xl obsidian-surface border border-white/10 space-y-4">\r
              <div class="flex items-center justify-between text-xs font-mono text-slate-400 flex-wrap gap-2">\r
                <span>当前层：<strong class="text-indigo-300">{{ ['5~7. 应用层 (发送起点)', '4. 传输层', '3. 网络层', '2. 数据链路层', '1. 物理层 (封装完成!)'][encapStep] }}</strong></span>\r
                <span>PDU 名称：<strong class="text-emerald-400">{{ ['报文 (Data)', '数据段 (Segment · MSS=1460B)', '数据包 (Packet · MTU=1500B)', '数据帧 (Frame)', '比特流 (010101... Bit)'][encapStep] }}</strong></span>\r
              </div>\r
              <div class="flex items-center justify-center gap-1.5 flex-wrap py-6">\r
                <div v-if="encapStep >= 3 && encapStep < 4" class="px-3 py-3 rounded-xl bg-amber-500/20 border-2 border-amber-400 text-amber-300 font-mono text-xs font-bold animate-fadeIn">\r
                  MAC头 (14B)<br><span class="text-xs opacity-75">源/目MAC</span>\r
                </div>\r
                <div v-if="encapStep >= 2 && encapStep < 4" class="px-3 py-3 rounded-xl bg-sky-500/20 border-2 border-sky-400 text-sky-300 font-mono text-xs font-bold animate-fadeIn">\r
                  IP头 (20B)<br><span class="text-xs opacity-75">源/目IP · TTL</span>\r
                </div>\r
                <div v-if="encapStep >= 1 && encapStep < 4" class="px-3 py-3 rounded-xl bg-indigo-500/20 border-2 border-indigo-400 text-indigo-300 font-mono text-xs font-bold animate-fadeIn">\r
                  TCP头 (20B)<br><span class="text-xs opacity-75">源/目端口 · seq</span>\r
                </div>\r
                <div v-if="encapStep < 4" class="px-5 py-3 rounded-xl bg-emerald-500/20 border-2 border-emerald-400 text-emerald-300 font-mono text-xs font-bold">\r
                  应用数据 (Data)<br><span class="text-xs text-white">"{{ encapPayload || 'GET /' }}"</span>\r
                </div>\r
                <div v-if="encapStep === 3" class="px-3 py-3 rounded-xl bg-rose-500/20 border-2 border-rose-400 text-rose-300 font-mono text-xs font-bold animate-fadeIn">\r
                  FCS尾 (4B)<br><span class="text-xs opacity-75">CRC 校验</span>\r
                </div>\r
                <div v-if="encapStep === 4" class="w-full text-center font-mono text-sm text-emerald-400 tracking-widest animate-pulse">\r
                  10110010 01001101 11100010 00101110 10010101 ... (通过双绞线/光纤发送)\r
                </div>\r
              </div>\r
              <div class="p-3 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-slate-300 flex items-center justify-between gap-3 flex-wrap">\r
                <span><lucide-icon name="lightbulb" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon><strong>口诀解说：</strong>{{ [\r
                  '不是随机选的！发送数据时，请求最先在最顶层的「应用层」诞生（像刚写好信纸正文），此时还没有端口、IP 和 MAC。点右侧「封装下一层」开始自顶向下逐层打包。',\r
                  '传输层加上 20B TCP 头（写上源/目的端口号，对应哪个软件收发），PDU 变为数据段（Segment），MSS 默认 1460B。',\r
                  '网络层加上 20B IP 头（写上源/目的 IP 和 TTL，决定发往哪个网段），PDU 变为数据包（Packet），MTU 默认 1500B。',\r
                  '链路层前加 14B MAC 头、后加 4B FCS 校验尾（共 18B），成为数据帧（Frame），注意只有链路层既加头又加尾！',\r
                  '物理层将完整帧编码为 0/1 比特流（Bit），通过电信号/光脉冲在介质上发出。'\r
                ][encapStep] }}</span>\r
                <div class="flex items-center gap-2 shrink-0">\r
                  <button @click="speakZh(['请求最先在应用层诞生，就像刚写好的信纸正文，还没有端口和地址','传输层加上TCP头，写上端口号，变成数据段','网络层加上IP头，写上IP地址，变成数据包','数据链路层前加MAC头、后加FCS校验尾，变成数据帧','物理层把数据帧变成01比特流发送到网线上，封装完成'][encapStep])" class="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 font-bold cursor-pointer"><lucide-icon name="volume-2" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 听这步讲解</button>\r
                  <button @click="jumpToPractice('计算机网络体系结构')" class="px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30 font-bold cursor-pointer"><lucide-icon name="target" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 练对应真题 →</button>\r
                </div>\r
              </div>\r
\r
              <!-- 完整点完后的大白话全流程总结 -->\r
              <div v-if="encapStep === 4" class="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs space-y-2 animate-fadeIn">\r
                <div class="font-bold text-emerald-300 text-sm"><lucide-icon name="graduation-cap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 封装全流程总结：为什么从 5~7 走到 1？</div>\r
                <div class="text-slate-300 leading-relaxed">\r
                  • <strong>发送方（自顶向下 · 穿衣服封装 5~7 → 1）</strong>：先在应用层写好正文，再逐层套上「端口 → IP → MAC+校验」，最后变成 0/1 比特流发出去。<br>\r
                  • <strong>接收方（自底向上 · 脱衣服拆包 1 → 5~7）</strong>：收到比特流后点上方 <strong class="text-white">「← 拆包」</strong> 倒着一层层剥掉外壳，最终把干净的 <code class="text-amber-300">"{{ encapPayload || 'GET /' }}"</code> 交给对方的软件！\r
                </div>\r
              </div>\r
            </div>\r
          </div>\r
\r
          <!-- 1B. 跨网段转发（ARP + MAC变、IP不变） -->\r
          <div v-if="visualLabTab === 'forward'" class="rc-card p-5 sm:p-6 space-y-5">\r
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">\r
              <div>\r
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="globe" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 跨网段路由转发（ARP 解析 + MAC 变、IP 不变）</h3>\r
                <p class="text-xs text-slate-400 mt-0.5">软考必考核心：数据包每经过一个路由器，源/目 MAC 都要重新封装，但源/目 IP 全程不变（无 NAT 时）！</p>\r
              </div>\r
              <div class="flex items-center gap-2 text-xs">\r
                <button @click="fwdStep = Math.max(0, fwdStep - 1)" :disabled="fwdStep === 0" class="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-zinc-700 font-bold disabled:opacity-40 cursor-pointer">← 上一步</button>\r
                <button @click="fwdStep = Math.min(4, fwdStep + 1)" :disabled="fwdStep === 4" class="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white font-bold disabled:opacity-40 cursor-pointer">下一步 →</button>\r
                <button @click="fwdStep = 0" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.06] font-bold cursor-pointer">↺</button>\r
              </div>\r
            </div>\r
            <div class="p-5 rounded-2xl obsidian-surface border border-white/10 space-y-4">\r
              <!-- SVG 拓扑连线与光点移动动画 -->\r
              <svg viewBox="0 0 600 130" class="w-full h-32 font-mono">\r
                <line x1="120" y1="60" x2="290" y2="60" :stroke="fwdStep <= 1 ? '#38bdf8' : '#334155'" stroke-width="3" />\r
                <line x1="310" y1="60" x2="480" y2="60" :stroke="fwdStep >= 3 ? '#34d399' : '#334155'" stroke-width="3" />\r
                <!-- PC1 -->\r
                <rect x="20" y="25" width="110" height="70" rx="10" :fill="fwdStep <= 1 ? '#0c4a6e' : '#0f172a'" stroke="#38bdf8" stroke-width="1.5" />\r
                <text x="75" y="48" text-anchor="middle" fill="#fff" font-size="11" font-weight="bold">PC1</text>\r
                <text x="75" y="65" text-anchor="middle" fill="#7dd3fc" font-size="9.5">192.168.1.10</text>\r
                <text x="75" y="80" text-anchor="middle" fill="#fcd34d" font-size="9.5">MAC: AA-AA</text>\r
                <!-- R1 -->\r
                <circle cx="300" cy="60" r="34" :fill="fwdStep === 2 ? '#064e3b' : '#1e293b'" stroke="#34d399" stroke-width="2" />\r
                <text x="300" y="56" text-anchor="middle" fill="#fff" font-size="11" font-weight="bold">R1</text>\r
                <text x="300" y="72" text-anchor="middle" fill="#a7f3d0" font-size="9">TTL-1 换MAC</text>\r
                <text x="235" y="48" text-anchor="middle" fill="#94a3b8" font-size="8.5">G0/0 (R1-11)</text>\r
                <text x="365" y="48" text-anchor="middle" fill="#94a3b8" font-size="8.5">G0/1 (R1-22)</text>\r
                <!-- PC2 -->\r
                <rect x="470" y="25" width="110" height="70" rx="10" :fill="fwdStep >= 4 ? '#064e3b' : '#0f172a'" stroke="#34d399" stroke-width="1.5" />\r
                <text x="525" y="48" text-anchor="middle" fill="#fff" font-size="11" font-weight="bold">PC2</text>\r
                <text x="525" y="65" text-anchor="middle" fill="#6ee7b7" font-size="9.5">10.0.0.20</text>\r
                <text x="525" y="80" text-anchor="middle" fill="#fcd34d" font-size="9.5">MAC: BB-BB</text>\r
                <!-- 移动的数据包光点 -->\r
                <circle v-if="fwdStep === 0" cx="155" cy="60" r="10" fill="#fbbf24" class="animate-ping" />\r
                <g :transform="'translate(' + [140, 215, 300, 395, 465][fwdStep] + ', 60)'" style="transition: transform 0.5s ease;">\r
                  <circle cx="0" cy="0" r="9" :fill="fwdStep === 0 ? '#fbbf24' : (fwdStep >= 3 ? '#34d399' : '#38bdf8')" stroke="#fff" stroke-width="2" />\r
                  <text x="0" y="24" text-anchor="middle" fill="#e2e8f0" font-size="9" font-weight="bold">{{ ['ARP广播','帧→R1','拆包重查','新帧→PC2','已收包'][fwdStep] }}</text>\r
                </g>\r
              </svg>\r
              <div class="p-4 rounded-xl bg-slate-900 border border-indigo-500/30 font-mono text-xs grid grid-cols-2 sm:grid-cols-5 gap-2 text-center">\r
                <div class="p-2 rounded-lg bg-amber-500/15 text-amber-300">\r
                  <div class="text-xs opacity-75">源 MAC (会变)</div>\r
                  <div class="font-bold mt-0.5">{{ ['-', 'AA-AA', '拆包重查', 'R1-22', 'R1-22'][fwdStep] }}</div>\r
                </div>\r
                <div class="p-2 rounded-lg bg-amber-500/15 text-amber-300">\r
                  <div class="text-xs opacity-75">目的 MAC (会变)</div>\r
                  <div class="font-bold mt-0.5">{{ ['FF-FF (ARP广播)', 'R1-11 (网关)', '拆包重查', 'BB-BB (PC2)', 'BB-BB (PC2)'][fwdStep] }}</div>\r
                </div>\r
                <div class="p-2 rounded-lg bg-sky-500/15 text-sky-300">\r
                  <div class="text-xs opacity-75">源 IP (不变)</div>\r
                  <div class="font-bold mt-0.5">192.168.1.10</div>\r
                </div>\r
                <div class="p-2 rounded-lg bg-sky-500/15 text-sky-300">\r
                  <div class="text-xs opacity-75">目的 IP (不变)</div>\r
                  <div class="font-bold mt-0.5">10.0.0.20</div>\r
                </div>\r
                <div class="p-2 rounded-lg bg-rose-500/15 text-rose-300 col-span-2 sm:col-span-1">\r
                  <div class="text-xs opacity-75">TTL</div>\r
                  <div class="font-bold mt-0.5">{{ ['64', '64', '64 → 63', '63', '63'][fwdStep] }}</div>\r
                </div>\r
              </div>\r
              <div class="p-3 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-slate-300 flex items-center justify-between gap-3 flex-wrap">\r
                <span><lucide-icon name="lightbulb" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon><strong>步骤 {{ fwdStep + 1 }}/5：</strong>{{ [\r
                  'PC1 发现目的 IP (10.0.0.20) 与自己不在同一网段，必须先发 ARP 广播询问默认网关 192.168.1.1 的 MAC 地址（广播只在本局域网传播，路由器不转发广播）。',\r
                  'PC1 拿到网关 MAC (R1-11) 后，把帧发给 R1：源MAC=AA-AA，目MAC=R1-11，但目的IP依然写最终主机 10.0.0.20！',\r
                  'R1 收到帧后剥掉二层 MAC 头，查看三层目的 IP 10.0.0.20 匹配 G0/1 直连路由，并将 TTL 减 1（64→63，若为 0 则丢弃并回送 ICMP 超时）。',\r
                  'R1 从 G0/1 发出前重新封装二层头部：源MAC改为 R1-22，目的MAC改为 PC2 的 BB-BB（若未知则先发 ARP），源/目 IP 仍不变！',\r
                  'PC2 收到数据帧，核对目的 MAC=BB-BB 且目的 IP=10.0.0.20 一致，成功拆包上传给应用层！'\r
                ][fwdStep] }}</span>\r
                <div class="flex items-center gap-2 shrink-0">\r
                  <button @click="speakZh(['第一步，PC1发现跨网段，发ARP广播询问网关R1的MAC地址','第二步，PC1封装帧发往R1，目的MAC写网关，但目的IP写最终主机PC2','第三步，R1拆掉二层MAC头，TTL减1，重新查路由表','第四步，R1重新封装新的源目MAC发往PC2，全程源目IP保持不变','第五步，PC2核对MAC和IP一致，成功接收数据包'][fwdStep])" class="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 font-bold cursor-pointer"><lucide-icon name="volume-2" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 听这步讲解</button>\r
                  <button @click="startVisualQuiz('forward')" class="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 font-bold cursor-pointer"><lucide-icon name="target" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 随堂小挑战</button>\r
                  <button @click="jumpToPractice('网络层与IP编址')" class="px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30 font-bold cursor-pointer">练真题 →</button>\r
                </div>\r
              </div>\r
              <div v-if="visualQuiz && visualQuiz.kind === 'forward'" class="p-3.5 rounded-xl bg-indigo-950/60 border border-indigo-400/40 text-xs space-y-2">\r
                <div class="font-bold text-indigo-200"><lucide-icon name="target" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 随堂闯关：{{ visualQuiz.prompt }}</div>\r
                <div class="flex flex-wrap gap-2">\r
                  <button v-for="opt in visualQuiz.options" :key="opt" @click="answerVisualQuiz(opt)"\r
                    :class="visualQuiz.picked ? (opt === visualQuiz.answer ? 'bg-emerald-600 text-white' : (opt === visualQuiz.picked ? 'bg-rose-600 text-white' : 'bg-white/5 text-slate-400')) : 'bg-white/10 hover:bg-white/20 text-white'"\r
                    class="px-3 py-1.5 rounded-lg font-bold cursor-pointer transition">{{ opt }}</button>\r
                </div>\r
                <div v-if="visualQuiz.picked" :class="visualQuiz.ok ? 'text-emerald-300' : 'text-rose-300'" class="font-bold">\r
                  {{ visualQuiz.ok ?'回答正确！':'答错了，'}} {{ visualQuiz.tip }}\r
                </div>\r
              </div>\r
              <div v-if="fwdStep === 4" class="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs space-y-1.5 animate-fadeIn">\r
                <div class="font-bold text-emerald-300 text-sm"><lucide-icon name="graduation-cap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 跨网段转发大白话总结：为什么 MAC 变、IP 不变？</div>\r
                <div class="text-slate-300 leading-relaxed">\r
                  把寄快递想成发包：<strong>IP 地址就像快递单上的“最终寄件人/收件人地址”</strong>，无论经过几个中转站（路由器），最终收件人都不会变；而 <strong>MAC 地址就像“当前这一程跑腿小哥的车牌号”</strong>，每过一个路由器就要换下一程的接力车，所以每跳都要拆掉旧 MAC、重封新 MAC！\r
                </div>\r
              </div>\r
            </div>\r
          </div>\r
\r
          <!-- 2. TCP 三次握手 / 四次挥手步进时序图 -->\r
          <div v-if="visualLabTab === 'tcp'" class="rc-card p-5 sm:p-6 space-y-5">\r
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">\r
              <div>\r
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="refresh-cw" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> TCP 状态机与 seq/ack 步进时序图</h3>\r
                <p class="text-xs text-slate-400 mt-0.5">一步步看清 seq 与 ack 如何递增，以及为什么挥手最后要等 2MSL</p>\r
              </div>\r
              <div class="flex items-center gap-2 text-xs">\r
                <button @click="tcpMode = 'handshake'; tcpStep = 0" :class="tcpMode === 'handshake' ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/[0.06]'" class="px-3 py-1.5 rounded-lg cursor-pointer">三次握手</button>\r
                <button @click="tcpMode = 'teardown'; tcpStep = 0" :class="tcpMode === 'teardown' ? 'bg-amber-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/[0.06]'" class="px-3 py-1.5 rounded-lg cursor-pointer">四次挥手</button>\r
                <button @click="tcpStep = Math.min(tcpMode === 'handshake' ? 3 : 4, tcpStep + 1)" class="px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer">▶ 下一步</button>\r
                <button @click="tcpStep = 0" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.06] font-bold cursor-pointer">↺</button>\r
              </div>\r
            </div>\r
\r
            <div class="p-4 rounded-2xl obsidian-surface border border-white/10 space-y-3">\r
              <svg viewBox="0 0 560 220" class="w-full h-56 font-mono">\r
                <rect x="30" y="10" width="130" height="32" rx="8" fill="#312e81" stroke="#818cf8" />\r
                <text x="95" y="30" text-anchor="middle" fill="#fff" font-size="11" font-weight="bold">客户端 ({{ tcpMode === 'handshake' ? ['CLOSED','SYN_SENT','SYN_SENT','ESTABLISHED'][tcpStep] : ['ESTABLISHED','FIN_WAIT_1','FIN_WAIT_2','TIME_WAIT(2MSL)','CLOSED'][tcpStep] }})</text>\r
                <rect x="400" y="10" width="130" height="32" rx="8" fill="#064e3b" stroke="#34d399" />\r
                <text x="465" y="30" text-anchor="middle" fill="#fff" font-size="11" font-weight="bold">服务端 ({{ tcpMode === 'handshake' ? ['LISTEN','SYN_RCVD','SYN_RCVD','ESTABLISHED'][tcpStep] : ['ESTABLISHED','CLOSE_WAIT','CLOSE_WAIT','LAST_ACK','CLOSED'][tcpStep] }})</text>\r
                <line x1="95" y1="44" x2="95" y2="210" stroke="#475569" stroke-width="2" stroke-dasharray="4 3" />\r
                <line x1="465" y1="44" x2="465" y2="210" stroke="#475569" stroke-width="2" stroke-dasharray="4 3" />\r
\r
                <template v-if="tcpMode === 'handshake'">\r
                  <g v-if="tcpStep >= 1">\r
                    <line x1="100" y1="70" x2="460" y2="95" stroke="#38bdf8" stroke-width="2.5" />\r
                    <text x="280" y="75" text-anchor="middle" fill="#38bdf8" font-size="11" font-weight="bold">① SYN=1, seq=x (100) →</text>\r
                  </g>\r
                  <g v-if="tcpStep >= 2">\r
                    <line x1="460" y1="115" x2="100" y2="140" stroke="#fbbf24" stroke-width="2.5" />\r
                    <text x="280" y="120" text-anchor="middle" fill="#fbbf24" font-size="11" font-weight="bold">← ② SYN=1, ACK=1, seq=y(300), ack=x+1(101)</text>\r
                  </g>\r
                  <g v-if="tcpStep >= 3">\r
                    <line x1="100" y1="160" x2="460" y2="185" stroke="#34d399" stroke-width="2.5" />\r
                    <text x="280" y="165" text-anchor="middle" fill="#34d399" font-size="11" font-weight="bold">③ ACK=1, seq=x+1(101), ack=y+1(301) → (双方ESTABLISHED)</text>\r
                  </g>\r
                </template>\r
                <template v-else>\r
                  <g v-if="tcpStep >= 1">\r
                    <line x1="100" y1="62" x2="460" y2="80" stroke="#38bdf8" stroke-width="2.5" />\r
                    <text x="280" y="65" text-anchor="middle" fill="#38bdf8" font-size="10.5" font-weight="bold">① FIN=1, seq=u →</text>\r
                  </g>\r
                  <g v-if="tcpStep >= 2">\r
                    <line x1="460" y1="96" x2="100" y2="114" stroke="#a78bfa" stroke-width="2.5" />\r
                    <text x="280" y="99" text-anchor="middle" fill="#a78bfa" font-size="10.5" font-weight="bold">← ② ACK=1, ack=u+1 (服务端进入半关闭)</text>\r
                  </g>\r
                  <g v-if="tcpStep >= 3">\r
                    <line x1="460" y1="132" x2="100" y2="150" stroke="#fbbf24" stroke-width="2.5" />\r
                    <text x="280" y="135" text-anchor="middle" fill="#fbbf24" font-size="10.5" font-weight="bold">← ③ FIN=1, ACK=1, seq=w, ack=u+1</text>\r
                  </g>\r
                  <g v-if="tcpStep >= 4">\r
                    <line x1="100" y1="168" x2="460" y2="186" stroke="#34d399" stroke-width="2.5" />\r
                    <text x="280" y="171" text-anchor="middle" fill="#34d399" font-size="10.5" font-weight="bold">④ ACK=1, seq=u+1, ack=w+1 → (客户端等 2MSL!)</text>\r
                  </g>\r
                </template>\r
              </svg>\r
              <div class="p-3 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-slate-300 flex items-center justify-between gap-3 flex-wrap">\r
                <span><lucide-icon name="lightbulb" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon><strong>考点提示：</strong>{{ tcpMode === 'handshake' ? '为什么需要三次握手？防止已失效的旧连接请求突然传到服务端造成资源浪费；SYN Flood 攻击就是发送大量伪造源 IP 的 ① 号包耗尽服务端半连接队列。' : '为什么主动关闭方最后要等 2MSL（TIME_WAIT）？① 保证最后一个 ACK 能到达服务端（若丢失服务端会重发 FIN）；② 让本次连接残余报文在网络中全部消逝。' }}</span>\r
                <div class="flex items-center gap-2 shrink-0">\r
                  <button @click="speakZh(tcpMode === 'handshake' ? '三次握手是为了确认双方的发送和接收能力都正常，并防止旧连接请求误建立' : '四次挥手是因为TCP全双工，双方都要各自发FIN关闭自己的发送通道，最后等2MSL确保对方收到ACK')" class="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 font-bold cursor-pointer"><lucide-icon name="volume-2" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 听讲解</button>\r
                  <button @click="jumpToPractice('传输层协议')" class="px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30 font-bold cursor-pointer"><lucide-icon name="target" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 练对应真题 →</button>\r
                </div>\r
              </div>\r
              <div v-if="(tcpMode === 'handshake' && tcpStep === 3) || (tcpMode === 'teardown' && tcpStep === 4)" class="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs space-y-1.5 animate-fadeIn">\r
                <div class="font-bold text-emerald-300 text-sm"><lucide-icon name="graduation-cap" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon>{{ tcpMode === 'handshake' ? '三次握手大白话总结' : '四次挥手大白话总结' }}</div>\r
                <div class="text-slate-300 leading-relaxed">\r
                  {{ tcpMode === 'handshake'\r
                    ? '打电话比喻：①“喂，能听见我吗？”（确认我能发）→ ②“能听见！你能听见我吗？”（确认我能收也能发）→ ③“能听见，开始聊！”（确认对方能收）。少一次都无法同时确认双方收发正常！'\r
                    : '挂电话比喻：因为 TCP 是全双工，① 我说“我说完了”(FIN) → ② 你说“好的收到”(ACK，此时你还能继续说) → ③ 你说“我也说完了”(FIN) → ④ 我说“拜拜”(ACK，再等 2MSL 怕你没听见重喊)。' }}\r
                </div>\r
              </div>\r
            </div>\r
          </div>\r
\r
          <!-- 2B. 滑动窗口动态实验（停等 / GBN / SR） -->\r
          <div v-if="visualLabTab === 'swnd'" class="rc-card p-5 sm:p-6 space-y-5">\r
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">\r
              <div>\r
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="layers" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 滑动窗口与可靠重传机制（停等 / GBN / SR）</h3>\r
                <p class="text-xs text-slate-400 mt-0.5">模拟帧发送、确认滑动与中间丢包：直观对比 GBN（回退N帧全重传）与 SR（选择重传只补丢包帧）</p>\r
              </div>\r
              <div class="flex items-center gap-2 text-xs flex-wrap">\r
                <select v-model="swndProto" @change="resetSwnd" class="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-bold">\r
                  <option value="saw">停等协议 (W=1)</option>\r
                  <option value="gbn">GBN 回退N帧 (Wr=1)</option>\r
                  <option value="sr">SR 选择重传 (Wr=Wt)</option>\r
                </select>\r
                <select v-if="swndProto !== 'saw'" v-model.number="swndCustomSize" @change="resetSwnd" class="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-bold" title="自定义发送窗口大小">\r
                  <option :value="2">窗口 W=2</option>\r
                  <option :value="3">窗口 W=3</option>\r
                  <option :value="4">窗口 W=4</option>\r
                  <option :value="5">窗口 W=5</option>\r
                  <option :value="6">窗口 W=6</option>\r
                </select>\r
                <button @click="swndStepNext(false)" class="px-3 py-1.5 rounded-lg bg-indigo-600 text-white font-bold cursor-pointer">▶ 正常发送/确认</button>\r
                <button @click="swndStepNext(true)" class="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold cursor-pointer"><lucide-icon name="zap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 模拟丢帧重传</button>\r
                <button @click="resetSwnd" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.06] font-bold cursor-pointer">↺</button>\r
              </div>\r
            </div>\r
            <div class="p-5 rounded-2xl obsidian-surface border border-white/10 space-y-4">\r
              <div class="flex items-center gap-1.5 overflow-x-auto pb-2 font-mono text-xs">\r
                <div v-for="f in 10" :key="f"\r
                  :class="[\r
                    (f - 1) < swndBase ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' :\r
                    (f - 1) >= swndBase && (f - 1) < swndBase + swndSize ? 'bg-indigo-500/25 border-2 border-indigo-400 text-white font-bold shadow-[0_0_12px_rgba(99,102,241,0.35)]' :\r
                    'bg-white/[0.03] border-white/10 text-slate-500',\r
                    swndLostIdx === (f - 1) ? '!border-rose-500 !bg-rose-500/25 !text-rose-300' : ''\r
                  ]"\r
                  class="min-w-[56px] h-16 rounded-xl border flex flex-col items-center justify-center shrink-0 transition">\r
                  <span>帧 {{ f - 1 }}</span>\r
                  <span class="text-xs mt-1">\r
                    {{ swndLostIdx === (f - 1) ? '丢失!' : ((f - 1) < swndBase ? '已ACK' : ((f - 1) < swndNext ? '已发待确认' : ((f - 1) < swndBase + swndSize ? '窗口内可发' : '窗口外'))) }}\r
                  </span>\r
                </div>\r
              </div>\r
              <div class="p-3 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-slate-300 flex items-center justify-between gap-3 flex-wrap">\r
                <span><lucide-icon name="lightbulb" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon><strong>状态解说：</strong>{{ swndLog }}</span>\r
                <span class="font-mono text-indigo-300">公式：k位编号 → GBN: W_t ≤ 2^k - 1，SR: W_t + W_r ≤ 2^k</span>\r
              </div>\r
              <div class="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs space-y-1">\r
                <div class="font-bold text-emerald-300"><lucide-icon name="graduation-cap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 停等 vs GBN vs SR 一句话对比</div>\r
                <div class="text-slate-300 leading-relaxed">\r
                  <strong>停等</strong>=发1个等1个回执（最慢）；<strong>GBN回退N帧</strong>=连续发，但中间丢1帧就要从那帧起全部重发（接收方只按序收1个窗口）；<strong>SR选择重传</strong>=只重传丢的那1帧，效率最高但接收方需要缓存！\r
                </div>\r
              </div>\r
            </div>\r
          </div>\r
\r
          <!-- 3. 曼彻斯特 / 差分曼彻斯特编码波形实时生成器 -->\r
          <div v-if="visualLabTab === 'wave'" class="rc-card p-5 sm:p-6 space-y-4">\r
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">\r
              <div>\r
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="trending-up" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 基带编码波形实时对比生成器</h3>\r
                <p class="text-xs text-slate-400 mt-0.5">输入任意 0/1 比特串，秒懂 NRZ、曼彻斯特（中间跳变）、差分曼彻斯特（起始有无跳变）</p>\r
              </div>\r
              <input v-model="waveBits" type="text" maxlength="10" placeholder="输入01串如 01101001"\r
                class="w-48 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono text-sm tracking-widest">\r
            </div>\r
            <div class="p-4 rounded-2xl obsidian-surface border border-white/10 overflow-x-auto">\r
              <svg :view-box.camel="'0 0 ' + (waveSvgPaths.len * 48 + 90) + ' 175'" class="w-full h-auto max-h-52 font-mono">\r
                <g v-for="(bit, bIdx) in waveSvgPaths.bits" :key="bIdx">\r
                  <line :x1="80 + bIdx * 48" y1="16" :x2="80 + bIdx * 48" y2="165" stroke="#1e293b" stroke-dasharray="3 3" />\r
                  <text :x="104 + bIdx * 48" y="14" text-anchor="middle" fill="#e2e8f0" font-size="12" font-weight="bold">{{ bit }}</text>\r
                </g>\r
                <text x="10" y="42" fill="#94a3b8" font-size="10">NRZ</text>\r
                <path :d="waveSvgPaths.nrz" stroke="#94a3b8" stroke-width="2.5" fill="none" />\r
                <text x="10" y="92" fill="#38bdf8" font-size="10">曼彻斯特</text>\r
                <path :d="waveSvgPaths.man" stroke="#38bdf8" stroke-width="2.5" fill="none" />\r
                <text x="10" y="142" fill="#34d399" font-size="10">差分曼彻</text>\r
                <path :d="waveSvgPaths.diff" stroke="#34d399" stroke-width="2.5" fill="none" />\r
              </svg>\r
              <div class="text-xs text-slate-400 mt-2 flex items-center justify-between flex-wrap gap-2">\r
                <span>口诀：标准曼彻斯特看<strong>周期正中间</strong>（0=高→低、1=低→高，编码效率 50%）；差分曼彻斯特看<strong>周期起始边界</strong>（有跳变=0，无跳变=1）。</span>\r
                <button @click="jumpToPractice('物理层与数据通信')" class="px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30 font-bold cursor-pointer"><lucide-icon name="target" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 练对应真题 →</button>\r
              </div>\r
              <div class="mt-3 p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs text-slate-300 leading-relaxed">\r
                <strong class="text-emerald-300"><lucide-icon name="graduation-cap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 为什么非要用曼彻斯特编码？</strong> NRZ 遇到连续一串 <code class="px-1 rounded bg-white/10">00000</code> 或 <code class="px-1 rounded bg-white/10">11111</code> 时电平一条直线，接收方会分不清有几个比特（时钟失步）；曼彻斯特强迫<strong>每个比特中间必须跳变一次</strong>，自带时钟同步信号，代价是波特率翻倍（效率 50%）。\r
              </div>\r
            </div>\r
          </div>\r
\r
          <!-- 4. 最长前缀匹配查表动画（真实32位二进制按位匹配） -->\r
          <div v-if="visualLabTab === 'lpm'" class="rc-card p-5 sm:p-6 space-y-4">\r
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">\r
              <div>\r
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="search" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 路由器查表「真实二进制最长前缀匹配 (LPM)」</h3>\r
                <p class="text-xs text-slate-400 mt-0.5">支持 /25、/26 非整字节掩码！高亮前 N 位二进制，直观展示为什么多条命中时选掩码最长的一条</p>\r
              </div>\r
              <div class="flex items-center gap-2 text-xs flex-wrap">\r
                <select v-model="lpmTargetIp" @change="lpmStep = 0" class="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono">\r
                  <option value="192.168.1.200">192.168.1.200 (同时命中/24,/25,/26)</option>\r
                  <option value="192.168.1.130">192.168.1.130 (命中/24,/25)</option>\r
                  <option value="192.168.1.50">192.168.1.50 (仅命中/24)</option>\r
                  <option value="10.1.2.50">10.1.2.50 (命中/16,/24)</option>\r
                  <option value="8.8.8.8">8.8.8.8 (仅命中默认路由/0)</option>\r
                </select>\r
                <input v-model="lpmTargetIp" @input="lpmStep = 0" type="text" placeholder="或输入任意IPv4" class="w-32 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono">\r
                <button @click="runLpmStep" class="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white font-bold cursor-pointer">▶ 逐行匹配</button>\r
              </div>\r
            </div>\r
            <div class="p-3 rounded-xl obsidian-surface border border-white/10 font-mono text-xs text-slate-300 flex items-center justify-between flex-wrap gap-2">\r
              <span>目的 IP 二进制：<strong class="text-sky-300">{{ lpmTargetBin }}</strong></span>\r
              <div class="flex items-center gap-2">\r
                <button @click="startVisualQuiz('lpm')" class="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 font-bold cursor-pointer"><lucide-icon name="target" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 随堂小挑战</button>\r
                <button @click="jumpToPractice('网络层与IP编址')" class="px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30 font-bold cursor-pointer">练子网划分真题 →</button>\r
              </div>\r
            </div>\r
            <div v-if="visualQuiz && visualQuiz.kind === 'lpm'" class="p-3.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-400/40 text-xs space-y-2">\r
              <div class="font-bold text-indigo-800 dark:text-indigo-200"><lucide-icon name="target" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 随堂闯关：{{ visualQuiz.prompt }}</div>\r
              <div class="flex flex-wrap gap-2">\r
                <button v-for="opt in visualQuiz.options" :key="opt" @click="answerVisualQuiz(opt)"\r
                  :class="visualQuiz.picked ? (opt === visualQuiz.answer ? 'bg-emerald-600 text-white' : (opt === visualQuiz.picked ? 'bg-rose-600 text-white' : 'bg-slate-200/70 dark:bg-white/5 text-slate-500 dark:text-slate-400')) : 'bg-white dark:bg-white/10 hover:bg-indigo-100/70 dark:hover:bg-white/20 text-slate-800 dark:text-white border border-slate-200 dark:border-white/10'"\r
                  class="px-3 py-1.5 rounded-lg font-mono font-bold cursor-pointer transition">{{ opt }}</button>\r
              </div>\r
              <div v-if="visualQuiz.picked" :class="visualQuiz.ok ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'" class="font-bold">\r
                {{ visualQuiz.ok ?'回答正确！':'答错了，'}} {{ visualQuiz.tip }}\r
              </div>\r
            </div>\r
            <div class="space-y-2">\r
              <div v-for="(r, idx) in lpmRows" :key="r.net"\r
                @click="visualQuiz && visualQuiz.kind === 'lpm' && !visualQuiz.picked && answerVisualQuiz(r.net)"\r
                :class="[\r
                  lpmStep > idx ? (r.isBest ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-400 dark:border-emerald-500 text-emerald-900 dark:text-emerald-200 font-bold' : (r.matched ? 'bg-sky-50 dark:bg-sky-500/15 border-sky-300 dark:border-sky-500/40 text-sky-900 dark:text-sky-200' : 'bg-rose-50/70 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/25 text-rose-700 dark:text-rose-300')) : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200',\r
                  visualQuiz && visualQuiz.kind === 'lpm' && !visualQuiz.picked ? 'cursor-pointer hover:border-amber-400 hover:bg-amber-50 dark:hover:bg-amber-500/10' : ''\r
                ]"\r
                class="p-3 rounded-xl border font-mono text-xs space-y-1 transition">\r
                <div class="flex items-center justify-between flex-wrap gap-2">\r
                  <span>路由 {{ idx + 1 }}：<strong>{{ r.net }}</strong> → {{ r.nextHop }}</span>\r
                  <span v-if="lpmStep > idx">\r
                    {{ r.isBest ?'命中且前缀最长 (/'+ r.prefix +')，最终选它！': (r.matched ?'前'+ r.prefix +'位全一致 (/'+ r.prefix +')，继续找更长的':'前'+ r.prefix +'位不匹配') }}\r
                  </span>\r
                  <span v-else class="text-slate-400 dark:text-slate-500">待查表...</span>\r
                </div>\r
                <div class="text-xs text-slate-500 dark:text-slate-400">\r
                  匹配前缀位：\r
                  <span class="text-amber-700 dark:text-amber-300 font-bold">{{ r.netBinPrefix }}</span><span class="text-slate-400 dark:text-slate-500">{{ r.netBinRest }}</span>\r
                </div>\r
              </div>\r
            </div>\r
            <div v-if="lpmStep >= lpmRows.length" class="p-4 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-500/40 text-xs text-emerald-950 dark:text-slate-200 leading-relaxed animate-fadeIn">\r
              <strong class="text-emerald-800 dark:text-emerald-300"><lucide-icon name="graduation-cap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 为什么路由表不选“第一条匹配的”，非要找“最长前缀”？</strong>\r
              就像寄信写“中国(/8)”、“浙江省(/16)”、“杭州市西湖区(/24)”，三条其实都对，但当然要按最精确的“杭州市西湖区(/24)”投递！掩码前缀越长，网段越精确，优先级就越高。\r
            </div>\r
          </div>\r
\r
          <!-- 4B. CRC 循环冗余校验 + 海明码纠错演示 -->\r
          <div v-if="visualLabTab === 'crc'" class="grid grid-cols-1 lg:grid-cols-2 gap-5">\r
            <!-- CRC 模2除法 -->\r
            <div class="rc-card p-5 space-y-4">\r
              <div class="flex items-center justify-between gap-2">\r
                <h3 class="text-sm font-bold text-slate-900 dark:text-white"><lucide-icon name="calculator" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> CRC 循环冗余校验（模2除法算 FCS）</h3>\r
                <button @click="jumpToPractice('物理层与数据通信')" class="text-xs text-indigo-400 underline cursor-pointer">练真题</button>\r
              </div>\r
              <div class="grid grid-cols-2 gap-2 text-xs">\r
                <div>\r
                  <label class="text-slate-400 block mb-1">原始数据比特</label>\r
                  <input v-model="crcData" @input="crcStep = 0" type="text" maxlength="12" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono">\r
                </div>\r
                <div>\r
                  <label class="text-slate-400 block mb-1">生成多项式 G(x) 二进制</label>\r
                  <input v-model="crcPoly" @input="crcStep = 0" type="text" maxlength="6" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono">\r
                  <span v-if="crcResult.polyFallback" class="text-xs text-amber-400">首尾需合法(首位=1)，已按默认 1101 计算</span>\r
                </div>\r
              </div>\r
              <div class="flex items-center justify-between text-xs">\r
                <span class="text-slate-400">竖式对齐步进（第 {{ Math.min(crcStep, crcResult.steps.length) }}/{{ crcResult.steps.length }} 步）</span>\r
                <div class="flex items-center gap-1.5">\r
                  <button @click="crcStep = Math.max(0, crcStep - 1)" :disabled="crcStep === 0" class="px-2 py-1 rounded bg-slate-100 dark:bg-white/[0.06] font-bold disabled:opacity-40 cursor-pointer">←</button>\r
                  <button @click="crcStep = crcStep >= crcResult.steps.length ? 0 : crcStep + 1" class="px-2.5 py-1 rounded bg-indigo-600 text-white font-bold cursor-pointer">▶ 下一步</button>\r
                </div>\r
              </div>\r
              <div class="p-3.5 rounded-xl obsidian-surface border border-white/10 font-mono text-xs space-y-1.5 text-slate-300">\r
                <div>① 补 <strong>{{ crcResult.padZeros }} 个 0</strong>：<span class="text-sky-300">{{ crcResult.dividend }}</span> ÷ <span class="text-amber-300">{{ crcResult.poly }}</span></div>\r
                <div v-if="crcStep > 0 && crcResult.steps[Math.min(crcStep, crcResult.steps.length) - 1]" class="p-2.5 rounded-lg bg-slate-900 border border-indigo-500/30 whitespace-pre leading-relaxed text-xs">\r
                  <div class="text-sky-300">{{ crcResult.steps[Math.min(crcStep, crcResult.steps.length) - 1].fullRow }}</div>\r
                  <div class="text-rose-300 border-b border-white/20 pb-0.5">{{ crcResult.steps[Math.min(crcStep, crcResult.steps.length) - 1].fullDiv }}  (⊕模2异或)</div>\r
                  <div class="text-emerald-300 pt-0.5 font-bold">{{ crcResult.steps[Math.min(crcStep, crcResult.steps.length) - 1].fullRes }}</div>\r
                </div>\r
                <div class="max-h-24 overflow-y-auto text-xs text-slate-400 space-y-0.5 pl-2 border-l border-white/10">\r
                  <div v-for="(st, si) in crcResult.steps" :key="si" :class="crcStep === si + 1 ? 'text-emerald-300 font-bold' : ''">{{ st.text }}</div>\r
                </div>\r
                <div class="pt-1 border-t border-white/10">③ 最终余数 FCS：<strong class="text-emerald-400">{{ crcResult.fcs }}</strong></div>\r
                <div>④ 实际发送帧：<strong class="text-amber-300">{{ crcResult.transmitted }}</strong></div>\r
              </div>\r
            </div>\r
\r
            <!-- 海明码点击翻转位纠错 -->\r
            <div class="rc-card p-5 space-y-4">\r
              <div class="flex items-center justify-between gap-2">\r
                <h3 class="text-sm font-bold text-slate-900 dark:text-white"><lucide-icon name="binary" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 7位海明码 (7,4) 单比特纠错互动</h3>\r
                <button @click="hammingFlipBit = 0" class="text-xs text-indigo-400 underline cursor-pointer">恢复无错</button>\r
              </div>\r
              <p class="text-xs text-slate-400">公式：2^r ≥ k + r + 1（4位数据需 3位校验 P1/P2/P4）。<strong>点击任意一位模拟传输翻转出错</strong>，观察校验子如何定位错误位号！</p>\r
              <div class="grid grid-cols-7 gap-1.5 font-mono text-xs text-center">\r
                <button v-for="(bitObj, idx) in hammingDisplayBits" :key="idx"\r
                  @click="hammingFlipBit = (hammingFlipBit === idx + 1 ? 0 : idx + 1)"\r
                  :class="hammingFlipBit === idx + 1 ? 'bg-rose-500/25 border-rose-500 text-rose-300 font-bold' : (bitObj.isParity ? 'bg-amber-500/15 border-amber-500/40 text-amber-300' : 'bg-indigo-500/15 border-indigo-500/40 text-sky-300')"\r
                  class="py-2 rounded-xl border cursor-pointer transition">\r
                  <div class="text-xs opacity-75">{{ bitObj.label }}</div>\r
                  <div class="text-sm font-bold mt-0.5">{{ bitObj.val }}</div>\r
                </button>\r
              </div>\r
              <div class="p-3.5 rounded-xl obsidian-surface border border-white/10 font-mono text-xs space-y-1 text-slate-300">\r
                <div>校验组异或 (偶校验)：S4={{ hammingSyndrome.s4 }}, S2={{ hammingSyndrome.s2 }}, S1={{ hammingSyndrome.s1 }}</div>\r
                <div :class="hammingSyndrome.errPos === 0 ? 'text-emerald-400' : 'text-rose-400'" class="font-bold">\r
                  {{ hammingSyndrome.errPos === 0 ?'二进制 (S4 S2 S1) = 000 → 数据无差错！':'二进制 ('+ hammingSyndrome.s4 + hammingSyndrome.s2 + hammingSyndrome.s1 +')₂ = 第'+ hammingSyndrome.errPos +'位出错，直接取反即可纠错！'}}\r
                </div>\r
              </div>\r
              <div class="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs text-slate-300 leading-relaxed">\r
                <strong class="text-emerald-300"><lucide-icon name="graduation-cap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> CRC vs 海明码怎么考？</strong> <strong>CRC</strong> 只能发现出错（检错），错了只能重传；<strong>海明码</strong> 能精确指出第几位错了并自己改回来（纠 1 位、检 2 位），靠的就是 <code class="px-1 rounded bg-white/10">2^r ≥ k + r + 1</code>。\r
              </div>\r
            </div>\r
          </div>\r
\r
          <!-- 5B. STP 生成树选举 + OSPF 状态机 -->\r
          <div v-if="visualLabTab === 'routing'" class="grid grid-cols-1 lg:grid-cols-2 gap-5">\r
            <div class="rc-card p-5 space-y-4">\r
              <div class="flex items-center justify-between gap-2 flex-wrap">\r
                <h3 class="text-sm font-bold text-slate-900 dark:text-white"><lucide-icon name="network" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> STP 生成树拓扑与端口角色选举</h3>\r
                <div class="flex items-center gap-1.5 text-xs">\r
                  <button @click="stpStep = (stpStep + 1) % 4" class="px-3 py-1 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer">▶ 下一步 ({{ stpStep }}/3)</button>\r
                  <button @click="startVisualQuiz('routing')" class="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-400 font-bold cursor-pointer"><lucide-icon name="target" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 小挑战</button>\r
                </div>\r
              </div>\r
              <div class="grid grid-cols-3 gap-1.5 text-xs font-mono">\r
                <label class="flex items-center gap-1 bg-slate-100 dark:bg-white/[0.06] px-2 py-1 rounded-lg">\r
                  <span>SW1:</span>\r
                  <select v-model.number="stpPrios.sw1" @change="stpStep = 3" class="bg-transparent font-bold outline-none">\r
                    <option :value="4096">4096</option><option :value="8192">8192</option><option :value="32768">32768</option>\r
                  </select>\r
                </label>\r
                <label class="flex items-center gap-1 bg-slate-100 dark:bg-white/[0.06] px-2 py-1 rounded-lg">\r
                  <span>SW2:</span>\r
                  <select v-model.number="stpPrios.sw2" @change="stpStep = 3" class="bg-transparent font-bold outline-none">\r
                    <option :value="4096">4096</option><option :value="8192">8192</option><option :value="32768">32768</option>\r
                  </select>\r
                </label>\r
                <label class="flex items-center gap-1 bg-slate-100 dark:bg-white/[0.06] px-2 py-1 rounded-lg">\r
                  <span>SW3:</span>\r
                  <select v-model.number="stpPrios.sw3" @change="stpStep = 3" class="bg-transparent font-bold outline-none">\r
                    <option :value="4096">4096</option><option :value="8192">8192</option><option :value="32768">32768</option>\r
                  </select>\r
                </label>\r
              </div>\r
              <div class="p-4 rounded-xl obsidian-surface border border-white/10 font-mono text-xs space-y-2.5 text-slate-300">\r
                <svg viewBox="0 0 360 155" class="w-full h-40">\r
                  <!-- SW1-SW2, SW1-SW3, SW2-SW3 -->\r
                  <line x1="180" y1="32" x2="75" y2="120" :stroke="stpStep >= 3 && stpComputed.root === 'SW3' ? '#f43f5e' : '#34d399'" stroke-width="2.5" :stroke-dasharray="stpStep >= 3 && stpComputed.root === 'SW3' ? '5 4' : ''" />\r
                  <line x1="180" y1="32" x2="285" y2="120" :stroke="stpStep >= 3 && stpComputed.root === 'SW2' ? '#f43f5e' : '#34d399'" stroke-width="2.5" :stroke-dasharray="stpStep >= 3 && stpComputed.root === 'SW2' ? '5 4' : ''" />\r
                  <line x1="95" y1="125" x2="265" y2="125" :stroke="stpStep >= 3 && stpComputed.root === 'SW1' ? '#f43f5e' : '#34d399'" stroke-width="2.5" :stroke-dasharray="stpStep >= 3 && stpComputed.root === 'SW1' ? '5 4' : ''" />\r
                  <!-- SW1 -->\r
                  <rect x="125" y="10" width="110" height="36" rx="8" :fill="stpStep >= 1 && stpComputed.root === 'SW1' ? '#064e3b' : '#1e293b'" :stroke="stpStep >= 1 && stpComputed.root === 'SW1' ? '#34d399' : '#475569'" stroke-width="2" />\r
                  <text x="180" y="25" text-anchor="middle" fill="#fff" font-size="10.5" font-weight="bold">{{ stpStep >= 1 && stpComputed.root === 'SW1' ? ' SW1 (根桥)' : 'SW1' }}</text>\r
                  <text x="180" y="39" text-anchor="middle" fill="#6ee7b7" font-size="9">{{ stpPrios.sw1 }}.0001</text>\r
                  <!-- SW2 -->\r
                  <rect x="20" y="108" width="105" height="36" rx="8" :fill="stpStep >= 1 && stpComputed.root === 'SW2' ? '#064e3b' : '#1e293b'" :stroke="stpStep >= 1 && stpComputed.root === 'SW2' ? '#34d399' : '#38bdf8'" stroke-width="1.5" />\r
                  <text x="72" y="123" text-anchor="middle" fill="#fff" font-size="10.5" font-weight="bold">{{ stpStep >= 1 && stpComputed.root === 'SW2' ? ' SW2 (根桥)' : 'SW2' }}</text>\r
                  <text x="72" y="137" text-anchor="middle" fill="#94a3b8" font-size="9">{{ stpPrios.sw2 }}.0002</text>\r
                  <!-- SW3 -->\r
                  <rect x="235" y="108" width="105" height="36" rx="8" :fill="stpStep >= 1 && stpComputed.root === 'SW3' ? '#064e3b' : '#1e293b'" :stroke="stpStep >= 1 && stpComputed.root === 'SW3' ? '#34d399' : '#f59e0b'" stroke-width="1.5" />\r
                  <text x="287" y="123" text-anchor="middle" fill="#fff" font-size="10.5" font-weight="bold">{{ stpStep >= 1 && stpComputed.root === 'SW3' ? ' SW3 (根桥)' : 'SW3' }}</text>\r
                  <text x="287" y="137" text-anchor="middle" fill="#94a3b8" font-size="9">{{ stpPrios.sw3 }}.0003</text>\r
                  <!-- Dynamic BLK label -->\r
                  <text v-if="stpStep >= 3" :x="stpComputed.root === 'SW1' ? 180 : (stpComputed.root === 'SW2' ? 235 : 125)" :y="stpComputed.root === 'SW1' ? 118 : 75" text-anchor="middle" fill="#f43f5e" font-size="9.5" font-weight="bold">✖ {{ stpComputed.blkNode }}侧BLK</text>\r
                </svg>\r
                <div class="p-2.5 rounded-lg bg-white/[0.04] text-xs flex items-center justify-between gap-2 flex-wrap">\r
                  <span>{{ stpComputed.desc[stpStep] }}</span>\r
                  <button @click="speakZh(stpComputed.desc[stpStep])" class="px-2 py-1 rounded bg-emerald-500/20 text-emerald-300 font-bold cursor-pointer shrink-0"><lucide-icon name="volume-2" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 听讲解</button>\r
                </div>\r
                <div v-if="visualQuiz && visualQuiz.kind === 'routing'" class="p-3 rounded-xl bg-indigo-950/60 border border-indigo-400/40 text-xs space-y-2">\r
                  <div class="font-bold text-indigo-200"><lucide-icon name="target" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon>{{ visualQuiz.prompt }}</div>\r
                  <div class="flex flex-wrap gap-2">\r
                    <button v-for="opt in visualQuiz.options" :key="opt" @click="answerVisualQuiz(opt)"\r
                      :class="visualQuiz.picked ? (opt === visualQuiz.answer ? 'bg-emerald-600 text-white' : (opt === visualQuiz.picked ? 'bg-rose-600 text-white' : 'bg-white/5 text-slate-400')) : 'bg-white/10 hover:bg-white/20 text-white'"\r
                      class="px-3 py-1 rounded-lg font-bold cursor-pointer">{{ opt }}</button>\r
                  </div>\r
                  <div v-if="visualQuiz.picked" :class="visualQuiz.ok ? 'text-emerald-300' : 'text-rose-300'" class="font-bold">{{ visualQuiz.ok ?'正确！':'错了，'}}{{ visualQuiz.tip }}</div>\r
                </div>\r
              </div>\r
            </div>\r
\r
            <div class="rc-card p-5 space-y-4">\r
              <div class="flex items-center justify-between">\r
                <h3 class="text-sm font-bold text-slate-900 dark:text-white"><lucide-icon name="compass" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> OSPF 邻接建立 7 状态机 & DR 选举</h3>\r
                <button @click="jumpToPractice('路由协议与交换技术')" class="text-xs text-indigo-400 underline cursor-pointer">练真题</button>\r
              </div>\r
              <div class="flex flex-wrap gap-1.5 text-xs font-mono">\r
                <button v-for="(st, idx) in ospfStates" :key="st.name"\r
                  @click="ospfStep = idx"\r
                  :class="ospfStep === idx ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300'"\r
                  class="px-2.5 py-1.5 rounded-lg cursor-pointer transition">\r
                  {{ idx + 1 }}. {{ st.name }}\r
                </button>\r
              </div>\r
              <div class="p-4 rounded-xl obsidian-surface border border-white/10 text-xs space-y-2 text-slate-300">\r
                <div class="font-bold text-indigo-300 text-sm">{{ ospfStates[ospfStep].name }} —— {{ ospfStates[ospfStep].cn }}</div>\r
                <div>{{ ospfStates[ospfStep].desc }}</div>\r
                <div class="pt-2 border-t border-white/10 text-amber-300">\r
                  <lucide-icon name="pin" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> DR/BDR 选举规则：先比接口优先级（默认1，0不参与），再比 Router-ID（大者胜出；手配 &gt; 最大Loopback &gt; 最大物理IP）。注：DR 选举<strong>非抢占</strong>！\r
                </div>\r
                <div class="pt-2 border-t border-white/10 text-emerald-300 leading-relaxed"><lucide-icon name="graduation-cap" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon><strong>大白话记忆</strong>：OSPF 就像先加微信好友（<code class="px-1 rounded bg-white/10">Init → 2-Way</code>），然后在群里选出群主（<code class="px-1 rounded bg-white/10">DR</code>，只和群主同步，避免 N 台路由器两两全连接爆炸），再互相对账本目录（<code class="px-1 rounded bg-white/10">ExStart → Exchange</code>），缺啥补啥（<code class="px-1 rounded bg-white/10">Loading</code>），最后账本完全一致（<code class="px-1 rounded bg-white/10">Full</code>）。\r
                </div>\r
              </div>\r
            </div>\r
          </div>\r
\r
          <!-- 6. VLAN 802.1Q 打标与剥标动画 -->\r
          <div v-if="visualLabTab === 'vlan'" class="rc-card p-5 sm:p-6 space-y-5">\r
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">\r
              <div>\r
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="bookmark" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> VLAN 802.1Q 帧打标与剥标（Access vs Trunk）</h3>\r
                <p class="text-xs text-slate-400 mt-0.5">彻底分清：终端发出的是无标签标准帧，进 Access 口打上 4B Tag，过 Trunk 口透传，出 Access 口剥离 Tag！</p>\r
              </div>\r
              <div class="flex items-center gap-2 text-xs">\r
                <button @click="vlanStep = Math.max(0, vlanStep - 1)" :disabled="vlanStep === 0" class="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-zinc-700 font-bold disabled:opacity-40 cursor-pointer">← 上一步</button>\r
                <button @click="vlanStep = Math.min(3, vlanStep + 1)" :disabled="vlanStep === 3" class="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white font-bold disabled:opacity-40 cursor-pointer">下一步 →</button>\r
                <button @click="vlanStep = 0" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.06] font-bold cursor-pointer">↺</button>\r
              </div>\r
            </div>\r
            <div class="p-5 rounded-2xl obsidian-surface border border-white/10 space-y-4">\r
              <div class="grid grid-cols-1 sm:grid-cols-4 gap-2 text-center font-mono text-xs">\r
                <div :class="vlanStep === 0 ? 'border-sky-400 bg-sky-500/15' : 'border-white/10'" class="p-3 rounded-xl border">\r
                  <div class="font-bold text-white"><lucide-icon name="terminal" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> PC-A (VLAN 10)</div>\r
                  <div class="text-slate-300 mt-1">发出标准以太网帧</div>\r
                  <div class="text-amber-300 text-xs mt-1">无 802.1Q Tag</div>\r
                </div>\r
                <div :class="vlanStep === 1 ? 'border-emerald-400 bg-emerald-500/15' : 'border-white/10'" class="p-3 rounded-xl border">\r
                  <div class="font-bold text-white"><lucide-icon name="download" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> SW1 Access口</div>\r
                  <div class="text-emerald-300 mt-1">PVID = 10</div>\r
                  <div class="text-sky-300 text-xs mt-1">收帧时打上 4B Tag</div>\r
                </div>\r
                <div :class="vlanStep === 2 ? 'border-purple-400 bg-purple-500/15' : 'border-white/10'" class="p-3 rounded-xl border">\r
                  <div class="font-bold text-white"><lucide-icon name="cable" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> Trunk 干道链路</div>\r
                  <div class="text-purple-300 mt-1">permit vlan 10,20</div>\r
                  <div class="text-amber-300 text-xs mt-1">带 VID=10 标签透传</div>\r
                </div>\r
                <div :class="vlanStep === 3 ? 'border-emerald-400 bg-emerald-500/15' : 'border-white/10'" class="p-3 rounded-xl border">\r
                  <div class="font-bold text-white"><lucide-icon name="upload" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> SW2 Access口→PC-B</div>\r
                  <div class="text-emerald-300 mt-1">PVID = 10</div>\r
                  <div class="text-rose-300 text-xs mt-1">剥掉 Tag 后交付 PC-B</div>\r
                </div>\r
              </div>\r
              <div class="flex items-center justify-center gap-1.5 flex-wrap py-2 font-mono text-xs">\r
                <span class="px-3 py-2 rounded-lg bg-slate-800 text-slate-200 border border-white/10">目的MAC(6B)</span>\r
                <span class="px-3 py-2 rounded-lg bg-slate-800 text-slate-200 border border-white/10">源MAC(6B)</span>\r
                <span v-if="vlanStep === 1 || vlanStep === 2" class="px-3 py-2 rounded-lg bg-amber-500/20 text-amber-300 border-2 border-amber-400 font-bold animate-fadeIn">802.1Q Tag (4B: TPID=0x8100, VID=10)</span>\r
                <span class="px-3 py-2 rounded-lg bg-slate-800 text-slate-200 border border-white/10">类型/长度(2B) + 数据 + FCS(4B)</span>\r
              </div>\r
              <div class="p-3 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-slate-300 flex items-center justify-between gap-2 flex-wrap">\r
                <span><lucide-icon name="lightbulb" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon>{{ [\r
                  '终端主机网卡不认识 VLAN 标签，发出的永远是普通的 Untagged 标准帧。',\r
                  '帧进入 SW1 的 Access 端口（PVID=10），交换机在源 MAC 后插入 4 字节 802.1Q Tag（TPID=0x8100，VID=10，12位支持最多 4094 个可用 VLAN）。',\r
                  '帧通过交换机之间的 Trunk 干道链路：只要 VID=10 在允许列表内且不等于 Trunk 默认 PVID，就带着 Tag 直接透传过去！',\r
                  '到达 SW2 后匹配 VLAN 10 转发表，从 Access 口发往 PC-B 前必须剥离 4B Tag，还原成普通以太网帧，否则主机无法识别。'\r
                ][vlanStep] }}</span>\r
                <div class="flex items-center gap-2 shrink-0">\r
                  <button @click="speakZh(['第一步，电脑发出不带标签的普通以太网帧','第二步，进入交换机Access口，按PVID打上4字节802.1Q标签','第三步，在Trunk干道上带着VLAN标签透传给对端交换机','第四步，出Access口发给终端前剥掉标签，还原为普通帧'][vlanStep])" class="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 font-bold cursor-pointer"><lucide-icon name="volume-2" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 听这步讲解</button>\r
                  <button @click="jumpToPractice('路由协议与交换技术')" class="px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 font-bold cursor-pointer"><lucide-icon name="target" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 练真题 →</button>\r
                </div>\r
              </div>\r
              <div v-if="vlanStep === 3" class="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs text-slate-300 leading-relaxed animate-fadeIn">\r
                <strong class="text-emerald-300"><lucide-icon name="graduation-cap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 为什么一定要在 Access 口剥掉 Tag？</strong> 因为普通电脑网卡只认识标准 6+6+2 的以太网帧，看不懂中间多出来的 4 字节 802.1Q 标签！所以记住：<strong>Tag 只在交换机内部和 Trunk 干道上存在，进 Access 打标、出 Access 剥标。</strong>\r
              </div>\r
            </div>\r
          </div>\r
\r
          <!-- 7. NAT / PAT 端口地址转换动态表 -->\r
          <div v-if="visualLabTab === 'nat'" class="rc-card p-5 sm:p-6 space-y-5">\r
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">\r
              <div>\r
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="refresh-cw" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> NAT / PAT（NAPT）端口地址转换实时演示</h3>\r
                <p class="text-xs text-slate-400 mt-0.5">内网多台私网主机共用 1 个公网 IP 上网：全靠路由器改写“源IP + 源端口号”并记在转换表里！</p>\r
              </div>\r
              <div class="flex items-center gap-2 text-xs">\r
                <button @click="natStep = (natStep + 1) % 4" class="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white font-bold cursor-pointer">▶ 下一步 ({{ natStep }}/3)</button>\r
                <button @click="natStep = 0" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.06] font-bold cursor-pointer">↺</button>\r
              </div>\r
            </div>\r
            <div class="p-5 rounded-2xl obsidian-surface border border-white/10 space-y-4 font-mono text-xs">\r
              <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-center">\r
                <div class="p-3 rounded-xl border border-sky-500/30 bg-sky-500/10 space-y-1">\r
                  <div class="font-bold text-white"><lucide-icon name="server" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 内网私网主机</div>\r
                  <div :class="natStep === 1 ? 'text-amber-300 font-bold' : 'text-slate-300'">主机A: 192.168.1.2 : 1024</div>\r
                  <div :class="natStep === 2 ? 'text-amber-300 font-bold' : 'text-slate-300'">主机B: 192.168.1.3 : 1024</div>\r
                </div>\r
                <div class="p-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10">\r
                  <div class="font-bold text-white mb-1.5"><lucide-icon name="shuffle" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 出口路由器 PAT 转换表</div>\r
                  <div class="text-xs space-y-1 text-left">\r
                    <div v-if="natStep >= 1" class="p-1.5 rounded bg-black/40 text-emerald-300">192.168.1.2:1024 ⇄ 202.100.1.1:<strong class="text-amber-300">50001</strong></div>\r
                    <div v-if="natStep >= 2" class="p-1.5 rounded bg-black/40 text-emerald-300">192.168.1.3:1024 ⇄ 202.100.1.1:<strong class="text-amber-300">50002</strong></div>\r
                    <div v-if="natStep === 0" class="text-slate-500 text-center">暂无会话映射...</div>\r
                  </div>\r
                </div>\r
                <div class="p-3 rounded-xl border border-purple-500/30 bg-purple-500/10 space-y-1">\r
                  <div class="font-bold text-white"><lucide-icon name="globe" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 公网 Web 服务器</div>\r
                  <div class="text-purple-300">8.8.8.8 : 80</div>\r
                  <div v-if="natStep === 3" class="text-emerald-300 font-bold mt-1">← 回包目的: 202.100.1.1:50001</div>\r
                </div>\r
              </div>\r
              <div class="p-3 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-slate-300 flex items-center justify-between gap-2 flex-wrap font-sans">\r
                <span><lucide-icon name="lightbulb" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon>{{ [\r
                  '初始状态：内网主机 A 和 B 都使用了私网 IP（RFC1918），无法直接在互联网路由。',\r
                  '主机 A(192.168.1.2:1024) 访问 8.8.8.8:80，路由器做 SNAT/PAT，把源地址替换为公网 IP 202.100.1.1，源端口改为 50001 并写入映射表。',\r
                  '主机 B(192.168.1.3:1024) 也用 1024 端口访问同一服务器，路由器分配不同公网端口 50002，实现“多私网共享一公网 IP”！',\r
                  '服务器回包给 202.100.1.1:50001，路由器反查 PAT 表发现 50001 对应 192.168.1.2:1024，将目的地址还原后精准送回主机 A！'\r
                ][natStep] }}</span>\r
                <button @click="speakZh(['私网地址不能直接上公网，需要出口路由器做NAT转换','主机A发起访问，路由器把源IP换成公网IP，并分配公网端口50001','主机B同时访问，路由器分配不同端口50002加以区分','公网服务器回包到50001端口，路由器查表还原成主机A的私网地址'][natStep])" class="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 font-bold cursor-pointer shrink-0"><lucide-icon name="volume-2" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 听这步讲解</button>\r
              </div>\r
              <div v-if="natStep === 3" class="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs text-slate-300 leading-relaxed font-sans animate-fadeIn">\r
                <strong class="text-emerald-300"><lucide-icon name="graduation-cap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 回包怎么不会发错人？</strong> 因为路由器就像公司前台总机：主机 A 打出去用分机号 \`50001\`，主机 B 用 \`50002\`；外面回电话拨 \`50001\` 时，总机查一下登记表就知道转给主机 A！这就是 **PAT（端口复用）**。\r
              </div>\r
            </div>\r
          </div>\r
\r
          <!-- 8. CSMA/CD 冲突检测与二进制指数退避 -->\r
          <div v-if="visualLabTab === 'csmacd'" class="rc-card p-5 sm:p-6 space-y-5">\r
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">\r
              <div>\r
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="zap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> CSMA/CD 冲突检测与二进制指数退避动画</h3>\r
                <p class="text-xs text-slate-400 mt-0.5">理解为什么以太网最小帧长是 64B（为了在发完前能检测到最远端传回的碰撞信号 <code class="px-1 rounded bg-white/10">2τ</code>）！</p>\r
              </div>\r
              <div class="flex items-center gap-2 text-xs">\r
                <button @click="csmacdStep = (csmacdStep + 1) % 5" class="px-3.5 py-1.5 rounded-lg bg-rose-600 text-white font-bold cursor-pointer">▶ 下一步 ({{ csmacdStep }}/4)</button>\r
                <button @click="csmacdStep = 0" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.06] font-bold cursor-pointer">↺</button>\r
              </div>\r
            </div>\r
            <div class="p-5 rounded-2xl obsidian-surface border border-white/10 space-y-4 font-mono text-xs">\r
              <svg viewBox="0 0 560 110" class="w-full h-28">\r
                <line x1="60" y1="65" x2="500" y2="65" stroke="#475569" stroke-width="4" />\r
                <rect x="20" y="12" width="80" height="32" rx="8" fill="#1e293b" stroke="#38bdf8" />\r
                <text x="60" y="32" text-anchor="middle" fill="#fff" font-size="11" font-weight="bold">主机 A</text>\r
                <line x1="60" y1="44" x2="60" y2="65" stroke="#38bdf8" stroke-width="2" />\r
                <rect x="460" y="12" width="80" height="32" rx="8" fill="#1e293b" stroke="#34d399" />\r
                <text x="500" y="32" text-anchor="middle" fill="#fff" font-size="11" font-weight="bold">主机 B</text>\r
                <line x1="500" y1="44" x2="500" y2="65" stroke="#34d399" stroke-width="2" />\r
                <!-- 信号动画 -->\r
                <line v-if="csmacdStep === 1" x1="60" y1="65" x2="210" y2="65" stroke="#38bdf8" stroke-width="5" />\r
                <line v-if="csmacdStep === 1" x1="500" y1="65" x2="350" y2="65" stroke="#34d399" stroke-width="5" />\r
                <g v-if="csmacdStep === 2">\r
                  <circle cx="280" cy="65" r="18" fill="#f43f5e" opacity="0.85" />\r
                  <text x="280" y="69" text-anchor="middle" fill="#fff" font-size="11" font-weight="bold">冲突!</text>\r
                </g>\r
                <text v-if="csmacdStep === 3" x="280" y="55" text-anchor="middle" fill="#fbbf24" font-size="11" font-weight="bold">双方发 32/48bit Jam 阻塞信号 → 各自退避等待</text>\r
                <line v-if="csmacdStep === 4" x1="60" y1="65" x2="500" y2="65" stroke="#34d399" stroke-width="4" />\r
                <text v-if="csmacdStep === 4" x="280" y="53" text-anchor="middle" fill="#34d399" font-size="11" font-weight="bold">退避结束，主机 A 独自发送成功！</text>\r
              </svg>\r
              <div class="p-3 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-slate-300 flex items-center justify-between gap-2 flex-wrap font-sans">\r
                <span><lucide-icon name="lightbulb" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon>{{ [\r
                  '先听后发：A 和 B 同时监听到总线空闲，于是几乎同时开始发送数据。',\r
                  '边发边听：两股电信号在共享总线上相向传播（传播存在单程时延 τ）。',\r
                  '冲突检测：信号在中间相撞电压叠加异常！最坏情况下需要 2τ（争用期 51.2μs）才能传回发送端，因此 10Mbps 下最小帧长 = 51.2μs × 10Mbps = 512bit = 64B！',\r
                  '冲突停止并退避：立即停止发送并补发 Jam 阻塞信号；随后按二进制指数退避，k=min(重传次数, 10)，从 [0, 2^k - 1] 中随机选 r 个争用期等待，超过 16 次丢弃报错。',\r
                  '退避时间较短的主机 A 抢先重新监听总线空闲并成功完成发送。'\r
                ][csmacdStep] }}</span>\r
                <div class="flex items-center gap-2 shrink-0">\r
                  <button @click="speakZh(['先听后发，A和B同时监听到总线空闲并开始发送','边发边听，电信号在总线上相向传播','两帧在总线相撞产生冲突，最坏检测时间为两倍传播时延2τ，对应64字节最小帧长','立即停止发送并发送Jam阻塞信号，然后按二进制指数退避随机等待','退避较短的主机率先重发成功'][csmacdStep])" class="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 font-bold cursor-pointer"><lucide-icon name="volume-2" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 听这步讲解</button>\r
                  <button @click="jumpToPractice('局域网与以太网')" class="px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 font-bold cursor-pointer"><lucide-icon name="target" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 练真题 →</button>\r
                </div>\r
              </div>\r
              <div v-if="csmacdStep === 4" class="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs text-slate-300 leading-relaxed font-sans animate-fadeIn">\r
                <strong class="text-emerald-300"><lucide-icon name="graduation-cap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 一句话吃透 64 字节最小帧长：</strong> 如果你的帧太短，刚发完就停了，远端传回来的碰撞警报（需要 <code class="px-1 rounded bg-white/10">2τ</code> 往返时间）还没送到你这儿，你就以为发送成功了！所以帧长必须撑满 <code class="px-1 rounded bg-white/10">2τ × 速率</code>（10Mbps 下即 <code class="px-1 rounded bg-white/10">51.2μs × 10M = 512bit = 64B</code>）。\r
              </div>\r
            </div>\r
          </div>\r
\r
          <!-- 5. 动手互动小游戏：安全设备部署 + T568B 压线 -->\r
          <div v-if="visualLabTab === 'games'" class="grid grid-cols-1 lg:grid-cols-2 gap-5">\r
            <!-- 安全设备拓扑定位 -->\r
            <div class="rc-card p-5 space-y-4">\r
              <h3 class="text-sm font-bold text-slate-900 dark:text-white"><lucide-icon name="shield" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 安全设备部署位置配对（防混淆）</h3>\r
              <div class="space-y-2.5 text-xs">\r
                <div v-for="slot in [{k:'border',l:'1. 互联网与内网边界（串联隔离区域）'},{k:'web',l:'2. Web 服务器前端（7层 HTTP 防 SQLi/XSS）'},{k:'mirror',l:'3. 核心交换机镜像口（旁路只告警不阻断）'},{k:'ops',l:'4. 运维管理统一入口（4A 权限与操作录屏）'}]" :key="slot.k"\r
                  class="p-3 rounded-xl border border-slate-200 dark:border-white/10 flex items-center justify-between gap-2">\r
                  <span class="text-slate-700 dark:text-zinc-300">{{ slot.l }}</span>\r
                  <select v-model="secDeployPicks[slot.k]" class="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-bold">\r
                    <option value="">选择设备</option>\r
                    <option value="fw">状态检测防火墙</option>\r
                    <option value="waf">WAF</option>\r
                    <option value="ids">IDS</option>\r
                    <option value="bastion">堡垒机</option>\r
                  </select>\r
                </div>\r
              </div>\r
              <button @click="checkSecDeploy" class="w-full py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer">✓ 校验部署方案</button>\r
              <div v-if="secDeployResult" :class="secDeployResult.ok ? 'text-emerald-400' : 'text-amber-400'" class="text-xs font-bold">{{ secDeployResult.msg }}</div>\r
              <div class="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/30 text-xs text-slate-300 leading-relaxed">\r
                <strong class="text-emerald-300"><lucide-icon name="graduation-cap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 记忆口诀：</strong>防火墙/IPS/WAF 都要<strong>串联</strong>在流量必经之路上才能拦截；<strong>IDS 必须旁路接镜像口</strong>，只看流量录像并告警，哪怕 IDS 死机也不影响业务断网！\r
              </div>\r
            </div>\r
\r
            <!-- T568B 压网线小游戏 -->\r
            <div class="rc-card p-5 space-y-4">\r
              <div class="flex items-center justify-between">\r
                <h3 class="text-sm font-bold text-slate-900 dark:text-white"><lucide-icon name="cable" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> T568B 水晶头 1~8 脚动手压线</h3>\r
                <button @click="resetT568b" class="text-xs text-indigo-400 underline cursor-pointer">清空重排</button>\r
              </div>\r
              <div class="grid grid-cols-8 gap-1.5">\r
                <div v-for="i in 8" :key="i" class="h-14 rounded-lg border border-dashed border-slate-400/50 flex flex-col items-center justify-center text-xs font-mono"\r
                  :style="t568bOrder[i-1] ? { backgroundColor: t568bOrder[i-1].hex, color: t568bOrder[i-1].darkText ? '#0f172a' : '#fff' } : {}">\r
                  <span class="font-bold">{{ i }}</span>\r
                  <span class="text-xs leading-none mt-1">{{ t568bOrder[i-1] ? t568bOrder[i-1].name : '?' }}</span>\r
                </div>\r
              </div>\r
              <div class="flex flex-wrap gap-1.5 text-xs">\r
                <button v-for="w in t568bWires" :key="w.name"\r
                  @click="pickWire(w)"\r
                  :disabled="t568bOrder.some(x => x.name === w.name)"\r
                  :style="{ backgroundColor: w.hex, color: w.darkText ? '#0f172a' : '#fff' }"\r
                  class="px-2.5 py-1.5 rounded-lg font-bold disabled:opacity-30 cursor-pointer transition">\r
                  {{ w.name }}\r
                </button>\r
              </div>\r
              <div v-if="t568bResult" :class="t568bResult.ok ? 'text-emerald-400' : 'text-rose-400'" class="text-xs font-bold">{{ t568bResult.msg }}</div>\r
            </div>\r
          </div>\r
\r
          <!-- 13. VLSM 子网划分“切蛋糕”可视化 -->\r
          <div v-if="visualLabTab === 'vlsm'" class="rc-card p-5 sm:p-6 space-y-5">\r
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">\r
              <div>\r
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="layers" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> IPv4 / VLSM 子网划分“切蛋糕”块大小图 (192.168.1.0/24)</h3>\r
                <p class="text-xs text-slate-400 mt-0.5">下午第一大题必考！输入各部门所需主机数（逗号分隔），自动从大到小切出不重叠的子网块</p>\r
              </div>\r
              <div class="flex items-center gap-2 text-xs">\r
                <input v-model="vlsmHostsInput" type="text" placeholder="如 60, 28, 12, 2" class="w-44 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-zinc-900 font-mono">\r
                <button @click="jumpToPractice('网络层与IP编址')" class="px-2.5 py-1.5 rounded-lg bg-indigo-600 text-white font-bold cursor-pointer"><lucide-icon name="target" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 练子网真题 →</button>\r
              </div>\r
            </div>\r
            <div class="p-5 rounded-2xl obsidian-surface border border-white/10 space-y-4 font-mono text-xs">\r
              <div class="text-slate-400 flex items-center justify-between">\r
                <span>整块蛋糕：192.168.1.0 ~ 192.168.1.255（共 256 个地址）</span>\r
                <span :class="vlsmSlices.overflow ? 'text-rose-400 font-bold' : 'text-emerald-400'">已切 {{ vlsmSlices.used }} / 256 {{ vlsmSlices.overflow ?'超出 /24 容量!':''}}</span>\r
              </div>\r
              <!-- 比例色块条 -->\r
              <div class="w-full h-12 rounded-xl overflow-hidden flex border border-white/15 bg-slate-900">\r
                <div v-for="(s, idx) in vlsmSlices.items" :key="idx"\r
                  :style="{ width: (s.block / 256 * 100) + '%', backgroundColor: s.color }"\r
                  class="h-full flex flex-col items-center justify-center text-slate-950 font-bold border-r border-slate-950/40 overflow-hidden px-1">\r
                  <span class="truncate">/{{ s.prefix }}</span>\r
                  <span class="truncate text-xs">{{ s.start }}~{{ s.end }}</span>\r
                </div>\r
              </div>\r
              <div class="space-y-1.5">\r
                <div v-for="(s, idx) in vlsmSlices.items" :key="idx" class="p-2.5 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-between flex-wrap gap-2">\r
                  <span><strong :style="{ color: s.color }">块{{ idx + 1 }}（需 {{ s.need }} 台）</strong> → 分配块大小 <strong>{{ s.block }}</strong> (掩码 /{{ s.prefix }})</span>\r
                  <span class="text-slate-300">网络号 192.168.1.{{ s.start }} · 可用 .{{ s.start + 1 }}~.{{ s.end - 1 }} · 广播 .{{ s.end }}</span>\r
                </div>\r
              </div>\r
              <div class="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs text-slate-300 leading-relaxed font-sans">\r
                <strong class="text-emerald-300"><lucide-icon name="graduation-cap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 切蛋糕黄金规则：</strong> ① 永远<strong>先切人数最多的部门（从大到小）</strong>，否则后面大块放不进碎片里；② 块大小必须是 2 的幂（4, 8, 16, 32, 64, 128），且满足 <code class="px-1 rounded bg-white/10">块大小 ≥ 需求人数 + 2</code>（留出网络号和广播地址）。\r
              </div>\r
            </div>\r
          </div>\r
\r
          <!-- 14. TCP 拥塞控制 cwnd 动态折线图 -->\r
          <div v-if="visualLabTab === 'congestion'" class="rc-card p-5 sm:p-6 space-y-5">\r
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">\r
              <div>\r
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="trending-up" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> TCP 拥塞控制 <code class="px-1 rounded bg-slate-200/70 dark:bg-white/10">cwnd</code> 动态折线图</h3>\r
                <p class="text-xs text-slate-400 mt-0.5">亲手点出慢开始 (×2)、拥塞避免 (+1)、3次重复ACK (快恢复) 与超时归 1 的经典考题曲线！</p>\r
              </div>\r
              <div class="flex items-center gap-1.5 text-xs flex-wrap">\r
                <button @click="congNextRound('ok')" class="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer">▶ 正常发送(+1轮)</button>\r
                <button @click="congNextRound('dup3')" class="px-3 py-1.5 rounded-lg bg-amber-600 text-white font-bold cursor-pointer"><lucide-icon name="zap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 3次重复ACK</button>\r
                <button @click="congNextRound('timeout')" class="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold cursor-pointer"><lucide-icon name="zap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 超时(Timeout)</button>\r
                <button @click="congReset" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.06] font-bold cursor-pointer">↺</button>\r
              </div>\r
            </div>\r
            <div class="p-5 rounded-2xl obsidian-surface border border-white/10 space-y-3">\r
              <div class="flex items-center justify-between text-xs font-mono text-slate-300 flex-wrap gap-2">\r
                <span>当前拥塞窗口 <strong class="text-sky-300">cwnd = {{ congCwnd }}</strong></span>\r
                <span>慢开始门限 <strong class="text-amber-300">ssthresh = {{ congSsthresh }}</strong></span>\r
                <span>当前阶段：<strong class="text-emerald-400">{{ congCwnd < congSsthresh ? '慢开始 (每轮 ×2)' : '拥塞避免 (每轮 +1)' }}</strong></span>\r
              </div>\r
              <svg viewBox="0 0 560 180" class="w-full h-44 font-mono">\r
                <line x1="40" y1="150" x2="540" y2="150" stroke="#475569" stroke-width="1.5" />\r
                <line x1="40" y1="15" x2="40" y2="150" stroke="#475569" stroke-width="1.5" />\r
                <!-- ssthresh 虚线 -->\r
                <line x1="40" :y1="150 - Math.min(18, congSsthresh) * 7" x2="540" :y2="150 - Math.min(18, congSsthresh) * 7" stroke="#fbbf24" stroke-dasharray="5 4" stroke-width="1.5" />\r
                <text x="46" :y="145 - Math.min(18, congSsthresh) * 7" fill="#fbbf24" font-size="10">ssthresh={{ congSsthresh }}</text>\r
                <!-- cwnd 折线 -->\r
                <polyline :points="congSvgPoints.line" fill="none" stroke="#38bdf8" stroke-width="2.5" />\r
                <g v-for="(pt, pi) in congSvgPoints.dots" :key="pi">\r
                  <circle :cx="pt.x" :cy="pt.y" r="4" :fill="pt.ev === 'timeout' ? '#f43f5e' : (pt.ev === 'dup3' ? '#fbbf24' : '#38bdf8')" />\r
                  <text :x="pt.x" :y="pt.y - 8" text-anchor="middle" fill="#e2e8f0" font-size="10">{{ pt.cwnd }}</text>\r
                </g>\r
              </svg>\r
              <div class="p-3 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-slate-300 flex items-center justify-between gap-2 flex-wrap">\r
                <span><lucide-icon name="lightbulb" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon>{{ congLog }}</span>\r
                <button @click="speakZh(congLog)" class="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 font-bold cursor-pointer shrink-0"><lucide-icon name="volume-2" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 听讲解</button>\r
              </div>\r
              <div class="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs text-slate-300 leading-relaxed">\r
                <strong class="text-emerald-300"><lucide-icon name="graduation-cap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 考试最爱考的两个区别：</strong> ① 遇到 <strong>超时</strong>（说明网严重堵死了）：<code class="px-1 rounded bg-white/10">ssthresh = cwnd/2</code>，且 <code class="px-1 rounded bg-white/10">cwnd</code> 狠心降回 <strong>1</strong> 重新慢开始；② 遇到 <strong>3 次重复 ACK</strong>（说明后面还有包能到，只是丢了一个）：<code class="px-1 rounded bg-white/10">ssthresh = cwnd/2</code>，<code class="px-1 rounded bg-white/10">cwnd</code> 直接降到新 <code class="px-1 rounded bg-white/10">ssthresh</code> 开始线性 <code class="px-1 rounded bg-white/10">+1</code>（快恢复）！\r
              </div>\r
            </div>\r
          </div>\r
\r
          <!-- 15. DHCP DORA 四步曲与中继 -->\r
          <div v-if="visualLabTab === 'dhcp'" class="rc-card p-5 sm:p-6 space-y-5">\r
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">\r
              <div>\r
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="file-text" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> DHCP DORA 四步曲与跨网段中继 (Relay)</h3>\r
                <p class="text-xs text-slate-400 mt-0.5">记住口诀：D-O-R-A（Discover 广播 → Offer → Request 广播 → ACK），UDP 67/68！</p>\r
              </div>\r
              <div class="flex items-center gap-2 text-xs">\r
                <button @click="dhcpRelayMode = !dhcpRelayMode" :class="dhcpRelayMode ? 'bg-amber-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/[0.06]'" class="px-3 py-1.5 rounded-lg cursor-pointer">{{ dhcpRelayMode ?'跨网段中继模式':'同网段模式'}}</button>\r
                <button @click="dhcpStep = (dhcpStep + 1) % 4" class="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white font-bold cursor-pointer">▶ 下一步 ({{ dhcpStep + 1 }}/4)</button>\r
              </div>\r
            </div>\r
            <div class="p-5 rounded-2xl obsidian-surface border border-white/10 space-y-4 font-mono text-xs">\r
              <div class="grid grid-cols-1 sm:grid-cols-4 gap-2 text-center">\r
                <div v-for="(d, idx) in [\r
 { t:'1. Discover (发现)', dir:'客户端 → 服务器', type:'广播 (0.0.0.0 → 255.255.255.255)'},\r
 { t:'2. Offer (提供)', dir:'服务器 → 客户端', type:'提供可用 IP + 租期 + 网关'},\r
 { t:'3. Request (请求)', dir:'客户端 → 服务器', type:'广播! 通知选中哪台并谢绝其他'},\r
 { t:'4. ACK (确认)', dir:'服务器 → 客户端', type:'正式分配 IP，客户端配网卡生效'}\r
 ]":key="idx":class="dhcpStep === idx ?'border-emerald-400 bg-emerald-500/15 text-white':'border-white/10 text-slate-400'"class="p-3 rounded-xl border space-y-1 transition">\r
                  <div class="font-bold">{{ d.t }}</div>\r
                  <div class="text-sky-300">{{ d.dir }}</div>\r
                  <div class="text-amber-300">{{ d.type }}</div>\r
                </div>\r
              </div>\r
              <div v-if="dhcpRelayMode" class="p-3 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-200 font-sans"><lucide-icon name="shuffle" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon><strong>中继原理：</strong>因为路由器默认不转发广播，跨网段时必须在网关接口配置 <code class="font-mono text-white">dhcp select relay</code> 和 <code class="font-mono text-white">dhcp relay server-ip</code>，由网关把客户端广播转成<strong>单播</strong>发给远端 DHCP 服务器！\r
              </div>\r
              <div class="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs text-slate-300 leading-relaxed font-sans flex items-center justify-between gap-2 flex-wrap">\r
                <span><strong class="text-emerald-300"><lucide-icon name="graduation-cap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 为什么第 3 步 Request 还要发广播？</strong> 因为局域网里可能有多台 DHCP 服务器同时给你发了 Offer！你选了 A，发广播既能让 A 确认分配，也能通知落选的 B/C 把它们预留的 IP 收回去。</span>\r
                <button @click="speakZh(['第一步Discover，客户端发广播寻找DHCP服务器','第二步Offer，服务器提供可用IP与租期','第三步Request，客户端发广播宣布选中哪台服务器并通知其他服务器收回预留IP','第四步ACK，服务器最终确认，客户端正式拿到IP地址'][dhcpStep])" class="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 font-bold cursor-pointer shrink-0"><lucide-icon name="volume-2" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 听这步讲解</button>\r
              </div>\r
            </div>\r
          </div>\r
\r
          <!-- 16. DNS 递归查询 vs 迭代查询 -->\r
          <div v-if="visualLabTab === 'dns'" class="rc-card p-5 sm:p-6 space-y-5">\r
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">\r
              <div>\r
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="globe" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> DNS 递归查询 vs 迭代查询动态路径</h3>\r
                <p class="text-xs text-slate-400 mt-0.5">上午概念题必考：分清哪一段是“你帮我查到底（递归）”，哪一段是“指路让我自己跑（迭代）”！</p>\r
              </div>\r
              <div class="flex items-center gap-2 text-xs">\r
                <button @click="dnsStep = (dnsStep + 1) % 6" class="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white font-bold cursor-pointer">▶ 下一步 ({{ dnsStep + 1 }}/6)</button>\r
                <button @click="dnsStep = 0" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.06] font-bold cursor-pointer">↺</button>\r
              </div>\r
            </div>\r
            <div class="p-5 rounded-2xl obsidian-surface border border-white/10 space-y-4 font-mono text-xs">\r
              <div class="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center">\r
                <div :class="dnsStep === 0 || dnsStep === 5 ? 'border-sky-400 bg-sky-500/15' : 'border-white/10'" class="p-2.5 rounded-xl border"><lucide-icon name="terminal" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 本机<br><span class="text-sky-300">问 www.baidu.com</span></div>\r
                <div :class="dnsStep >= 1 && dnsStep <= 4 ? 'border-emerald-400 bg-emerald-500/15' : 'border-white/10'" class="p-2.5 rounded-xl border"><lucide-icon name="server" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 本地 DNS<br><span class="text-emerald-300">替你跑腿(缓存)</span></div>\r
                <div :class="dnsStep === 1 ? 'border-amber-400 bg-amber-500/15' : 'border-white/10'" class="p-2.5 rounded-xl border"><lucide-icon name="globe" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 根 DNS (.)<br><span class="text-amber-300">指路去 .com</span></div>\r
                <div :class="dnsStep === 2 ? 'border-amber-400 bg-amber-500/15' : 'border-white/10'" class="p-2.5 rounded-xl border"><lucide-icon name="folder" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 顶级 DNS (.com)<br><span class="text-amber-300">指路去 baidu.com</span></div>\r
                <div :class="dnsStep === 3 ? 'border-purple-400 bg-purple-500/15' : 'border-white/10'" class="p-2.5 rounded-xl border"><lucide-icon name="target" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 权威 DNS<br><span class="text-purple-300">给出真实 IP!</span></div>\r
              </div>\r
              <div class="p-3 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-slate-300 flex items-center justify-between gap-2 flex-wrap font-sans">\r
                <span><lucide-icon name="lightbulb" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon><strong>步骤 {{ dnsStep + 1 }}/6：</strong>{{ [\r
                  '【递归查询】本机向本地 DNS 发请求：“帮我把 www.baidu.com 的 IP 查出来给我！”，本机只等最终结果。',\r
                  '【迭代查询 1】本地 DNS 先问根服务器，根服务器不直接替它查，而是指路：“我不知道，去问 .com 顶级服务器吧”。',\r
                  '【迭代查询 2】本地 DNS 自己跑去问 .com 顶级服务器，顶级服务器指路：“去问 baidu.com 的权威 DNS 吧”。',\r
                  '【迭代查询 3】本地 DNS 跑去问 baidu.com 权威 DNS，终于拿到最终 A 记录 IP 地址！',\r
                  '本地 DNS 把查到的 IP 存入本地缓存（在 TTL 时间内下次直接秒答）。',\r
                  '【递归返回】本地 DNS 把最终 IP 地址交给本机，本机随后就能发起 TCP/HTTP 访问！'\r
                ][dnsStep] }}</span>\r
                <button @click="speakZh(['本机向本地DNS发起递归查询，要求直接给最终结果','本地DNS向根服务器发起迭代查询，根服务器指路去找顶级域名服务器','本地DNS再向顶级域名服务器迭代查询，被指路去找权威DNS','本地DNS向权威DNS查询，拿到真实IP地址','本地DNS把结果缓存起来','本地DNS把最终IP返回给本机，递归完成'][dnsStep])" class="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 font-bold cursor-pointer shrink-0"><lucide-icon name="volume-2" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 听这步讲解</button>\r
              </div>\r
              <div class="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs text-slate-300 leading-relaxed font-sans">\r
                <strong class="text-emerald-300"><lucide-icon name="graduation-cap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 一句话分清递归与迭代：</strong> <strong>本机 → 本地 DNS</strong> 是<strong>递归</strong>（像老板吩咐秘书“把结果给我”）；<strong>本地 DNS → 根/顶级/权威</strong> 是<strong>迭代</strong>（像问路，每个路人只告诉你下一站去哪，秘书自己一家家跑）。\r
              </div>\r
            </div>\r
          </div>\r
\r
          <!-- 17. BGP 选路 PK 擂台（告别死记硬背13条！） -->\r
          <div v-if="visualLabTab === 'bgp'" class="rc-card p-5 sm:p-6 space-y-5">\r
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">\r
              <div>\r
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="trophy" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> BGP 路由优选 PK 擂台（口诀：首·本·自·路·起·美·外）</h3>\r
                <p class="text-xs text-slate-400 mt-0.5">不用死背 13 条文字墙！自由修改路线 A/B 属性，看它们逐关 PK，哪一关分出胜负就直接晋级</p>\r
              </div>\r
              <div class="flex items-center gap-2 text-xs flex-wrap">\r
                <button @click="bgpRandom" class="px-3 py-1.5 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-300 hover:bg-amber-500/25 border border-amber-500/25 font-bold cursor-pointer"><lucide-icon name="dice-5" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 随机出题PK</button>\r
                <button @click="bgpStep = bgpStep >= 7 ? 1 : bgpStep + 1" class="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white font-bold cursor-pointer">▶ 逐关 PK ({{ bgpStep }}/7)</button>\r
                <button @click="bgpStep = 7" class="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer"><lucide-icon name="zap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 一键裁决</button>\r
              </div>\r
            </div>\r
            <div class="p-5 rounded-2xl obsidian-surface border border-white/10 space-y-4 font-mono text-xs">\r
              <div class="grid grid-cols-1 md:grid-cols-2 gap-3">\r
                <div class="p-3 rounded-xl border border-sky-500/30 bg-sky-500/10 space-y-2">\r
                  <div class="font-bold text-sky-300"><lucide-icon name="network" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 路线 A 参数</div>\r
                  <div class="grid grid-cols-2 gap-2">\r
                    <label>PrefVal(大优): <input v-model.number="bgpA.prefVal" @input="bgpStep=7" type="number" class="w-16 px-1.5 py-0.5 rounded bg-slate-900 border border-white/15"></label>\r
                    <label>Local_Pref(大优): <input v-model.number="bgpA.localPref" @input="bgpStep=7" type="number" class="w-16 px-1.5 py-0.5 rounded bg-slate-900 border border-white/15"></label>\r
                    <label>AS_Path长度(短优): <input v-model.number="bgpA.asLen" @input="bgpStep=7" type="number" min="1" class="w-14 px-1.5 py-0.5 rounded bg-slate-900 border border-white/15"></label>\r
                    <label>MED(小优): <input v-model.number="bgpA.med" @input="bgpStep=7" type="number" class="w-16 px-1.5 py-0.5 rounded bg-slate-900 border border-white/15"></label>\r
                  </div>\r
                </div>\r
                <div class="p-3 rounded-xl border border-purple-500/30 bg-purple-500/10 space-y-2">\r
                  <div class="font-bold text-purple-300"><lucide-icon name="network" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 路线 B 参数</div>\r
                  <div class="grid grid-cols-2 gap-2">\r
                    <label>PrefVal(大优): <input v-model.number="bgpB.prefVal" @input="bgpStep=7" type="number" class="w-16 px-1.5 py-0.5 rounded bg-slate-900 border border-white/15"></label>\r
                    <label>Local_Pref(大优): <input v-model.number="bgpB.localPref" @input="bgpStep=7" type="number" class="w-16 px-1.5 py-0.5 rounded bg-slate-900 border border-white/15"></label>\r
                    <label>AS_Path长度(短优): <input v-model.number="bgpB.asLen" @input="bgpStep=7" type="number" min="1" class="w-14 px-1.5 py-0.5 rounded bg-slate-900 border border-white/15"></label>\r
                    <label>MED(小优): <input v-model.number="bgpB.med" @input="bgpStep=7" type="number" class="w-16 px-1.5 py-0.5 rounded bg-slate-900 border border-white/15"></label>\r
                  </div>\r
                </div>\r
              </div>\r
              <div class="space-y-1.5">\r
                <div v-for="(row, idx) in bgpPkResult.rows" :key="idx"\r
                  :class="bgpStep > idx ? (row.winner ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold' : (bgpPkResult.decidedAt !== -1 && idx > bgpPkResult.decidedAt ? 'bg-white/[0.02] border-white/10 text-slate-400' : 'bg-white/[0.06] border-white/15 text-slate-200')) : 'bg-slate-900/50 border-white/10 text-slate-400'"\r
                  class="p-2.5 rounded-xl border flex items-center justify-between flex-wrap gap-2 transition">\r
                  <span>第 {{ idx + 1 }} 关 · {{ row.name }}（A={{ row.valA }} vs B={{ row.valB }}）</span>\r
                  <span v-if="bgpStep > idx">\r
                    {{ row.winner ?'路线'+ row.winner +'胜出！'+ row.reason : (bgpPkResult.decidedAt !== -1 && idx > bgpPkResult.decidedAt ?'已分胜负，不再比':'平手，比下一关') }}\r
                  </span>\r
                </div>\r
              </div>\r
              <div class="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs text-slate-300 leading-relaxed font-sans flex items-center justify-between gap-2 flex-wrap">\r
                <span><strong class="text-emerald-300"><lucide-icon name="graduation-cap" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 7 字顺口溜：</strong>「<strong>首·本·自·路·起·美·外</strong>」（首选值 → 本地优先级 → 自己始发 → AS_Path路径 → Origin起源 → MED度量 → 外部EBGP）。记住：只有前 2 个<strong>越大越好</strong>，后面几乎都是<strong>越短/越小越好</strong>！</span>\r
                <button @click="speakZh('BGP选路七字口诀：首本自路起美外。首选值、本地优先级越大越好；后面路径长度和MED越小越好')" class="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 font-bold cursor-pointer shrink-0"><lucide-icon name="volume-2" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 听口诀讲解</button>\r
              </div>\r
            </div>\r
          </div>\r
\r
          <!-- 18. OSPF 邻居 7 状态机 + 卡死故障诊断图 -->\r
          <div v-if="visualLabTab === 'ospf_fsm'" class="rc-card p-5 sm:p-6 space-y-5">\r
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">\r
              <div>\r
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="git-branch" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> OSPF 邻居 7 状态机 + 排错卡死诊断流程图</h3>\r
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">点击任意状态节点或步进演练，同步掌握每个状态的交互报文与下午排错卡死原因</p>\r
              </div>\r
              <div class="flex items-center gap-2 text-xs flex-wrap">\r
                <button @click="ospfFsmStep = Math.max(0, ospfFsmStep - 1)" :disabled="ospfFsmStep === 0" class="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-zinc-700 font-bold disabled:opacity-40 cursor-pointer">← 上一态</button>\r
                <button @click="ospfFsmStep = (ospfFsmStep + 1) % 7" class="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white font-bold cursor-pointer">下一态 ({{ ospfFsmStep + 1 }}/7) →</button>\r
              </div>\r
            </div>\r
            <div class="p-5 rounded-2xl obsidian-surface border border-white/10 space-y-4">\r
              <div class="flex items-center gap-1.5 flex-wrap">\r
                <template v-for="(st, idx) in ospfFsmStates" :key="st.code">\r
                  <button @click="ospfFsmStep = idx"\r
                    :class="ospfFsmStep === idx ? 'bg-indigo-600 text-white border-indigo-400 shadow-md scale-[1.03]' : (idx < ospfFsmStep ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' : 'bg-white/[0.05] text-slate-300 border-white/10 hover:bg-white/10')"\r
                    class="px-3 py-2 rounded-xl border text-xs font-mono font-bold transition cursor-pointer">\r
                    {{ idx + 1 }}. {{ st.code }}\r
                  </button>\r
                  <span v-if="idx < ospfFsmStates.length - 1" class="text-slate-500 font-bold text-xs">→</span>\r
                </template>\r
              </div>\r
              <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">\r
                <div class="p-4 rounded-xl bg-sky-500/10 border border-sky-500/30 space-y-2">\r
                  <div class="font-bold text-sky-300 text-sm">{{ ospfFsmStates[ospfFsmStep].label }}</div>\r
                  <div class="font-mono text-emerald-300 bg-black/30 px-2.5 py-1.5 rounded-lg">交互报文：{{ ospfFsmStates[ospfFsmStep].pkt }}</div>\r
                  <p class="text-slate-200 leading-relaxed">{{ ospfFsmStates[ospfFsmStep].desc }}</p>\r
                </div>\r
                <div class="p-4 rounded-xl bg-amber-500/10 border border-amber-500/35 space-y-2">\r
                  <div class="font-bold text-amber-300 text-sm">考场排错视角（卡在此态怎么办？）</div>\r
                  <p class="text-amber-100 leading-relaxed">{{ ospfFsmStates[ospfFsmStep].trap }}</p>\r
                  <button @click="speakZh(ospfFsmStates[ospfFsmStep].label + '。' + ospfFsmStates[ospfFsmStep].trap)"\r
                    class="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-200 font-bold cursor-pointer">\r
                    <lucide-icon name="volume-2" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 听本态排错口诀\r
                  </button>\r
                </div>\r
              </div>\r
            </div>\r
          </div>\r
\r
          <!-- 19. 华为防火墙转发与会话表决策流程图 -->\r
          <div v-if="visualLabTab === 'fw_flow'" class="rc-card p-5 sm:p-6 space-y-5">\r
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">\r
              <div>\r
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="shield" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 华为 USG 防火墙安全区域与会话表转发决策流程图</h3>\r
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">彻底分清 NAT Server、查路由定区域、安全策略与源 NAT 的先后顺序（下午案例压轴必考）</p>\r
              </div>\r
              <div class="flex items-center gap-2 text-xs flex-wrap">\r
                <button @click="fwFlowStep = Math.max(0, fwFlowStep - 1)" :disabled="fwFlowStep === 0" class="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-zinc-700 font-bold disabled:opacity-40 cursor-pointer">← 上一步</button>\r
                <button @click="fwFlowStep = (fwFlowStep + 1) % 6" class="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white font-bold cursor-pointer">下一步 ({{ fwFlowStep + 1 }}/6) →</button>\r
              </div>\r
            </div>\r
            <div class="flex items-center gap-2 flex-wrap text-xs">\r
              <button v-for="sc in [\r
                {k:'outbound', l:'场景1：内网访问公网 (Trust→Untrust)'},\r
                {k:'inbound_dmz', l:'场景2：公网访问 DMZ 服务器 (NAT Server)'},\r
                {k:'local_ping', l:'场景3：Ping 防火墙接口 (Trust→Local)'}\r
              ]" :key="sc.k"\r
                @click="fwFlowScenario = sc.k; fwFlowStep = 0"\r
                :class="fwFlowScenario === sc.k ? 'bg-indigo-600 text-white font-bold shadow-xs' : 'bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-300 hover:bg-slate-200/70'"\r
                class="px-3 py-1.5 rounded-xl transition cursor-pointer">\r
                {{ sc.l }}\r
              </button>\r
            </div>\r
            <div class="p-5 rounded-2xl obsidian-surface border border-white/10 space-y-4">\r
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">\r
                <button v-for="(st, idx) in fwFlowSteps" :key="idx" @click="fwFlowStep = idx"\r
                  :class="fwFlowStep === idx ? 'bg-indigo-600/30 border-indigo-400 text-white ring-1 ring-indigo-400' : (idx < fwFlowStep ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200' : 'bg-white/[0.04] border-white/10 text-slate-400')"\r
                  class="p-3 rounded-xl border text-left transition cursor-pointer space-y-1">\r
                  <div class="flex items-center justify-between gap-1">\r
                    <span class="text-xs font-bold">{{ st.title }}</span>\r
                    <span class="text-[10px] font-mono px-1.5 py-0.5 rounded bg-black/30 shrink-0">{{ st.tag }}</span>\r
                  </div>\r
                </button>\r
              </div>\r
              <div class="p-4 rounded-xl bg-slate-900/70 border border-sky-500/30 space-y-2 text-xs">\r
                <div class="text-sm font-bold text-sky-300">{{ fwFlowSteps[fwFlowStep].title }} · <span class="font-mono text-emerald-300">{{ fwFlowSteps[fwFlowStep].tag }}</span></div>\r
                <p class="text-slate-200 leading-relaxed">{{ fwFlowSteps[fwFlowStep].detail }}</p>\r
                <div class="p-2.5 rounded-lg bg-amber-500/15 border border-amber-500/35 text-amber-200 font-semibold">\r
                  考场防坑要点：{{ fwFlowSteps[fwFlowStep].highlight }}\r
                </div>\r
              </div>\r
            </div>\r
          </div>\r
\r
          <!-- 20. HTTPS / TLS 握手与数字签名验签流程图 -->\r
          <div v-if="visualLabTab === 'tls_flow'" class="rc-card p-5 sm:p-6 space-y-5">\r
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">\r
              <div>\r
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="lock" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> HTTPS / TLS 握手与数字证书验签流程图（网工+信安双轨必考）</h3>\r
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">一图打通「私钥签名/公钥验签」「公钥加密传密钥/对称加密传数据」</p>\r
              </div>\r
              <div class="flex items-center gap-2 text-xs flex-wrap">\r
                <button @click="tlsFlowStep = Math.max(0, tlsFlowStep - 1)" :disabled="tlsFlowStep === 0" class="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-zinc-700 font-bold disabled:opacity-40 cursor-pointer">← 上一步</button>\r
                <button @click="tlsFlowStep = (tlsFlowStep + 1) % 5" class="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white font-bold cursor-pointer">下一步 ({{ tlsFlowStep + 1 }}/5) →</button>\r
              </div>\r
            </div>\r
            <div class="p-5 rounded-2xl obsidian-surface border border-white/10 space-y-4">\r
              <div class="space-y-2">\r
                <button v-for="(st, idx) in tlsFlowSteps" :key="idx" @click="tlsFlowStep = idx"\r
                  :class="tlsFlowStep === idx ? 'bg-indigo-600/30 border-indigo-400 text-white' : (idx < tlsFlowStep ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-200' : 'bg-white/[0.04] border-white/10 text-slate-400')"\r
                  class="w-full p-3 rounded-xl border text-left transition cursor-pointer flex items-center justify-between flex-wrap gap-2 text-xs">\r
                  <span class="font-bold">{{ st.phase }}</span>\r
                  <div class="flex items-center gap-2 font-mono">\r
                    <span class="px-2 py-0.5 rounded bg-black/30 text-sky-300">{{ st.dir }}</span>\r
                    <span class="px-2 py-0.5 rounded bg-purple-500/20 text-purple-200">{{ st.crypto }}</span>\r
                  </div>\r
                </button>\r
              </div>\r
              <div class="p-4 rounded-xl bg-slate-900/75 border border-emerald-500/35 space-y-2 text-xs">\r
                <div class="text-sm font-bold text-emerald-300">{{ tlsFlowSteps[tlsFlowStep].phase }}（{{ tlsFlowSteps[tlsFlowStep].crypto }}）</div>\r
                <p class="text-slate-200 leading-relaxed">{{ tlsFlowSteps[tlsFlowStep].detail }}</p>\r
                <div class="p-2.5 rounded-lg bg-amber-500/15 border border-amber-500/35 text-amber-200 font-semibold flex items-center justify-between gap-2 flex-wrap">\r
                  <span>{{ tlsFlowSteps[tlsFlowStep].keyPoint }}</span>\r
                  <button @click="speakZh(tlsFlowSteps[tlsFlowStep].keyPoint)" class="px-2.5 py-1 rounded bg-amber-500/25 text-amber-100 font-bold cursor-pointer shrink-0">听口诀</button>\r
                </div>\r
              </div>\r
            </div>\r
          </div>\r
\r
          <!-- 21. IPsec VPN（IKE 两阶段 + AH / ESP 封装模式）流程图 -->\r
          <div v-if="visualLabTab === 'ipsec_flow'" class="rc-card p-5 sm:p-6 space-y-5">\r
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">\r
              <div>\r
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="shield-check" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> IPsec VPN（IKE 两阶段 + AH / ESP 封装模式）交互流程图</h3>\r
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">自由切换 AH/ESP 与传输/隧道模式，实时对比加密范围、认证范围与 NAT 穿越兼容性</p>\r
              </div>\r
              <div class="flex items-center gap-2 text-xs flex-wrap">\r
                <button @click="ipsecProto = 'esp'" :class="ipsecProto === 'esp' ? 'bg-emerald-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300'" class="px-3 py-1.5 rounded-lg cursor-pointer">ESP（加密+认证）</button>\r
                <button @click="ipsecProto = 'ah'" :class="ipsecProto === 'ah' ? 'bg-amber-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300'" class="px-3 py-1.5 rounded-lg cursor-pointer">AH（仅认证）</button>\r
                <button @click="ipsecMode = 'tunnel'" :class="ipsecMode === 'tunnel' ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300'" class="px-3 py-1.5 rounded-lg cursor-pointer">隧道模式</button>\r
                <button @click="ipsecMode = 'transport'" :class="ipsecMode === 'transport' ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300'" class="px-3 py-1.5 rounded-lg cursor-pointer">传输模式</button>\r
              </div>\r
            </div>\r
            <div class="p-5 rounded-2xl obsidian-surface border border-white/10 space-y-4">\r
              <div class="grid grid-cols-1 md:grid-cols-3 gap-2.5">\r
                <button v-for="(st, idx) in ipsecFlowStages" :key="idx" @click="ipsecStep = idx"\r
                  :class="ipsecStep === idx ? 'bg-indigo-600/30 border-indigo-400 text-white' : 'bg-white/[0.04] border-white/10 text-slate-300'"\r
                  class="p-3 rounded-xl border text-left transition cursor-pointer space-y-1">\r
                  <div class="text-xs font-bold">{{ st.stage }}</div>\r
                  <div class="text-[11px] font-mono text-sky-300">{{ st.port }}</div>\r
                  <p class="text-[11.5px] text-slate-300 leading-relaxed">{{ st.desc }}</p>\r
                </button>\r
              </div>\r
              <div class="p-4 rounded-xl bg-slate-900/75 border border-white/15 space-y-3">\r
                <div class="text-xs font-bold text-emerald-300">报文封装结构：{{ ipsecPacketDiagram.title }}</div>\r
                <div class="flex items-stretch gap-1.5 flex-wrap font-mono text-xs">\r
                  <div v-for="(blk, bIdx) in ipsecPacketDiagram.blocks" :key="bIdx"\r
                    :class="blk.cls"\r
                    class="flex-1 min-w-[120px] p-2.5 rounded-lg border text-center space-y-1">\r
                    <div class="font-bold">{{ blk.label }}</div>\r
                    <div class="text-[10px] opacity-85">{{ blk.scope }}</div>\r
                  </div>\r
                </div>\r
                <div class="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">\r
                  <div class="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-200"><strong>加密范围：</strong>{{ ipsecPacketDiagram.enc }}</div>\r
                  <div class="p-2.5 rounded-lg bg-indigo-500/10 border border-indigo-500/30 text-indigo-200"><strong>认证范围：</strong>{{ ipsecPacketDiagram.auth }}</div>\r
                  <div class="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-200"><strong>NAT 穿越：</strong>{{ ipsecPacketDiagram.nat }}</div>\r
                </div>\r
              </div>\r
            </div>\r
          </div>\r
\r
          <!-- 22. IPv6 SLAAC 无状态自动配置与 M/O 标志位决策图 -->\r
          <div v-if="visualLabTab === 'ipv6_slaac'" class="rc-card p-5 sm:p-6 space-y-5">\r
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">\r
              <div>\r
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="globe" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> IPv6 SLAAC 无状态自动配置与 RA 报文 M / O 标志位决策图</h3>\r
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">手动拨动 M/O 开关，实时验证主机何时走纯 SLAAC、无状态 DHCPv6 或有状态 DHCPv6</p>\r
              </div>\r
              <div class="flex items-center gap-2 text-xs flex-wrap">\r
                <button @click="ipv6FlagM = ipv6FlagM ? 0 : 1; ipv6FlowStep = 4"\r
                  :class="ipv6FlagM ? 'bg-amber-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200'"\r
                  class="px-3 py-1.5 rounded-lg font-mono cursor-pointer">M 标志 = {{ ipv6FlagM }}</button>\r
                <button @click="ipv6FlagO = ipv6FlagO ? 0 : 1; ipv6FlowStep = 4"\r
                  :class="ipv6FlagO ? 'bg-sky-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200'"\r
                  class="px-3 py-1.5 rounded-lg font-mono cursor-pointer">O 标志 = {{ ipv6FlagO }}</button>\r
                <button @click="ipv6FlowStep = (ipv6FlowStep + 1) % 5" class="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white font-bold cursor-pointer">步进 ({{ ipv6FlowStep + 1 }}/5) →</button>\r
              </div>\r
            </div>\r
            <div class="p-5 rounded-2xl obsidian-surface border border-white/10 space-y-4">\r
              <div class="space-y-2">\r
                <button v-for="(st, idx) in ipv6FlowSteps" :key="idx" @click="ipv6FlowStep = idx"\r
                  :class="ipv6FlowStep === idx ? 'bg-indigo-600/30 border-indigo-400 text-white' : (idx < ipv6FlowStep ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-200' : 'bg-white/[0.04] border-white/10 text-slate-400')"\r
                  class="w-full p-3 rounded-xl border text-left transition cursor-pointer flex items-center justify-between flex-wrap gap-2 text-xs">\r
                  <span class="font-bold">{{ st.title }}</span>\r
                  <span class="font-mono text-sky-300 text-[11px]">{{ st.pkt }}</span>\r
                </button>\r
              </div>\r
              <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">\r
                <div class="p-4 rounded-xl bg-slate-900/75 border border-sky-500/30 space-y-1.5">\r
                  <div class="font-bold text-sky-300 text-sm">{{ ipv6FlowSteps[ipv6FlowStep].title }}</div>\r
                  <p class="text-slate-200 leading-relaxed">{{ ipv6FlowSteps[ipv6FlowStep].desc }}</p>\r
                </div>\r
                <div class="p-4 rounded-xl bg-emerald-950/45 border border-emerald-500/40 space-y-1.5">\r
                  <div class="flex items-center justify-between gap-2">\r
                    <span class="font-bold text-emerald-300 text-sm">{{ ipv6DecisionSummary.mode }}</span>\r
                    <span class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-200 font-mono text-[11px]">{{ ipv6DecisionSummary.badge }}</span>\r
                  </div>\r
                  <div class="text-slate-200"><strong>IP 地址来源：</strong>{{ ipv6DecisionSummary.ipFrom }}</div>\r
                  <div class="text-slate-200"><strong>DNS 等参数：</strong>{{ ipv6DecisionSummary.otherFrom }}</div>\r
                  <div class="text-amber-300 font-semibold pt-1">必考坑点：{{ ipv6DecisionSummary.note }}</div>\r
                </div>\r
              </div>\r
            </div>\r
          </div>\r
\r
          <!-- 23. WLAN Fit AP 上线（CAPWAP 隧道建立）流程图 -->\r
          <div v-if="visualLabTab === 'capwap_flow'" class="rc-card p-5 sm:p-6 space-y-5">\r
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">\r
              <div>\r
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="wifi" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> WLAN Fit AP 上线与 CAPWAP 隧道建立流程图（下午试题二高频）</h3>\r
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">掌握 Option 43、UDP 5246 控制隧道、UDP 5247 数据隧道及「直接转发 vs 隧道转发」区别</p>\r
              </div>\r
              <div class="flex items-center gap-2 text-xs flex-wrap">\r
                <button @click="capwapForwardMode = 'direct'" :class="capwapForwardMode === 'direct' ? 'bg-emerald-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200'" class="px-3 py-1.5 rounded-lg cursor-pointer">直接转发（本地转发）</button>\r
                <button @click="capwapForwardMode = 'tunnel'" :class="capwapForwardMode === 'tunnel' ? 'bg-purple-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200'" class="px-3 py-1.5 rounded-lg cursor-pointer">隧道转发（集中转发）</button>\r
                <button @click="capwapStep = (capwapStep + 1) % 7" class="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white font-bold cursor-pointer">步进 ({{ capwapStep + 1 }}/7) →</button>\r
              </div>\r
            </div>\r
            <div class="p-5 rounded-2xl obsidian-surface border border-white/10 space-y-4">\r
              <div class="flex items-center gap-1.5 flex-wrap">\r
                <template v-for="(st, idx) in capwapStages" :key="idx">\r
                  <button @click="capwapStep = idx"\r
                    :class="capwapStep === idx ? 'bg-indigo-600 text-white border-indigo-400 shadow-md' : (idx < capwapStep ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' : 'bg-white/[0.05] text-slate-300 border-white/10')"\r
                    class="px-2.5 py-1.5 rounded-xl border text-xs font-bold transition cursor-pointer">\r
                    {{ st.stage }}\r
                  </button>\r
                  <span v-if="idx < capwapStages.length - 1" class="text-slate-500 text-xs font-bold">→</span>\r
                </template>\r
              </div>\r
              <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">\r
                <div class="p-4 rounded-xl bg-slate-900/75 border border-sky-500/30 space-y-2">\r
                  <div class="font-bold text-sky-300 text-sm">{{ capwapStages[capwapStep].stage }}</div>\r
                  <div class="font-mono text-emerald-300 bg-black/30 px-2.5 py-1 rounded">协议/端口：{{ capwapStages[capwapStep].proto }}</div>\r
                  <p class="text-slate-200 leading-relaxed">{{ capwapStages[capwapStep].desc }}</p>\r
                </div>\r
                <div class="p-4 rounded-xl border space-y-2"\r
                  :class="capwapForwardMode === 'direct' ? 'bg-emerald-950/40 border-emerald-500/40' : 'bg-purple-950/40 border-purple-500/40'">\r
                  <div class="font-bold text-sm" :class="capwapForwardMode === 'direct' ? 'text-emerald-300' : 'text-purple-300'">\r
                    {{ capwapForwardMode === 'direct' ? '当前演示：直接转发（旁挂式 AC 最常用）' : '当前演示：隧道转发（集中管控/审计场景）' }}\r
                  </div>\r
                  <div class="font-mono text-xs p-2.5 rounded-lg bg-black/35 text-slate-100">\r
                    {{ capwapForwardMode === 'direct'\r
                      ? 'STA → Fit AP（直接剥离 802.11 封装业务 VLAN）→ 接入/核心交换机 → 网关（不经过 AC！）'\r
                      : 'STA → Fit AP → CAPWAP 数据隧道 (UDP 5247) → AC（统一解封装与策略审计）→ 核心交换机' }}\r
                  </div>\r
                  <p class="text-slate-200 leading-relaxed">\r
                    {{ capwapForwardMode === 'direct'\r
                      ? '优点：AC 不成为流量瓶颈，效率高；交换机连接 AP 的端口需同时放行【管理 VLAN(PVID) + 业务 VLAN】。'\r
                      : '优点：便于在 AC 上集中做安全审计与漫游控制；缺点：AC 转发压力大，交换机连接 AP 端口只需放行【管理 VLAN】。' }}\r
                  </p>\r
                </div>\r
              </div>\r
            </div>\r
          </div>\r
\r
          <!-- 24. STP / RSTP 根桥与端口选举 4 步决策树 -->\r
          <div v-if="visualLabTab === 'stp_tree'" class="rc-card p-5 sm:p-6 space-y-5">\r
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">\r
              <div>\r
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="git-branch" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> STP / RSTP 根桥与端口角色选举 4 步决策树（第6版核心）</h3>\r
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">牢记「全部越小越优」铁律 + 对比 STP 5 状态与 RSTP 3 状态</p>\r
              </div>\r
              <div class="flex items-center gap-2 text-xs flex-wrap">\r
                <button @click="stpTreeMode = 'rstp'" :class="stpTreeMode === 'rstp' ? 'bg-emerald-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200'" class="px-3 py-1.5 rounded-lg cursor-pointer">RSTP (802.1w · 3状态)</button>\r
                <button @click="stpTreeMode = 'stp'" :class="stpTreeMode === 'stp' ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200'" class="px-3 py-1.5 rounded-lg cursor-pointer">传统 STP (802.1D · 5状态)</button>\r
                <button @click="stpTreeStep = (stpTreeStep + 1) % 4" class="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white font-bold cursor-pointer">步进 ({{ stpTreeStep + 1 }}/4) →</button>\r
              </div>\r
            </div>\r
            <div class="p-5 rounded-2xl obsidian-surface border border-white/10 space-y-4">\r
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">\r
                <button v-for="(st, idx) in stpTreeSteps" :key="idx" @click="stpTreeStep = idx"\r
                  :class="stpTreeStep === idx ? 'bg-indigo-600/30 border-indigo-400 text-white' : (idx < stpTreeStep ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200' : 'bg-white/[0.04] border-white/10 text-slate-400')"\r
                  class="p-3 rounded-xl border text-left transition cursor-pointer space-y-1">\r
                  <div class="text-xs font-bold">{{ st.title }}</div>\r
                  <div class="text-[11px] opacity-85">{{ st.rule }}</div>\r
                </button>\r
              </div>\r
              <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">\r
                <div class="p-4 rounded-xl bg-slate-900/75 border border-sky-500/30 space-y-2">\r
                  <div class="font-bold text-sky-300 text-sm">{{ stpTreeSteps[stpTreeStep].title }}</div>\r
                  <div class="text-amber-300 font-semibold">{{ stpTreeSteps[stpTreeStep].rule }}</div>\r
                  <p class="text-slate-200 leading-relaxed">{{ stpTreeSteps[stpTreeStep].detail }}</p>\r
                </div>\r
                <div class="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 space-y-2">\r
                  <div class="font-bold text-emerald-300 text-sm">\r
                    {{ stpTreeMode === 'rstp' ? 'RSTP (802.1w) 精简 3 种端口状态（秒级收敛）' : '传统 STP (802.1D) 5 种端口状态（30~50秒收敛）' }}\r
                  </div>\r
                  <div class="flex flex-wrap gap-1.5 font-mono text-[11px]">\r
                    <template v-if="stpTreeMode === 'rstp'">\r
                      <span class="px-2 py-1 rounded bg-rose-500/20 text-rose-200 border border-rose-500/40">1. Discarding（不转发/不学MAC）</span>\r
                      <span class="px-2 py-1 rounded bg-amber-500/20 text-amber-200 border border-amber-500/40">2. Learning（学MAC/不转发）</span>\r
                      <span class="px-2 py-1 rounded bg-emerald-500/20 text-emerald-200 border border-emerald-500/40">3. Forwarding（正常转发）</span>\r
                    </template>\r
                    <template v-else>\r
                      <span class="px-2 py-1 rounded bg-slate-700 text-slate-200">Disabled</span>\r
                      <span class="px-2 py-1 rounded bg-rose-500/20 text-rose-200">Blocking (20s MaxAge)</span>\r
                      <span class="px-2 py-1 rounded bg-amber-500/20 text-amber-200">Listening (15s)</span>\r
                      <span class="px-2 py-1 rounded bg-sky-500/20 text-sky-200">Learning (15s)</span>\r
                      <span class="px-2 py-1 rounded bg-emerald-500/20 text-emerald-200">Forwarding</span>\r
                    </template>\r
                  </div>\r
                  <p class="text-slate-300 leading-relaxed">\r
                    {{ stpTreeMode === 'rstp' ? 'RSTP 将 Disabled/Blocking/Listening 合并为 Discarding，并新增 Edge Port（边缘端口直接进入 Forwarding）与 P/A 握手秒级收敛！' : '传统 STP 依赖 2×Forward Delay (15s+15s=30s) 过渡，收敛慢，第 6 版重点考 RSTP 与 MSTP 多实例。' }}\r
                  </p>\r
                </div>\r
              </div>\r
            </div>\r
          </div>\r
\r
          <!-- 25. IPv4 数据报分片计算与重组流程图 -->\r
          <div v-if="visualLabTab === 'ipv4_frag'" class="rc-card p-5 sm:p-6 space-y-5">\r
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">\r
              <div>\r
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="layers" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> IPv4 数据报分片计算与目的主机重组流程图（第6版必考算术）</h3>\r
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">自由修改总长度与 MTU，实时演示 8 字节对齐、MF 标志位与片偏移（÷8）计算</p>\r
              </div>\r
              <div class="flex items-center gap-2 text-xs flex-wrap font-mono">\r
                <label class="inline-flex items-center gap-1.5 bg-slate-100 dark:bg-white/10 px-2.5 py-1 rounded-lg">\r
                  <span>总长(B):</span>\r
                  <input v-model.number="ipv4FragTotalLen" type="number" min="40" max="65535" class="w-20 px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white">\r
                </label>\r
                <label class="inline-flex items-center gap-1.5 bg-slate-100 dark:bg-white/10 px-2.5 py-1 rounded-lg">\r
                  <span>MTU(B):</span>\r
                  <input v-model.number="ipv4FragMtu" type="number" min="68" max="9000" class="w-20 px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white">\r
                </label>\r
              </div>\r
            </div>\r
            <div class="p-5 rounded-2xl obsidian-surface border border-white/10 space-y-4 text-xs">\r
              <div class="flex items-center gap-2 flex-wrap font-mono text-sky-300">\r
                <span class="px-2.5 py-1 rounded bg-sky-500/15 border border-sky-500/30">原始净载荷 = {{ Math.max(0, ipv4FragTotalLen - 20) }} B</span>\r
                <span>→</span>\r
                <span class="px-2.5 py-1 rounded bg-indigo-500/15 border border-indigo-500/30">单片最大数据 = ⌊({{ ipv4FragMtu }}-20)/8⌋×8 = {{ Math.floor((Math.max(68, ipv4FragMtu) - 20) / 8) * 8 }} B</span>\r
                <span>→</span>\r
                <span class="px-2.5 py-1 rounded bg-emerald-500/15 border border-emerald-500/30">共分 {{ ipv4FragList.length }} 片（仅在目的主机重组！）</span>\r
              </div>\r
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 font-mono">\r
                <div v-for="fg in ipv4FragList" :key="fg.idx"\r
                  class="p-3 rounded-xl border space-y-1.5"\r
                  :class="fg.mf === 1 ? 'bg-indigo-500/15 border-indigo-400/50 text-indigo-100' : 'bg-emerald-500/15 border-emerald-400/50 text-emerald-100'">\r
                  <div class="flex items-center justify-between font-bold">\r
                    <span>分片 #{{ fg.idx }}</span>\r
                    <span class="px-1.5 py-0.5 rounded bg-black/35 text-[11px]">MF = {{ fg.mf }} {{ fg.mf ? '(还有后续)' : '(最后一片)' }}</span>\r
                  </div>\r
                  <div>总长 = 20 + {{ fg.dataLen }} = <strong>{{ fg.totalLen }} B</strong></div>\r
                  <div>片偏移 = {{ fg.offsetBytes }} ÷ 8 = <strong class="text-amber-300">{{ fg.fragOffset }}</strong></div>\r
                </div>\r
              </div>\r
              <div class="p-3 rounded-xl bg-amber-500/15 border border-amber-500/35 text-amber-200 leading-relaxed">\r
                <strong>第 6 版必考铁律：</strong>① 除最后一片外，每片数据长度必须是 <strong>8 字节整数倍</strong>；② 所有分片的 16 位标识（Identification）必须完全相同；③ 中间路由器只负责分片不负责重组，<strong>仅在最终目的主机重组</strong>；④ IPv6 中间路由器不允许分片（由源端 Path MTU Discovery 完成）。\r
              </div>\r
            </div>\r
          </div>\r
\r
          <!-- 26. SDN 控制/数据面解耦 & VxLAN 大二层封装图（第6版新增重点） -->\r
          <div v-if="visualLabTab === 'sdn_vxlan'" class="rc-card p-5 sm:p-6 space-y-5">\r
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">\r
              <div>\r
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="cpu" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> SDN 控制面/数据面解耦 & VxLAN Overlay 封装图（第6版新增重点）</h3>\r
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">一键切换查看 SDN 三层解耦架构（OpenFlow 南北向）与 VxLAN 大二层 MAC-in-UDP 封装结构</p>\r
              </div>\r
              <div class="flex items-center gap-2 text-xs flex-wrap">\r
                <button @click="sdnVxlanMode = 'sdn'" :class="sdnVxlanMode === 'sdn' ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200'" class="px-3.5 py-1.5 rounded-lg cursor-pointer">SDN 三层解耦架构</button>\r
                <button @click="sdnVxlanMode = 'vxlan'" :class="sdnVxlanMode === 'vxlan' ? 'bg-emerald-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200'" class="px-3.5 py-1.5 rounded-lg cursor-pointer">VxLAN MAC-in-UDP 封装</button>\r
              </div>\r
            </div>\r
            <div class="p-5 rounded-2xl obsidian-surface border border-white/10 space-y-3 text-xs">\r
              <template v-if="sdnVxlanMode === 'sdn'">\r
                <div class="p-3.5 rounded-xl bg-purple-500/15 border border-purple-400/40 text-purple-100 space-y-1">\r
                  <div class="font-bold text-sm text-purple-200">1. 应用层（Application Plane）— 业务编排 / 流量调度 / 安全策略</div>\r
                  <p class="opacity-90">通过 <strong>北向接口（Northbound API：RESTful API）</strong> 向控制器下发高层业务意图。</p>\r
                </div>\r
                <div class="text-center font-mono text-sky-300 font-bold whitespace-nowrap">↕ 北向接口 (RESTful API / JSON)</div>\r
                <div class="p-3.5 rounded-xl bg-sky-500/15 border border-sky-400/40 text-sky-100 space-y-1">\r
                  <div class="font-bold text-sm text-sky-200">2. 控制层（Control Plane）— 集中式 SDN 控制器（网络“大脑”）</div>\r
                  <p class="opacity-90">掌握全网全局拓扑视图，统一计算转发路径并生成流表（Flow Table），通过南向协议统一下发。</p>\r
                </div>\r
                <div class="text-center font-mono text-emerald-300 font-bold whitespace-nowrap">↕ 南向接口 (OpenFlow / NETCONF)</div>\r
                <div class="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-100 space-y-1">\r
                  <div class="font-bold text-sm text-emerald-200">3. 转发/数据层（Data Plane）— 通用白盒交换机 / vSwitch（“手脚”）</div>\r
                  <p class="opacity-90">剥离复杂路由计算，仅按控制器下发的流表（匹配域 + 动作 + 计数器）执行高速线速转发！</p>\r
                </div>\r
              </template>\r
              <template v-else>\r
                <div class="text-emerald-300 font-bold text-sm">VxLAN（MAC-in-UDP）Overlay 大二层隧道报文结构</div>\r
                <div class="flex items-stretch gap-1.5 flex-wrap font-mono">\r
                  <div class="flex-1 min-w-[110px] p-2.5 rounded-lg bg-sky-500/20 border border-sky-400 text-sky-200 text-center"><div class="font-bold">外层以太网头</div><div class="text-[10px]">Underlay 二层</div></div>\r
                  <div class="flex-1 min-w-[110px] p-2.5 rounded-lg bg-sky-500/20 border border-sky-400 text-sky-200 text-center"><div class="font-bold">外层 IP 头</div><div class="text-[10px]">源/目 VTEP IP</div></div>\r
                  <div class="flex-1 min-w-[110px] p-2.5 rounded-lg bg-indigo-500/25 border border-indigo-400 text-indigo-200 text-center"><div class="font-bold">外层 UDP 头</div><div class="text-[10px]">目的端口 4789</div></div>\r
                  <div class="flex-1 min-w-[120px] p-2.5 rounded-lg bg-amber-500/25 border border-amber-400 text-amber-200 text-center"><div class="font-bold">VXLAN 头 (8B)</div><div class="text-[10px]">24位 VNI 租户</div></div>\r
                  <div class="flex-1 min-w-[140px] p-2.5 rounded-lg bg-emerald-500/25 border border-emerald-400 text-emerald-200 text-center"><div class="font-bold">原始完整以太网帧</div><div class="text-[10px]">内层 MAC+IP+数据</div></div>\r
                </div>\r
                <div class="p-3 rounded-xl bg-slate-900/75 border border-emerald-500/35 text-slate-200 leading-relaxed">\r
                  <strong>第 6 版核心考点：</strong>传统 VLAN 仅 12 位（最多 4094 个租户）且受限于二层广播域；VxLAN 由 <strong>VTEP</strong>（隧道端点）把原始二层帧封装进 UDP 4789 报文，用 <strong>24 位 VNI</strong> 隔离多达 1677 万个虚拟网络，轻松实现跨三层数据中心的虚拟机热迁移！\r
                </div>\r
              </template>\r
            </div>\r
          </div>\r
\r
          <!-- 27. ARP 解析 + 同/跨网段转发与 Proxy ARP 决策树 -->\r
          <div v-if="visualLabTab === 'arp_route'" class="rc-card p-5 sm:p-6 space-y-5">\r
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">\r
              <div>\r
                <h3 class="text-base font-bold text-slate-900 dark:text-white"><lucide-icon name="navigation" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> ARP 解析 + 同/跨网段转发决策树（含 Proxy ARP）</h3>\r
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">彻底分清何时 ARP 问目标主机、何时 ARP 问默认网关，以及每跳 MAC 与 IP 的变与不变</p>\r
              </div>\r
              <div class="flex items-center gap-2 text-xs flex-wrap">\r
                <button @click="arpRouteScenario = 'same'; arpRouteStep = 0" :class="arpRouteScenario === 'same' ? 'bg-emerald-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200'" class="px-3 py-1.5 rounded-lg cursor-pointer">同网段直连</button>\r
                <button @click="arpRouteScenario = 'cross'; arpRouteStep = 0" :class="arpRouteScenario === 'cross' ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200'" class="px-3 py-1.5 rounded-lg cursor-pointer">跨网段经路由器</button>\r
                <button @click="arpRouteScenario = 'proxy'; arpRouteStep = 0" :class="arpRouteScenario === 'proxy' ? 'bg-amber-600 text-white font-bold' : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200'" class="px-3 py-1.5 rounded-lg cursor-pointer">代理 ARP</button>\r
                <button @click="arpRouteStep = (arpRouteStep + 1) % 4" class="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white font-bold cursor-pointer">步进 ({{ arpRouteStep + 1 }}/4) →</button>\r
              </div>\r
            </div>\r
            <div class="p-5 rounded-2xl obsidian-surface border border-white/10 space-y-4">\r
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">\r
                <button v-for="(st, idx) in arpRouteSteps" :key="idx" @click="arpRouteStep = idx"\r
                  :class="arpRouteStep === idx ? 'bg-indigo-600/30 border-indigo-400 text-white' : (idx < arpRouteStep ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200' : 'bg-white/[0.04] border-white/10 text-slate-400')"\r
                  class="p-3 rounded-xl border text-left transition cursor-pointer space-y-1">\r
                  <div class="text-xs font-bold">{{ st.title }}</div>\r
                  <span class="inline-block text-[10.5px] font-mono px-1.5 py-0.5 rounded bg-black/30">{{ st.badge }}</span>\r
                </button>\r
              </div>\r
              <div class="p-4 rounded-xl bg-slate-900/75 border border-sky-500/30 space-y-2 text-xs">\r
                <div class="font-bold text-sky-300 text-sm">{{ arpRouteSteps[arpRouteStep].title }}</div>\r
                <p class="text-slate-200 leading-relaxed">{{ arpRouteSteps[arpRouteStep].detail }}</p>\r
                <div class="p-2.5 rounded-lg bg-emerald-500/15 border border-emerald-500/35 font-mono text-emerald-200 font-bold">\r
                  {{ arpRouteSteps[arpRouteStep].macIp }}\r
                </div>\r
              </div>\r
            </div>\r
          </div>\r
\r
          <!-- 通用 10 秒真题即时自测条（自动覆盖全部 10 个进阶流程图，看图→秒测→记牢） -->\r
          <div v-if="flowQuickQuizzes[visualLabTab]" class="rc-card p-4 sm:p-5 border-l-4 border-l-indigo-500 space-y-3">\r
            <div class="flex items-center justify-between gap-2 flex-wrap">\r
              <span class="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">{{ flowQuickQuizzes[visualLabTab].q }}</span>\r
              <span class="text-[11px] font-mono px-2 py-0.5 rounded bg-indigo-500/12 text-indigo-600 dark:text-indigo-300 font-bold">10秒真题即时自测</span>\r
            </div>\r
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">\r
              <button v-for="(opt, oIdx) in flowQuickQuizzes[visualLabTab].opts" :key="oIdx"\r
                type="button" @click="pickFlowQuiz(visualLabTab, oIdx)"\r
                :class="flowQuizPicked[visualLabTab] === undefined\r
                  ? 'bg-slate-50 dark:bg-white/[0.04] border-slate-200 dark:border-white/10 hover:border-indigo-400 text-slate-800 dark:text-slate-100'\r
                  : (oIdx === flowQuickQuizzes[visualLabTab].ans\r
                    ? 'bg-emerald-500/15 border-emerald-500 text-emerald-800 dark:text-emerald-200 font-bold'\r
                    : (flowQuizPicked[visualLabTab] === oIdx ? 'bg-rose-500/15 border-rose-500 text-rose-800 dark:text-rose-200 font-bold' : 'bg-slate-50/50 dark:bg-white/[0.02] border-slate-200/60 dark:border-white/[0.06] text-slate-400'))"\r
                class="px-3.5 py-2 rounded-xl border text-left transition cursor-pointer">\r
                {{ opt }}\r
              </button>\r
            </div>\r
            <div v-if="flowQuizPicked[visualLabTab] !== undefined"\r
              :class="flowQuizPicked[visualLabTab] === flowQuickQuizzes[visualLabTab].ans ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-800 dark:text-emerald-200' : 'bg-amber-500/10 border-amber-500/35 text-amber-900 dark:text-amber-200'"\r
              class="p-3 rounded-xl border text-xs leading-relaxed">\r
              <strong>{{ flowQuizPicked[visualLabTab] === flowQuickQuizzes[visualLabTab].ans ? '✓ 回答正确！' : '✕ 再记一下：' }}</strong>\r
              {{ flowQuickQuizzes[visualLabTab].exp }}\r
            </div>\r
          </div>\r
        </div>\r
      </main>\r
\r
      <!-- 知识库与实验室专属：点词发音 & 生词本快捷悬浮条（支持一键缩成迷你胶囊与暂闭，不遮挡正文与表格） -->\r
      <div v-if="['knowledge', 'calc', 'visual-lab', 'sec-crypto', 'sec-lab'].includes(currentTab) && isClickSpeakEnabled && lastSpokenInfo && knowledgeSubTab !== 'flashcards' && !isZenMode"\r
        class="hidden md:flex fixed bottom-5 left-4 z-30 no-print items-center gap-1.5 rounded-2xl glass-overlay text-xs text-slate-700 dark:text-slate-200 transition-all duration-200"\r
        :class="isSpeakBarCollapsed ? 'px-2.5 py-1.5 shadow-md' : 'px-2.5 py-1.5 max-w-[min(560px,calc(100vw-2rem))]'">\r
        <!-- 收起态：迷你胶囊 -->\r
        <template v-if="isSpeakBarCollapsed">\r
          <button type="button" @click="toggleSpeakBarCollapsed"\r
            class="inline-flex items-center gap-1.5 font-semibold text-indigo-600 dark:text-indigo-300 hover:text-indigo-700 dark:hover:text-indigo-200 cursor-pointer"\r
            title="展开点词发音与生词本工具条">\r
            <lucide-icon name="volume-2" class="w-3.5 h-3.5 shrink-0"></lucide-icon>\r
            <span class="font-mono max-w-[96px] truncate">{{ lastSpokenInfo.word }}</span>\r
            <lucide-icon name="chevron-right" class="w-3.5 h-3.5 opacity-70 shrink-0"></lucide-icon>\r
          </button>\r
          <button type="button" @click="lastSpokenInfo = null"\r
            class="w-5 h-5 rounded-md inline-flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-900/5 dark:hover:bg-white/10 cursor-pointer"\r
            title="暂闭当前浮条">\r
            <lucide-icon name="x" class="w-3 h-3"></lucide-icon>\r
          </button>\r
        </template>\r
        <!-- 展开态：完整快捷工具条 -->\r
        <template v-else>\r
          <button @click="toggleClickSpeak"\r
            :class="isClickSpeakEnabled ? 'text-emerald-700 dark:text-emerald-400 font-bold' : 'text-slate-500 dark:text-slate-400'"\r
            class="px-1.5 py-0.5 rounded-lg hover:bg-slate-900/5 dark:hover:bg-white/10 transition cursor-pointer flex items-center gap-1 shrink-0">\r
            <span>{{ isClickSpeakEnabled ?'点词/符号':'已关闭'}}</span>\r
          </button>\r
          <button v-if="isClickSpeakEnabled" @click="toggleSpeechRate"\r
            class="px-1.5 py-0.5 rounded-lg bg-slate-900/5 dark:bg-white/10 hover:bg-slate-900/10 dark:hover:bg-white/20 text-indigo-700 dark:text-indigo-300 font-mono font-bold transition cursor-pointer shrink-0"\r
            title="切换朗读语速">\r
            {{ speechRate < 0.85 ? '0.75x慢' : '0.9x' }}\r
          </button>\r
          <button v-if="isClickSpeakEnabled" @click="toggleSpeakFullName"\r
            :class="isSpeakFullName ? 'bg-indigo-500/15 dark:bg-indigo-500/30 text-indigo-700 dark:text-indigo-200 border border-indigo-400/40' : 'bg-slate-900/5 dark:bg-white/10 text-slate-600 dark:text-slate-400 border border-transparent'"\r
            class="px-1.5 py-0.5 rounded-lg font-bold transition cursor-pointer shrink-0"\r
            title="开启后，点缩写词会先读缩写，再连读它的英文全称"><lucide-icon name="book-open" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon>{{ isSpeakFullName ? '连读全称开' : '仅读词' }}\r
          </button>\r
          <button @click="openVocabQuiz"\r
            class="px-2 py-0.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 font-bold transition cursor-pointer shrink-0"\r
            title="打开生词本与1分钟闪卡复测">\r
            <lucide-icon name="library" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 生词本 ({{ vocabBook.length }})\r
          </button>\r
          <span v-if="lastSpokenInfo && isClickSpeakEnabled" class="truncate text-slate-600 dark:text-slate-300 border-l border-slate-300/60 dark:border-white/15 pl-2 font-mono flex items-center gap-1.5 min-w-0">\r
            <strong class="text-slate-900 dark:text-white shrink-0">{{ lastSpokenInfo.word }}</strong>\r
            <span v-if="lastSpokenInfo.meaning" class="text-emerald-700 dark:text-emerald-300 truncate max-w-[160px]">· {{ lastSpokenInfo.meaning }}</span>\r
            <button v-if="lastSpokenInfo.meaning" @click="toggleVocabBook(lastSpokenInfo.word, lastSpokenInfo.meaning)"\r
              :class="isInVocabBook(lastSpokenInfo.word) ? 'text-amber-700 dark:text-amber-300' : 'text-slate-600 dark:text-slate-400 hover:text-amber-700 dark:hover:text-amber-200'"\r
              class="px-1.5 py-0.5 rounded bg-slate-900/5 dark:bg-white/10 font-sans font-bold cursor-pointer shrink-0 inline-flex items-center gap-1"\r
              :title="isInVocabBook(lastSpokenInfo.word) ? '移出生词本' : '加入生词本'">\r
              <lucide-icon name="star" class="w-3 h-3"></lucide-icon>\r
              <span>{{ isInVocabBook(lastSpokenInfo.word) ? '已藏' : '收藏' }}</span>\r
            </button>\r
          </span>\r
          <div class="flex items-center gap-0.5 pl-1 border-l border-slate-300/60 dark:border-white/15 shrink-0">\r
            <button type="button" @click="toggleSpeakBarCollapsed"\r
              class="w-6 h-6 rounded-lg inline-flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-900/5 dark:hover:bg-white/10 cursor-pointer"\r
              title="收起为迷你胶囊">\r
              <lucide-icon name="chevron-left" class="w-3.5 h-3.5"></lucide-icon>\r
            </button>\r
            <button type="button" @click="lastSpokenInfo = null"\r
              class="w-6 h-6 rounded-lg inline-flex items-center justify-center text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-900/5 dark:hover:bg-white/10 cursor-pointer"\r
              title="暂闭浮条（下次点词再弹出）">\r
              <lucide-icon name="x" class="w-3.5 h-3.5"></lucide-icon>\r
            </button>\r
          </div>\r
        </template>\r
      </div>\r
\r
      <!-- 生词本 & 1分钟闪卡复测弹窗（Aurora Bento 毛玻璃浮层） -->\r
      <div v-if="showVocabModal" @click.self="showVocabModal = false" class="fixed inset-0 z-50 bg-slate-900/35 dark:bg-black/65 backdrop-blur-sm flex items-center justify-center p-4 no-print">\r
        <div class="w-full max-w-lg rounded-[24px] glass-overlay modal-pop p-5 sm:p-6 space-y-4 text-slate-800 dark:text-slate-200">\r
          <div class="flex items-center justify-between">\r
            <div>\r
              <h3 class="text-base font-bold text-slate-900 dark:text-white inline-flex items-center gap-1.5"><lucide-icon name="library" class="w-4 h-4 text-indigo-500"></lucide-icon><span>陌生词与符号 · 1分钟闪卡复测</span></h3>\r
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">每次抽查 1 词，看全称/听发音选白话意思，专门治“记了又忘”</p>\r
            </div>\r
            <div class="flex items-center gap-2">\r
              <span v-if="vocabQuizStreak > 0" class="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-bold"><lucide-icon name="flame" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 连对 {{ vocabQuizStreak }}</span>\r
              <button type="button" @click="showVocabModal = false" aria-label="关闭生词本" class="w-8 h-8 rounded-xl inline-flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-white/10 cursor-pointer">\r
                <lucide-icon name="x" class="w-4 h-4"></lucide-icon>\r
              </button>\r
            </div>\r
          </div>\r
\r
          <div v-if="vocabBook.length === 0" class="p-6 rounded-xl inset-zone text-center space-y-3">\r
            <div class="text-sm text-slate-600 dark:text-slate-300">你的生词本还是空的！平时点英文单词或符号时点一下 <strong class="inline-flex items-center gap-0.5"><lucide-icon name="star" class="w-3.5 h-3.5 text-amber-500"></lucide-icon> 收藏</strong> 就会进来。</div>\r
            <button @click="seedDefaultVocab" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer"><lucide-icon name="sparkles" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 先导入 8 个软考高频易忘词/符号开测</button>\r
          </div>\r
\r
          <div v-else-if="vocabQuizCard" class="p-4 rounded-xl inset-zone border-indigo-200/70 dark:border-indigo-500/30 space-y-3">\r
            <div class="flex items-center justify-between gap-2 flex-wrap">\r
              <div class="flex items-center gap-1 text-xs">\r
                <button v-for="m in [{k:'en2zh',l:'看词选义'},{k:'zh2en',l:'看中选英'},{k:'listen',l:'听音盲测'}]":key="m.k"@click="vocabQuizMode = m.k; nextVocabQuizCard()":class="vocabQuizMode === m.k ?'bg-indigo-600 text-white font-bold':'bg-white dark:bg-white/10 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-transparent hover:bg-slate-100 dark:hover:bg-white/20'"class="px-2 py-1 rounded-lg transition cursor-pointer">{{ m.l }}</button>\r
              </div>\r
              <button @click="/^[A-Za-z0-9\\-\\/]+$/.test(vocabQuizCard.word) ? speakText(vocabQuizCard.word) : speakZh(vocabQuizCard.meaning)"\r
                class="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-bold cursor-pointer"><lucide-icon name="volume-2" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 听发音</button>\r
            </div>\r
            <div class="text-center py-3">\r
              <div v-if="vocabQuizMode === 'listen'" class="text-sm font-bold text-indigo-600 dark:text-indigo-300 py-1"><lucide-icon name="volume-2" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 已隐藏单词，请点击右上角听发音后选择释义</div>\r
              <div v-else-if="vocabQuizMode === 'zh2en'" class="text-sm sm:text-base font-bold text-emerald-700 dark:text-emerald-300 leading-relaxed">{{ vocabQuizCard.meaning }}</div>\r
              <div v-else class="text-2xl font-mono font-bold text-slate-900 dark:text-white tracking-wide">{{ vocabQuizCard.word }}</div>\r
              <div class="text-xs text-slate-500 dark:text-slate-400 mt-1">生词本共 {{ vocabBook.length }} 个 · 本词已复习 {{ vocabQuizCard.reviews || 0 }} 次</div>\r
            </div>\r
            <div class="space-y-2">\r
              <button v-for="opt in vocabQuizCard.options" :key="opt" @click="answerVocabQuiz(opt)"\r
                :class="vocabQuizCard.picked ? (opt === vocabQuizCard.correctOpt ? 'bg-emerald-500/15 dark:bg-emerald-600/30 border-emerald-500 text-emerald-800 dark:text-emerald-200 font-bold' : (opt === vocabQuizCard.picked ? 'bg-rose-500/15 dark:bg-rose-600/30 border-rose-500 text-rose-800 dark:text-rose-200' : 'bg-white/60 dark:bg-white/[0.03] border-slate-200 dark:border-white/10 text-slate-400 dark:text-slate-500')) : 'bg-white dark:bg-white/[0.05] hover:bg-indigo-50 dark:hover:bg-white/10 border-slate-200 dark:border-white/10 text-slate-800 dark:text-slate-200'"\r
                class="w-full text-left px-3 py-2 rounded-xl border text-xs transition cursor-pointer font-mono">\r
                {{ opt }}\r
              </button>\r
            </div>\r
            <div v-if="vocabQuizCard.picked" class="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-white/10 text-xs">\r
              <button @click="removeVocabItem(vocabQuizCard.word)" class="text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer font-semibold">✓ 我已彻底记住，移出生词本</button>\r
              <button @click="nextVocabQuizCard" class="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white font-bold cursor-pointer">下一词 →</button>\r
            </div>\r
          </div>\r
\r
          <div v-if="vocabBook.length > 0" class="max-h-32 overflow-y-auto space-y-1 pr-1 text-xs">\r
            <div class="text-slate-500 dark:text-slate-400 font-bold mb-1">已收藏清单：</div>\r
            <div v-for="item in vocabBook" :key="item.word" class="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-white/[0.04]">\r
              <span class="truncate font-mono"><strong class="text-slate-900 dark:text-white">{{ item.word }}</strong> <span class="text-slate-500 dark:text-slate-400">· {{ item.meaning }}</span></span>\r
              <button @click="removeVocabItem(item.word)" class="text-slate-400 hover:text-rose-500 dark:text-slate-500 dark:hover:text-rose-400 cursor-pointer shrink-0">删除</button>\r
            </div>\r
          </div>\r
        </div>\r
      </div>\r
\r
      <!-- 手机端沉浸式原生底部导航栏 (md:hidden · 适配晨曦/暖纸/暗夜三主题与全面屏手势条) -->\r
      <nav v-show="!isZenMode && !isImagePreviewOpen && !isMobileKeyboardOpen"\r
        class="md:hidden fixed bottom-0 left-0 right-0 z-40 glass-overlay !border-x-0 !border-b-0 flex items-center justify-around px-2 pt-1.5 pb-[calc(0.6rem+env(safe-area-inset-bottom,0px))] select-none no-print">\r
        \r
        <!-- 1. 看板 -->\r
        <button @click="currentTab = 'dashboard'"\r
          :class="currentTab === 'dashboard' ? 'text-indigo-600 dark:text-indigo-400 font-bold' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'"\r
          class="flex-1 flex flex-col items-center justify-center py-1 transition-all active:scale-95 cursor-pointer relative">\r
          <div class="relative p-1 rounded-xl transition" :class="currentTab === 'dashboard' ? 'bg-indigo-500/15' : ''">\r
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">\r
              <rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>\r
            </svg>\r
            <span v-if="currentTab === 'dashboard'" class="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-indigo-500 dark:bg-indigo-400 shadow-[0_0_6px_#818cf8]"></span>\r
          </div>\r
          <span class="text-xs mt-0.5 tracking-tight">看板</span>\r
        </button>\r
\r
        <!-- 2. 刷题 -->\r
        <button @click="currentTab = 'practice'"\r
          :class="['practice', 'case', 'exam', 'review'].includes(currentTab) ? 'text-indigo-600 dark:text-indigo-400 font-bold' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'"\r
          class="flex-1 flex flex-col items-center justify-center py-1 transition-all active:scale-95 cursor-pointer relative">\r
          <div class="relative p-1 rounded-xl transition" :class="['practice', 'case', 'exam', 'review'].includes(currentTab) ? 'bg-indigo-500/15' : ''">\r
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">\r
              <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"/><path d="M6 6h10"/><path d="M6 10h10"/>\r
            </svg>\r
            <span v-if="(stats.wrong_book_count || 0) + (stats.due_reviews_count || 0) > 0" class="absolute -top-1 -right-1 px-1 min-w-[14px] h-[14px] rounded-full bg-rose-500 text-white text-[10px] font-mono font-bold flex items-center justify-center leading-none tabular-nums">\r
              {{ (stats.wrong_book_count || stats.due_reviews_count) > 99 ? '99+' : (stats.wrong_book_count || stats.due_reviews_count) }}\r
            </span>\r
            <span v-if="['practice', 'case', 'exam', 'review'].includes(currentTab)" class="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-indigo-500 dark:bg-indigo-400 shadow-[0_0_6px_#818cf8]"></span>\r
          </div>\r
          <span class="text-xs mt-0.5 tracking-tight">刷题</span>\r
        </button>\r
\r
        <!-- 3. 实操 -->\r
        <button @click="currentTab = (activeExamTrack === 'security' ? 'sec-lab' : 'lab')"\r
          :class="['lab', 'calc', 'visual-lab', 'english', 'sec-lab', 'sec-crypto'].includes(currentTab) ? 'text-indigo-600 dark:text-indigo-400 font-bold' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'"\r
          class="flex-1 flex flex-col items-center justify-center py-1 transition-all active:scale-95 cursor-pointer relative">\r
          <div class="relative p-1 rounded-xl transition" :class="['lab', 'calc', 'visual-lab', 'english', 'sec-lab', 'sec-crypto'].includes(currentTab) ? 'bg-indigo-500/15' : ''">\r
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">\r
              <polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/>\r
            </svg>\r
            <span v-if="['lab', 'calc', 'visual-lab', 'english', 'sec-lab', 'sec-crypto'].includes(currentTab)" class="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-indigo-500 dark:bg-indigo-400 shadow-[0_0_6px_#818cf8]"></span>\r
          </div>\r
          <span class="text-xs mt-0.5 tracking-tight">实操</span>\r
        </button>\r
\r
        <!-- 4. 知识库 -->\r
        <button @click="currentTab = 'knowledge'; loadKnowledgeBase()"\r
          :class="['knowledge', 'leaderboard', 'manage'].includes(currentTab) ? 'text-indigo-600 dark:text-indigo-400 font-bold' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'"\r
          class="flex-1 flex flex-col items-center justify-center py-1 transition-all active:scale-95 cursor-pointer relative">\r
          <div class="relative p-1 rounded-xl transition" :class="['knowledge', 'leaderboard', 'manage'].includes(currentTab) ? 'bg-indigo-500/15' : ''">\r
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">\r
              <path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>\r
            </svg>\r
            <span v-if="['knowledge', 'leaderboard', 'manage'].includes(currentTab)" class="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-indigo-500 dark:bg-indigo-400 shadow-[0_0_6px_#818cf8]"></span>\r
          </div>\r
          <span class="text-xs mt-0.5 tracking-tight">知识库</span>\r
        </button>\r
\r
      </nav>\r
\r
      <!-- 全屏黑底大图/拓扑图预览弹窗 (支持双指缩放、鼠标滚轮、按住拖拽、双击放大) -->\r
      <div v-if="isImagePreviewOpen" id="image-preview-modal"\r
        class="fixed inset-0 z-[100] bg-black/95 backdrop-blur-md flex flex-col justify-between select-none overflow-hidden touch-none"\r
        @keydown.esc="closeImagePreview">\r
        \r
        <!-- 顶栏：标题与缩放/关闭控制 -->\r
        <div class="px-4 py-3 flex items-center justify-between z-10 bg-gradient-to-b from-black/80 to-transparent">\r
          <div class="flex items-center gap-2 text-white/90 text-xs sm:text-sm font-semibold truncate max-w-[60vw]">\r
            <span class="text-indigo-400"><lucide-icon name="map" class="w-3.5 h-3.5 inline-block align-[-2px]"></lucide-icon></span>\r
            <span class="truncate">{{ previewImageTitle }}</span>\r
          </div>\r
          <div class="flex items-center gap-2">\r
            <button @click="zoomPreview(-0.3)" class="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center text-sm font-bold cursor-pointer transition">\r
              −\r
            </button>\r
            <button @click="togglePreviewZoom" class="px-2.5 h-8 rounded-full bg-white/10 hover:bg-white/20 text-indigo-300 font-mono text-xs font-bold flex items-center justify-center cursor-pointer transition" title="点击切换缩放倍率">\r
              {{ Math.round(previewImageScale * 100) }}%\r
            </button>\r
            <button @click="zoomPreview(0.3)" class="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center text-sm font-bold cursor-pointer transition">\r
              +\r
            </button>\r
            <button @click="closeImagePreview" class="w-10 h-10 sm:w-8 sm:h-8 rounded-full bg-rose-500/20 hover:bg-rose-500/40 text-rose-300 flex items-center justify-center text-base sm:text-sm font-bold cursor-pointer transition ml-2" title="关闭 (Esc)">\r
              ✕\r
            </button>\r
          </div>\r
        </div>\r
\r
        <!-- 中间图片视口 (支持手势和缩放拖拽) -->\r
        <div class="flex-1 flex items-center justify-center p-2 relative overflow-hidden cursor-grab active:cursor-grabbing"\r
          @wheel="handleWheelPreview"\r
          @dblclick="togglePreviewZoom"\r
          @mousedown="startImgDrag"\r
          @mousemove="onImgDrag"\r
          @mouseup="endImgDrag"\r
          @touchstart="handleTouchStart"\r
          @touchmove="handleTouchMove"\r
          @touchend="handleTouchEnd">\r
          <img :src="previewImageSrc"\r
            :alt="previewImageTitle"\r
            class="max-h-[85dvh] max-w-[95vw] object-contain transition-transform duration-75 select-none pointer-events-auto"\r
            :style="{\r
              transform: \`translate(\${previewImagePos.x}px, \${previewImagePos.y}px) scale(\${previewImageScale})\`,\r
              transformOrigin: 'center center'\r
            }" />\r
        </div>\r
\r
        <!-- 底栏操作手势指南 -->\r
        <div class="px-4 py-2.5 text-center text-xs text-white/50 bg-gradient-to-t from-black/80 to-transparent flex items-center justify-center gap-3">\r
          <span><lucide-icon name="lightbulb" class="w-3.5 h-3.5 inline-block align-[-2px] mr-0.5"></lucide-icon> 提示：双指捏合 / 滚轮缩放 · 双击快速放大 · 拖拽平移 · 点击 ✕ 退出</span>\r
        </div>\r
      </div>\r
\r
      <!-- 答题卡抽屉 / 弹窗 (Practice 移动端) -->\r
      <div v-if="showAnswerSheet" @click.self="showAnswerSheet = false" class="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/35 dark:bg-black/65 backdrop-blur-sm p-4">\r
        <div class="glass-overlay modal-pop rounded-[24px] w-full max-w-lg p-6 max-h-[82dvh] flex flex-col">\r
          <div class="flex items-center justify-between pb-3 border-b border-slate-200/75 dark:border-white/10">\r
            <div class="font-semibold text-slate-900 dark:text-white text-[15px] inline-flex items-center gap-2">\r
              <lucide-icon name="layout-grid" class="w-4 h-4 text-indigo-500"></lucide-icon>\r
              <span>题目快速导航答题卡</span>\r
            </div>\r
            <button type="button" @click="showAnswerSheet = false" aria-label="关闭答题卡"\r
              class="w-8 h-8 rounded-xl inline-flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-white/10 cursor-pointer">\r
              <lucide-icon name="x" class="w-4 h-4"></lucide-icon>\r
            </button>\r
          </div>\r
          <div class="py-4 overflow-y-auto grid grid-cols-5 sm:grid-cols-8 gap-2 flex-1">\r
            <button v-for="(q, idx) in questions" :key="q.id"\r
              @click="jumpToQuestion(idx)"\r
              :class="practiceSheetBtnClass(q, idx)"\r
              class="h-10 rounded-xl text-xs font-mono font-bold transition flex items-center justify-center cursor-pointer">\r
              {{ idx + 1 }}\r
            </button>\r
          </div>\r
          <div class="pt-3 border-t border-slate-200/70 dark:border-white/10 flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400 font-medium">\r
            <span class="flex items-center gap-1"><span class="w-3 h-3 rounded bg-indigo-600 inline-block"></span> 当前</span>\r
            <span class="flex items-center gap-1"><span class="w-3 h-3 rounded bg-emerald-500/30 border border-emerald-500/50 inline-block"></span> 做对</span>\r
            <span class="flex items-center gap-1"><span class="w-3 h-3 rounded bg-rose-500/30 border border-rose-500/50 inline-block"></span> 错题</span>\r
            <span class="flex items-center gap-1"><span class="w-3 h-3 rounded bg-slate-200 dark:bg-white/10 inline-block"></span> 未答</span>\r
          </div>\r
        </div>\r
      </div>\r
\r
      <!-- JSON 批量导入弹窗 (按需组件挂载) -->\r
      <import-json-modal\r
        :show="showImportModal"\r
        v-model:import-type="importType"\r
        v-model:import-json-text="importJsonText"\r
        :import-placeholder="importPlaceholder"\r
        :is-importing="isImporting"\r
        @close="showImportModal = false"\r
        @submit="handleBatchImport">\r
      </import-json-modal>\r
\r
      <!-- AI 接口设置弹窗 (支持 Google Gemini / DeepSeek 预设与连通性测试) -->\r
      <div v-if="showAISettingsModal" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 dark:bg-black/65 backdrop-blur-sm p-4 select-text" @click.self="showAISettingsModal = false">\r
        <div class="rc-modal-box modal-pop rounded-[24px] w-full max-w-lg p-5 sm:p-6 space-y-4 max-h-[90dvh] overflow-y-auto">\r
          <div class="flex items-center justify-between pb-3 border-b border-slate-200/75 dark:border-white/[0.08]">\r
            <div class="flex items-center gap-2.5">\r
              <div class="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 flex items-center justify-center shrink-0">\r
                <lucide-icon name="sparkles" class="w-4 h-4"></lucide-icon>\r
              </div>\r
              <h3 class="font-semibold text-slate-900 dark:text-white text-[15.5px]">AI 答疑与看图破题配置</h3>\r
            </div>\r
            <button type="button" @click="showAISettingsModal = false" aria-label="关闭弹窗" class="w-8 h-8 rounded-xl inline-flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-white/10 cursor-pointer">\r
              <lucide-icon name="x" class="w-4 h-4"></lucide-icon>\r
            </button>\r
          </div>\r
\r
          <!-- 一键推荐预设模型卡片 -->\r
          <div class="space-y-1.5">\r
            <div class="text-xs font-semibold text-slate-500 dark:text-slate-400">快速选择推荐服务商：</div>\r
            <div class="grid grid-cols-2 gap-2 text-xs">\r
              <button type="button" @click="setAIPreset('gemini-2.0-flash')"\r
                :class="aiConfigForm.model === 'gemini-2.0-flash' ? 'bg-indigo-500/10 border-indigo-500 text-indigo-700 dark:text-indigo-300 font-semibold' : 'inset-zone text-slate-700 dark:text-slate-200'"\r
                class="p-2.5 rounded-xl border text-left transition hover:border-indigo-400 cursor-pointer">\r
                <div class="flex items-center justify-between gap-1">\r
                  <span class="font-semibold text-xs">Gemini 2.0 Flash</span>\r
                  <span class="text-[10.5px] px-1.5 py-0.2 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-mono">推荐·看图</span>\r
                </div>\r
                <div class="text-[11px] text-slate-400 mt-0.5 truncate">谷歌官方·秒级拓扑多模态</div>\r
              </button>\r
\r
              <button type="button" @click="setAIPreset('gemini-2.5-flash')"\r
                :class="aiConfigForm.model === 'gemini-2.5-flash' ? 'bg-indigo-500/10 border-indigo-500 text-indigo-700 dark:text-indigo-300 font-semibold' : 'inset-zone text-slate-700 dark:text-slate-200'"\r
                class="p-2.5 rounded-xl border text-left transition hover:border-indigo-400 cursor-pointer">\r
                <div class="flex items-center justify-between gap-1">\r
                  <span class="font-semibold text-xs">Gemini 2.5 Flash</span>\r
                  <span class="text-[10.5px] px-1.5 py-0.2 rounded-md bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-mono">主力首选</span>\r
                </div>\r
                <div class="text-[11px] text-slate-400 mt-0.5 truncate">谷歌最新多模态·快且精准</div>\r
              </button>\r
\r
              <button type="button" @click="setAIPreset('deepseek-chat')"\r
                :class="aiConfigForm.model === 'deepseek-chat' ? 'bg-indigo-500/10 border-indigo-500 text-indigo-700 dark:text-indigo-300 font-semibold' : 'inset-zone text-slate-700 dark:text-slate-200'"\r
                class="p-2.5 rounded-xl border text-left transition hover:border-indigo-400 cursor-pointer">\r
                <div class="flex items-center justify-between gap-1">\r
                  <span class="font-semibold text-xs">DeepSeek V3</span>\r
                  <span class="text-[10.5px] px-1.5 py-0.2 rounded-md bg-sky-500/10 text-sky-600 dark:text-sky-400 font-mono">国内直连</span>\r
                </div>\r
                <div class="text-[11px] text-slate-400 mt-0.5 truncate">官方开放平台标准协议</div>\r
              </button>\r
\r
              <button type="button" @click="setAIPreset('custom')"\r
                :class="aiConfigForm.model !== 'gemini-2.0-flash' && aiConfigForm.model !== 'gemini-2.5-flash' && aiConfigForm.model !== 'deepseek-chat' ? 'bg-indigo-500/10 border-indigo-500 text-indigo-700 dark:text-indigo-300 font-semibold' : 'inset-zone text-slate-700 dark:text-slate-200'"\r
                class="p-2.5 rounded-xl border text-left transition hover:border-indigo-400 cursor-pointer">\r
                <div class="flex items-center justify-between gap-1">\r
                  <span class="font-semibold text-xs">自定义标准协议</span>\r
                  <span class="text-[10.5px] px-1.5 py-0.2 rounded-md bg-slate-500/10 text-slate-500 font-mono">OpenAI兼容</span>\r
                </div>\r
                <div class="text-[11px] text-slate-400 mt-0.5 truncate">OneAPI/Ollama/自建网关</div>\r
              </button>\r
            </div>\r
          </div>\r
\r
          <!-- Google 赠金贴心提示 -->\r
          <div class="inset-zone p-3 border-l-[3px] border-l-indigo-500 text-xs space-y-1">\r
            <div class="flex items-center gap-1.5 font-semibold text-indigo-600 dark:text-indigo-300 text-xs">\r
              <lucide-icon name="gift" class="w-3.5 h-3.5"></lucide-icon>\r
              <span>Google 官方赠金使用指引</span>\r
            </div>\r
            <p class="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">\r
              若持有 Google 账户或 Google Cloud 赠金，请在 <a href="https://aistudio.google.com/" target="_blank" class="text-indigo-600 dark:text-indigo-400 underline font-semibold">Google AI Studio</a> 点击「Get API Key」免费获取以 <code class="font-mono bg-indigo-500/10 px-1 py-0.5 rounded text-xs">AIzaSy...</code> 开头的密钥，填入下方保存即可畅享 Gemini 2.0 多模态极速推理！\r
            </p>\r
          </div>\r
\r
          <!-- 表单区 -->\r
          <div class="space-y-3 text-xs">\r
            <div>\r
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">API 基础地址 (Base URL)</label>\r
              <input v-model="aiConfigForm.base_url" type="text" placeholder="https://generativelanguage.googleapis.com/v1beta/openai"\r
                class="w-full p-2.5 rounded-xl border border-slate-300/80 dark:border-white/10 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 focus:outline-none font-mono text-xs">\r
            </div>\r
            <div>\r
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">模型名称 (Model)</label>\r
              <input v-model="aiConfigForm.model" type="text" placeholder="gemini-2.0-flash"\r
                class="w-full p-2.5 rounded-xl border border-slate-300/80 dark:border-white/10 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 focus:outline-none font-mono text-xs">\r
            </div>\r
            <div>\r
              <label class="block font-semibold text-slate-700 dark:text-slate-300 mb-1">API Key 密钥</label>\r
              <input v-model="aiConfigForm.api_key" type="password" :placeholder="aiConfigForm.has_key ? '已配置: ' + aiConfigForm.masked_key : 'AIzaSy... / sk-...'"\r
                class="w-full p-2.5 rounded-xl border border-slate-300/80 dark:border-white/10 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 focus:outline-none font-mono text-xs">\r
              <span class="text-xs text-slate-400 mt-1 block">API Key 经高强度脱敏保护，未填入时可随时体验离线内置题解引擎</span>\r
            </div>\r
          </div>\r
\r
          <!-- 测试连通性反馈条 -->\r
          <div v-if="aiTestResult" class="p-2.5 rounded-xl text-xs flex items-center justify-between"\r
            :class="aiTestResult.success ? 'bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300' : 'bg-rose-500/10 border border-rose-500/25 text-rose-700 dark:text-rose-300'">\r
            <div class="flex items-center gap-2 truncate">\r
              <span class="w-2 h-2 rounded-full shrink-0" :class="aiTestResult.success ? 'bg-emerald-500' : 'bg-rose-500'"></span>\r
              <span class="truncate font-medium">{{ aiTestResult.message || aiTestResult.error }}</span>\r
            </div>\r
            <span v-if="aiTestResult.latency_ms" class="font-mono text-xs shrink-0 font-semibold tabular-nums">\r
              {{ aiTestResult.latency_ms }}ms\r
            </span>\r
          </div>\r
\r
          <!-- 底部动作条 -->\r
          <div class="flex items-center justify-between pt-3 border-t border-slate-200/75 dark:border-white/[0.08] gap-2 flex-wrap">\r
            <button type="button" @click="testAIConnection" :disabled="isTestingAI"\r
              class="btn-secondary px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50">\r
              <span v-if="isTestingAI" class="w-3 h-3 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></span>\r
              <lucide-icon v-else name="zap" class="w-3.5 h-3.5 text-indigo-500"></lucide-icon>\r
              <span>{{ isTestingAI ? '测试连通中...' : '测试接口连通性' }}</span>\r
            </button>\r
            <div class="flex gap-2">\r
              <button v-if="aiConfigForm.has_key" type="button" @click="clearAIKey" class="px-3 py-2 border border-rose-500/30 text-rose-500 hover:bg-rose-500/10 rounded-xl text-xs font-semibold transition cursor-pointer">清空 Key</button>\r
              <button type="button" @click="showAISettingsModal = false" class="btn-secondary px-4 py-2 rounded-xl text-xs font-medium cursor-pointer">关闭</button>\r
              <button type="button" @click="saveAISettings" class="btn-primary px-5 py-2 rounded-xl text-xs font-semibold cursor-pointer">保存配置</button>\r
            </div>\r
          </div>\r
        </div>\r
      </div>\r
\r
      <!-- AI 智能错题诊断医生弹窗 (Aurora Bento Glass Modal) -->\r
      <div v-if="showAIDiagnosisModal" @click.self="showAIDiagnosisModal = false" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 dark:bg-black/65 backdrop-blur-sm p-3 sm:p-6 select-text">\r
        <div v-resizable="'ai-diagnosis-modal'" class="rc-modal-box modal-pop rounded-[24px] w-full max-w-4xl max-h-[92dvh] flex flex-col relative overflow-hidden">\r
          <div class="pointer-events-none absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-indigo-500 to-violet-400"></div>\r
\r
          <!-- 头部 -->\r
          <div class="p-4 sm:p-5 border-b border-slate-200/75 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3 bg-slate-50/50 dark:bg-white/[0.02]">\r
            <div class="flex items-center gap-3 min-w-0">\r
              <div class="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 border border-indigo-500/20 flex items-center justify-center shrink-0">\r
                <lucide-icon name="stethoscope" class="w-4.5 h-4.5"></lucide-icon>\r
              </div>\r
              <div class="min-w-0">\r
                <div class="flex items-center gap-2 flex-wrap">\r
                  <h3 class="font-semibold text-slate-900 dark:text-white text-[15.5px] tracking-tight">软考 · AI 错题全科会诊报告</h3>\r
                  <span class="text-[11px] px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 border border-indigo-500/20 font-medium">知识域盲区透视</span>\r
                </div>\r
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">基于当前题库做题大数据、错题本与掌握胜率自动生成个人考前急救方案</p>\r
              </div>\r
            </div>\r
            <div class="flex items-center gap-2 shrink-0">\r
              <button type="button" v-if="isDiagnosing" @click="stopDiagnosis"\r
                class="px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 text-rose-700 dark:text-rose-300 text-xs font-semibold transition inline-flex items-center gap-1.5 cursor-pointer">\r
                <lucide-icon name="square" class="w-3 h-3"></lucide-icon><span>停止生成</span>\r
              </button>\r
              <button type="button" v-else @click="startAIDiagnosis"\r
                class="px-3 py-1.5 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/25 text-indigo-700 dark:text-indigo-300 text-xs font-semibold transition inline-flex items-center gap-1.5 cursor-pointer">\r
                <lucide-icon name="refresh-cw" class="w-3.5 h-3.5"></lucide-icon><span>重新会诊</span>\r
              </button>\r
              <button type="button" @click="openAIMemoryModal()"\r
                class="btn-secondary px-3 py-1.5 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer">\r
                <lucide-icon name="brain" class="w-3.5 h-3.5 text-indigo-500"></lucide-icon><span>记忆档案</span>\r
              </button>\r
              <button type="button" @click="copyAIDiagnosis" :disabled="!aiDiagnosisResult"\r
                class="btn-secondary px-3 py-1.5 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40">\r
                <lucide-icon name="copy" class="w-3.5 h-3.5"></lucide-icon><span>复制报告</span>\r
              </button>\r
              <button type="button" @click="showAIDiagnosisModal = false" aria-label="关闭弹窗"\r
                class="w-8 h-8 rounded-xl inline-flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-white/10 transition cursor-pointer">\r
                <lucide-icon name="x" class="w-4 h-4"></lucide-icon>\r
              </button>\r
            </div>\r
          </div>\r
\r
          <!-- 历史会诊快照条（对比历次薄弱点变化） -->\r
          <div v-if="aiDiagnosisReports.length > 0 && !isDiagnosing"\r
            class="px-5 py-2 border-b border-slate-200/70 dark:border-white/[0.06] bg-slate-50/40 dark:bg-white/[0.015] flex items-center gap-2 overflow-x-auto text-xs">\r
            <span class="text-slate-400 shrink-0 font-medium">历史快照:</span>\r
            <button type="button" v-for="(rep, rIdx) in aiDiagnosisReports" :key="rep.id"\r
              @click="selectDiagnosisReport(rep)"\r
              :class="activeDiagnosisReportId === rep.id ? 'bg-indigo-500/15 border-indigo-500/40 text-indigo-700 dark:text-indigo-300 font-semibold' : 'bg-white/70 dark:bg-slate-900/60 border-slate-200/70 dark:border-white/10 text-slate-600 dark:text-slate-300'"\r
              class="px-2.5 py-1 rounded-lg border shrink-0 transition cursor-pointer inline-flex items-center gap-1.5">\r
              <span>#{{ aiDiagnosisReports.length - rIdx }} {{ (rep.created_at || '').slice(5, 16).replace('T', ' ') }}</span>\r
              <span v-if="rep.subject" class="opacity-65 text-[10.5px]">{{ rep.subject === '信息安全工程师' ? '信安' : '网工' }}</span>\r
            </button>\r
          </div>\r
\r
          <!-- 内容区域 -->\r
          <div class="flex-1 overflow-y-auto p-5 sm:p-7 space-y-4">\r
            <div v-if="isDiagnosing && !aiDiagnosisResult" class="py-16 flex flex-col items-center justify-center text-center space-y-4">\r
              <div class="relative">\r
                <div class="w-16 h-16 rounded-full border-2 border-indigo-500/20 border-t-indigo-500 animate-spin"></div>\r
                <div class="absolute inset-0 flex items-center justify-center text-indigo-500">\r
                  <lucide-icon name="stethoscope" class="w-6 h-6"></lucide-icon>\r
                </div>\r
              </div>\r
              <div class="space-y-1">\r
                <div class="text-sm font-semibold text-slate-900 dark:text-white tracking-wide">AI 架构师正在深度会诊各知识域...</div>\r
                <p class="text-xs text-slate-500 dark:text-slate-400">正在聚合分析历史错题本、子网掩码/协议报文薄弱项与下午案例得分率</p>\r
              </div>\r
            </div>\r
\r
            <div v-if="aiDiagnosisResult" class="kb-prose dark:prose-invert max-w-none text-slate-800 dark:text-slate-200 leading-relaxed">\r
              <div v-html="renderMarkdown(aiDiagnosisResult)"></div>\r
              <span v-if="isDiagnosing" class="inline-block w-2 h-4 bg-indigo-500 animate-pulse ml-1 align-middle"></span>\r
            </div>\r
          </div>\r
\r
          <div class="px-5 py-3 border-t border-slate-200/75 dark:border-white/[0.08] bg-slate-50/50 dark:bg-white/[0.01] flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">\r
            <span class="flex items-center gap-1.5">\r
              <span class="w-2 h-2 rounded-full" :class="isDiagnosing ? 'bg-indigo-400 animate-ping' : 'bg-emerald-400'"></span>\r
              <span>{{ isDiagnosing ? 'AI 流式诊断推理中...' : '诊断会诊完毕 · 祝一次通关！' }}</span>\r
            </span>\r
            <span class="font-mono text-slate-400">Gemini Multimodal & DeepSeek Diagnostic Engine</span>\r
          </div>\r
        </div>\r
      </div>\r
\r
      <!-- AI 长期记忆档案弹窗 -->\r
      <base-modal :show="showAIMemoryModal" title="AI 私人教练 · 长期记忆档案" subtitle="AI 会在刷题、案例与追问中自动记住你的高频薄弱点与偏好，并注入每次指导" max-width="max-w-2xl" @close="showAIMemoryModal = false">\r
        <div class="space-y-4 text-xs">\r
          <!-- 新增置顶记忆 -->\r
          <div class="inset-zone p-3.5 space-y-2.5">\r
            <div class="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">\r
              <lucide-icon name="pin" class="w-3.5 h-3.5 text-indigo-500"></lucide-icon>\r
              <span>添加置顶记忆（让 AI 永远记住你的背景或考前提醒）</span>\r
            </div>\r
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">\r
              <select v-model="newMemoryForm.category"\r
                class="p-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">\r
                <option value="preference">学习偏好 / 个人背景</option>\r
                <option value="weakness">薄弱考点提醒</option>\r
                <option value="misconception">易混概念对比</option>\r
                <option value="mnemonic">专属速记口诀</option>\r
                <option value="goal">备考阶段目标</option>\r
              </select>\r
              <input v-model="newMemoryForm.domain" type="text" placeholder="关联知识域（留空则全科生效，如 路由与交换技术）"\r
                class="p-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100">\r
            </div>\r
            <div class="flex gap-2">\r
              <input v-model="newMemoryForm.summary" @keyup.enter="addManualMemory" type="text"\r
                placeholder="例如：我是桌面运维转网工，请多用生活化比喻并重点对比 Cisco 与华为命令差异"\r
                class="flex-1 p-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none focus:border-indigo-500">\r
              <button type="button" @click="addManualMemory"\r
                class="btn-primary px-4 py-2 rounded-xl font-semibold shrink-0 cursor-pointer">记住</button>\r
            </div>\r
          </div>\r
\r
          <!-- 记忆列表 -->\r
          <div class="flex items-center justify-between">\r
            <span class="text-slate-500 dark:text-slate-400">当前已记录 <strong class="text-indigo-600 dark:text-indigo-300">{{ aiMemories.length }}</strong> 条长期记忆（单人上限 30 条动态优胜劣汰）</span>\r
            <button v-if="aiMemories.length > 0" type="button" @click="clearAllAIMemories"\r
              class="text-rose-500 hover:underline font-semibold cursor-pointer">全部清空</button>\r
          </div>\r
\r
          <div v-if="isLoadingMemories" class="py-8 text-center text-slate-400">正在加载长期记忆档案...</div>\r
          <div v-else-if="aiMemories.length === 0" class="py-8 text-center text-slate-400 border border-dashed border-slate-300/70 dark:border-white/10 rounded-xl">\r
            暂无记忆条目。在刷题点击「错选归因」、追问 AI 或手动添加置顶偏好后，这里会自动沉淀你的专属画像。\r
          </div>\r
          <div v-else class="space-y-2 max-h-[340px] overflow-y-auto pr-1">\r
            <div v-for="m in aiMemories" :key="m.id"\r
              class="p-3 rounded-xl border border-slate-200/80 dark:border-white/10 bg-white/75 dark:bg-slate-900/60 flex items-start justify-between gap-3">\r
              <div class="space-y-1 min-w-0">\r
                <div class="flex items-center gap-1.5 flex-wrap">\r
                  <span v-if="m.is_pinned" class="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 font-semibold">置顶</span>\r
                  <span class="px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 font-semibold">\r
                    {{ m.category === 'weakness' ? '薄弱点' : (m.category === 'misconception' ? '易混误区' : (m.category === 'mnemonic' ? '口诀' : (m.category === 'goal' ? '目标' : '偏好/背景'))) }}\r
                  </span>\r
                  <span v-if="m.domain" class="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300">{{ m.domain }}</span>\r
                  <span class="text-slate-400 font-mono">命中 {{ m.hit_count }} 次</span>\r
                </div>\r
                <div class="text-slate-800 dark:text-slate-100 leading-relaxed break-words">{{ m.summary }}</div>\r
              </div>\r
              <button type="button" @click="deleteAIMemory(m.id)" title="忘记此记忆"\r
                class="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition shrink-0 cursor-pointer">\r
                <lucide-icon name="trash-2" class="w-3.5 h-3.5"></lucide-icon>\r
              </button>\r
            </div>\r
          </div>\r
        </div>\r
      </base-modal>\r
\r
      <!-- 修改密码弹窗 -->\r
      <!-- 修改密码弹窗（统一组件） -->\r
      <base-modal :show="showPasswordModal" title="修改登录密码" max-width="max-w-sm" @close="showPasswordModal = false">\r
        <div class="space-y-3 text-xs">\r
          <div>\r
            <label class="block font-bold mb-1">原密码</label>\r
            <input v-model="pwdForm.old_password" type="password" required\r
              class="w-full p-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 focus:ring-2 focus:ring-indigo-500 focus:outline-none">\r
          </div>\r
          <div>\r
            <label class="block font-bold mb-1">新密码 (至少6位，建议含字母与数字)</label>\r
            <input v-model="pwdForm.new_password" type="password" required placeholder="请输入高强度新密码"\r
              class="w-full p-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 focus:ring-2 focus:ring-indigo-500 focus:outline-none">\r
          </div>\r
        </div>\r
        <template #footer>\r
          <div class="flex justify-end gap-2">\r
            <button @click="showPasswordModal = false" class="px-4 py-2 border border-slate-300 dark:border-zinc-700 rounded-xl text-xs font-bold cursor-pointer">取消</button>\r
            <button @click="handleChangePassword" class="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition cursor-pointer">\r
              确认修改\r
            </button>\r
          </div>\r
        </template>\r
      </base-modal>\r
\r
      <!-- 分享链接弹窗（统一组件） -->\r
      <base-modal :show="showShareModal" title="分享系统网址" max-width="max-w-md" @close="showShareModal = false">\r
        <p class="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">\r
          将当前系统链接分享给同事或考友，打开网页后通过“<span class="font-semibold text-indigo-600 dark:text-indigo-400">新用户注册</span>”即可创建独立练习账号。\r
        </p>\r
        <div class="p-3 bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 rounded-xl space-y-1.5 text-xs text-slate-600 dark:text-zinc-300">\r
          <div class="font-semibold">数据隔离说明：</div>\r
          <p>• 每位用户的做题进度、错题本与笔记均为<strong>独立隔离存储</strong>。</p>\r
          <p>• 排行榜按做对题数与模考成绩展示综合排行，便于查看整体进度。</p>\r
        </div>\r
        <div class="p-3 bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 rounded-xl">\r
          <label class="block text-xs uppercase font-bold text-slate-400 mb-1">系统访问网址</label>\r
          <div class="flex gap-2">\r
            <input :value="shareURL" readonly class="w-full bg-white dark:bg-zinc-900 px-3 py-2 border border-slate-200 dark:border-zinc-700 rounded-lg text-xs font-mono">\r
            <button @click="copyShareURL" class="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg transition whitespace-nowrap cursor-pointer">\r
              {{ copySuccess ? '已复制！' : '复制网址' }}\r
            </button>\r
          </div>\r
        </div>\r
        <div class="text-xs text-slate-400 text-center">\r
          分享服务器公网 IP 或域名，即可在电脑或手机上随时随地练习。\r
        </div>\r
      </base-modal>\r
\r
      <!-- 调整目标考期弹窗（统一组件） -->\r
      <base-modal :show="showExamDateModal" title="调整考试目标日期" max-width="max-w-sm" @close="showExamDateModal = false">\r
        <div class="space-y-3 text-xs">\r
          <div>\r
            <label class="block font-bold mb-1">科目名称</label>\r
            <input :value="editingSubjectName" disabled class="w-full p-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-900/60 text-slate-500 font-bold">\r
          </div>\r
          <div>\r
            <label class="block font-bold mb-1">目标考试时间 (精确到秒或天)</label>\r
            <input v-model="editingExamDate" type="text" placeholder="例如: 2027-05-22 09:00:00"\r
              class="w-full p-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 focus:ring-2 focus:ring-indigo-500 focus:outline-none font-mono">\r
            <span class="text-xs text-slate-400 mt-1 block">软考上半年一般在5月下旬，下半年在11月上旬</span>\r
          </div>\r
        </div>\r
        <template #footer>\r
          <div class="flex justify-end gap-2">\r
            <button @click="showExamDateModal = false" class="px-4 py-2 border border-slate-300 dark:border-zinc-700 rounded-xl text-xs font-bold cursor-pointer">取消</button>\r
            <button @click="saveExamDate" class="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition cursor-pointer">\r
              保存考期\r
            </button>\r
          </div>\r
        </template>\r
      </base-modal>\r
\r
      <!-- 手工添加题目弹窗（按需组件挂载） -->\r
      <add-question-modal\r
        :show="showAddModal"\r
        :new-question="newQuestion"\r
        v-model:options-text="newQuestionOptionsText"\r
        @close="showAddModal = false"\r
        @paste-image="handlePasteImage"\r
        @submit="handleCreateQuestion">\r
      </add-question-modal>\r
\r
      <!-- 1. Aurora Bento 全局命令面板 (Windows Ctrl+K) -->\r
      <div v-if="isCmdOpen" class="fixed inset-0 z-50 flex items-start justify-center pt-[14vh] px-4 bg-slate-900/35 dark:bg-black/65 backdrop-blur-sm animate-fadeIn" @click.self="closeCmdPalette">\r
        <div class="modal-pop glass-overlay w-full max-w-[580px] rounded-[22px] overflow-hidden flex flex-col">\r
          <!-- 搜索输入框 -->\r
          <div class="flex items-center px-4 py-3.5 border-b border-slate-200/75 dark:border-white/[0.08] gap-3">\r
            <lucide-icon name="search" class="w-4 h-4 text-indigo-500 shrink-0"></lucide-icon>\r
            <input ref="cmdInputRef" v-model="cmdQuery" type="text"\r
              placeholder="快速搜索功能、真题模块、下午案例、大纲考点、实用工具..."\r
              class="flex-1 bg-transparent border-0 text-[14px] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none">\r
            <kbd class="px-1.5 py-0.5 text-[11px] font-mono rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-white/10 text-slate-400">Esc</kbd>\r
          </div>\r
          <!-- 搜索建议与命令列表 -->\r
          <div class="max-h-[55vh] overflow-y-auto p-2 space-y-1">\r
            <div v-if="filteredCommands.length === 0" class="py-10 text-center text-[13px] text-slate-400">\r
              未找到匹配的命令、题目或考点，换个关键词试试\r
            </div>\r
            <div v-for="(cmd, idx) in filteredCommands" :key="cmd.id"\r
              @click="executeCmd(cmd)"\r
              @mouseenter="cmdSelectedIndex = idx"\r
              :class="cmdSelectedIndex === idx ? 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-200 border-indigo-500/25' : 'border-transparent text-slate-700 dark:text-slate-200 hover:bg-slate-100/80 dark:hover:bg-white/[0.06]'"\r
              class="px-3 py-2.5 rounded-xl border flex items-center justify-between gap-3 cursor-pointer transition text-xs">\r
              <div class="flex items-center gap-3 min-w-0">\r
                <div class="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 flex items-center justify-center shrink-0">\r
                  <lucide-icon :name="cmd.icon" class="w-4 h-4"></lucide-icon>\r
                </div>\r
                <div class="min-w-0">\r
                  <div class="font-semibold flex items-center gap-2">\r
                    <span class="truncate">{{ cmd.title }}</span>\r
                    <span class="text-[10.5px] font-medium px-1.5 py-0.2 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200/70 dark:border-white/10 shrink-0">{{ cmd.category }}</span>\r
                  </div>\r
                  <div class="text-[11.5px] text-slate-400 mt-0.5 line-clamp-1">{{ cmd.desc }}</div>\r
                </div>\r
              </div>\r
              <span v-if="cmdSelectedIndex === idx" class="text-indigo-600 dark:text-indigo-400 font-semibold text-xs inline-flex items-center gap-1 shrink-0">\r
                <span>前往</span>\r
                <kbd class="px-1.5 py-0.5 text-[10.5px] font-mono rounded bg-white dark:bg-slate-800 border border-indigo-200 dark:border-indigo-500/30">Enter</kbd>\r
              </span>\r
            </div>\r
          </div>\r
          <!-- 底部快捷键提示 -->\r
          <div class="px-4 py-2 bg-slate-100/60 dark:bg-white/[0.03] border-t border-slate-200/60 dark:border-white/[0.06] flex items-center justify-between text-[11.5px] text-slate-400 font-mono">\r
            <span>↑↓ 选择 · Enter 确认 · Esc 关闭</span>\r
            <span>Windows 快捷命令</span>\r
          </div>\r
        </div>\r
      </div>\r
\r
      <!-- 2. 考场电子草稿纸、自由画板与速算卡浮窗 (Windows Ctrl+J · 支持标题栏自由拖动、右下角缩放尺寸、位置与笔记画板记忆) -->\r
      <div v-if="showScratchpad"\r
        ref="scratchpadPanelRef"\r
        :style="scratchpadPanelStyle"\r
        :class="isMobileKeyboardOpen ? 'bottom-3 max-h-[calc(100dvh-1.5rem)]' : 'bottom-[84px] sm:bottom-20 max-h-[calc(100dvh-6.5rem)] sm:max-h-[calc(100dvh-2rem)]'"\r
        class="fixed left-3 right-3 sm:left-auto sm:right-6 z-50 rounded-[22px] glass-overlay overflow-hidden flex flex-col modal-pop no-print">\r
        <div\r
          @pointerdown="onScratchpadPanelPointerDown($event)"\r
          @dblclick="resetScratchpadPanel"\r
          title="桌面端按住标题栏空白处可自由拖动位置 · 双击还原"\r
          :class="isDraggingScratchpadPanel ? 'sm:cursor-grabbing' : 'sm:cursor-grab'"\r
          class="flex items-center justify-between px-4 py-3 border-b border-slate-200/75 dark:border-white/[0.08] gap-2 select-none touch-none">\r
          <div class="inline-flex p-0.5 rounded-xl bg-slate-200/70 dark:bg-slate-800 text-[12px]">\r
            <button type="button" @click="setScratchpadTab('canvas')"\r
              :class="scratchpadTab === 'canvas' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 font-semibold shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'"\r
              class="px-2.5 py-1 rounded-lg transition cursor-pointer inline-flex items-center gap-1">\r
              <lucide-icon name="pencil" class="w-3 h-3"></lucide-icon><span>自由画板</span>\r
            </button>\r
            <button type="button" @click="setScratchpadTab('note')"\r
              :class="scratchpadTab === 'note' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 font-semibold shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'"\r
              class="px-2.5 py-1 rounded-lg transition cursor-pointer inline-flex items-center gap-1">\r
              <lucide-icon name="pen-line" class="w-3 h-3"></lucide-icon><span>演算草稿</span>\r
            </button>\r
            <button type="button" v-if="currentTab === 'exam' && examState.isStarted" disabled title="全真机考期间严禁使用速查表与计算器"\r
              class="px-2.5 py-1 rounded-lg text-slate-400 opacity-50 cursor-not-allowed inline-flex items-center gap-1">\r
              <lucide-icon name="lock" class="w-3 h-3"></lucide-icon><span>速查表</span>\r
            </button>\r
            <button type="button" v-else @click="setScratchpadTab('subnet')"\r
              :class="scratchpadTab === 'subnet' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 font-semibold shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'"\r
              class="px-2.5 py-1 rounded-lg transition cursor-pointer inline-flex items-center gap-1">\r
              <lucide-icon name="zap" class="w-3 h-3"></lucide-icon><span>速算速查</span>\r
            </button>\r
          </div>\r
          <div class="flex items-center gap-1 shrink-0">\r
            <button type="button" @click="resetScratchpadPanel" title="还原草稿窗默认位置与尺寸"\r
              class="hidden sm:inline-flex w-7 h-7 rounded-lg items-center justify-center text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-300 hover:bg-slate-200/60 dark:hover:bg-white/10 transition cursor-pointer">\r
              <lucide-icon name="rotate-ccw" class="w-3.5 h-3.5"></lucide-icon>\r
            </button>\r
            <button type="button" @click="hideScratchpadBtn" title="隐藏悬浮按钮 (可随时从顶栏菜单或 Ctrl+J 恢复)"\r
              class="text-[11.5px] px-2 py-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-white/10 transition inline-flex items-center gap-1 cursor-pointer">\r
              <lucide-icon name="eye-off" class="w-3.5 h-3.5"></lucide-icon>\r
              <span class="hidden sm:inline">隐藏按钮</span>\r
            </button>\r
            <button type="button" @click="showScratchpad = false" aria-label="关闭草稿纸"\r
              class="w-7 h-7 rounded-lg inline-flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-white/10 cursor-pointer">\r
              <lucide-icon name="x" class="w-4 h-4"></lucide-icon>\r
            </button>\r
          </div>\r
        </div>\r
\r
        <div class="p-3.5 flex-1 min-h-0 flex flex-col">\r
          <!-- 自由画板 (HTML5 Canvas，支持鼠标/触控手写演算与笔画记忆) -->\r
          <div v-show="scratchpadTab === 'canvas'" class="flex-1 min-h-0 flex flex-col gap-2.5">\r
            <div class="flex items-center justify-between text-[11.5px] shrink-0">\r
              <div class="flex items-center gap-2">\r
                <span class="text-slate-400">画笔:</span>\r
                <button type="button" v-for="c in ['#4F46E5', '#0F172A', '#EF4444', '#10B981']" :key="c"\r
                  @click="scratchPenColor = c"\r
                  :style="{ backgroundColor: c }"\r
                  :class="scratchPenColor === c ? 'ring-2 ring-offset-2 ring-indigo-400 dark:ring-offset-slate-900' : ''"\r
                  class="w-5 h-5 rounded-full cursor-pointer border border-white/40 transition"></button>\r
              </div>\r
              <div class="flex items-center gap-2">\r
                <span class="text-slate-400 font-mono hidden sm:inline">自动记忆笔画</span>\r
                <button type="button" @click="clearScratchCanvas" class="px-2 py-0.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 font-medium cursor-pointer transition">清空画板</button>\r
              </div>\r
            </div>\r
            <div ref="scratchCanvasWrapRef" class="w-full flex-1 min-h-[210px] rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200/80 dark:border-white/10 overflow-hidden touch-none">\r
              <canvas ref="scratchCanvasRef"\r
                @mousedown="startScratchDraw"\r
                @mousemove="moveScratchDraw"\r
                @mouseup="endScratchDraw"\r
                @mouseleave="endScratchDraw"\r
                @touchstart.prevent="startScratchDraw"\r
                @touchmove.prevent="moveScratchDraw"\r
                @touchend="endScratchDraw"\r
                @touchcancel="endScratchDraw"\r
                class="block w-full h-full cursor-crosshair"></canvas>\r
            </div>\r
          </div>\r
\r
          <!-- 演算草稿本 -->\r
          <div v-show="scratchpadTab === 'note'" class="flex-1 min-h-0 flex flex-col gap-2">\r
            <textarea v-model="scratchpadNote" rows="9" placeholder="在此输入二进制转换、子网划分草稿、路由表推演，内容云端实时自动保存..."\r
              class="w-full flex-1 min-h-[210px] p-3 font-mono text-[12.5px] leading-relaxed bg-slate-50 dark:bg-slate-950/80 border border-slate-200/80 dark:border-white/10 rounded-xl focus:border-indigo-500 focus:outline-none text-slate-800 dark:text-slate-100 resize-none"></textarea>\r
            <div class="flex items-center justify-between text-xs text-slate-400 px-1 tabular-nums shrink-0">\r
              <span>已自动保存 · {{ scratchpadNote.length }} 字</span>\r
              <button type="button" @click="scratchpadNote = ''; showToast('速算草稿本已清空', 'info', 1600)" class="hover:text-rose-500 transition cursor-pointer">清空草稿</button>\r
            </div>\r
          </div>\r
\r
          <!-- 子网速算与核心公式速查表 -->\r
          <div v-show="scratchpadTab === 'subnet'" class="flex-1 min-h-0 space-y-3 overflow-y-auto text-xs pr-1">\r
            <div v-if="currentTab === 'exam' && examState.isStarted" class="p-6 text-center text-xs text-rose-500 font-semibold bg-rose-500/10 rounded-xl border border-rose-500/25 leading-relaxed flex flex-col items-center gap-2">\r
              <lucide-icon name="lock" class="w-5 h-5"></lucide-icon>\r
              <span>全国软考全真机考纪律：机考全程严禁调阅速查表与辅助计算器，强制在草稿纸上手算推导！</span>\r
            </div>\r
            <div v-else class="space-y-3">\r
              <div>\r
                <div class="font-semibold text-slate-800 dark:text-slate-200 mb-1.5 flex items-center justify-between">\r
                  <span>CIDR 子网掩码与主机数速算</span>\r
                  <span class="text-xs text-slate-400 font-normal">秒杀速查</span>\r
                </div>\r
                <div class="border border-slate-200/80 dark:border-white/10 rounded-xl overflow-hidden font-mono text-xs tabular-nums">\r
                  <table class="w-full text-left">\r
                    <thead class="bg-slate-100/90 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold">\r
                      <tr>\r
                        <th class="p-1.5">前缀</th>\r
                        <th class="p-1.5">末字节</th>\r
                        <th class="p-1.5">块大小</th>\r
                        <th class="p-1.5">有效主机</th>\r
                      </tr>\r
                    </thead>\r
                    <tbody class="divide-y divide-slate-200/60 dark:divide-white/[0.06] text-slate-700 dark:text-slate-300">\r
                      <tr><td class="p-1.5 font-bold text-indigo-600 dark:text-indigo-400">/24</td><td class="p-1.5">.0</td><td class="p-1.5">256</td><td class="p-1.5">254</td></tr>\r
                      <tr><td class="p-1.5 font-bold text-indigo-600 dark:text-indigo-400">/25</td><td class="p-1.5">.128</td><td class="p-1.5">128</td><td class="p-1.5">126</td></tr>\r
                      <tr><td class="p-1.5 font-bold text-indigo-600 dark:text-indigo-400">/26</td><td class="p-1.5">.192</td><td class="p-1.5">64</td><td class="p-1.5">62</td></tr>\r
                      <tr><td class="p-1.5 font-bold text-indigo-600 dark:text-indigo-400">/27</td><td class="p-1.5">.224</td><td class="p-1.5">32</td><td class="p-1.5">30</td></tr>\r
                      <tr><td class="p-1.5 font-bold text-indigo-600 dark:text-indigo-400">/28</td><td class="p-1.5">.240</td><td class="p-1.5">16</td><td class="p-1.5">14</td></tr>\r
                      <tr><td class="p-1.5 font-bold text-indigo-600 dark:text-indigo-400">/29</td><td class="p-1.5">.248</td><td class="p-1.5">8</td><td class="p-1.5">6</td></tr>\r
                      <tr class="bg-indigo-500/10"><td class="p-1.5 font-bold text-indigo-600 dark:text-indigo-400">/30</td><td class="p-1.5">.252</td><td class="p-1.5">4</td><td class="p-1.5 font-bold text-emerald-600 dark:text-emerald-400">2 (互联)</td></tr>\r
                    </tbody>\r
                  </table>\r
                </div>\r
              </div>\r
\r
              <div>\r
                <div class="font-semibold text-slate-800 dark:text-slate-200 mb-1">物理层极限速率公式（第6版标准符号）</div>\r
                <div class="inset-zone p-2.5 space-y-1 text-xs">\r
                  <div><strong class="text-indigo-600 dark:text-indigo-400">奈氏准则(无噪):</strong> <span class="rk-formula-math text-sm font-bold">R = 2W·log<sub>2</sub>N</span></div>\r
                  <div><strong class="text-indigo-600 dark:text-indigo-400">香农公式(有噪):</strong> <span class="rk-formula-math text-sm font-bold">C = W·log<sub>2</sub>(1 + S/N)</span></div>\r
                  <div class="text-slate-400 font-mono text-[11px]">注: 30dB → S/N = 1000；20dB → S/N = 100</div>\r
                </div>\r
              </div>\r
\r
              <div>\r
                <div class="font-semibold text-slate-800 dark:text-slate-200 mb-1">以太网最小帧长公式</div>\r
                <div class="inset-zone p-2.5 text-xs space-y-1">\r
                  <div class="rk-formula-math text-sm font-bold">L<sub>min</sub> = 2·(d / v)·R = 2τ·R</div>\r
                  <div class="text-slate-400">10Mbps 以太网最小帧长固定为 64 字节（512 比特时间）</div>\r
                </div>\r
              </div>\r
            </div>\r
          </div>\r
        </div>\r
\r
        <!-- 8421 与常用掩码速记脚栏 -->\r
        <div class="px-3.5 py-2.5 pr-8 bg-slate-100/75 dark:bg-white/[0.03] border-t border-slate-200/70 dark:border-white/[0.06] font-mono text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center justify-between gap-2 tabular-nums shrink-0">\r
          <span>8421: 128 64 32 16 | 8 4 2 1</span>\r
          <span>/26=192(64) · /27=224(32) · /28=240(16)</span>\r
        </div>\r
\r
        <!-- 桌面端右下角自由缩放尺寸抓手（双击还原） -->\r
        <div\r
          @pointerdown.prevent="startScratchpadPanelResize($event)"\r
          @dblclick.stop="resetScratchpadPanel"\r
          title="拖拽自由缩放草稿窗宽高 · 双击还原"\r
          class="hidden sm:flex absolute right-1 bottom-1 w-5 h-5 items-end justify-end cursor-nwse-resize text-indigo-500/75 hover:text-indigo-500 z-20 touch-none select-none">\r
          <svg width="13" height="13" viewBox="0 0 12 12" fill="none"><path d="M11 3L3 11M11 7L7 11" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>\r
        </div>\r
      </div>\r
\r
      <!-- 3. 考霸全键盘快捷操作指南弹窗 (?) -->\r
      <div v-if="showShortcutsModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/35 dark:bg-black/65 backdrop-blur-sm" @click.self="showShortcutsModal = false">\r
        <div class="rc-modal-box modal-pop rounded-[24px] w-full max-w-md p-6 space-y-4">\r
          <div class="flex items-center justify-between pb-3 border-b border-slate-200/75 dark:border-white/[0.08]">\r
            <div class="font-semibold text-slate-900 dark:text-white text-[15px] inline-flex items-center gap-2">\r
              <span class="w-7 h-7 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 inline-flex items-center justify-center">\r
                <lucide-icon name="keyboard" class="w-4 h-4"></lucide-icon>\r
              </span>\r
              <span>考霸全键盘快捷盲操指南</span>\r
            </div>\r
            <button type="button" @click="showShortcutsModal = false" aria-label="关闭弹窗" class="w-8 h-8 rounded-xl inline-flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-white/10 cursor-pointer">\r
              <lucide-icon name="x" class="w-4 h-4"></lucide-icon>\r
            </button>\r
          </div>\r
          <div class="space-y-2.5 text-xs">\r
            <div class="flex items-center justify-between py-1.5 border-b border-slate-200/60 dark:border-white/[0.06]">\r
              <span class="text-slate-600 dark:text-slate-300">选择单选选项 A / B / C / D</span>\r
              <div class="flex items-center gap-1 font-mono">\r
                <kbd class="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-white/10">A</kbd>\r
                <kbd class="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-white/10">B</kbd>\r
                <kbd class="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-white/10">C</kbd>\r
                <kbd class="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-white/10">D</kbd>\r
              </div>\r
            </div>\r
            <div class="flex items-center justify-between py-1.5 border-b border-slate-200/60 dark:border-white/[0.06]">\r
              <span class="text-slate-600 dark:text-slate-300">切换下一题 / 上一题</span>\r
              <div class="flex items-center gap-1 font-mono">\r
                <kbd class="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-white/10">J</kbd> / <kbd class="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-white/10">→</kbd> 下一题\r
                <kbd class="ml-1 px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-white/10">K</kbd> / <kbd class="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-white/10">←</kbd> 上一题\r
              </div>\r
            </div>\r
            <div class="flex items-center justify-between py-1.5 border-b border-slate-200/60 dark:border-white/[0.06]">\r
              <span class="text-slate-600 dark:text-slate-300">展开 / 收起题目详解与技巧</span>\r
              <kbd class="px-2 py-0.5 font-mono rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-white/10">E</kbd>\r
            </div>\r
            <div class="flex items-center justify-between py-1.5 border-b border-slate-200/60 dark:border-white/[0.06]">\r
              <span class="text-slate-600 dark:text-slate-300">开启 / 退出考场沉浸专注模式</span>\r
              <kbd class="px-2 py-0.5 font-mono rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-white/10">F</kbd>\r
            </div>\r
            <div class="flex items-center justify-between py-1.5 border-b border-slate-200/60 dark:border-white/[0.06]">\r
              <span class="text-slate-600 dark:text-slate-300">全局命令面板与快速搜题</span>\r
              <div class="font-mono"><kbd class="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-white/10">Ctrl+K</kbd></div>\r
            </div>\r
            <div class="flex items-center justify-between py-1.5 border-b border-slate-200/60 dark:border-white/[0.06]">\r
              <span class="text-slate-600 dark:text-slate-300">呼出考场电子草稿纸与画板</span>\r
              <div class="font-mono"><kbd class="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-white/10">Ctrl+J</kbd></div>\r
            </div>\r
            <div class="flex items-center justify-between py-1.5">\r
              <span class="text-slate-600 dark:text-slate-300">关闭所有弹窗 / 浮窗</span>\r
              <kbd class="px-2 py-0.5 font-mono rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-white/10">Esc</kbd>\r
            </div>\r
          </div>\r
          <div class="pt-2">\r
            <button type="button" @click="showShortcutsModal = false" class="btn-primary w-full py-2.5 rounded-xl text-xs font-semibold cursor-pointer">\r
              掌握了，立即开始盲操\r
            </button>\r
          </div>\r
        </div>\r
      </div>\r
\r
      <!-- 4. 常驻毛玻璃悬浮草稿触发按钮 (支持自由拖动吸边 + 安全区避让 + Windows Ctrl+J) -->\r
      <div v-show="!isZenMode && !isScratchpadBtnHidden"\r
        ref="scratchpadBtnRef"\r
        :style="scratchpadBtnStyle"\r
        @pointerdown="onScratchpadBtnPointerDown"\r
        @pointermove="onScratchpadBtnPointerMove"\r
        @pointerup="onScratchpadBtnPointerUp"\r
        @pointercancel="onScratchpadBtnPointerCancel"\r
        :class="['case', 'exam', 'calc'].includes(currentTab) ? 'hidden md:block' : 'hidden'"\r
        class="no-print select-none touch-none cursor-grab active:cursor-grabbing"\r
      >\r
        <button type="button" title="拖动吸边 · 点击打开考场草稿纸 (Ctrl+J)"\r
          class="h-10 px-3.5 rounded-2xl glass-overlay hover:border-indigo-400/60 inline-flex items-center gap-2 text-[12.5px] font-semibold text-slate-800 dark:text-slate-100 transition-all group pointer-events-none">\r
          <lucide-icon name="pen-line" class="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400"></lucide-icon>\r
          <span class="hidden sm:inline">考场草稿纸</span>\r
          <kbd class="hidden sm:inline px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-white/10 font-mono text-[10px] font-semibold text-slate-500 dark:text-slate-400">Ctrl+J</kbd>\r
        </button>\r
      </div>\r
\r
      <!-- 5. A4 打印 / 导出小抄专属排版容器 (屏幕隐藏，打印时自动渲染) -->\r
      <div id="printable-cheatsheet" class="hidden print:block p-6 bg-white text-black font-sans">\r
        <div class="border-b-2 border-slate-900 pb-3 mb-4 flex items-center justify-between">\r
          <div>\r
            <h1 class="text-xl font-black tracking-tight text-slate-900">软考网络工程师 · 考前冲刺小抄与顽固错题集</h1>\r
            <p class="text-xs text-slate-600 mt-0.5">考场速记 · 核心考点 · 考前30分钟重点突击</p>\r
          </div>\r
          <div class="text-right text-xs text-slate-500 font-mono">\r
            <div>考生: {{ currentUsername }}</div>\r
            <div>生成日期: {{ new Date().toLocaleDateString() }}</div>\r
          </div>\r
        </div>\r
\r
        <!-- A4 打印第 1 部分：21 条第 6 版必考公式 -->\r
        <div class="mb-5">\r
          <h2 class="text-sm font-black border-l-4 border-indigo-700 pl-2 mb-2 text-slate-900">一、软考高频必考公式速查（第 6 版标准符号 · {{ formulaList.length }} 条）</h2>\r
          <div class="grid grid-cols-3 gap-2 text-[11px]">\r
            <div v-for="f in formulaList" :key="'pr-f-' + f.id" class="border border-slate-300 rounded p-1.5 break-inside-avoid">\r
              <div class="font-bold text-slate-800">{{ f.name }}</div>\r
              <div class="rk-formula-math text-xs font-bold text-indigo-800 mt-0.5" v-html="formatFormulaHtml(f.formula)"></div>\r
            </div>\r
          </div>\r
        </div>\r
\r
        <!-- A4 打印第 2 部分：12 大 display 排错黄金命令 -->\r
        <div class="mb-5">\r
          <h2 class="text-sm font-black border-l-4 border-emerald-700 pl-2 mb-2 text-slate-900">二、华为下午排错 12 大黄金 display 命令</h2>\r
          <div class="grid grid-cols-2 gap-1.5 text-[11px]">\r
            <div v-for="(dc, dIdx) in huaweiCliDisplayCmds" :key="'pr-dc-' + dIdx" class="border border-slate-300 rounded p-1.5 break-inside-avoid">\r
              <span class="font-mono font-bold text-indigo-800">{{ dc.cmd }}</span>\r
              <span class="font-mono text-slate-500 ml-1">({{ dc.alias }})</span>\r
              <div class="text-slate-700">{{ dc.scene }}</div>\r
            </div>\r
          </div>\r
        </div>\r
\r
        <!-- A4 打印第 3 部分：个人顽固错题集 -->\r
        <h2 v-if="printCheatSheetItems && printCheatSheetItems.length" class="text-sm font-black border-l-4 border-rose-700 pl-2 mb-2 text-slate-900">三、个人顽固错题与速记解析（{{ printCheatSheetItems.length }} 题）</h2>\r
        <div class="print-columns grid grid-cols-2 gap-4 text-xs">\r
          <div v-for="(item, idx) in printCheatSheetItems" :key="idx" class="print-item border border-slate-300 rounded-lg p-2.5 break-inside-avoid space-y-1.5 bg-slate-50/50">\r
            <div class="flex items-center justify-between font-bold text-xs">\r
              <span class="text-indigo-700">#{{ idx + 1 }} [{{ item.domain || '考点精要' }}]</span>\r
              <span class="bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded text-xs font-mono">标准答案: {{ item.answer }}</span>\r
            </div>\r
            <div class="font-medium text-slate-900 text-xs leading-relaxed line-clamp-3">\r
              {{ item.title }}\r
            </div>\r
            <div v-if="item.options && item.options.length" class="text-xs text-slate-600 space-y-0.5 font-mono">\r
              <div v-for="(opt, oIdx) in item.options" :key="oIdx" :class="opt.startsWith(item.answer) ? 'text-emerald-700 font-bold' : ''">\r
                {{ opt }}\r
              </div>\r
            </div>\r
            <div v-if="item.explanation" class="text-xs text-slate-500 bg-white p-1.5 rounded border border-slate-200 leading-normal">\r
              <strong class="text-slate-700">解析速记:</strong> {{ item.explanation }}\r
            </div>\r
          </div>\r
        </div>\r
      </div>\r
\r
      <!-- 全局顶部居中毛玻璃 Toast 提示容器 (Aurora Bento) -->\r
      <div class="fixed top-[72px] left-1/2 -translate-x-1/2 z-[120] flex flex-col items-center gap-2 pointer-events-none w-[calc(100vw-2rem)] max-w-md">\r
        <div v-for="t in toasts" :key="t.id" @click="dismissToast(t.id)"\r
          class="pointer-events-auto px-4 py-2.5 rounded-2xl glass-overlay flex items-center justify-between gap-3 text-[13px] font-medium text-slate-800 dark:text-slate-100 cursor-pointer transition-all modal-pop">\r
          <div class="flex items-center gap-2.5 min-w-0">\r
            <lucide-icon :name="t.type === 'error' ? 'circle-x' : (t.type === 'warning' ? 'alert-triangle' : (t.type === 'info' ? 'info' : 'check-circle-2'))"\r
              class="w-4 h-4 shrink-0"\r
              :class="t.type === 'error' ? 'text-rose-500' : (t.type === 'warning' ? 'text-amber-500' : (t.type === 'info' ? 'text-indigo-500' : 'text-emerald-500'))"></lucide-icon>\r
            <span class="break-words leading-relaxed">{{ t.message }}</span>\r
          </div>\r
          <lucide-icon name="x" class="w-3.5 h-3.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 shrink-0"></lucide-icon>\r
        </div>\r
      </div>\r
    </template>\r
  `,ie=window;ie.Vue=Et;ie.marked=A;ie.katex=Ft;ie.Chart=et;ie.confetti=yr;Sr({immediate:!0});const De=jt(),J=Ar(De),Be=Tr(De);Be.initListeners();window.__RK_DEVICE__=Be;Pr(()=>{J.refreshPending()});async function Mr(){var s;await q(()=>import("./data-presets-BPs98vsS.js"),[]),await q(()=>import("./quiz-case-utils-BeIysfSR.js"),[]),await q(()=>import("./markdown-utils-CPIHE8F6.js"),[]),await q(()=>import("./kv-sync-BT8vSnAD.js"),[]),await q(()=>import("./exam-engine-DbXzbEuU.js"),[]),await q(()=>import("./vrp-engine-xayTeumt.js"),[]),await q(()=>import("./lucide-icons-Dzfaquc_.js"),[]),await q(()=>import("./components-BsXaT8WV.js"),[]),await q(()=>import("./app-DXHQ0i9x.js"),[]);const r=document.getElementById("app");r&&(r.innerHTML=_r);const e=(s=window.__RK_MOUNT_APP__)==null?void 0:s.call(window,a=>{a.use(De),a.use(xe),a.config.globalProperties.$device=Be});e&&Cr(e);const t=async()=>{await Ir(p=>{var i;(i=e==null?void 0:e.showToast)==null||i.call(e,`已自动将 ${p} 条离线刷题记录同步至云端`,"success")})>0&&(J.lastSyncedAt=Date.now()),await J.refreshPending()};window.addEventListener("online",()=>{J.isOnline=!0,t()}),window.addEventListener("offline",()=>{J.isOnline=!1});let n=Date.now();document.addEventListener("visibilitychange",()=>{var p,i;if(document.visibilityState!=="visible"||!navigator.onLine||!(e!=null&&e.isLoggedIn)||(p=e.examState)!=null&&p.isStarted||(i=e.paperExamState)!=null&&i.isStarted)return;const a=Date.now();a-n<15e3||(n=a,t().then(()=>{e.currentTab==="dashboard"&&typeof e.loadDashboard=="function"&&e.loadDashboard()}))}),J.refreshPending(),navigator.onLine&&t()}Mr();
