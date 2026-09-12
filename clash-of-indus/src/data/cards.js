// Stable IDs deliberately preserve existing deck, save, and engine compatibility.
const ART={
  babar:"orokh",
  pratap:"koran",
  shivaji:"toruk",
  ahilya:"kaya",
  chanakya:"tarak",
  prithviraj:"varek",
  kaal:"kaal"
};
export const EARLY_AGE_FALLBACK="/assets/early-age/characters/fallback.png";
const portrait=id=>`/assets/early-age/characters/${ART[id]||"fallback"}.png`;
const base=[
["babar","OROKH — THE ELDER","ANCIENT WISDOM","The elder's stone-circle counsel shelters the clan from its next incoming strike.","0","◈","BLOCK NEXT • STONE SHELTER","Ancestor Spirit Clan","Common","Orokh carries practical knowledge of shelter, seasons, and survival through the Pleistocene."],
["pratap","KORAN — THE TRACKER","HUNTER'S INSTINCT","Read fresh tracks and move before danger reaches the camp; greatly reduce the next incoming attack.","0","⌁","INSTINCT • 75% DODGE","First Hearth Clan","Rare","Koran is a scout of the First Hearth Clan, trained to read ground, wind, and animal trails."],
["shivaji","TORUK — THE HUNTER","PRECISION HUNT","A bone-tipped hunting strike that passes a defender's guard.","12","⟶","12 DAMAGE • GUARD BYPASS","Mammoth Bone Clan","Epic","Toruk is a Pleistocene apex hunter of the Mammoth Bone Clan, relying on patience and precise tools."],
["ahilya","KAYA — THE FORAGER","ABUNDANT HARVEST","Gather restorative roots and wild food: restore 15 HP and gain 5 Time Crystals.","0","❋","+15 HP • +5 CRYSTALS","Elder Root Clan","Rare","Kaya is an Elder Root Clan herbalist whose botanical knowledge sustains the hearth."],
["chanakya","TARAK — TRIBE LEADER","UNITY OF THE HEARTH","Coordinate the clan: take 8 Time Crystals from the rival camp and deal 5 damage.","5","✦","5 DAMAGE • TAKE 8 CRYSTALS","First Hearth Clan","Epic","Tarak leads the First Hearth Clan by sharing labour, tools, and survival knowledge."],
["prithviraj","VAREK — THE FIREKEEPER","SACRED FIRE","A controlled firebrand strike deals 18 damage and can burn through a defense.","18","🔥","18 DAMAGE • 40% BYPASS","Ember Hearth Clan","Rare","Varek is an Ember Hearth Clan guardian who keeps the fire alive for warmth, light, and protection."]
];
export const CARDS=base.map(([id,name,abilityName,description,damage,icon,effectText,type,rarity,insight])=>({id,name,abilityName,description,damage:+damage,icon,effectText,type,rarity,insight,era:"EARLY AGE",artKey:ART[id],image:portrait(id)}));
export const QUIZ=[
{q:"What material was commonly shaped into some of the earliest human tools?",a:["Stone","Plastic","Steel","Glass"],correct:0},
{q:"Why was controlled fire important to early human communities?",a:["Warmth, light and cooking","Printing books","Building railways","Sending messages"],correct:0},
{q:"What does a tracker learn by studying footprints and broken plants?",a:["Where animals or people travelled","How to make coins","How to build palaces","How to sail oceans"],correct:0},
{q:"Foragers mainly gathered which resources?",a:["Plants, roots and fruits","Factory goods","Machine parts","Paper currency"],correct:0},
{q:"Which tool is most appropriate for a prehistoric hunter?",a:["Wooden spear with stone point","Metal rifle","Steel sword","Plastic net"],correct:0},
{q:"A hearth was especially useful as a place for what?",a:["Fire, food and community","Royal ceremonies","Modern trade","Rail travel"],correct:0},
{q:"Why did early communities often live near fresh water?",a:["Water supports drinking, food and daily life","It powers computers","It creates highways","It builds skyscrapers"],correct:0},
{q:"What can cave paintings tell us about early people?",a:["Their animals, ideas and surroundings","Their internet use","Their factories","Their cars"],correct:0},
{q:"Which skill helps a group survive changing seasons?",a:["Sharing knowledge and resources","Wearing armour","Using coins","Building castles"],correct:0},
{q:"What natural material could be used for a simple shelter?",a:["Branches and woven plant fibres","Concrete blocks","Plastic sheets","Aluminium"],correct:0}
];
export const WILDCARD={id:"kaal",name:"KAAL CHAKRA",abilityName:"ANCESTOR ECHO",description:"Echo a chosen Early Age ability at 50% effectiveness. Once per match.",damage:0,icon:"◉",effectText:"COPY • 50% POWER",type:"Time Relic",rarity:"Legendary",era:"EARLY AGE",insight:"Kaal Chakra is a game-inspired time relic; its mechanic is fictional.",artKey:"kaal",image:portrait("kaal")};

export function getEarlyAgeAttackFacts(){
  const insights=CARDS.map(c=>c.insight).filter(Boolean);
  const quizFacts=QUIZ.map(q=>{
    const answer=q.a[q.correct];
    const stem=q.q.replace(/\?$/,"");
    return `${answer} — ${stem}.`;
  });
  return [...insights,...quizFacts];
}

let attackFactIndex=0;
let attackFactCycle=null;

export function showEarlyAgeAttackFact(){
  const pool=getEarlyAgeAttackFacts();
  if(!pool.length)return "";
  if(!attackFactCycle||attackFactIndex>=attackFactCycle.length){
    attackFactCycle=pool.slice();
    if(attackFactIndex>0){
      for(let i=attackFactCycle.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [attackFactCycle[i],attackFactCycle[j]]=[attackFactCycle[j],attackFactCycle[i]];
      }
    }
    attackFactIndex=0;
  }
  return attackFactCycle[attackFactIndex++];
}
