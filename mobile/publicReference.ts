export type Hit = {id:number; title:string; word?:string; pos?:string; ipa?:string[]; text:string; author:string; source:string; license:string; licenseUrl:string};
export type Page = {results:Hit[]; next:number|string|null};
type Entry = {
  word:string; phonetic?:string; phonetics?:{text?:string}[]; license:{name:string;url:string};
  meanings:{partOfSpeech:string;definitions:{definition:string}[]}[];
};
type Sentence = {id:number;text:string;owner:string|null;license:string};
export async function publicReference(kind:'word'|'sentence',term:string,after:string|number,signal:AbortSignal):Promise<Page>{
  if(kind==='word'){
    const r=await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/'+encodeURIComponent(term),{signal});
    if(r.status===404)return {results:[],next:null};
    if(!r.ok)throw Error('Dictionary unavailable');
    const entries:Entry[]=await r.json();
    const results:Hit[]=[];
    for(const e of entries){
      const ipa=[...new Set([e.phonetic,...(e.phonetics??[]).map(p=>p.text)].filter((v):v is string=>!!v))];
      for(const m of e.meanings)for(const d of m.definitions)results.push({
        id:results.length+1,title:e.word,word:e.word,pos:m.partOfSpeech,ipa,text:d.definition,
        author:'Wiktionary · Free Dictionary API',source:'https://en.wiktionary.org/wiki/'+encodeURIComponent(e.word)+'#English',
        license:e.license.name,licenseUrl:e.license.url,
      });
    }
    return {results,next:null};
  }
  const params=new URLSearchParams({lang:'eng',q:term,sort:'relevance',limit:'12'});
  if(after)params.set('after',String(after));
  const r=await fetch('https://api.tatoeba.org/v1/sentences?'+params,{signal});
  if(!r.ok)throw Error('Tatoeba unavailable');
  const body:{data:Sentence[];paging:{next?:string}}=await r.json();
  return {results:body.data.map(s=>({id:s.id,title:'',text:s.text,author:s.owner??'Tatoeba',source:'https://tatoeba.org/en/sentences/show/'+s.id,
    license:s.license,licenseUrl:s.license.startsWith('CC0')?'https://creativecommons.org/publicdomain/zero/1.0/':'https://creativecommons.org/licenses/by/2.0/fr/'})),
    next:body.paging.next?new URL(body.paging.next).searchParams.get('after'):null};
}
