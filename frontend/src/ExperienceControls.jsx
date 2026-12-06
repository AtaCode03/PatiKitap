import React,{useEffect,useRef,useState} from 'react';
import {Accessibility,ShieldCheck,X,BookOpen,Volume2,Square,ZoomIn,Link2,Heading1,MousePointer2,Hand,Contrast,Eye,RotateCcw,PauseCircle,Type,Focus,AlignLeft,Check} from 'lucide-react';
import {Modal} from './forms';

const CONSENT_KEY='patikitap-privacy-choice-v1';
const ACCESS_KEY='patikitap-accessibility-v2';
const defaults={larger:false,contrast:false,reduceMotion:false,readable:false,dyslexia:false,links:false,headings:false,buttons:false,bigButtons:false,bigCursor:false,focus:false};
function read(key,fallback){try{const value=localStorage.getItem(key);return value?JSON.parse(value):fallback}catch{return fallback}}
function save(key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch{/* storage blocked */}}
const classNames={larger:'pk-text-large',contrast:'pk-high-contrast',reduceMotion:'pk-reduce-motion',readable:'pk-readable',dyslexia:'pk-dyslexia',links:'pk-highlight-links',headings:'pk-highlight-headings',buttons:'pk-highlight-buttons',bigButtons:'pk-buttons-large',bigCursor:'pk-cursor-large',focus:'pk-focus-reading'};
function Setting({icon:Icon,title,detail,checked,onChange}){
 return <label className="pk-access-option"><span className="pk-access-option-copy"><Icon size={21} aria-hidden="true"/><span><strong>{title}</strong>{detail&&<small>{detail}</small>}</span></span><input type="checkbox" role="switch" aria-label={title} checked={checked} onChange={e=>onChange(e.target.checked)}/></label>;
}
export default function ExperienceControls(){
 const [consent,setConsent]=useState(()=>read(CONSENT_KEY,null));
 const [privacyOpen,setPrivacyOpen]=useState(false);
 const [accessOpen,setAccessOpen]=useState(false);
 const [settings,setSettings]=useState(()=>({...defaults,...read(ACCESS_KEY,{})}));
 const [speaking,setSpeaking]=useState(false);
 const closeRef=useRef(null);
 useEffect(()=>{
  const html=document.documentElement;
  Object.entries(classNames).forEach(([key,cls])=>html.classList.toggle(cls,!!settings[key]));
  save(ACCESS_KEY,settings);
  return()=>Object.values(classNames).forEach(cls=>html.classList.remove(cls));
 },[settings]);
 useEffect(()=>{
  if(!accessOpen)return;
  closeRef.current?.focus();
  function onKey(event){if(event.key==='Escape')setAccessOpen(false)}
  document.addEventListener('keydown',onKey);
  return()=>document.removeEventListener('keydown',onKey);
 },[accessOpen]);
 useEffect(()=>()=>{if('speechSynthesis' in window)window.speechSynthesis.cancel()},[]);
 function choose(value){const item={choice:value,at:new Date().toISOString()};save(CONSENT_KEY,item);setConsent(item);setPrivacyOpen(false)}
 function set(key,checked){setSettings(current=>({...current,[key]:checked}))}
 function stopSpeech(){if('speechSynthesis' in window)window.speechSynthesis.cancel();setSpeaking(false)}
 function speak(){
  if(speaking){stopSpeech();return}
  if(!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window)){return}
  const container=document.querySelector('main');
  const text=(container?.innerText||'').replace(/\s+/g,' ').trim().slice(0,8500);
  if(!text)return;
  window.speechSynthesis.cancel();
  const utterance=new SpeechSynthesisUtterance(text);
  utterance.lang='tr-TR';utterance.rate=.95;
  utterance.onend=()=>setSpeaking(false);
  utterance.onerror=()=>setSpeaking(false);
  window.speechSynthesis.speak(utterance);setSpeaking(true);
 }
 function closeAccess(){stopSpeech();setAccessOpen(false)}
 return <>
  <div className="pk-utility-dock" aria-label="Erişilebilirlik ve gizlilik araçları">
   <button className="pk-access-launcher" type="button" onClick={()=>setAccessOpen(true)} aria-haspopup="dialog" aria-label="Erişilebilirlik menüsünü aç"><img className="pk-access-symbol" src="/patikitap-access-symbol.svg" alt="" aria-hidden="true"/><span>Erişilebilirlik</span></button>
   <button className="pk-privacy-launcher" type="button" onClick={()=>setPrivacyOpen(true)} aria-label="Gizlilik ve çerez tercihleri"><ShieldCheck size={18}/><span>Gizlilik</span></button>
  </div>
  {!consent&&!privacyOpen&&<section className="pk-cookie-banner" role="region" aria-label="Gizlilik tercihi" aria-live="polite">
   <div><strong>Gizliliğin bizim için önemli.</strong><p>PatiKitap, giriş ve tercihlerini saklamak için gerekli tarayıcı depolamasını kullanır. Bu sürümde isteğe bağlı analitik/reklam takibi etkin değildir. Tercihin zorunlu oturum işlevlerini kapatmaz.</p></div>
   <div className="pk-cookie-actions"><button type="button" className="secondary" onClick={()=>choose('reject')}>Reddet</button><button type="button" className="primary" onClick={()=>choose('accept')}>Kabul et</button><button type="button" className="text-button" onClick={()=>setPrivacyOpen(true)}>Ayrıntılar</button></div>
  </section>}
  {privacyOpen&&<Modal title="Gizlilik ve tarayıcı tercihleri" close={()=>setPrivacyOpen(false)}>
   <p className="muted">Oturum açma için Supabase kimlik doğrulama bilgileri, görünüm tercihleri için tarayıcı depolaması kullanılabilir. Reklam ve analitik amaçlı isteğe bağlı izleyiciler bu sürümde etkin değildir.</p>
   <div className="pk-privacy-detail"><b>Zorunlu depolama</b><span>Oturum ve temel uygulama işlevleri · Her zaman etkin</span></div>
   <div className="pk-privacy-detail"><b>İsteğe bağlı reklam/analitik</b><span>Etkin değil. Kabul veya ret tercihin izleyici başlatmaz.</span></div>
   <div className="pk-confirm-actions"><button type="button" className="secondary" onClick={()=>choose('reject')}>Reddet</button><button type="button" className="primary" onClick={()=>choose('accept')}>Kabul et</button></div>
  </Modal>}
  {accessOpen&&<div className="pk-access-overlay" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)closeAccess()}}>
   <aside className="pk-access-drawer" role="dialog" aria-modal="true" aria-labelledby="pk-access-title" aria-describedby="pk-access-description">
    <div className="pk-access-header"><div className="pk-access-header-title"><img className="pk-access-symbol" src="/patikitap-access-symbol.svg" alt="" aria-hidden="true"/><h2 id="pk-access-title">Erişilebilirlik Menüsü</h2></div><button type="button" ref={closeRef} className="pk-access-close" onClick={closeAccess} aria-label="Erişilebilirlik menüsünü kapat"><X size={25}/></button><p id="pk-access-description">Görünüm ve okuma tercihlerini kendine göre ayarla.</p></div>
    <div className="pk-access-scroll">
     <section className="pk-access-group" aria-labelledby="pk-reading-title"><h3 id="pk-reading-title"><BookOpen size={24}/> Okuma Yardımcıları</h3>
      <div className="pk-access-items">
       <button className="pk-access-speech" type="button" onClick={speak} disabled={!('speechSynthesis' in window)}>{speaking?<Square size={19}/>:<Volume2 size={21}/>} {speaking?'Sesli okumayı durdur':'Sayfa metnini sesli oku'}</button>
       <Setting icon={ZoomIn} title="Metni büyüt" detail="Yazı boyutunu artırır." checked={settings.larger} onChange={value=>set('larger',value)}/>
       <Setting icon={Type} title="Disleksi dostu yazı" detail="Daha açık aralıklı, sade yazı tipi kullanır." checked={settings.dyslexia} onChange={value=>set('dyslexia',value)}/>
       <Setting icon={AlignLeft} title="Okunabilir mod" detail="Metin aralığını artırır ve görsel kalabalığı azaltır." checked={settings.readable} onChange={value=>set('readable',value)}/>
       <Setting icon={Link2} title="Bağlantıları vurgula" checked={settings.links} onChange={value=>set('links',value)}/>
       <Setting icon={Heading1} title="Başlıkları vurgula" checked={settings.headings} onChange={value=>set('headings',value)}/>
       <Setting icon={Hand} title="Düğmeleri vurgula" checked={settings.buttons} onChange={value=>set('buttons',value)}/>
       <Setting icon={Focus} title="Düğmeleri büyüt" checked={settings.bigButtons} onChange={value=>set('bigButtons',value)}/>
       <Setting icon={MousePointer2} title="Büyük imleç" checked={settings.bigCursor} onChange={value=>set('bigCursor',value)}/>
       <Setting icon={PauseCircle} title="Hareketi azalt" detail="Animasyonları ve geçişleri kapatır." checked={settings.reduceMotion} onChange={value=>set('reduceMotion',value)}/>
      </div>
     </section>
     <section className="pk-access-group" aria-labelledby="pk-visual-title"><h3 id="pk-visual-title"><Eye size={24}/> Görsel Ayarlar</h3>
      <div className="pk-access-items"><Setting icon={Contrast} title="Yüksek kontrast" detail="Metin ve kenarlıkları daha belirgin yapar." checked={settings.contrast} onChange={value=>set('contrast',value)}/><Setting icon={Focus} title="Odak vurgusu" detail="Klavye ile seçilen öğeleri belirgin gösterir." checked={settings.focus} onChange={value=>set('focus',value)}/></div>
     </section>
     <p className="pk-access-note">Tercihlerin bu tarayıcıda saklanır. Ekran okuyucular için görsel açıklamalar, mevcut içeriklerin alternatif metinlerinden okunabilir.</p>
    </div>
    <div className="pk-access-footer"><button type="button" onClick={()=>{stopSpeech();setSettings({...defaults})}}><RotateCcw size={21}/> Sıfırla</button><button type="button" className="pk-access-done" onClick={closeAccess}><Check size={20}/> Tamam</button></div>
   </aside>
  </div>}
 </>;
}
