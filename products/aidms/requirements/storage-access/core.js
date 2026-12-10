// core.js — Pod 到儲存的路徑：數字與規則的單一來源（瀏覽器與 node 共用）
const Core=(()=>{
  const ipToInt=s=>s.split('.').reduce((a,b)=>a*256+(+b),0);
  const intToIp=n=>[24,16,8,0].map(k=>Math.floor(n/2**k)%256).join('.');
  const inCidr=(ip,cidr)=>{const [n,p]=cidr.split('/');const size=2**(32-(+p));const base=Math.floor(ipToInt(n)/size)*size;const x=ipToInt(ip);return x>=base&&x<base+size};
  // 示範配置：沿用「DGX B300 的三套網路」筆記的第 1 台
  const NODE={fe:{dev:'bond0',label:'前端 bond0',ip:'10.10.110.11',cidr:'10.10.110.0/24',gw:'10.10.110.254'},
              st:{dev:'ens1f0np0',label:'儲存埠（BF3 P1）',ip:'10.10.120.101',cidr:'10.10.120.0/24'},
              pod:{ip:'10.244.3.17',cidr:'10.244.0.0/16'},pod2:{ip:'10.10.120.201'}};
  const DEST={vip:{ip:'10.10.120.1',t:'儲存的 NFS 位址（同在儲存網段）'},obj:{ip:'10.10.130.20',t:'另一個網段的物件儲存'},web:{ip:'203.0.113.9',t:'外部網站'}};
  const ROUTES=[{dst:NODE.st.cidr,dev:'st',note:'直連：儲存網段'},{dst:NODE.fe.cidr,dev:'fe',note:'直連：前端網段'},{dst:NODE.pod.cidr,dev:'cni',note:'叢集內的 Pod 網路'},{dst:'0.0.0.0/0',dev:'fe',via:NODE.fe.gw,note:'預設路由：其他全部'}];
  const STATIC={dst:'10.10.130.0/24',dev:'st',via:'10.10.120.254',note:'靜態路由：物件儲存網段改走儲存埠'};
  // 最長前綴比對
  const lookup=(ip,extra=[])=>{let best=null;[...ROUTES,...extra].forEach(r=>{if(inCidr(ip,r.dst)){const p=+r.dst.split('/')[1];if(!best||p>best.p)best={...r,p}}});return best};
  const EXPORT={allow:[NODE.st.cidr]};
  // 路徑模擬：opener 誰開連線（host＝主機 kernel；pod＝Pod 內程式）、dest、nat（CNI 對外改來源位址）、nic2（Pod 有儲存網段第二網卡）、sroute（加靜態路由）
  const path=({opener='host',dest='vip',nat=true,nic2=false,sroute=false})=>{
    const ip=DEST[dest].ip,extra=sroute?[STATIC]:[];let egress,src,via=[];
    if(opener==='pod'&&nic2&&inCidr(ip,NODE.st.cidr)){egress='st';src=NODE.pod2.ip;via=['Pod 的第二網卡','儲存埠']}
    else{const r=lookup(ip,extra);egress=r.dev;
      if(opener==='host'){src=NODE[egress].ip;via=['主機 kernel','主機路由表',NODE[egress].label]}
      else{src=nat?NODE[egress].ip:NODE.pod.ip;via=['Pod 的網卡','主機路由表',nat?'改來源位址':'不改來源位址',NODE[egress].label]}}
    const allowed=EXPORT.allow.some(c=>inCidr(src,c));const reply=opener==='host'||nat||nic2;
    return {ip,egress,src,via,allowed,reply,ok:allowed&&reply&&dest!=='web',route:lookup(ip,extra)};
  };
  // 權限第二關：檔案層。檔案擁有者 uid／gid 與權限位元；Pod 的 runAsUser 與群組
  const FILE={uid:2001,gid:3000,mode:'750'};
  const perm=({uid=2001,gid=3000,squash=true})=>{const sq=uid===0&&squash,eu=sq?65534:uid;if(sq)gid=65534;const m=FILE.mode.split('').map(Number);
    const cls=eu===0?'root':eu===FILE.uid?'owner':gid===FILE.gid?'group':'other';const bits=cls==='root'?7:cls==='owner'?m[0]:cls==='group'?m[1]:m[2];
    return {eu,cls,read:!!(bits&4),write:!!(bits&2)}};
  // 三種傳輸：資料經過的站（示意）
  const TRANS={tcp:{t:'NFS over TCP',st:['儲存系統','網卡','主機 kernel：TCP／IP','主機記憶體','應用程式緩衝區','GPU 記憶體'],cpu:[2,3,4]},
               rdma:{t:'NFS over RDMA',st:['儲存系統','網卡（RDMA）','主機記憶體','應用程式緩衝區','GPU 記憶體'],cpu:[3]},
               gds:{t:'GPUDirect Storage',st:['儲存系統','網卡（RDMA）','GPU 記憶體'],cpu:[]}};
  // 各種用途要備齊什麼
  const NEEDS=[
   {k:'hostpath',t:'主機先掛，Pod 用 hostPath（TCP）',ofed:false,srdma:false,nvfs:false,nic2:false,rdev:false},
   {k:'csi',t:'CSI／PVC 掛 NFS（TCP）',ofed:false,srdma:false,nvfs:false,nic2:false,rdev:false},
   {k:'csirdma',t:'CSI／PVC 以 NFS over RDMA 掛載',ofed:true,srdma:true,nvfs:false,nic2:false,rdev:false},
   {k:'gds',t:'GPUDirect Storage（NFS over RDMA）',ofed:true,srdma:true,nvfs:true,nic2:false,rdev:'p'},
   {k:'s3',t:'Pod 內的 S3 用戶端（TCP）',ofed:false,srdma:false,nvfs:false,nic2:false,rdev:false},
   {k:'podip',t:'Pod 以自己的位址出現在儲存網段',ofed:false,srdma:false,nvfs:false,nic2:true,rdev:false},
   {k:'nccl',t:'多節點訓練：Pod 之間走 RoCE',ofed:true,srdma:false,nvfs:false,nic2:true,rdev:true}];
  const needsNO=n=>n.nic2===true||n.rdev===true;
  return {ipToInt,intToIp,inCidr,NODE,DEST,ROUTES,STATIC,lookup,EXPORT,path,FILE,perm,TRANS,NEEDS,needsNO};
})();
if(typeof module!=='undefined')module.exports=Core;
