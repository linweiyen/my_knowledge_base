/* ---------- 每一步的說明（抽屜與閱讀模式共用）---------- */
const NOTES=(()=>{const A=C.NODES[0],B=C.NODES[1],N3=C.NODES[2],N4=C.NODES[3],p=(b,m)=>C.packets(b,m).toLocaleString('en-US');return [
{key:['三種網路各走各的線：後端（GPU↔GPU）、儲存（讀寫儲存系統）、前端（人連進來）；管理網路（BMC）另有一套，本筆記不展開。','一台 DGX 的 400G 線：後端 8 張 CX-8 × 2 個平面 = 16 條，加 BF3 的 4 條 = 20 條。','配置表裡一台 DGX 占 6 列：BF3 四個埠各一列、後端兩個平面各一列（一列代表 8 條線）。'],
 ask:[['為什麼 GPU 的網路要和「人連進來」的網路分開？','GPU 之間的流量最大、最怕延遲與丟包；混在一起會互相干擾，也沒辦法對 GPU 流量做無損設定。'],['後端為什麼要兩個平面？','一套交換器壞了另一套還在；每張 CX-8 的 800G 埠拆成兩條 400G 正好一邊一條。']],
 mis:['「8 張 CX-8 就是 8 條線」——本案每張設成 2 × 400G，所以是 16 條。','「BF3 是備用網卡」——不是，它負責 GPU 以外的所有對外連線。']},
{key:['一列 = 一條實體的線：從主機的某個埠，到某台交換器的某個埠。','同一台 DGX 的 6 列裡，只有卡／埠、介面名、交換器埠、VLAN、IP、閘道、MTU 這幾格會變。','介面名 ens2f1np1：s2 = 第 2 個插槽的卡、f1 = 第 2 個功能、np1 = 第 2 個埠；同一張卡的 P1 是 ens2f0np0。'],
 ask:[['配置表裡 Speed 都是 400G，為什麼 CX-8 的 Cable 欄寫 800G DR8？','交換器那端是 800G 的埠配 DR8 模組，拆成兩條 400G；主機那端每條線是 400G。'],['Subnet/IP 欄寫「bond0 共用」是什麼意思？','這條線和另一條前端線綁在一起，兩條線共用同一個 IP。']],
 mis:['「每列一個 IP」——前端兩列共用一個 IP；後端一列代表 8 個 /31。']},
{key:['/24：前 24 位元是網路、後 8 位元是主機，可用主機數 2^8 − 2 = 254。','.0 是網路位址、.255 是廣播位址、.254 本案當閘道（防火牆）。','探索的邊界：/31 不適用「−2」的公式，兩個位址都能用（RFC 3021）；/32 只有一個位址。'],
 ask:[['VLAN 250 的 10.10.250.8/29 能放幾台？','2^3 − 2 = 6 台。'],['為什麼 /31 可以兩個位址都用？','點對點的線只有兩端，不需要廣播位址；RFC 3021 允許。']],
 mis:['「/24 就是 24 台」——是 24 個位元，不是 24 台。']},
{key:['VLAN 是用編號把交換器的埠分成互不相通的群組；跨 VLAN 要經過閘道（防火牆 .254）。','埠位分區：E1/1–8 前端（只給 B300）、E1/17–24 儲存節點外部、E1/41–44 DGX 儲存、E1/61–62 上行與 vPC。','第 n 台 DGX 的前端埠是 E1/n、儲存埠是 E1/(40+n)，兩台交換器一樣。'],
 ask:[['前端和儲存的封包都經過 fe-leaf1，為什麼不會混在一起？','VLAN 不同（110 vs 120），交換器不會在 VLAN 之間轉送。'],['儲存節點內部的 VLAN 901 為什麼沒有網段？','叢集內部通訊，不對外，不需要可路由的 IP。']],
 mis:['「兩台交換器各管一半的埠」——兩台分區完全相同，每台 DGX 各接一條到兩台，是為了備援。']},
{key:['P1 一律儲存、P2 一律前端；Slot1 的 P1 到 fe-leaf1、Slot2 的 P1 到 fe-leaf2；前端反過來。','任一張卡壞或任一台交換器壞，前端與儲存都還各剩一條。','四條線只有三個 IP：前端兩條綁 bond0 共用一個。','⚠ 儲存埠（P1）出廠預設 InfiniBand，要用 mlxconfig 改成 Ethernet；表中備註如此，實機要確認。'],
 ask:[['如果兩張卡的 P1 都接到 fe-leaf1，會有什麼風險？','fe-leaf1 壞了儲存就全斷。'],['範例 B（第 2 台）的四個交換器埠是哪幾個？','前端 fe-leaf1/008 E1/2；儲存 fe-leaf1/008 E1/42。']],
 mis:['「Slot1 接 fe-leaf1、Slot2 接 fe-leaf2」——每張卡的兩個埠接到不同交換器，不是一張卡接一台。']},
{key:['bond0 = Slot2 P2 + Slot1 P2，LACP mode 4（IEEE 802.3ad）。','LACP 依連線分散到兩條線，不是一個連線同時走兩條；斷一條所有連線走另一條，IP 不變。','交換器端用 vPC 讓 fe-leaf1 與 fe-leaf2 對 DGX 看起來像一台，才能跨兩台做 LACP。','探索的邊界：拔掉一條線，可用頻寬從 800G 變 400G，連線不斷。'],
 ask:[['一個很大的檔案透過前端傳，能跑到 800G 嗎？','不能；一個連線只走一條線，最多 400G。多個連線才能用到兩條。']],
 mis:['「bond 讓單一連線速度加倍」——不會。']},
{key:[`範例 A 的儲存 IP：${A.stor[0].ip}（Slot1 P1 → fe-leaf1 E1/41）與 ${A.stor[1].ip}（Slot2 P1 → fe-leaf2 E1/41）。`,`MTU 9000 vs 1500：傳 1 GB 要 ${p(1e9,9000)} 個封包 vs ${p(1e9,1500)} 個，表頭比例 0.4% vs 2.7%。`,'主機 9000、交換器 9216：交換器多留空間給 VLAN 標籤等欄位。','⚠ 儲存不綁 bond 的理由（讓儲存軟體對兩個 IP 各開連線）是常見做法與推論，配置表裡沒寫明。'],
 ask:[['為什麼儲存網路用 9216 而前端用 1500？','儲存是大量連續資料，大封包效率高；前端要經過防火牆與外部網路，一般只支援 1500。']],
 mis:['「MTU 越大一定越好」——路徑上任何一段不支援就會碎片化或丟包，所以前端維持 1500。']},
{key:[`第 ${A.n} 台 DGX 在每個平面用 ${A.be[0].ports[0]}–${A.be[0].ports[3]}；GPU 1+2 共用第一個埠（/1、/2）。`,'CX-8 直接接在 GPU 旁（PCIe），用 RDMA 把資料從 GPU 記憶體直接搬到另一台的 GPU 記憶體。','兩個平面互為備援；每個平面各 8 條 400G。','⚠ 本案只有兩台後端交換器，每台接全部 GPU；大規模叢集的「rail」分法（同號 GPU 接同一台 leaf）在這裡等於「平面」。'],
 ask:[['第 3 台 DGX 的 GPU 5 接到 be-leaf2 的哪個埠？',`${N3.be[1].gpu[4].swport}（${N3.be[1].sw}）。`]],
 mis:['「8 張 CX-8 接一台交換器」——每張卡兩條線分到兩台交換器。']},
{key:['尾數 = 32 × (n − 1) + 2 × (k − 1)；GPU 端偶數、交換器端 +1 為奇數。',`例：第 1 台 GPU 8 → ${A.be[0].gpu[7].hostIp} ↔ ${A.be[0].gpu[7].swIp}；第 2 台 GPU 1 → ${B.be[0].gpu[0].hostIp} ↔ ${B.be[0].gpu[0].swIp}。`,'GPU 不跑路由（no routing on GPU）：一律交給對面的交換器；交換器之間用 BGP（ASN 65101／65102）交換路由。','用第 3 層路由而不用大 VLAN：每條線獨立、沒有廣播、壞一條只影響一條。'],
 ask:[['第 4 台 DGX、Plane-2、GPU 3 的 GPU 端 IP？',`${N4.be[1].gpu[2].hostIp}（尾數 32×3 + 2×2 = 100）。`],['為什麼交換器那端是奇數？','/31 的兩個位址，偶數給 GPU、奇數給交換器，是配置表的約定，方便一眼分辨。']],
 mis:['「/31 的網路位址不能用」——點對點的 /31 兩個都能用。']},
{key:['RoCEv2 封包標 DSCP 24／26 → qos-group 3，設為 no-drop（PFC）並保留 90% 頻寬；CNP 標 DSCP 48 → qos-group 7，strict priority。','由輕到重：ECN 做記號 → 接收端回 CNP 叫來源減速 → 真的快滿才 PFC 暫停第 3 隊列。','MTU：交換器 9216、主機 9000。','探索的邊界：門檻（55%、85%）是示意；真實 WRED 門檻以 bytes 設定。'],
 ask:[['為什麼 CNP 要走 strict priority 的隊列？','減速通知要比資料更快到，否則來源還在全速送。'],['PFC 暫停會不會把前端流量也停掉？','不會；PFC 只暫停第 3 隊列（CoS 3），其他流量照走。']],
 mis:['「無損網路 = 永遠不塞車」——會塞，但用減速和暫停代替丟包。']},
{key:['四台 DGX 的接法、VLAN、閘道、MTU、QoS 完全一樣；只有編號在變。','公式：前端 10.10.110.(10+n)；儲存 .(99+2n)、.(100+2n)；前端埠 E1/n；儲存埠 E1/(40+n)；後端 IP 從 32(n−1) 起；後端埠 Eth1/[4(n−1)+1 … +4]。','「公式」是從四台數字歸納出來的規律，配置表裡沒有寫。'],
 ask:[['第 4 台的儲存 IP？',`${N4.stor[0].ip}、${N4.stor[1].ip}。`]],mis:[]},
{key:[`VLAN 110 已用 ${C.IPAM[110].assigned}／254；VLAN 120 已用 ${C.IPAM[120].assigned}／254 = 8 台儲存節點 × 8 + 4 台 DGX × 2。`,'一台 DGX：20 條 400G 線、3 個一般 IP、16 個點對點 IP。','三句話：前端給人用（bond、防火牆）；儲存給檔案用（兩條路、巨型封包）；後端給 GPU 用（/31、不掉包）。'],
 ask:[['一台 DGX 總共用了幾個 IP？','3 個一般 IP（前端 1、儲存 2）加 16 個 /31 的點對點 IP。']],mis:[]}]})();
