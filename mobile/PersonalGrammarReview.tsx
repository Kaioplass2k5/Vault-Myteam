import {useState} from 'react';
import {Text,View} from 'react-native';
import type {AppTheme} from './theme';
import {DeckButton} from './StudioUI';
import {PracticeSet} from './LibraryPractice';
import {dueQuestions,readReview,type ReviewItem} from './grammarReview';

export function PersonalGrammarReview({uid,theme}:{uid:string;theme:AppTheme}){
  const [open,setOpen]=useState(false),[busy,wait]=useState(false);
  const [items,setItems]=useState<ReviewItem[]>([]),[note,report]=useState(''),[stats,setStats]=useState('');
  async function load(){
    wait(true);report('');setStats('');setItems([]);
    try{
      const record=await readReview(uid),now=Date.now(),session=dueQuestions(record,now);
      setItems(session);
      if(!session.length){
        const next=Math.min(...Object.values(record.gaps).map(g=>g.due));
        report(Number.isFinite(next)?'Lần ôn tiếp theo: '+new Date(next).toLocaleString('vi-VN')+'.':
          'Chưa có lỗi cần ôn. Khi bạn trả lời sai trong bài ngữ pháp, app sẽ hẹn một câu cùng chủ đề sau 24 giờ.');
      }
      if(record.attempts)setStats('Lần ôn với câu mới · đúng ngay lần đầu '+record.correct+'/'+record.attempts);
    }catch{report('Chưa đọc được lịch ôn trên máy. Hãy mở lại mục ôn tập.');}
    finally{wait(false);setOpen(true);}
  }
  return <View style={{gap:10}}>
    <DeckButton theme={theme} title={busy?'Đang lấy bài ôn…':open?'Đóng ôn tập cá nhân':'Ôn lỗi ngữ pháp · 5 phút'} disabled={busy} onPress={()=>open?setOpen(false):void load()}/>
    {open&&<>
      {!!stats&&<Text style={{color:theme.colors.textSecondary}}>{stats}</Text>}
      {!!note&&<Text accessibilityLiveRegion="polite" style={{color:theme.colors.textPrimary}}>{note}</Text>}
      {!!items.length&&<PracticeSet theme={theme} questions={items.map(item=>item.question.exercise)} reviewItems={items}/>}
    </>}
  </View>;
}
