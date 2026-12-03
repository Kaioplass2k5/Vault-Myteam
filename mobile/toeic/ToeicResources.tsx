import {useState} from 'react';
import {Linking, Text, View} from 'react-native';
import {DeckButton} from '../StudioUI';
import type {AppTheme} from '../theme';

const etsSample='https://www.ets.org/content/dam/ets-org/pdfs/toeic/toeic-listening-reading-sample-test.pdf';
const samplePages=[4,6,7,9,12,13,14];
const sources = [
  {title:'Bộ đề thi thử IIG Việt Nam', detail:'Làm bài trên nền tảng IIG. Một số bộ đề cần mua quyền truy cập.',
   url:'https://elearning.iigvietnam.com/vi/chuong-trinh-hoc/luyen-thi-toeic/bo-de-thi-thu'},
  {title:'Tải đề mẫu ETS (PDF)', detail:'Tài liệu TOEIC Listening & Reading mẫu do ETS công bố, có đáp án.',
   url:etsSample},
];
export default function ToeicResources({theme}:{theme:AppTheme}) {
  const [error,setError]=useState('');
  const [parts,showParts]=useState(false);
  const c=theme.colors;
  async function open(url:string) {
    setError('');
    try {await Linking.openURL(url);} catch {setError('Chưa mở được đường dẫn. Hãy thử lại khi có mạng.');}
  }
  return <View style={{padding:16,gap:10,borderRadius:18,borderColor:c.border,borderWidth:1,backgroundColor:c.surface}}>
    <Text accessibilityRole="header" style={{...theme.typography.headingMd,color:c.textPrimary}}>Đề từ ETS và IIG</Text>
    {sources.map(source=><View key={source.url} style={{gap:4}}>
      <DeckButton theme={theme} align="left" title={source.title} icon="open-outline" onPress={()=>void open(source.url)}/>
      <Text style={{...theme.typography.caption,color:c.textSecondary}}>{source.detail}</Text>
    </View>)}
    <DeckButton theme={theme} variant="quiet" title={parts?'Thu gọn mục lục ETS':'Xem trang mẫu ETS theo Part'} onPress={()=>showParts(!parts)}/>
    {parts&&<View style={{flexDirection:'row',flexWrap:'wrap',gap:6}}>{samplePages.map((page,i)=>
      <DeckButton key={page} theme={theme} title={'Part '+(i+1)+' · tr. '+page} onPress={()=>void open(etsSample+'#page='+page)}/>)}</View>}
    {!!error&&<Text accessibilityLiveRegion="polite" style={{color:c.error}}>{error}</Text>}
  </View>;
}
