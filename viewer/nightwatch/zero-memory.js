// Keep only the final decision, never a voice sample or captured frame.
// Older saves know which endings were found but not which door was chosen.
export const endingCount=4;
export function validDecision(v){
 return !!v&&Number.isInteger(v.id)&&v.id>=0&&v.id<endingCount&&
  (v.id<2?(v.side===-1||v.side===1):v.side===0)
}
export function previousDecision(ids=[],last){
 const known=new Set(ids);
 if(validDecision(last)&&known.has(last.id))return {id:last.id,side:last.side};
 const id=[...known].filter(i=>Number.isInteger(i)&&i>=0&&i<endingCount).at(-1);
 return id===undefined?null:{id,side:0}
}
export const wordsOf=id=>['我把门闩往上提了一下。','我把门闩往上提了一下。','我按了快门。','我拨了自己的号码。'][id];
export const residue=[
 '他进来时还在喘气。你明明给他留了门。',
 '他脱了手套，说要睡下铺。你把我的床让给他了。',
 '走廊里一个人也没有。谁替你把门推开的？',
 '你听过我的声音。上一回，是你叫我接的。'
];
export const pickup=[
 '我都进屋了。你为什么又把门关上？',
 '别开灯。我刚在下铺躺下。',
 '那格走廊明明是空的。电话怎么还在响？',
 '你上次拨的是自己的号。这次谁来接？'
];
export const lastNoise=id=>['latch','latch','shutter','dial'][id];
export const lastCall=[
 {at:0,line:'我拨了自己的号码。',who:'牛牛',sound:'dial'},
 {at:1.28,spot:'bed',line:'我的手机还在手里。上铺那部响了。',who:'牛牛',sound:'overhead'},
 {at:3.97,line:'嘘。别让他听见。',who:'上铺',say:true,sound:'linen'},
 {at:6.26,line:'你是谁？',who:'牛牛',sound:'focus'},
 {at:7.81,spot:'desk',line:'我才是睡下铺的那个。',who:'上铺　/　牛牛',say:true,sound:'paper'},
 {at:10.63,line:'你进来那晚，还是我给你开的门。',who:'上铺　/　牛牛',say:true,sound:'shutter',expose:true},
 {at:13.88,line:'相纸还在桌上。这次，照片里有两个人。',who:'牛牛',sound:'hang'}
];