const notesHTML=i=>{const n=NOTES[i];const w=t=>esc(t).replace(/⚠/g,'<span class="warn">⚠</span>');return `<div class="nk">重點</div><ul>${n.key.map(k=>`<li>${w(k)}</li>`).join('')}</ul>${n.ask.length?`<div class="nk">問問自己</div><ul class="qa">${n.ask.map(a=>`<li><details><summary>${esc(a[0])}</summary><div class="ans">→ ${esc(a[1])}</div></details></li>`).join('')}</ul>`:''}${n.mis.length?`<div class="nk">常見誤解</div><ul>${n.mis.map(m=>`<li>${esc(m)}</li>`).join('')}</ul>`:''}`};
const aboutHTML=()=>`<h3>主線</h3><p>一台 DGX B300 身上有三套彼此獨立的網路（前端、儲存、後端），配置表裡每台 6 列、每列一條線；看懂第 1 台的 6 列，其他三台只是編號在變。</p>
<h3>範例</h3><table><tr><th>範例</th><th>機器</th><th>用途</th></tr><tr><td>A</td><td class="mono">DGX-B300-01</td><td>主線；所有頁面預設顯示它的數字</td></tr><tr><td>B</td><td class="mono">DGX-B300-02</td><td>對照；切換後所有 IP 與埠位跟著變，用來證明「規則一樣、編號在變」</td></tr></table>
<h3>本筆記 vs 真實</h3><table><tr><th>項目</th><th>本筆記</th><th>真實</th></tr><tr><td>IP、VLAN、埠位</td><td>示範設定的範例規劃，依參考架構的典型接法</td><td>依各環境的 IP 規劃，數字不同、規則相同</td></tr><tr><td>機箱內卡片位置、線的走法</td><td>示意</td><td>依實際機箱與機櫃配線</td></tr><tr><td>bond0 流量分配（步驟 6 的小圓點）</td><td>輪流示意</td><td>依連線位址雜湊，分配不一定平均</td></tr><tr><td>封包數（步驟 7）</td><td>表頭以 IP＋TCP 40 bytes 計</td><td>NFS 另有 RPC 表頭，實際略多</td></tr><tr><td>緩衝區門檻（步驟 10）</td><td>55%／85% 示意</td><td>WRED 門檻以 bytes 設定，依平台不同</td></tr><tr><td>「rail」（步驟 8）</td><td>兩台交換器 = 兩個平面</td><td>大叢集中同號 GPU 接同一台 leaf，再由 spine 互連</td></tr></table>
<h3>數值來源總覽</h3><table><tr><th>類別</th><th>步驟</th></tr><tr><td>範例配置（示範設定）</td><td>1–9、11、12 的所有 IP、埠位、VLAN</td></tr><tr><td>參考架構的典型設定</td><td>MTU、QoS、BF3 分工、CX-8 2 × 400G</td></tr><tr><td>依公式計算（core.js）</td><td>3（主機數）、7（封包數）、9（/31 尾數）</td></tr><tr><td>示意</td><td>6（流量分配）、10（門檻）；機箱與線的位置</td></tr><tr><td>文獻（通用知識）</td><td>3（RFC 3021）、5（NVIDIA BF3 文件）、8（Cisco ERA、藍圖）、10（RoCE／PFC／ECN）</td></tr></table>
<h3>需要在實機確認的地方（筆記中標 ⚠）</h3><ul><li>BF3 儲存埠的鏈路型態：NVIDIA 網卡依型號可能出廠預設 InfiniBand，以 <span class="mono">mlxconfig -d &lt;device&gt; q LINK_TYPE_P1</span> 確認。</li><li>儲存端的多路徑方式：看 NFS 掛載參數（例如 nconnect）或儲存客戶端設定。</li><li>CX-8 的埠模式（1 × 800G 或 2 × 400G）：依實際採用的參考架構而定。</li></ul>
<h3>建議閱讀流程（約 40 分鐘）</h3><table><tr><th>時間</th><th>內容</th></tr><tr><td>0–8 分</td><td>步驟 1–3：先數網路門，再拆一列，再學 IP 怎麼讀。步驟 3 的探索把 /24、/29、/31 都按一次。</td></tr><tr><td>8–20 分</td><td>步驟 4–7：VLAN → 交叉配置 → bond0 → 儲存。步驟 6 拔線一次，步驟 7 切 MTU 1500 看封包數差六倍。</td></tr><tr><td>20–32 分</td><td>步驟 8–10：後端。步驟 9 把 GPU 滑桿拉到 8、切 Plane-2；步驟 10 把滑桿從 20 拉到 92 看三道保護依序出現。</td></tr><tr><td>32–40 分</td><td>步驟 11–12：切換範例 B 再看一次比較頁；最後看全貌圖與三句話。</td></tr></table>
<h3>延伸：真實系統還多了什麼</h3><ul><li><b>更大的叢集</b>：幾十台 DGX 時，後端會分成多台 leaf 加 spine，採 rail-optimized（各台的 GPU 1 接同一台 leaf、GPU 2 接另一台……），同號 GPU 之間一跳可達。</li><li><b>NCCL 與集合通訊</b>：訓練框架用 NCCL 在 GPU 之間做 all-reduce；它會依網路拓樸選路，兩個平面可以同時用。</li><li><b>DCQCN 調校</b>：ECN 門檻、CNP 頻率、PFC watchdog 都要依線長、速度、buffer 大小調；配置筆記採用的是 Cisco AI POD CVD 驗證過的一組參數。</li><li><b>Nexus Dashboard</b>：VLAN 10／61 是給它用的；它統一下發 QoS 與介面設定，並監看 PFC 暫停次數、ECN 標記數。</li><li><b>BF3 的 DPU 模式</b>：本案 BF3 當一般網卡（NIC mode）用；它其實是一台小電腦，可在卡上跑防火牆或儲存協定卸載，本案未用到。</li><li><b>管理網路</b>：BMC（VLAN 20）與網路管理平台的 DATA（VLAN 10）不在本筆記範圍，但是維運時最先用到的網路。</li></ul>
<h3>來源</h3><ul><li>${esc(XL)}</li><li>${L('NVIDIA DGX B300 User Guide',U.nvspec)}（網路卡數量）</li><li>${L('NVIDIA DGX SuperPOD B300 Reference Architecture, Network Fabrics',U.nvra)}（儲存／帶內管理各一對埠）</li><li>${L('NVIDIA BlueField-3 Networking Platform User Guide, Setting High-Speed-Port Link Type',U.bf3)}（IB／Ethernet 模式）</li><li>${L('Cisco N9000 Enterprise RA',U.era)}（ConnectX-8 設 2 × 400G、雙平面）</li><li>${L('Cisco Validated Design: Data Center Networking Blueprint for AI/ML',U.cvd)}（RoCEv2 DSCP 24 → qos-group 3、PFC、ECN、MTU 9216）</li><li>${L('Cisco AI POD for Enterprise Training and Fine-Tuning Deployment Guide',U.aipod)}（主機 MTU 9000、PFC MTU 9216、LACP bond、vPC）</li><li>${L('NVIDIA Cumulus Linux, RDMA over Converged Ethernet',U.roce)}（RoCE 依賴 PFC 與 ECN、CNP）</li><li>${L('RFC 3021',U.rfc3021)}（/31 點對點）</li></ul><div class="small muted">查詢日期：2026-12-08，2026-12-10 重新核對。</div>`;
