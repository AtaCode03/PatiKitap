import React from 'react';
import {ArrowUpRight,ClipboardList} from 'lucide-react';

// Google Forms paylaşılan yanıt bağlantısı, Vite ortam değişkeni üzerinden verilir.
// Bağlantı yoksa kullanıcıyı çalışmayan bir forma yönlendirmeyin.
const configuredUrl=(import.meta.env.VITE_PATIKITAP_SURVEY_URL||'').trim();
const surveyUrl=(()=>{try{const u=new URL(configuredUrl);return u.protocol==='https:'&&['docs.google.com','forms.gle'].includes(u.hostname)?u.href:null}catch{return null}})();
export default function SurveyCTA(){
 return <section className="pk-survey-cta" aria-labelledby="pk-survey-title">
  <div className="pk-survey-copy"><span className="pk-survey-eyebrow"><ClipboardList size={18}/> SELÇUK ÜNİVERSİTESİ · TOPLUMA HİZMET</span><h2 id="pk-survey-title">PatiKitap'ı birlikte geliştirelim</h2><p>Kitap bağışı, takas ve örnek satış deneyiminle ilgili 2–3 dakikalık anonim anketimize katılarak uygulamayı geliştirmemize yardımcı ol.</p><small>Anket gönüllüdür. Ödeme ve mama desteği bu sürümde simülasyondur.</small></div>
  {surveyUrl?<a className="primary pk-survey-button" href={surveyUrl} target="_blank" rel="noopener noreferrer" aria-label="PatiKitap kullanıcı deneyimi anketini yeni sekmede aç">Ankete Katıl <ArrowUpRight size={19}/></a>:<div className="pk-survey-unavailable" role="status">Anket bağlantısı yakında eklenecek.</div>}
 </section>
}
