import React from 'react';
import { BookOpen, Gift, ArrowLeftRight, ShoppingBag, CheckCircle2, HelpCircle, ArrowRight, HeartHandshake } from 'lucide-react';
import SurveyCTA from './SurveyCTA.jsx';

const paths = [
  { kind:'Bağış', label:'Bağış yap', icon:Gift, detail:'Kullanmadığın kitabı ücretsiz paylaş.', stages:['İlanı bul','Talep gönder','Sahibi kabul etsin','Teslimatı ayarlayın','İki taraf onaylasın'], note:'Ödeme yapılmaz.' },
  { kind:'Takas', label:'Takas yap', icon:ArrowLeftRight, detail:'Kendi kitabını başka bir kitapla değiştir.', stages:['İlanı bul','Kendi kitabını teklif et','Karşı taraf kabul etsin','İki kitabın teslimatını ayarlayın','İki taraf onaylasın'], note:'Takas için aktif bir takas ilanın olmalı. Ödeme yapılmaz.' },
  { kind:'Satış', label:'Örnek satış', icon:ShoppingBag, detail:'Kitabın için fiyat belirle ve örnek ödeme akışını dene.', stages:['İlanı bul','Satış talebi gönder','Satıcı kabul etsin','Demo ödemeyi tamamla','Teslimat ve iki onay'], note:'Ödeme ve %20 mama desteği yalnızca simülasyondur.' }
];

export function JourneyOverview({compact=false, onExplore, onAddBook}) {
  return <section className={`pk-journey-overview ${compact?'pk-journey-compact':''}`} aria-labelledby="pk-journey-title">
    <div className="pk-journey-heading"><div><span className="pk-journey-kicker">NASIL ÇALIŞIR?</span><h2 id="pk-journey-title">Kitabın için üç farklı yol var.</h2><p>Bir ilanı incele, sana uygun paylaşım türünü seç. Sonraki adımları PatiKitap hesabından takip edebilirsin.</p></div></div>
    <div className="pk-journey-grid">{paths.map(p=>{const Icon=p.icon;return <article className={`pk-journey-card pk-journey-${p.kind==='Bağış'?'donation':p.kind==='Takas'?'swap':'sale'}`} key={p.kind}><div className="pk-journey-icon"><Icon size={23}/></div><h3>{p.label}</h3><p>{p.detail}</p><ol>{p.stages.map((s,i)=><li key={s}><b>{i+1}</b><span>{s}</span></li>)}</ol><small>{p.note}</small></article>})}</div>
    {!compact&&<SurveyCTA/>}
  </section>;
}

export function RequestSteps({kind}) {
  const p=paths.find(x=>x.kind===kind)||paths[0];
  return <div className="pk-request-steps"><strong><CheckCircle2 size={17}/> Talebinden sonra ne olacak?</strong><ol>{p.stages.slice(2).map((s,i)=><li key={s}><span>{i+1}</span>{s}</li>)}</ol><p>{p.note} Hesabım → Talepler ve İşlemler bölümlerinden durumunu görebilirsin.</p></div>;
}
