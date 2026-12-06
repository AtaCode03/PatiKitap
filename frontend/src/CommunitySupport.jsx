import React from 'react';
import {ArrowUpRight, HeartHandshake, BookOpen, Repeat2, ShoppingBag, Info, ExternalLink} from 'lucide-react';

const organizations = [
  {name:'Türkiye Hayvanları Koruma Derneği (THKD)', type:'Gönüllü bağış', description:'Sahipsiz hayvanların bakım ve korunma çalışmalarına destek.', url:'https://thkd.org.tr/bagis.php', action:'Resmî bağış sayfası'},
  {name:'HAYTAP – Hayvan Hakları Federasyonu', type:'Gönüllü bağış', description:'Hayvan hakları ve refahı çalışmalarına destek yolları.', url:'https://www.haytap.org/tr/bagis-yap', action:'Resmî bağış sayfası'},
  {name:'HAÇİKO Derneği', type:'Gönüllü bağış', description:'Sahipsiz hayvanların bakım ve tedavi çalışmalarına katkı.', url:'https://haciko.org.tr/nasil_destek/bagis-31.html', action:'Resmî bağış sayfası'},
  {name:'Konya Büyükşehir Belediyesi Hayvan Bakımevi', type:'Bilgi ve gönüllülük', description:'Yerel bakımevinin çalışmaları, ziyaret ve gönüllülük bilgileri.', url:'https://www.konya.bel.tr/hizmet-binalari-ve-sosyal-tesisler/sahipsiz-hayvan-bakimevi-ve-rehabilitasyon-merkezi', action:'Bakımevi hakkında bilgi'}
];

export function CommunitySupport({books=[]}) {
  const counts={Bağış:0,Takas:0,Satış:0};
  books.filter(book=>!book.is_demo&&book.status==='active').forEach(book=>{if(Object.hasOwn(counts,book.kind))counts[book.kind]+=1});
  return <>
    <section className="pk-community-support" aria-labelledby="pk-community-heading">
      <div className="pk-community-heading"><div><span className="pk-community-eyebrow"><HeartHandshake size={16}/> GÖNÜLLÜ DESTEK</span><h2 id="pk-community-heading">Bir patiye destek olmanın yolları</h2><p>İstersen aşağıdaki kurumların kendi resmî sayfalarından bağımsız olarak destek verebilirsin. Ödeme ve kişisel bilgilerin PatiKitap tarafından alınmaz.</p></div></div>
      <div className="pk-support-grid">{organizations.map((org,index)=><article className="pk-support-card" key={org.url}>
        <div className="pk-support-card-top"><span className="pk-support-number">0{index+1}</span><span className="pk-support-type">{org.type}</span></div>
        <h3>{org.name}</h3><p>{org.description}</p>
        <a href={org.url} target="_blank" rel="noopener noreferrer" aria-label={`${org.name} – ${org.action} (yeni sekme)`}>{org.action} <ArrowUpRight size={17} aria-hidden="true"/></a>
      </article>)}</div>
      <p className="pk-support-note"><Info size={16} aria-hidden="true"/> Kurumlar bağımsızdır; PatiKitap ile resmî iş birliği olduğu anlamına gelmez. Bağış ve gönüllülük koşulları için kurumun kendi sayfasını incele.</p>
    </section>
    <section className="pk-impact-explore" aria-labelledby="pk-impact-explore-heading">
      <div><span className="pk-community-eyebrow">KİTAPLARI YENİDEN PAYLAŞ</span><h2 id="pk-impact-explore-heading">Kitapların yolculuğuna katıl</h2><p>Katalogda şu anda görüntülenen aktif, gerçek kullanıcı ilanlarının paylaşım türleri:</p></div>
      <div className="pk-impact-type-grid">
        <div><BookOpen aria-hidden="true"/><strong>{counts.Bağış}</strong><span>Bağış ilanı</span></div>
        <div><Repeat2 aria-hidden="true"/><strong>{counts.Takas}</strong><span>Takas ilanı</span></div>
        <div><ShoppingBag aria-hidden="true"/><strong>{counts.Satış}</strong><span>Örnek satış ilanı</span></div>
      </div>
      <details className="pk-impact-help"><summary>PatiKitap'ta paylaşım nasıl tamamlanır?</summary><div className="pk-impact-help-content"><p><strong>Bağış:</strong> Talep gönder → İlan sahibi kabul etsin → Teslimat hazırlansın → Her iki taraf onaylasın.</p><p><strong>Takas:</strong> Kendi kitabını teklif et → Kabul → Her kitap için teslimat → Karşılıklı onay.</p><p><strong>Satış:</strong> Talep → Kabul → Demo ödeme → Teslimat → Karşılıklı onay. Gerçek para aktarılmaz.</p></div></details>
    </section>
  </>;
}
