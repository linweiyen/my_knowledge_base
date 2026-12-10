// core.js — DGX B300 網路筆記的資料與計算；瀏覽器與 node 共用
// 這是一份示範用的範例配置：依 NVIDIA DGX B300 與 Cisco AI POD 參考架構的典型接法設計，位址規劃為示範設定，不對應任何實際環境。
const Core=(()=>{
  const FE={vlan:110,net:'10.10.110',gw:'10.10.110.254'};      // 前端
  const ST={vlan:120,net:'10.10.120',gw:'10.10.120.254'};      // 儲存
  const BE={net:'10.20'};                                       // 後端兩個平面：10.20.1.x、10.20.2.x
  const SW={fe:['fe-leaf1','fe-leaf2'],be:['be-leaf1','be-leaf2'],asn:[65101,65102]};
  // 四台 DGX 的共同規則：只差一個編號 n（1..4）
  const node=n=>({
    n, name:'DGX-B300-0'+n,
    fe:{ip:FE.net+'.'+(10+n), prefix:24, vlan:FE.vlan, gw:FE.gw, mtu:1500,
        legs:[{slot:2,port:2,ifn:'ens2f1np1',sw:SW.fe[0],swport:'E1/'+n},
              {slot:1,port:2,ifn:'ens1f1np1',sw:SW.fe[1],swport:'E1/'+n}]},
    stor:[{slot:1,port:1,ifn:'ens1f0np0',sw:SW.fe[0],swport:'E1/'+(40+n),ip:ST.net+'.'+(99+2*n)},
          {slot:2,port:1,ifn:'ens2f0np0',sw:SW.fe[1],swport:'E1/'+(40+n),ip:ST.net+'.'+(100+2*n)}],
    storVlan:ST.vlan, storGw:ST.gw, storMtu:9216,
    be:[1,2].map(p=>({plane:p, sw:SW.be[p-1], asn:SW.asn[p-1],
        ports:[0,1,2,3].map(k=>'Eth1/'+(4*(n-1)+k+1)),
        gpu:[1,2,3,4,5,6,7,8].map(k=>{const h=32*(n-1)+2*(k-1);return {k, hostIp:BE.net+'.'+p+'.'+h, swIp:BE.net+'.'+p+'.'+(h+1), last:h, swport:'Eth1/'+(4*(n-1)+Math.floor((k-1)/2)+1)+'/'+((k-1)%2+1)}})}))
  });
  const NODES=[1,2,3,4].map(node);
  // VLAN 規劃（AI POD 部分）
  const VLANS=[
    {id:FE.vlan,name:'AI_FRONTEND',subnet:FE.net+'.0/24',gw:FE.gw+' (Firewall)',use:'前端：外部使用者或其他網段存取 DGX 服務'},
    {id:ST.vlan,name:'AI_STORAGE',subnet:ST.net+'.0/24',gw:ST.gw+' (Firewall)',use:'儲存：DGX 存取 儲存系統；儲存節點的埠也在這裡'},
    {id:901,name:'STOR_INTERNAL',subnet:'N.A.',gw:'叢集內部',use:'儲存叢集內部：儲存節點之間的心跳與資料同步'},
    {id:902,name:'STOR_DISCOVERY',subnet:'N.A.',gw:'叢集內部',use:'儲存叢集內部：叢集內 DHCP 與廣播'},
    {id:10,name:'INFRA_DATA',subnet:'10.10.10.0/24',gw:'10.10.10.254',use:'Infra：網路管理平台（Nexus Dashboard）的資料介面'},
    {id:20,name:'INFRA_MGMT',subnet:'10.10.20.0/24',gw:'10.10.20.254',use:'Infra：OOB 管理＋BMC（DGX 的 BMC 也在這）'}];
  const TRANSIT={vlan:250,subnet:'10.10.250.8/29'};
  // 前端交換器（64 埠 400G）的埠位分區
  const ZONES=[
    {a:1,b:8,c:'fe',t:'前端（給 DGX）'},{a:9,b:16,c:'sp',t:'前端：備用'},{a:17,b:24,c:'ebe',t:'儲存：儲存節點外部'},{a:25,b:32,c:'sp',t:'儲存：備用'},
    {a:33,b:40,c:'ebi',t:'儲存：儲存節點內部'},{a:41,b:44,c:'ds',t:'儲存：DGX Storage'},{a:45,b:60,c:'sp',t:'儲存：備用'},{a:61,b:62,c:'up',t:'Spine 上行＋vPC Peering'},{a:63,b:64,c:'sp',t:'備用'}];
  const zoneOf=p=>ZONES.find(z=>p>=z.a&&p<=z.b);
  // 儲存叢集：8 台儲存節點，每台 8 個儲存 IP（.1–.64），接在 E1/17–24
  const STNODES={count:8,ipsEach:8,ports:[17,18,19,20,21,22,23,24]};
  // 網段使用量（由規劃算出）
  const IPAM={[FE.vlan]:{usable:254,gw:1,assigned:4,reserved:0,free:249},[ST.vlan]:{usable:254,gw:1,assigned:STNODES.count*STNODES.ipsEach+8,reserved:0,free:254-1-(STNODES.count*STNODES.ipsEach+8)}};
  // QoS（依 Cisco AI POD CVD 的典型設定）
  const QOS=[
    {dscp:'24、26',name:'RoCEv2（GPU 之間的資料）',q:'qos-group 3 / CoS 3',treat:'no-drop（PFC）＋ECN-WRED',bw:'90%'},
    {dscp:'48',name:'CNP（壅塞通知）',q:'qos-group 7',treat:'strict priority（最優先送）',bw:'—'},
    {dscp:'其他',name:'一般流量',q:'default',treat:'可丟棄',bw:'10%'}];
  const MTU={sw:9216,host:9000,fe:1500};
  // 子網計算
  const hosts=p=>p>=31?(p===31?2:1):Math.pow(2,32-p)-2;
  const ipToInt=s=>s.split('.').reduce((a,b)=>a*256+(+b),0);
  const intToIp=v=>[24,16,8,0].map(k=>(v>>>k)&255).join('.');
  const netInfo=(ip,p)=>{const v=ipToInt(ip),mask=p===0?0:(~0<<(32-p))>>>0,net=(v&mask)>>>0,bc=(net|(~mask>>>0))>>>0;return {net:intToIp(net),bc:intToIp(bc),first:intToIp(p>=31?net:net+1),last:intToIp(p>=31?bc:bc-1),hosts:hosts(p)}};
  // 封包數：檔案大小 ÷（MTU − 40 bytes 的 IP+TCP 表頭），表頭負擔 = 40/MTU
  const packets=(bytes,mtu)=>Math.ceil(bytes/(mtu-40));
  const overhead=mtu=>40/mtu;
  const bin8=v=>v.toString(2).padStart(8,'0');
  return {FE,ST,BE,SW,TRANSIT,NODES,node,VLANS,ZONES,zoneOf,IPAM,STNODES,QOS,MTU,hosts,netInfo,packets,overhead,bin8,ipToInt,intToIp};
})();
if(typeof module!=='undefined')module.exports=Core;
