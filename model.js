// Model 1.0: a tiny Vietnamese multinomial Naive Bayes, trained entirely in memory.
const groups=['Học liệu','Lịch học','Bài giảng','Đánh giá','Phòng học','Cần duyệt'];
const samples=[
['Gửi slide bài giảng lên lớp','File bài đọc bị hỏng','Chia sẻ tài liệu tham khảo','Cho tải giáo trình bản mềm','Link tài liệu bị khóa','Cập nhật đường dẫn sách','Xin file PDF chương mới','Cần thêm sách ở thư viện','Đăng tài liệu lên hệ thống','Tệp slide bị lỗi font','Gửi giáo trình môn học','Tải video bài học về máy','Xin cấp quyền xem tài liệu','Thiếu tệp PDF trên lớp','Bổ sung nguồn đọc tham khảo','Chia sẻ đường dẫn tải slide'],
['Đổi lịch học sang buổi chiều','Chuyển ca sáng sang chiều','Lịch học bù trùng lịch thực tập','Dời giờ bắt đầu','Đổi tiết học buổi sáng','Học bù vào cuối tuần','Báo sớm lịch nghỉ','Lịch thi trùng giờ học','Lùi giờ vào lớp','Chuyển buổi thực hành sang thứ sáu','Xếp lại thời khóa biểu','Xin đổi lịch thi','Hoãn buổi học ngày mai','Báo sớm khi đổi ca','Dời lớp thứ hai sang cuối tuần','Sắp xếp tiết học bù'],
['Thầy giảng nhanh quá','Mong cô giải thích chậm hơn','Thêm ví dụ thực tế khi giảng','Tăng thời gian thực hành','Cần minh họa dễ hiểu','Cách giảng khó theo kịp','Thảo luận nhóm trên lớp','Cô giảng dễ hiểu','Làm mẫu từng bước bài tập','Giải thích kỹ công thức','Muốn xem ví dụ minh họa','Cho luyện tập sau phần lý thuyết','Thầy nói chậm lại','Dạy thêm tình huống thực tế','Cần hướng dẫn cách làm bài','Tăng tương tác trong bài giảng'],
['Thông báo điểm thi cuối kỳ','Xem lại điểm bài tập','Cần thang điểm bài nhóm','Tiêu chí chấm chưa rõ','Điểm chuyên cần bị sai','Xin phúc khảo bài kiểm tra','Đề thi quá dài','Công bố đáp án kiểm tra','Điểm giữa kỳ chưa cập nhật','Thống nhất cách tính điểm','Góp ý cách chấm thuyết trình','Công khai trọng số điểm','Bổ sung nhận xét sau khi chấm','Cần rubric đánh giá đồ án','Chấm bài và trả kết quả sớm','Chưa có điểm trên hệ thống'],
['Máy chiếu bị mờ','Loa rè khó nghe','Micro bị hỏng','Wifi phòng học yếu','Quạt trần không chạy','Phòng học nóng quá','Điều hòa bị hỏng','Sửa bàn ghế trong phòng','Thiếu ổ điện ở cuối lớp','Máy tính phòng thực hành chậm','Mạng wifi hay mất kết nối','Phòng thiếu ánh sáng','Sửa máy chiếu và loa','Bổ sung quạt phòng học','Bảng bị lóa do đèn','Không nghe được micro cuối lớp']
];
const demo=['Mong cô giảng chậm hơn và thêm ví dụ.','Link tải giáo trình bị khóa rồi ạ.','Nên báo sớm lịch học bù.','Cần công khai tiêu chí chấm bài nhóm.','Máy chiếu cuối phòng hơi mờ.','Xin thêm slide chương cuối.','Thầy giải thích công thức rất dễ hiểu.','Lịch học trùng giờ thực tập.','Mong có đáp án bài kiểm tra.','Wifi trong phòng yếu.','Cho thêm tình huống thực tế để thảo luận.','Mong được cải thiện sớm.'];
const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[^a-z0-9]+/g,' ').trim();
const stop=new Set('a em minh mong xin la co duoc can va de nay rat qua nhung thi cho cua khi hon sau cac tu se mot voi khong chu yeu lam nhieu'.split(' '));
function features(s){
 const w=clean(s).split(' ').filter(Boolean);
 return [...w.filter(x=>!stop.has(x)),...w.slice(1).map((x,i)=>w[i]+' '+x)]
}
const lex=new Set(),model=samples.map(lines=>{
 const n=new Map();let total=0;
 for(const t of lines)for(const x of features(t)){n.set(x,(n.get(x)||0)+1);lex.add(x);total++}
 return {n,total}
});
function mask(t){
 return t.replace(/[\w.%+-]+@[\w.-]+\.[a-z]{2,}/ig,'[email]').replace(/(?:\+?84|0)(?:[ .-]?\d){9,10}\b/g,'[điện thoại]');
}
function predict(t){
 const text=mask(t.trim());
 const xs=features(text).filter(x=>lex.has(x));
 const score=model.map((m,id)=>({id,s:xs.reduce((a,x)=>a+Math.log(((m.n.get(x)||0)+1)/(m.total+lex.size)),0)})).sort((a,b)=>b.s-a.s);
 const best=score[0].id,delta=score[0].s-score[1].s;
 const hits=[...new Set(xs)].filter(x=>(model[best].n.get(x)||0)>(model[score[1].id].n.get(x)||0)).sort((a,b)=>b.length-a.length).slice(0,3);
 const id=delta<0.75 || !hits.length?5:best;
 return {text,id,orig:id,hits,gap:+delta.toFixed(3),best,second:score[1].id};
}
if(typeof module!='undefined')module.exports={groups,samples,demo,predict,features,clean,lex,mask};
