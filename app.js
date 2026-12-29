const $=id=>document.getElementById(id),one=document.body.dataset.mode==='one',input=$('input'),palette=['#3956ee','#29af95','#9866eb','#f39a35','#ef6973','#a0aeca'];
const icons={help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M9 9a3 3 0 1 1 4 3l-1 1v1M12 17v.3',sample:'M9 4H5v17h14V4h-4M9 2h6v4H9zM9 11h6m-6 5h4',sort:'M3 5h18L14 13v6l-4 2v-8z',upload:'M12 16V3m-5 5 5-5 5 5M4 15v6h16v-6',download:'M12 3v13m-5-5 5 5 5-5M4 15v6h16v-6',bin:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',lock:'M6 10h12v11H6zM8 10V7a4 4 0 0 1 8 0v3M12 14v3'};
document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[el.dataset.i]+'"/></svg>');
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const dot=i=>'<span class="dot" style="background:'+palette[i]+'"></span>';
const opts=id=>groups.map((g,i)=>'<option value="'+i+'" '+(id===i?'selected':'')+'>'+g+'</option>').join('');
const rows=()=>input.value.split(/\r\n|\r|\n/).map(x=>x.trim()).filter(Boolean);
let result=[],last=null,cycle=0;
function idle(){
 $('size').textContent=one?input.value.length+' / 500 ký tự':rows().length+' / 100 dòng';
 $('warn').textContent='';
 if(last===input.value&&result.length){paint();return}
 $('stats').innerHTML='<div class="empty">'+(rows().length?'Nội dung đã thay đổi. '+(one?'Chọn Nhận diện chủ đề để xem kết quả.':'Chọn Phân loại góp ý để cập nhật kết quả.'):'Nhập góp ý hoặc chọn Dùng mẫu để bắt đầu.')+'</div>';
 if(!one){$('details').hidden=true;$('csv').disabled=true}
}
function run(e){
 if(e)e.preventDefault();
 const ls=rows(); let err='';
 if(!ls.length)err='Vui lòng nhập ít nhất một góp ý.';
 else if(one&&ls.length!==1)err='Hãy nhập một góp ý trên một dòng.';
 else if(ls.length>100)err='Danh sách vượt 100 dòng. Hãy chia thành các lượt nhỏ hơn.';
 else if(ls.some(x=>x.length>500))err='Góp ý thứ '+(ls.findIndex(x=>x.length>500)+1)+' vượt 500 ký tự. Hãy rút ngắn câu này.';
 if(err){idle();$('warn').textContent=err;input.focus();return}
 if(last!==input.value&&result.some(x=>x.id!==x.orig)&&!confirm('Phân loại danh sách mới sẽ thay các nhãn bạn đã sửa. Tiếp tục?')){input.value=last;idle();return}
 if(last!==input.value)result=ls.map(predict);
 last=input.value;idle()
}
function paint(){
 let out=$('stats'),n=result.length;
 if(one){
  let d=result[0],review=d.id===5;
  out.innerHTML='<div class="answer">'+dot(d.id)+groups[d.id]+'</div><p class="quote">“'+esc(d.text)+'”</p><div class="callout">'+(review?'Chưa đủ căn cứ để gán một chủ đề. Hãy bổ sung một chi tiết cụ thể như thiết bị, học liệu hoặc thời gian.':'Tín hiệu sau khi bỏ dấu <b>'+esc(d.hits.join(' · '))+'</b><br>Chênh lệch với nhóm kế tiếp <b>'+d.gap.toFixed(2).replace('.',',')+'</b> điểm log.')+'</div><p class="desc">Gợi ý từ mô hình Naive Bayes. Hãy kiểm tra lại ngữ cảnh.</p>';return
 }
 $('csv').disabled=false;$('details').hidden=false;
 const counts=groups.map((_,i)=>result.filter(t=>t.id===i).length);
 let bars='',sum=0,legend='';
 counts.forEach((v,i)=>{
 const pct=v*100/n;
 if(v)bars+='<circle cx="60" cy="60" r="49" stroke="'+palette[i]+'" stroke-width="15" fill="none" pathLength="100" stroke-dasharray="'+Math.max(.15,pct-(pct===100?0:.65))+' 100" stroke-dashoffset="'+(-sum)+'"/>';
 sum+=pct;
 legend+='<button data-filter="'+i+'" aria-label="Lọc '+groups[i]+', '+v+' câu">'+dot(i)+groups[i]+'<b>'+v+'</b><small>'+(+pct.toFixed(1)).toString().replace('.',',')+'%</small></button>';
 });
 const top=Math.max(...counts.slice(0,5)),names=groups.slice(0,5).filter((_,i)=>counts[i]===top).join(', ');
 const msg=(top?'<b>'+names+'</b> '+(names.includes(',')?'cùng dẫn đầu với ':'có nhiều góp ý nhất với ')+top+'/'+n+' câu. ':'')+(counts[5]?'<button class="flat" data-filter="5">Duyệt '+counts[5]+' câu còn lại</button>':'Tất cả các câu đã có chủ đề.');
 out.innerHTML='<div class="chart"><div class="donut"><svg viewBox="0 0 120 120" aria-hidden="true">'+bars+'</svg><div><strong>'+n+'</strong>góp ý</div></div><div class="legend">'+legend+'</div></div><div class="callout">'+msg+'</div>';
 $('filter').innerHTML='<option value="-1">Tất cả ('+n+')</option>'+opts(-1);list();
}
function list(){
 const id=+$('filter').value;let count=0,html='';
 result.forEach((x,i)=>{
  if(id>=0&&id!==x.id)return;count++;
  const hint=x.orig!==x.id?'Đã sửa · Ban đầu là '+groups[x.orig]:x.id===5?'Chưa đủ tín hiệu phân biệt':'Tín hiệu · '+x.hits.join(' · ');
  html+='<div class="item"><span class="idx">'+String(i+1).padStart(2,'0')+'</span><div>'+esc(x.text)+'<br><small>'+esc(hint)+'</small></div><label>'+dot(x.id)+'<select data-index="'+i+'" aria-label="Chủ đề câu '+(i+1)+'">'+opts(x.id)+'</select></label></div>'
 });
 $('items').innerHTML=html||'<p class="empty">Không có câu nào trong nhóm này.</p>';$('count').textContent=count;
}
$('form').onsubmit=run;input.oninput=idle;$('clear').onclick=()=>{input.value='';idle();input.focus()};
$('info').onclick=()=>$('help').showModal();$('close').onclick=()=>$('help').close();
$('sample').onclick=()=>{if(!one&&result.some(x=>x.id!==x.orig)){if(!confirm("Đặt lại dữ liệu mẫu và bỏ các nhãn đã sửa?"))return;last=null;result=[]}input.value=one?demo[[4,2,3,0,11,1][cycle++%6]]:demo.join('\n');input.scrollTop=0;run()};
if(!one){
 $('filter').onchange=list;
 $('items').onchange=e=>{const index=Number(e.target.dataset.index),prev=$('filter').value;result[index].id=+e.target.value;paint();if(prev!=='-1'&&result.some(o=>o.id===+prev)){$('filter').value=prev;list()}const s=document.querySelector('[data-index="'+index+'"]')||$('filter');s.focus({preventScroll:true})};
 $('stats').onclick=e=>{const b=e.target.closest('[data-filter]');if(!b)return;$('filter').value=b.dataset.filter;list();$('details').scrollIntoView({block:'start'});$('filter').focus({preventScroll:true})};
 $('load').onclick=()=>$('upload').click();
 $('upload').onchange=async e=>{const f=e.target.files[0];if(!f)return;e.target.value='';
 try{if(!/\.txt$/i.test(f.name)||f.size>250000)throw Error('Chọn tệp TXT dưới 250 KB.');const data=new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer());input.value=data;idle();run()}catch(err){$('warn').textContent=err.message.includes('TXT')?err.message:'Không đọc được tệp. Vui lòng dùng TXT mã hóa UTF-8.'}};
 $('csv').onclick=()=>{
 const quote=v=>'"'+String(v).replace(/^[=+\-@]/,x=>"'"+x).replaceAll('"','""')+'"';
 let lines=[['STT','Góp ý đã che liên hệ','Nhãn máy','Nhãn cuối','Đã sửa','Tín hiệu'],...result.map((o,i)=>[i+1,o.text,groups[o.orig],groups[o.id],o.id===o.orig?'Không':'Có',o.hits.join(' | ')])];
 let blob=new Blob(['\ufeff'+lines.map(r=>r.map(quote).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}),a=document.createElement('a');
 a.href=URL.createObjectURL(blob);a.download='GomY_'+result.length+'_gop_y.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 };
}
$('sample').click();
