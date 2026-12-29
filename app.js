const $=s=>document.querySelector(s), main=$('main')
const cases=[
 ['Công tác','HAN','SGN','Hà Nội','TP. Hồ Chí Minh',[0,0,42,0,2,720,5,0],[5,4,4,4,4,5,5,5,4,4,5,5,4,5]],
 ['Chuyến bay trễ','DAD','HAN','Đà Nẵng','Hà Nội',[1,1,25,1,0,390,85,70],[1,2,3,3,2,2,2,3,3,2,3,3,2,3]],
 ['Du lịch','SGN','PQC','TP. Hồ Chí Minh','Phú Quốc',[0,0,32,1,1,188,15,10],[3,3,4,3,0,4,3,3,4,4,4,3,4,4]]]
const fields=[['Giới tính',['Nữ','Nam']],['Loại khách hàng',['Thân thiết','Vãng lai']],['Tuổi',7,85],['Mục đích',['Công tác','Cá nhân']],['Hạng vé',['Phổ thông','Phổ thông đặc biệt','Thương gia']],['Khoảng cách (dặm)',31,4983],['Khởi hành trễ (phút)',0,1592],['Hạ cánh trễ (phút)',0,1584]]
const labels=['Wi-Fi trên máy bay','Giờ bay thuận tiện','Đặt vé trực tuyến','Vị trí cửa ra máy bay','Đồ ăn và thức uống','Làm thủ tục trực tuyến','Ghế ngồi','Giải trí trên máy bay','Phục vụ của tiếp viên','Khoảng để chân','Xử lý hành lý','Thủ tục tại quầy','Dịch vụ trong chuyến bay','Vệ sinh']
const airports={"BMV":["Buôn Ma Thuột",12.66806,108.12],"CAH":["Cà Mau",9.17556,105.17944],"CXR":["Cam Ranh",11.99806,109.21944],"DAD":["Đà Nẵng",16.04389,108.19944],"DIN":["Điện Biên",21.39722,103.00778],"DLI":["Liên Khương · Đà Lạt",11.75056,108.37361],"HAN":["Nội Bài · Hà Nội",21.22111,105.80722],"HPH":["Cát Bi · Hải Phòng",20.81917,106.72472],"HUI":["Phú Bài · Huế",16.40167,107.70278],"PQC":["Phú Quốc",10.17167,103.99111],"PXU":["Pleiku",14.00444,108.01722],"SGN":["Tân Sơn Nhất · TP.HCM",10.81889,106.65194],"TBB":["Tuy Hòa",13.04944,109.33361],"THD":["Thọ Xuân · Thanh Hóa",19.90167,105.46778],"UIH":["Phù Cát · Quy Nhơn",13.955,109.04222],"VCA":["Cần Thơ",10.08528,105.71194],"VCL":["Chu Lai",15.40611,108.70556],"VCS":["Côn Đảo",8.7325,106.62889],"VDH":["Đồng Hới",17.515,106.59056],"VDO":["Vân Đồn",21.11778,107.41417],"VII":["Vinh",18.736725,105.6708806],"VKG":["Rạch Giá",9.95972,105.13389],"VTG":["Vũng Tàu",10.36667,107.08333]}
function kmBetween(from,to){
 const [,lat1,lon1]=airports[from], [,lat2,lon2]=airports[to],rad=Math.PI/180
 const a=Math.sin((lat2-lat1)*rad/2)**2+Math.cos(lat1*rad)*Math.cos(lat2*rad)*Math.sin((lon2-lon1)*rad/2)**2
 return 12742.0176*Math.asin(Math.sqrt(a))
}
function airportField(i){
 return `<label>${i?'Sân bay đến':'Sân bay đi'}<select id="e${i}" required onchange="extra[${i}]=this.value;syncFlight();edit()"><option value="">Chọn sân bay</option>${Object.entries(airports).map(([code,[name]])=>`<option value="${code}">${code} · ${name}</option>`).join('')}</select></label>`
}
function syncFlight(){
 const [a,b]=extra, input=$('#f5')
 $('#pair').hidden=manual
 $('#mode').textContent=manual?'Chọn sân bay':'Nhập khoảng cách thủ công'
 for(let i=0;i<2;i++){
  const sel=$('#e'+i)
  sel.disabled=manual
  for(const o of sel.options)o.disabled=!!o.value&&o.value===extra[1-i]
 }
 input.readOnly=!manual
 let km=null
 if(!manual){
  if(a&&b&&a!==b)km=kmBetween(a,b)
  x[5]=km===null?null:Math.round(km/1.609344)
  input.value=x[5]??''
  input.placeholder='Tự động tính'
 }else if(x[5]!=null)km=x[5]*1.609344
 $('#km').textContent=km===null?'':'≈ '+Math.round(km).toLocaleString('vi-VN')+' km'
 $('#airhint').textContent=manual?'Nhập từ 31 đến 4.983 dặm cho chuyến bay ngoài danh sách.':'Khoảng cách ước tính theo đường chim bay giữa hai sân bay, có thể khác quãng đường bay thực tế.'
 route()
}
function switchMode(){
 delete raw.f5
 manual=!manual;extra[0]=extra[1]='';x[5]=null;$('#f5').value=''
 $('#e0').value=$('#e1').value=''
 syncFlight();edit()
}
let manual=false
let raw={}, storageError=false
let idx=-1,x,y,threshold,historyList=[],score,extra,draft
function reset(i=-1){
 raw={};manual=false;idx=i;x=i<0?Array(8).fill(null):cases[i][5].slice()
 y=i<0?Array(14).fill(null):cases[i][6].slice()
 extra=i<0?['','','','','']:[cases[i][1],cases[i][2],'','','']
 threshold=50;score=null
}
reset()
const fmt=n=>n.toFixed(1).replace('.',',')+'%'
const other=['Sân bay đi','Sân bay đến','Hãng hàng không','Mã chuyến bay','Ngày bay']
function snapshot(){return {raw:{...raw},manual,idx,x:x.slice(),y:y.slice(),extra:extra.slice(),threshold,score}}
function apply(h){raw={...h.raw};manual=h.manual;idx=h.idx;x=h.x.slice();y=h.y.slice();extra=h.extra.slice();threshold=h.threshold;score=h.score}
const storeKey='skyscope.survey.v1'
function validForm(h){
 return h && Number.isInteger(h.idx)&&h.idx>=-1&&h.idx<cases.length&&
 Array.isArray(h.x)&&h.x.length===8&&h.x.every(v=>v===null||Number.isFinite(v))&&
 Array.isArray(h.y)&&h.y.length===14&&h.y.every(v=>v===null||Number.isInteger(v)&&v>=0&&v<=5)&&
 Array.isArray(h.extra)&&h.extra.length===5&&h.extra.every(v=>typeof v==='string')&&
 h.extra.slice(0,2).every(v=>!v||Object.hasOwn(airports,v))&&Number.isFinite(h.threshold)
}
const historyKey=storeKey+'.history'
let historyLimit=5, historyError=false
function readHistory(list){
 return Array.isArray(list)?list.filter(h=>h&&Number.isFinite(h.score)&&Number.isInteger(h.idx)&&h.idx>=-1&&h.idx<cases.length&&Number.isFinite(h.threshold)):[]
}
function writeHistory(){
 try{
  localStorage.setItem(historyKey,JSON.stringify(historyList))
  historyError=false
 }catch{historyError=true}
 warning()
}
function clearHistory(){
 historyList=[];historyLimit=5;writeHistory();persist();showHistory()
}
window.addEventListener('storage',e=>{
 if(e.key===historyKey&&!historyError){
  historyList=readHistory(JSON.parse(e.newValue||'[]'))
  if($('#history'))showHistory()
 }
})
function warning(){
 const el=$('#storageWarning')
 if(el)el.textContent=historyError?'Không thể cập nhật lịch sử trên thiết bị. Hãy kiểm tra dung lượng và quyền lưu của trình duyệt.':storageError?'Trình duyệt đang chặn lưu dữ liệu. Phiếu có thể mất khi tải lại.':''
}
function persist(){
 try{
  const current=snapshot()
  current.score=null
  const blank=idx===-1&&!manual&&!draft&&!historyError&&!extra.some(Boolean)&&!x.concat(y).some(v=>v!==null)&&!Object.values(raw).some(Boolean)
  if(blank)localStorage.removeItem(storeKey)
  else localStorage.setItem(storeKey,JSON.stringify({current,draft,...historyError?{historyList}:{}}))
  storageError=false
 }catch{storageError=true}
 warning()
}
function recover(){
 try{
  const data=JSON.parse(localStorage.getItem(storeKey)||'null')
  const saved=localStorage.getItem(historyKey)
  historyList=readHistory(saved===null?data?.historyList:JSON.parse(saved))
  if(saved===null&&historyList.length)writeHistory()
  if(!data)return
  if(validForm(data.current)){apply(data.current);score=null}
  draft=validForm(data.draft)?data.draft:null
 }catch{storageError=true}
}
recover()
document.addEventListener('input',e=>{
 if(!e.target.closest('main'))return
 if(/^f[2567]$/.test(e.target.id))raw[e.target.id]=e.target.value
 persist()
})
document.addEventListener('change',e=>{if(e.target.closest('main'))persist()})
function home(){main.innerHTML=$('#home').innerHTML}
function demo(){survey(main)}
function redraw(){survey(main);persist();$('#start').scrollIntoView({block:'start'})}
function sample(i){
 if(idx<0){draft=snapshot();draft.score=null}
 reset(i);redraw()
}
function leave(){if(draft)apply(draft);else reset();draft=null;redraw()}
function clearAll(){reset();draft=null;historyList=[];historyLimit=5;writeHistory();redraw()}
function field(i){
 const [name,a,b]=fields[i]
 return `<label>${name}${Array.isArray(a)?`<select required id="f${i}" onchange="x[${i}]=this.value===''?null:+this.value;edit()"><option value="">Chọn…</option>${a.map((v,j)=>`<option value="${j}" ${x[i]===j?'selected':''}>${v}</option>`).join('')}</select>`:`<input required id="f${i}" type="number" placeholder="${a} – ${b}" value="${x[i]??''}" min="${a}" max="${b}" oninput="x[${i}]=this.validity.valid?this.valueAsNumber:null;edit()">`}</label>`
}
function survey(target){
 target.innerHTML=`<div class="row" id="start"><h2 style="margin:12px 0">${idx<0?'Khảo sát sau chuyến bay':'Dữ liệu mẫu · '+cases[idx][0]}</h2>
 ${idx<0?'':'<button class="mini" onclick="leave()">Quay lại phiếu của bạn</button>'}<button class="mini" onclick="clearAll()">Xóa phiếu và lịch sử</button></div>
 <p>${idx<0?'Chọn hành trình để tự tính khoảng cách, điền thông tin còn lại và đánh giá 14 dịch vụ. Phiếu tự lưu trên trình duyệt này khi bạn nhập. Sau khi dự đoán, phiếu sẽ được làm trống và mỗi kết quả sẽ tự động lưu vào lịch sử. Trên máy dùng chung, hãy xóa phiếu và lịch sử trước khi rời đi.':'Bạn đang dùng phiếu mẫu để trình bày. Phiếu tự nhập của bạn được giữ riêng.'}</p>
 <div role="alert" id="storageWarning"></div><div class="split"><div class="stack">
 <article><h3>Thông tin chuyến bay</h3>
 <div id="airbox"><div class="row"><b>Hành trình</b><button id="mode" class="mini" onclick="switchMode()"></button></div>
 <div class="fields" id="pair">${airportField(0)}${airportField(1)}</div>
 <div class="distance">${field(5)}<b id="km" aria-live="polite"></b></div>
 <p id="airhint" class="muted"></p></div>
 <div class="fields">${[3,4,6,7].map(field).join('')}</div>
 <p class="muted" style="margin:14px 0 0">Nếu chuyến bay đúng giờ hoặc sớm hơn dự kiến, nhập 0 vào ô thời gian trễ tương ứng.</p>
 <details style="margin-top:18px" ${extra.slice(2).some(Boolean)?'open':''}><summary>Thông tin trên vé (không bắt buộc)</summary><p class="muted">Các mục này chỉ giúp nhận diện chuyến bay và không tham gia tính điểm.</p>
 <div class="fields">${other.map((v,i)=>i<2?'':`<label>${v}<input id="e${i}" type="${i===4?'date':'text'}" maxlength="60" oninput="extra[${i}]=this.value;route()"></label>`).join('')}</div></details></article>
 <article><h3>Thông tin hành khách</h3><div class="fields">${[0,1,2].map(field).join('')}</div></article>
 <article><h3>Đánh giá dịch vụ</h3><p>Chọn từ 1 (rất kém) đến 5 (rất tốt). Chọn 0 nếu chưa sử dụng dịch vụ. Mô hình nhận giá trị 0 cho dịch vụ chưa sử dụng. Riêng xử lý hành lý chấm từ 1 đến 5.</p>
 <div class="grid ratings"></div></article>
 <button class="primary" onclick="predict()">Dự đoán mức độ hài lòng</button><div role="alert" id="notice"></div>
 <details class="sample" ${idx>=0?'open':''}><summary>Dữ liệu mẫu dành cho buổi bảo vệ</summary><p class="muted">Chọn một tình huống để điền thử. Bạn có thể quay lại phiếu tự nhập bất cứ lúc nào.</p><div class="flex">${cases.map(([name,a,b],i)=>`<button class="${idx===i?'chosen':''}" onclick="sample(${i})">${a} – ${b} · ${name}</button>`).join('')}</div></details>
 </div><aside id="result"><div class="row"><b>Phiếu khảo sát</b><span class="badge">${idx<0?'Tự nhập':'Dữ liệu mẫu'}</span></div>
 <p class="muted" id="rfState" role="status"></p><p id="route"></p><div id="progress"></div><div class="track progress"><div></div></div>
 <div id="out" aria-live="polite"></div>
 <div id="controls" hidden><label>Ngưỡng phân loại <output>${threshold}%</output><input type="range" min="10" max="90" value="${threshold}" oninput="threshold=+this.value;update()"></label>
 </div>
 <div id="insights"></div><div id="history"></div><details class="note"><summary>Mô hình dự đoán thế nào?</summary><p>SkyScope chuyển 22 giá trị thành dữ liệu đầu vào theo đúng cách đã dùng khi huấn luyện. Mỗi cây trả về tỷ lệ khách hài lòng tại nút lá. Trung bình của 150 cây là xác suất dự đoán.</p>Trên ngưỡng đã chọn, hệ thống xếp vào nhóm hài lòng. Ngưỡng mặc định là 50%. Dữ liệu phiếu được xử lý ngay trên trình duyệt.</details></aside></div>`
 target.querySelectorAll("input,select").forEach(e=>e.autocomplete="off");extra.forEach((v,i)=>$('#e'+i).value=v)
 ratings();syncFlight()
 for(const id of ['f2','f5','f6','f7'])if(typeof raw[id]==='string'&&(id!=='f5'||manual))$('#'+id).value=raw[id]
 update();showHistory();warning()
}
function route(){$('#route').textContent=[extra.slice(0,2).filter(Boolean).join(' – '),...extra.slice(2)].filter(Boolean).join(' · ')}
function ratings(){
 $('.ratings').innerHTML=labels.map((name,i)=>`<div id="r${i}" class="service"><label>${name}</label><div>${[0,1,2,3,4,5].filter(n=>n||i!==10).map(n=>`<button data-level="${n<=3?'low':'high'}" aria-label="${name} ${n} điểm" aria-pressed="${n===y[i]}" class="${n===y[i]?'chosen':''}" onclick="rate(${i},${n},this)">${n}</button>`).join('')}</div></div>`).join('')
}
function rate(i,n,b){y[i]=n;for(const t of b.parentElement.children){t.classList.toggle('chosen',t===b);t.setAttribute('aria-pressed',t===b)}edit()}
function edit(){if(manual)$('#km').textContent=x[5]===null?'':'≈ '+Math.round(x[5]*1.609344).toLocaleString('vi-VN')+' km';score=null;$('#notice').textContent='';$('.missing')?.classList.remove('missing');update();persist()}
let forestBuffer=null, loadingForest=false
async function unpackForest(){
 const bytes=Uint8Array.from(atob(globalThis.skyWeights),ch=>ch.charCodeAt(0))
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
 const buffer=await new Response(stream).arrayBuffer()
 if(buffer.byteLength%16 || skyForest.roots.length!==150)throw Error('model')
 forestBuffer=new DataView(buffer)
 globalThis.skyWeights=null
}
function predictRow(row){
 const m=globalThis.skyForest
 const input=m.numeric.map((c,i)=>Math.fround(((row[c]??m.median[i])-m.center[i])/m.scale[i]))
 m.categorical.forEach((c,i)=>{
  if(!m.levels[i].includes(row[c]))throw Error('Giá trị phân loại không hợp lệ')
  for(const level of m.levels[i])input.push(+(row[c]===level))
 })
 let p=0
 for(const root of m.roots){
  let pos=root*16
  while(true){
   const f=forestBuffer.getInt32(pos,true), v=forestBuffer.getFloat64(pos+8,true)
   if(f<0){p+=v;break}
   pos=input[f]<=v?pos+16:forestBuffer.getInt32(pos+4,true)*16
  }
 }
 return p/m.roots.length
}
function calculate(x,y){
 const row=[['Female','Male'][x[0]],['Loyal Customer','disloyal Customer'][x[1]],x[2],
 ['Business travel','Personal Travel'][x[3]],['Eco','Eco Plus','Business'][x[4]],x[5],...y,x[6],x[7]]
 return predictRow(row)*100
}
function modelStatus(message){
 const el=$('#rfState')
 if(el)el.textContent=message
 document.querySelectorAll('button[onclick="predict()"]').forEach(b=>b.disabled=!forestBuffer)
}
async function loadForest(){
 if(forestBuffer){modelStatus('Random Forest · 150 cây đã sẵn sàng');return}
 modelStatus('Đang tải mô hình Random Forest…')
 if(loadingForest)return
 loadingForest=true
 try{
  if(!globalThis.skyWeights)await new Promise((resolve,reject)=>{
   const script=document.createElement('script');script.onload=resolve;script.onerror=reject
   script.src='./model.js';document.head.append(script)
  })
  await unpackForest()
  modelStatus('Random Forest · 150 cây đã sẵn sàng')
 }catch{
  modelStatus('Không tải được model.js. Kiểm tra tệp và tải lại trang bằng Chrome hoặc Edge mới.')
 }finally{loadingForest=false}
}
let lastPrediction
const advice=[
 'Kiểm tra vùng mất sóng và hướng dẫn kết nối ngay tại ghế.',
 'Gửi thông báo đổi giờ sớm và đề xuất khung giờ thay thế.',
 'Rút gọn bước đặt vé và hiển thị tổng chi phí trước khi thanh toán.',
 'Bổ sung biển chỉ đường và báo đổi cửa qua điện thoại.',
 'Cho khách chọn suất ăn trước và kiểm tra nhiệt độ khi phục vụ.',
 'Đơn giản hóa việc xác nhận thông tin và tải thẻ lên máy bay.',
 'Kiểm tra đệm, tựa đầu và độ ngả trước mỗi chuyến.',
 'Kiểm tra màn hình, tai nghe và bổ sung nội dung tiếng Việt.',
 'Chủ động hỏi nhu cầu và phản hồi nhanh khi khách gọi.',
 'Công bố khoảng cách ghế và gợi ý ghế rộng khi đặt vé.',
 'Thông báo băng chuyền, thời gian chờ và nơi báo thất lạc.',
 'Mở thêm quầy vào giờ cao điểm và hướng dẫn khách xếp hàng.',
 'Bố trí các lượt phục vụ nước và hỗ trợ khách trong suốt chuyến bay.',
 'Kiểm tra bàn ăn, túi ghế và nhà vệ sinh trước khi đón khách.'
]
// Re-run the same forest with one service at a time changed.
function collectInsights(h){
 h.ratings=y.slice()
 h.route=manual?x[5]+' dặm':extra.slice(0,2).join(' – ')
 h.effects=y.flatMap((v,i)=>{
  if(!v)return []
  const alt=y.slice();alt[i]=v<=3?4:3
  const delta=h.score-calculate(x,alt)
  return Math.abs(delta)>=.05?[{i,delta}]:[]
 }).sort((a,b)=>Math.abs(b.delta)-Math.abs(a.delta)).slice(0,3)
 return h
}
function reportData(h){
 const title=h.score>h.threshold?'Hài lòng':'Trung lập hoặc không hài lòng'
 const model=h.model==='rf150'?'Random Forest · 150 cây':'Mô phỏng cũ'
 const meta=[h.idx>=0?'Mẫu':'Tự nhập',h.route,stamp(h)].filter(Boolean).join('   ·   ')
 const effects=(h.effects||[]).map(({i,delta})=>[labels[i]+' ('+h.ratings[i]+'/5)',(delta>0?'+':'−')+Math.abs(delta).toFixed(1).replace('.',',')+' điểm %'])
 const tips=(h.ratings||[]).map((v,i)=>({v,i})).filter(t=>t.v>=1&&t.v<=3).sort((a,b)=>a.v-b.v).slice(0,3).map(({i,v})=>labels[i]+' ('+v+'/5) — '+advice[i])
 if(!tips.length&&h.ratings)tips.push('Không có dịch vụ đã sử dụng nào dưới 4 điểm. Hãy duy trì chất lượng và tiếp tục thu thập phản hồi.')
 const note=!h.ratings?'Phiếu cũ chỉ lưu kết quả. Hãy dự đoán lại để xem phân tích dịch vụ.':!effects.length?'Không có chênh lệch đáng kể khi thử lần lượt từng dịch vụ đã dùng ở mức đối chiếu (4 nếu chấm 1–3, 3 nếu chấm 4–5).':'Mỗi lần chỉ đổi một điểm dịch vụ (1–3 thành 4, 4–5 thành 3). Dấu + hoặc − cho biết xác suất gốc cao hay thấp hơn khi đổi. So sánh này không chứng minh quan hệ nhân quả.'
 return {title,model,meta,effects,tips,note}
}
function insights(h){
 const {effects,tips,note,meta}=reportData(h)
 const el=document.createElement('section')
 el.className='analysisRF'
 el.innerHTML='<button class="primary" style="width:100%">Tải kết quả PDF</button><p class="muted"></p><h3>Vì sao có kết quả này?</h3><p>'+note+'</p>'
 el.querySelector('p').textContent=meta
 el.querySelector('button').onclick=()=>downloadReport(h)
 for(const [name,d] of effects){
  const line=document.createElement('div')
  line.className='row'
  line.style.cssText='padding:9px 0;border-bottom:1px solid #dae4ef;gap:8px'
  line.innerHTML='<span></span><b style="white-space:nowrap;color:'+(d.startsWith('+')?'#087569':'#b23732')+'"></b>'
  line.firstChild.textContent=name;line.lastChild.textContent=d;el.append(line)
 }
 if(tips.length){
  el.insertAdjacentHTML('beforeend','<h3 style="margin-top:20px">Gợi ý cho hãng bay</h3>')
  tips.forEach(t=>{const p=document.createElement('p');p.className='note';p.textContent=t;el.append(p)})
 }
 return el
}
// Render locally so Vietnamese text works offline without external font downloads.
function downloadReport(h){
 const {title,model,meta,effects,tips,note}=reportData(h)
 const canvas=document.createElement('canvas');canvas.width=1600;canvas.height=2264
 const c=canvas.getContext('2d');c.scale(2,2)
 const navy='#102947',blue='#225bad',teal='#077469'
 function rect(x,y,w,r,color){c.fillStyle=color;c.fillRect(x,y,w,r)}
 function line(s,x,y,size=16,color=navy,bold=false,width=696){
  c.fillStyle=color;c.font=(bold?'bold ':'')+size+'px Arial, sans-serif';c.fillText(s,x,y,width)
 }
 let top=335
 function paragraph(s){
  c.font='16px Arial, sans-serif';let row=''
  for(const word of s.split(' ')){
   if(c.measureText(row+word).width>686){line(row,52,top);top+=22;row=''}
   row+=word+' '
  }
  line(row,52,top);top+=30
 }
 rect(0,0,800,1132,'white');rect(0,0,800,116,navy)
 line('SkyScope',52,50,30,'white',true);line('ICTU    /    NHÓM 3',600,48,15,'#adcfff',true)
 line('PHIẾU ĐÁNH GIÁ CHUYẾN BAY',52,88,16,'#b8ddff',true)
 line(meta,52,150);rect(52,172,696,90,'#edf5ff')
 line(fmt(h.score),68,225,36,blue,true);line(title,252,209,21,navy,true)
 line(model+'   ·   Ngưỡng '+h.threshold+'%',252,239,15)
 line('Giải thích kết quả',52,305,21,blue,true);paragraph(note)
 for(const [name,d] of effects){line(name,52,top,16,navy,true);line(d,586,top,16,d.startsWith('+')?teal:'#b23732',true);top+=27}
 if(h.ratings){
  top+=17;line('Gợi ý cho hãng bay',52,top,21,blue,true);top+=30;tips.forEach(paragraph)
  top+=16;line('Điểm dịch vụ',52,top,21,blue,true);top+=30
  h.ratings.forEach((v,i)=>{
   const x=52+355*Math.floor(i/7), y=top+i%7*32
   if(i%7%2===0)rect(x,y-20,340,30,'#f1f6fb')
   line(labels[i],x+7,y,15,navy,false,262);line(v?v+'/5':'—',x+288,y,15,!v?navy:v<4?'#b23732':teal,true)
  })
  line('Dấu — chỉ dịch vụ chưa sử dụng. Gợi ý ưu tiên tối đa ba điểm thấp nhất từ 1 đến 3.',52,top+232,14)
 }
 rect(52,1056,696,1,'#c6d6e8');line('SkyScope    /    Kết quả dự đoán mang tính tham khảo.',52,1090,15,navy);line('01 / 01',690,1090,14)
 const jpg=Uint8Array.from(atob(canvas.toDataURL('image/jpeg',.94).split(',')[1]),s=>s.charCodeAt(0))
 const parts=[],offsets=[0];let len=0
 function add(v){parts.push(v);len+=v.length}
 function obj(n,s){offsets[n]=len;add(n+' 0 obj\n'+s+'\nendobj\n')}
 add('%PDF-1.4\n')
 obj(1,'<< /Type /Catalog /Pages 2 0 R >>')
 obj(2,'<< /Type /Pages /Kids [3 0 R] /Count 1 >>')
 obj(3,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im 5 0 R >> >> /Contents 4 0 R >>')
 const draw='q 595 0 0 842 0 0 cm /Im Do Q\n'
 obj(4,'<< /Length '+draw.length+' >>\nstream\n'+draw+'endstream')
 offsets[5]=len;add('5 0 obj\n<< /Type /XObject /Subtype /Image /Width 1600 /Height 2264 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.length+' >>\nstream\n');add(jpg);add('\nendstream\nendobj\n')
 const start=len
 add('xref\n0 6\n0000000000 65535 f \n'+offsets.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(parts,{type:'application/pdf'}));a.download='SkyScope-'+(Number(h.time)||Date.now())+'.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}

function predict(){
 if(!forestBuffer){loadForest();return}
 if(!manual&&(!extra[0]||!extra[1])){
 const sel=$(extra[0]?'#e1':'#e0')
 sel.scrollIntoView({block:'center'});sel.focus();sel.reportValidity()
 $('#notice').textContent='Chọn cả hai sân bay hoặc chuyển sang nhập khoảng cách thủ công.'
 return
 }
 const i=[3,4,5,6,7,0,1,2].find(i=>x[i]===null),j=y.indexOf(null)
 if(i!==undefined||j!==-1){
  const f=i!==undefined?$('#f'+i):$('#r'+j+' button')
  f.scrollIntoView({block:'center'});f.focus({preventScroll:true})
  if(i!==undefined)f.reportValidity()
  else $('#r'+j).classList.add('missing')
  $('#notice').textContent='Vui lòng hoàn thành mục '+(i!==undefined?fields[i][0]:labels[j])+'.'
  return
 }
 const result={model:"rf150",score:calculate(x,y),idx,threshold,time:Date.now()}
 if(!historyError){
  try{
   const latest=localStorage.getItem(historyKey)
   if(latest!==null)historyList=readHistory(JSON.parse(latest))
  }catch{historyError=true}
 }
 lastPrediction=collectInsights(result)
 const oldIndex=idx
 reset()
 if(oldIndex>=0)idx=oldIndex
 historyList.unshift(result)
 historyLimit=5;writeHistory()
 score=result.score;threshold=result.threshold
 persist();survey(main);$('#result').scrollTop=0;$('#result').scrollIntoView({block:'nearest',behavior:'smooth'})
}
function update(){
 $('#insights').replaceChildren()
 if(score!==null&&lastPrediction)$('#insights').append(insights({...lastPrediction,threshold}))
 const count=x.concat(y).filter(v=>v!==null).length
 $('#progress').textContent='Đã hoàn thành '+count+' / 22 mục'
 $('.progress div').style.width=100*count/22+'%'
 $('#controls').hidden=score===null
 $('output').textContent=threshold+'%'
 if(score===null){
 $('#out').innerHTML='<p>'+(count===22?'Đã đủ thông tin. Nhấn nút dự đoán để xem kết quả.':'Hoàn thành phiếu để dự đoán xác suất hài lòng.')+'</p><button class="primary" style="width:100%" onclick="predict()">'+(count===22?'Dự đoán mức độ hài lòng':'Đến mục còn thiếu')+'</button>';loadForest();return}
 loadForest();let good=score>threshold,color=good?'#117669':'#bb531f'
 $('#out').innerHTML=`<p class="note">Đã dự đoán xong. Phiếu vừa gửi đã được làm trống.</p><div class="ring" style="background:conic-gradient(${color} ${score}%,#ecf1f7 0)"><b>${fmt(score)}</b></div><center class="muted">Xác suất hài lòng · Random Forest</center><h3 style="text-align:center;color:${color};margin:12px 0 22px">${good?'Hài lòng':'Trung lập hoặc không hài lòng'}</h3>`
}
function stamp(h){
 return Number.isFinite(h.time)&&Math.abs(h.time)<8.64e15?new Date(h.time).toLocaleString('vi-VN'):''
}
function showHistory(){
 const [latest,previous]=historyList
 const box=$('#history')
 if(!latest){box.innerHTML='';return}
 const diff=previous?Math.round(10*(latest.score-previous.score))/10:0
 const comparison=previous&&latest.model!==previous.model?'<b>Hai phương pháp khác nhau</b><br>Điểm mô phỏng cũ được giữ lại. Hãy dự đoán thêm một lần để so sánh hai kết quả Random Forest.':previous?`<b>So sánh 2 lần gần nhất</b><br>Lần trước ${fmt(previous.score)} · Mới nhất ${fmt(latest.score)}<br><b>${diff===0?'Không thay đổi':(diff>0?'Tăng ':'Giảm ')+Math.abs(diff).toFixed(1).replace('.',',')+' điểm'}</b>`:'Dự đoán thêm một lần để so sánh hai kết quả gần nhất.'
 box.innerHTML=`<div class="note">${comparison}</div><div class="row"><b>Lịch sử dự đoán (${historyList.length})</b><button class="mini" onclick="clearHistory()">Xóa lịch sử</button></div>`+
 historyList.slice(0,historyLimit).map((h,i)=>`<div class="row muted" style="padding:12px 0;border-bottom:1px solid #dae4ef"><div><b>Lần ${historyList.length-i} · ${fmt(h.score)}</b> · ${h.model==='rf150'?'RF':'Mô phỏng cũ'}<br>${h.idx<0?'Tự nhập':'Mẫu '+cases[h.idx][1]+' – '+cases[h.idx][2]}<br>${stamp(h)}</div><button class="mini" onclick="restore(${i})">Xem lại</button></div>`).join('')+
 (historyList.length>historyLimit?`<button class="mini" style="margin-top:10px" onclick="historyLimit+=10;showHistory()">Xem thêm (${historyList.length-historyLimit} kết quả còn lại)</button>`:'')
}
function restore(i){
 const h=historyList[i]
 const box=document.createElement('dialog')
 box.style.cssText='border:1px solid #dae4ef;border-radius:16px;padding:24px;color:#102947;width:min(92%,550px)'
 box.innerHTML=`<h3>Kết quả lần ${historyList.length-i}</h3><p>${h.model==='rf150'?'Random Forest':'Mô phỏng cũ'} · ${stamp(h)}</p><b>${fmt(h.score)} · ${h.score>h.threshold?'Hài lòng':'Trung lập hoặc không hài lòng'}</b><p>Ngưỡng phân loại ${h.threshold}%</p><button>Đóng</button>`
 document.body.append(box);box.querySelector('button').onclick=()=>box.close()
 box.style.maxHeight='85vh';box.style.overflow='auto';box.append(insights(h))
 box.onclose=()=>box.remove();box.showModal()
}
function bars(data){return data.map(([n,v])=>`<div class="row"><span>${n}</span><b>${v.toFixed(2).replace('.',',')}%</b></div><div class="track"><div style="width:${v}%"></div></div>`).join('')}
function stats(){
 main.innerHTML=`<h1>Thống kê và phân tích</h1><p>Số liệu thực nghiệm từ báo cáo tuần 6 của nhóm 3, đối chiếu với lần huấn luyện lại trên bộ Airline Passenger Satisfaction.</p><div class="grid stats">
 <article><h3>So sánh mô hình</h3><p>Trung bình 5 lần kiểm định chéo trên 103.904 mẫu huấn luyện.</p><div class="flex" style="margin-bottom:20px"><button onclick="chart(0)">F1-score</button><button onclick="chart(1)">Độ chính xác</button></div><div id="chart"></div></article>
 <article><h3>Random Forest trên tập kiểm tra</h3><p>25.976 mẫu độc lập · 150 cây quyết định</p>${bars([['Độ chính xác',96.29],['Precision',97.15],['Recall',94.32],['F1-score',95.71],['ROC-AUC',99.41]])}</article>
 <article><h3>Ma trận nhầm lẫn</h3><table><tr><th>Thực tế</th><th>Dự đoán 0</th><th>Dự đoán 1</th></tr><tr><td>Lớp 0</td><td style="background:#def5ec">14.258</td><td>315</td></tr><tr><td>Lớp 1</td><td>648</td><td style="background:#def5ec">10.755</td></tr></table><p>0 là trung lập hoặc không hài lòng. 1 là hài lòng.</p><b>963 dự đoán sai trên 25.976 mẫu (3,71%).</b></article>
 <article><h3>Ba đặc trưng quan trọng nhất</h3><p>Mức giảm hiệu quả trung bình khi xáo trộn từng đặc trưng (Permutation Importance).</p>${[['Mục đích chuyến đi','0,200608'],['Wi-Fi trên máy bay','0,141822'],['Loại khách hàng','0,092902']].map(([n,v])=>`<p class="row">${n}<b>${v}</b></p>`).join('')}<div class="note">Các giá trị này phản ánh mức độ mô hình phụ thuộc vào từng đặc trưng trên tập dữ liệu, không chứng minh quan hệ nhân quả.</div></article></div>`;chart(0)
}
function chart(i){document.querySelectorAll('.flex button').forEach((b,j)=>b.classList.toggle('chosen',i===j));$('#chart').innerHTML=bars(['Random Forest','Decision Tree','Logistic Regression','Dummy'].map((n,j)=>[n,[[95.59,94.21,85.3,0],[96.24,95.08,87.52,56.67]][i][j]]))}
function about(){main.innerHTML=`<h1>Giới thiệu SkyScope</h1><div class="stack"><article><small>ICTU · K22 CNTT · 2026–2027</small><h2>Thành viên nhóm 3</h2><div class="grid stats"><div class="note"><small>01 / THÀNH VIÊN</small><h3>Đàm Long Nhật</h3></div><div class="note"><small>02 / THÀNH VIÊN</small><h3>Nguyễn Quang Nghĩa</h3></div></div><p>Hai thành viên cùng khảo sát dữ liệu, xây dựng quy trình tiền xử lý, huấn luyện và so sánh các mô hình dự đoán.</p><b>Giảng viên hướng dẫn · TS. Nguyễn Tuấn Anh</b></article><article><small>ICTU · Nhóm 3 · Học máy</small><h2>Dự đoán mức độ hài lòng của hành khách hàng không</h2><p>Nhóm sử dụng bộ Airline Passenger Satisfaction trên Kaggle. Mỗi phiếu ghi nhận một chuyến bay của một hành khách, gồm 3 thông tin cá nhân, 5 thông tin hành trình và 14 đánh giá dịch vụ.</p><p>Tọa độ tham khảo từ <a style="text-decoration:underline" href="https://en.wikipedia.org/wiki/List_of_airports_in_Vietnam" target="_blank" rel="noopener">danh sách sân bay Việt Nam</a>. Việc chọn một cặp sân bay chỉ để ước tính khoảng cách, không xác nhận có chuyến bay thẳng.</p><p>Hai nhãn cần phân biệt là hài lòng và trung lập hoặc không hài lòng. Điểm 0 trong đánh giá dịch vụ có nghĩa là chưa dùng hoặc không áp dụng.</p></article><div class="grid stats"><article><h3>Thực nghiệm của nhóm</h3><p>Nhóm bỏ các cột định danh, điền khuyết bằng trung vị và chuẩn hóa 18 cột số với RobustScaler. Bốn cột phân loại được điền bằng giá trị phổ biến nhất rồi mã hóa One-Hot.</p><p>Random Forest đạt F1 trung bình cao nhất khi kiểm định chéo. Nhóm đánh giá mô hình đã chọn trên 25.976 phiếu riêng biệt.</p><a class="btn" href="#stats">Xem số liệu</a></article><article><h3>Mô hình trên website</h3><p>Nhóm huấn luyện lại Random Forest bằng Python và scikit-learn trên 103.904 dòng từ <a style="text-decoration:underline" href="https://www.kaggle.com/datasets/teejmahal20/airline-passenger-satisfaction">Kaggle · TJ Klein</a>. Website nạp 150 cây từ model.js và chạy trực tiếp bằng JavaScript. Các chuyến bay mẫu là dữ liệu giả định.</p><p>Phiếu đang nhập và toàn bộ lịch sử dự đoán được giữ trên trình duyệt này. Nút Xóa phiếu và lịch sử sẽ xóa dữ liệu đó.</p><a class="btn primary" href="#demo">Điền phiếu khảo sát</a></article></div></div>`}
function render(){let pages={home,demo,stats,about},id=location.hash.slice(1);if(!Object.hasOwn(pages,id))id='home';document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+id));pages[id]();scrollTo(0,0)}
onhashchange=render;render()
