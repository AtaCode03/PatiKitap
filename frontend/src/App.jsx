import React,{useCallback,useEffect,useRef,useState} from 'react';
import {Navigate,useLocation,useNavigate} from 'react-router';
import {viewPaths,authModes,pageFor,safeReturnPath} from './routing';
import {Search,ArrowUpRight,Plus,X,MapPin,Heart,BookOpen,PawPrint,Check,LogOut,Shield,RefreshCw} from 'lucide-react';
import {makeApi} from './api';
import {isCurrentTransactionRefresh} from './transactionRefreshGuard.js';
import {money,stamp,Select,Status,Modal,AuthForm,PasswordForm,BookForm,RequestForm,DeliveryForm,TextAction} from './forms';
import {Account,Admin} from './Workspace';
import ExperienceControls from './ExperienceControls.jsx';
import BookDetailPanel from './BookDetailPanel.jsx';
import {JourneyOverview} from './UserJourney.jsx';
import './style.css';
import './workspace.css';
import './hero.css';
import './survey.css';
import {CommunitySupport} from './CommunitySupport.jsx';
import './animations.css';
export function App({client}){
 const api=useRef(makeApi(client)).current;
 const location=useLocation(),navigate=useNavigate(),view=pageFor(location.pathname);
 const setView=value=>{
   // Katalog bağlantısına her tıklamada eski filtreler kalmasın.
   if(value==='books'){
     setOnlyFavorites(false);
     setKind('Tümü');
     setCategory('Tüm kategoriler');
     setQuery('');
     setSort('Yeni eklenenler');
     setVisibleCount(24);
   }
   navigate(viewPaths[value]||'/');
 };
 const [authReady,setAuthReady]=useState(false);
 const [globalConfirm,setGlobalConfirm]=useState(null);
 const askConfirm=(title,description,onConfirm,confirmLabel='Evet, devam et')=>setGlobalConfirm({title,description,onConfirm,confirmLabel});
 const previousView=useRef(view);
 useEffect(()=>{if(view==='books'&&previousView.current!=='books'){setOnlyFavorites(false);setKind('Tümü');setCategory('Tüm kategoriler');setQuery('')}previousView.current=view},[view]);
 useEffect(()=>{if(window.location.href.endsWith('#'))navigate(location.pathname+location.search,{replace:true})},[location.hash]);
 const [session,setSession]=useState(null),[me,setMe]=useState(null),[books,setBooks]=useState([]),[own,setOwn]=useState([]),[requests,setRequests]=useState([]),[transactions,setTransactions]=useState([]),[notifications,setNotifications]=useState([]),[complaints,setComplaints]=useState([]),[favorites,setFavorites]=useState([]),[favoriteBooks,setFavoriteBooks]=useState([]),[impact,setImpact]=useState({}),[support,setSupport]=useState([]),[signed,setSigned]=useState({}),[modal,setModal]=useState(null),[notice,setNotice]=useState(''),[error,setError]=useState(''),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[query,setQuery]=useState(''),[category,setCategory]=useState('Tüm kategoriler'),[kind,setKind]=useState('Tümü'),[sort,setSort]=useState('Yeni eklenenler'),[onlyFavorites,setOnlyFavorites]=useState(false),[visibleCount,setVisibleCount]=useState(24),[adminData,setAdminData]=useState(null);
 const generation=useRef(0);
 const transactionRefreshId=useRef(0);
 useEffect(()=>{setVisibleCount(24)},[query,category,kind,sort,onlyFavorites]);
 useEffect(()=>{const timer=setInterval(()=>{if(document.visibilityState==='visible')refresh()},45000);return()=>clearInterval(timer)},[]);
  async function refresh(){
    const gen=++generation.current;
    ++transactionRefreshId.current;
    setError('');
    try{
      const {data:{session:current}}=await client.auth.getSession();
      if(gen!==generation.current)return;
      const active=()=>gen===generation.current;
      const report=e=>{if(active())setError(e.message)};
      async function signBooks(items){
        if(!current||!active())return;
        const paths=[...new Set(items.filter(x=>x.image_url?.startsWith('book-media/')).map(x=>x.image_url.slice(11)))];
        if(!paths.length)return;
        const {data,error}=await client.storage.from('book-media').createSignedUrls(paths,300);
        if(error)throw error;
        if(active())setSigned(previous=>({...previous,...Object.fromEntries((data||[]).filter(x=>x.signedUrl).map(x=>['book-media/'+x.path,x.signedUrl]))}));
      }
      // Present catalog independently from slower account and impact endpoints.
      const catalogue=api.list('/books').then(async b=>{
        if(!active())return;
        setBooks(b);setLoading(false);
        await signBooks(b);
      }).catch(report).finally(()=>{if(active())setLoading(false)});
      const reports=[
        api('/impact').then(i=>{if(active())setImpact(i)}).catch(report),
        api.list('/support').then(s=>{if(active())setSupport(s)}).catch(report)
      ];
      const account=(async()=>{
        if(!current){setMe(null);setOwn([]);setRequests([]);setTransactions([]);setNotifications([]);setComplaints([]);setFavorites([]);setFavoriteBooks([]);setAdminData(null);setSigned({});return}
        const m=await api('/me');if(!active())return;setMe(m);
        if(!m.is_admin)setAdminData(null);
        const personal=[
          api.list('/me/books').then(async o=>{if(active()){setOwn(o);await signBooks(o)}}),
          ...[['/me/requests',setRequests],['/me/transactions',setTransactions],['/me/notifications',setNotifications],['/me/complaints',setComplaints]].map(([path,setter])=>api.list(path).then(items=>{if(active())setter(items)})),
          api('/me/favorites').then(f=>{if(active())setFavorites(f)}),
          api('/me/favorite-books').then(fb=>{if(active())setFavoriteBooks(fb)})
        ];
        if(m.is_admin)personal.push(Promise.all([api('/admin/overview'),api.list('/admin/complaints'),api.list('/admin/books'),api.list('/admin/support'),api.list('/admin/audit'),api.list('/admin/users')]).then(([overview,cs,bs,ss,as,us])=>{if(active())setAdminData({overview,complaints:cs,books:bs,support:ss,audit:as,users:us})}));
        await Promise.all(personal.map(task=>task.catch(report)));
      })().catch(report);
      await Promise.all([catalogue,...reports,account]);
    }catch(e){if(gen===generation.current)setError(e.message)}
    finally{if(gen===generation.current)setLoading(false)}
  }
 useEffect(()=>{let alive=true;client.auth.getSession().then(({data})=>{if(alive){setSession(data.session);setAuthReady(true);if(client.passwordRecovery&&data.session)navigate('/auth/reset-password',{replace:true})}});const {data:{subscription}}=client.auth.onAuthStateChange((event,s)=>{setSession(s);if(!s){if(event==='SIGNED_OUT')generation.current++;setMe(null);setOwn([]);setRequests([]);setTransactions([]);setNotifications([]);setComplaints([]);setFavorites([]);setFavoriteBooks([]);setAdminData(null);setSigned({})}if(event==='PASSWORD_RECOVERY')navigate('/auth/reset-password',{replace:true})});return()=>{alive=false;subscription.unsubscribe();generation.current++}},[]);
 useEffect(()=>{if(authReady)refresh()},[authReady,session?.user?.id,session?.access_token]);
 // PK-AUTO-SYNC-v1: Aktif sekmede kişisel bilgileri F5 olmadan güncelle.
 // WebSocket değil: 12 sn aralıkla kontrollü API sorgulaması yapar.
 useEffect(()=>{
   if(!authReady || !session?.user?.id) return;
   let disposed=false;
   let fetching=false;
   let lastRequest=0;
   const activeUserId=session.user.id;
   const sync=async()=>{
     if(disposed || fetching || document.visibilityState!=='visible')return;
     fetching=true;
     const requestId=++lastRequest;
     const startGeneration=generation.current;
     try{
       const [nextNotifications,nextRequests,nextTransactions]=await Promise.all([
         api.list('/me/notifications'),
         api.list('/me/requests'),
         api.list('/me/transactions'),
       ]);
       // Oturum değiştiyse veya tam yenileme araya girdiyse eski yanıtı kullanma.
       if(disposed || requestId!==lastRequest || startGeneration!==generation.current)return;
       const {data:{session:current}}=await client.auth.getSession();
       if(disposed || requestId!==lastRequest || startGeneration!==generation.current || current?.user?.id!==activeUserId)return;
       setNotifications(nextNotifications);
       setRequests(nextRequests);
       setTransactions(nextTransactions);
     }catch(e){
       // Geçici ağ hatası eski veriyi silmesin; sonraki turda tekrar denenecek.
       if(import.meta.env.DEV && !disposed)console.warn('PatiKitap otomatik güncelleme:',e);
     }finally{fetching=false}
   };
   const timer=window.setInterval(sync,12000);
   const onVisible=()=>{if(document.visibilityState==='visible')sync()};
   const onFocus=()=>sync();
   document.addEventListener('visibilitychange',onVisible);
   window.addEventListener('focus',onFocus);
   return()=>{disposed=true;lastRequest++;window.clearInterval(timer);document.removeEventListener('visibilitychange',onVisible);window.removeEventListener('focus',onFocus)};
 },[authReady,session?.user?.id,api,client]);
 // PK-LIVE-CATALOG-v2: active-tab read-only synchronization; no backend modifications.
 // Refresh catalog/impact for everyone and account-specific listings/favorites for signed-in users.
 useEffect(()=>{
   let stopped=false, running=false, requestId=0;
   const activeUserId=session?.user?.id||null;
   const sync=async()=>{
     if(!authReady || stopped || running || document.visibilityState!=='visible')return;
     running=true;
     const id=++requestId, startGeneration=generation.current;
     try{
       const [nextBooks,nextImpact,nextSupport]=await Promise.all([
         api.list('/books'),api('/impact'),api.list('/support')
       ]);
       if(stopped || id!==requestId || startGeneration!==generation.current)return;
       if(activeUserId){
         const [nextOwn,nextFavorites,nextFavoriteBooks,nextComplaints] = await Promise.all([
           api.list('/me/books'),api('/me/favorites'),api('/me/favorite-books'),api.list('/me/complaints')
         ]);

         if(stopped || id!==requestId || startGeneration!==generation.current)return;
         const {data:{session:current}}=await client.auth.getSession();
         if(stopped || current?.user?.id!==activeUserId || startGeneration!==generation.current)return;
         setOwn(nextOwn);setFavorites(nextFavorites);setFavoriteBooks(nextFavoriteBooks);
         setComplaints(nextComplaints);

       }else{
         // Do not display an anonymous response after signing in during a fetch.
         const {data:{session:current}}=await client.auth.getSession();
         if(stopped || current?.user?.id || startGeneration!==generation.current)return;
       }
       setBooks(nextBooks);setImpact(nextImpact);setSupport(nextSupport);
     }catch(e){
       if(import.meta.env.DEV && !stopped)console.warn('Katalog otomatik güncellenemedi:',e);
     }finally{running=false}
   };
   const timer=window.setInterval(sync,15000);
   const onVisible=()=>{if(document.visibilityState==='visible')sync()};
   const onFocus=()=>sync();
   document.addEventListener('visibilitychange',onVisible);
   window.addEventListener('focus',onFocus);
   return()=>{stopped=true;requestId++;window.clearInterval(timer);
     document.removeEventListener('visibilitychange',onVisible);
     window.removeEventListener('focus',onFocus)};
 },[api,client,authReady,session?.user?.id]);
 // Keep an already-open book detail up to date (e.g. when another user changes the price).
 useEffect(()=>{
   if(!modal?.book?.id)return;
   const newest=books.find(book=>book.id===modal.book.id)
     ||own.find(book=>book.id===modal.book.id);
   if(!newest)return;
   setModal(current=>{
     if(!current?.book || current.book.id!==newest.id)return current;
     const b=current.book;
     if(b.price===newest.price && b.title===newest.title && b.status===newest.status && b.description===newest.description && b.image_url===newest.image_url && b.kind===newest.kind)return current;
     return {...current,book:{...b,...newest}};
   });
 },[books,own,modal?.book?.id]);
 useEffect(()=>{if(!notice)return;const timer=setTimeout(()=>setNotice(''),5000);return()=>clearTimeout(timer)},[notice]);
 const requireUser=()=>{if(!session){navigate('/auth/login',{state:{from:location.pathname}});return false}return true};
 const share=()=>{if(requireUser())navigate('/books/new')};
 async function act(path,body,method='POST'){setBusy(true);try{await api(path,{method,...(body?{body}: {})});setNotice('İşlem kaydedildi.');setModal(null);await refresh()}catch(e){setError(e.message);throw e}finally{setBusy(false)}}
 const run=(...args)=>act(...args).catch(()=>{});
 const refreshTransactions = useCallback(async () => {
    if (!session) return;

    const requestGeneration = generation.current;
    const requestId = ++transactionRefreshId.current;
    const requestUserId = session.user.id;

    try {
      const updated = await api.list('/me/transactions');
      const {data: {session: current}} = await client.auth.getSession();

      if (!isCurrentTransactionRefresh({
        requestGeneration,
        currentGeneration: generation.current,
        requestId,
        currentRequestId: transactionRefreshId.current,
        requestUserId,
        currentUserId: current?.user?.id
      })) return;

      setTransactions(updated);
    } catch (e) {
      if (requestGeneration === generation.current &&
          requestId === transactionRefreshId.current) {
        setError(e.message || 'İşlemler yenilenemedi.');
      }
    }
  }, [api, client, session?.user?.id]);

  async function done(){setModal(null);setNotice('Bilgiler kaydedildi.');await refresh()}
 async function favorite(id){if(!requireUser())return;const exists=favorites.includes(id);askConfirm(exists?'Favorilerden çıkar':'Favorilere ekle',exists?'Bu kitabı favorilerinden çıkarmak istiyor musun?':'Bu kitabı favorilerine eklemek istiyor musun?',()=>run(`/me/favorites/${id}`,null,exists?'DELETE':'PUT'),exists?'Evet, çıkar':'Evet, ekle')}
 const recentBooks=[...books].sort((a,b)=>b.id-a.id).slice(0,6);
  const filtered=books.filter(b=>(!onlyFavorites||favorites.includes(b.id))&&(kind==='Tümü'||b.kind===kind)&&(category==='Tüm kategoriler'||b.category===category)&&`${b.title} ${b.author} ${b.isbn}`.toLocaleLowerCase('tr').includes(query.toLocaleLowerCase('tr'))).sort((a,b)=>sort==='Kitap adı'?a.title.localeCompare(b.title,'tr'):b.id-a.id);
 const unread=notifications.filter(n=>!n.read_at).length;
 const editingBook=view==='bookEdit'?own.find(b=>location.pathname===`/books/${b.id}/edit`):null;
 const updateLocalBook=saved=>{if(!saved?.id)return;const merge=b=>b.id===saved.id?{...b,...saved}:b;setBooks(current=>current.map(merge));setOwn(current=>current.map(merge));setFavoriteBooks(current=>current.map(b=>b.id===saved.id?{...b,...saved}:b))};
 function bookCard(b){return <article className="book-card" key={b.id}><div className="book-stage"><span className={`badge pk-kind-${b.kind==='Bağış'?'donation':b.kind==='Takas'?'swap':'sale'}`}>{b.is_demo?'Örnek ilan':b.kind==='Bağış'?'Ücretsiz bağış':b.kind==='Takas'?'Kitap takası':'Örnek satış'}</span><button className={`favorite ${favorites.includes(b.id)?'saved':''}`} aria-label={`${b.title} favori`} aria-pressed={favorites.includes(b.id)} onClick={()=>favorite(b.id)}><Heart size={18} fill={favorites.includes(b.id)?'currentColor':'none'}/></button>{signed[b.image_url]?<button className="photo-cover" onClick={()=>setModal({type:'detail',book:b})}><img src={signed[b.image_url]} alt={`${b.title} fotoğrafı`}/></button>:<button className="book-cover" style={{'--book-color':b.color}} onClick={()=>setModal({type:'detail',book:b})} aria-label={`${b.title} ayrıntıları`}><small>{b.author}</small><strong>{b.title}</strong><div className="cover-symbol"><BookOpen size={30}/></div><span>PATİKİTAP KÜTÜPHANESİ</span></button>}</div><div className="book-info"><small>{b.category} · {b.condition}</small><h3><button onClick={()=>setModal({type:'detail',book:b})}>{b.title}</button></h3><p>{b.author}</p><div className="location"><MapPin size={13}/>{b.location}</div><div className="card-bottom"><b>{b.kind==='Satış'?money(b.price):b.kind==='Takas'?'Bir hikâyeye karşılık':'Bir teşekkür yeter'}</b><button className="pk-card-action" aria-label={`${b.title} kitabını incele`} onClick={()=>setModal({type:'detail',book:b})}>İncele <ArrowUpRight size={16}/></button></div></div></article>}
 return <><div className="scroll-progress" aria-hidden="true"/><div className="announcement"><PawPrint size={14}/> Oku, paylaş, destek ol. </div><header><button className="brand-button" onClick={()=>setView('catalog')}><img className="logo" src="/patikitap-logo-transparent.png" alt="PatiKitap ana sayfa"/></button><nav><button className={view==='catalog'?'active':''} onClick={()=>setView('catalog')}>Ana Sayfa</button><button className={view==='books'?'active':''} onClick={()=>setView('books')}>Kitaplar</button><button onClick={share}>Kitap Ekle</button><button onClick={()=>setView('impact')}>Etki</button>{session&&<button onClick={()=>setView('account')}>Hesabım {unread>0&&<b className="notification-count">{unread}</b>}</button>}{me?.is_admin&&<button onClick={()=>setView('admin')}><Shield size={14}/> Yönetim</button>}</nav><div className="header-actions">{session?<button className="icon-button" aria-label="Çıkış yap" onClick={()=>askConfirm('Çıkış yapılsın mı?','Oturumun sonlandırılacak. Kaydedilmemiş form bilgilerin kaybolabilir.',async()=>{try{await client.auth.signOut();setView('catalog');setMe(null);setAdminData(null);setSigned({});setModal(null)}catch(e){setError(e.message||'Çıkış yapılamadı.')}},'Evet, çıkış yap')}><LogOut size={18}/> Çıkış Yap </button>:<button className="secondary small" onClick={()=>navigate('/auth/login')}>Giriş yap</button>}</div></header><div className="mobile-nav"><button onClick={()=>setView('catalog')}>Ana Sayfa</button><button onClick={()=>setView('books')}>Kitaplar</button><button onClick={share}>Kitap Ekle</button>{me?.is_admin&&<button onClick={()=>setView('admin')}>Yönetim</button>}</div>
 <main>{error&&<div className="error global-error" role="alert"><div><strong>İşlem tamamlanamadı.</strong><p>{error}</p><small>Bağlantını kontrol edip yeniden deneyebilirsin.</small></div><button onClick={refresh}>Tekrar dene</button><button aria-label="Hata mesajını kapat" onClick={()=>setError('')}><X size={14}/></button></div>}
 {view==='catalog'&&<><section className={`recent-home ${!loading&&!recentBooks.length?"recent-home-empty":""}`}><div className="section-heading"><div><div className="eyebrow">PATİKİTAP RAFI</div><h2>Yeni Eklenen Kitaplar</h2><p>En son paylaşılan kitapları keşfet.</p></div><button className="secondary" onClick={()=>setView('books')}>Tüm Kitaplar <ArrowUpRight size={16}/></button></div>{loading?<p className="empty">Kitaplar yükleniyor…</p>:recentBooks.length?<div className={`book-grid pk-home-books-${recentBooks.length===1?'one':recentBooks.length===2?'two':'many'}`}>{recentBooks.map(bookCard)}</div>:<div className="pk-empty-books"><BookOpen size={34}/><h3>Bu rafta henüz kitap yok</h3><p>İlk kitabını paylaşarak PatiKitap hikâyesini başlatabilirsin.</p><button className="primary" onClick={share}>Kitap Ekle <Plus size={16}/></button></div>}</section><section className="hero"><div className="hero-copy"><div className="eyebrow"><span/> PAYLAŞTIKÇA ÇOĞALAN HİKÂYELER</div><h1>Kitabın yeni bir<br/>yuva bulsun.<br/><em>Bir pati umut bulsun.</em></h1><p>Rafında bekleyen kitapları paylaş, okumak istediğin hikâyeleri keşfet. Bağışla, takas et veya örnek satış sürecine katıl.</p><div className="hero-actions"><button className="primary" onClick={()=>setView('books')}>Kitapları keşfet <ArrowUpRight size={19}/></button><button className="text-button" onClick={share}>Ben de kitap paylaşayım</button></div><div className="prototype hero-disclaimer">Satış ve mama desteği bu sürümde simülasyondur. Örnek ilanlar talep edilemez.</div></div><div className="hero-art"><div className="orbit"/><span className="spark s1">✦</span><div className="book-stack"><div className="spine spine1">PAYLAŞTIKÇA</div><div className="spine spine2">YENİ HİKÂYELER</div><div className="spine spine3">BİRLİKTE DAHA GÜZEL</div></div><div className="cover hero-cover"><span>PATİKİTAP SEÇKİSİ</span><BookOpen size={48}/><h2>Her kitap<br/>bir başlangıç.</h2><small>OKU · PAYLAŞ · DESTEK OL</small></div><div className="floating"><span className="round"><PawPrint size={24}/></span><div><b>İyiliğe bir sayfa aç.</b><small>Hikâyen bir patiyle buluşsun.</small></div></div><div className="round-note">Birlikte<br/><b>iyi gelelim ♡</b></div></div></section><JourneyOverview onExplore={()=>setView('books')} onAddBook={share}/><section className="survey-invite" aria-labelledby="survey-title"><div><h2 id="survey-title">PatiKitap’ı birlikte geliştirelim</h2><p>2 dakikalık anketimize katıl.</p></div><a className="primary survey-link" href="https://docs.google.com/forms/d/e/1FAIpQLSeQgyDRH83iVGy4Jjnki75TJ9Uyfx9PsDmY-_DG7lXzHFXr2g/viewform" target="_blank" rel="noopener noreferrer" aria-label="Ankete Katıl (yeni sekmede açılır)">Ankete Katıl <ArrowUpRight size={18} aria-hidden="true"/></a></section></>}{view==='books'&&<><section id="kitaplar" className="catalog"><div className="section-heading"><div><div className="eyebrow">RAFLARDAN YENİ YOLCULUKLARA</div><h2>Sıradaki hikâyeni bul.</h2></div><button className="secondary" onClick={refresh}><RefreshCw size={14}/> Yenile</button></div><div className="toolbar"><label className="search"><Search size={20}/><input aria-label="Kitap, yazar veya ISBN ara" placeholder="Kitap, yazar veya ISBN ara…" value={query} onChange={e=>setQuery(e.target.value)}/></label><Select values={['Tüm kategoriler','Roman','Edebiyat','Bilim','Çocuk','Diğer']} aria-label="Kategori" value={category} onChange={e=>setCategory(e.target.value)}/><Select values={['Yeni eklenenler','Kitap adı']} aria-label="Sıralama" value={sort} onChange={e=>setSort(e.target.value)}/></div><div className="pk-catalog-help"><BookOpen size={18}/><span>Bağış ücretsizdir, takasta kendi kitabını teklif edersin, satışta yalnızca demo ödeme kullanılır. Kitabı inceleyerek talep başlatabilirsin.</span></div><div className="tabs">{['Tümü','Bağış','Takas','Satış'].map(k=><button key={k} className={kind===k?'selected':''} aria-pressed={kind===k} onClick={()=>setKind(k)}>{k}</button>)}<button type="button" className={onlyFavorites?'selected':''} aria-pressed={onlyFavorites} onClick={()=>{if(requireUser())setOnlyFavorites(prev=>!prev)}}><Heart size={12}/> {onlyFavorites?'Favoriler ✓':'Favoriler'}</button>{(onlyFavorites||query||kind!=='Tümü'||category!=='Tüm kategoriler'||sort!=='Yeni eklenenler')&&<button type="button" className="pk-clear-filters" onClick={()=>{setOnlyFavorites(false);setKind('Tümü');setCategory('Tüm kategoriler');setQuery('');setSort('Yeni eklenenler')}}>Filtreleri temizle</button>}<span>{filtered.length} sonuç</span></div>{loading?<div className="empty">Kitaplar yükleniyor…</div>:filtered.length?<div className={`book-grid pk-catalog-${Math.min(filtered.length,visibleCount)===1?'one':Math.min(filtered.length,visibleCount)===2?'two':'many'}`}>{filtered.slice(0,visibleCount).map(bookCard)}</div>:<div className="pk-empty-results"><BookOpen size={28}/><h3>{onlyFavorites?'Favoriler filtresi açık':'Aramana uygun kitap bulunamadı'}</h3><p>{onlyFavorites?'Yalnızca favoriye eklediğin kitaplar gösteriliyor. Diğer ilanları görmek için filtreyi kapat.':'Arama veya kategori filtrelerini temizleyerek tekrar dene.'}</p><button type="button" className="secondary" onClick={()=>{setOnlyFavorites(false);setQuery('');setCategory('Tüm kategoriler');setKind('Tümü')}}>Tüm kitapları göster</button></div>}{filtered.length>visibleCount&&<button className="secondary load-more" onClick={()=>setVisibleCount(visibleCount+24)}>Daha fazla kitap göster ({filtered.length-visibleCount})</button>}</section><section className="how"><div className="eyebrow">İYİLİK ÜÇ ADIM UZAKTA</div><h2>Bir raftan diğerine, sevgiyle.</h2><div className="steps">{[['01','Kitabını paylaş','İlanını oluştur; bağış, takas veya satış seç.'],['02','Talebi değerlendir','Uygun talebi kabul et, teslimat koşullarını belirle.'],['03','Teslimi birlikte onayla','İki taraf da onaylasın; paylaşım ve örnek destek kaydı tamamlansın.']].map(([n,t,d])=><div key={n}><span>{n}</span><h3>{t}</h3><p>{d}</p></div>)}</div></section></>}
   {((view==='bookNew')||(view==='bookEdit'&&editingBook))&&session&&me&&<section className="workspace book-create-page"><div className="eyebrow">PATİKİTAP · {editingBook?'İLAN DÜZENLE':'YENİ İLAN'}</div><div className="book-create-heading"><div><h1 className="page-title">{editingBook?'Kitap bilgilerini düzenle':'Kitabını paylaş'}</h1><p className="muted">{editingBook?'Kitap bilgilerini ve fiyatı aynı sayfada güncelle.':'Kitabının bilgilerini doldur, bağış, takas veya örnek satış olarak yayınla.'}</p></div><button className="secondary" onClick={()=>setView(editingBook?'account':'books')}>Geri dön</button></div><div className="book-create-layout"><div className="book-create-panel"><div className="pk-form-intro"><span>01 · KİTAP BİLGİLERİ</span><h2>{editingBook?'İlanı düzenle':'Yeni kitap ilanı'}</h2><p>Paylaşım türünü seçtiğinde uygun seçenekler açılır. Fiyat değişikliği kaydedildiğinde ekrana hemen yansır.</p></div><BookForm key={editingBook?.id||'new-book'} api={api} book={editingBook||undefined} onSaved={updateLocalBook} done={()=>{setNotice(editingBook?'Kitap bilgileri güncellendi.':'Kitabın başarıyla eklendi.');navigate(editingBook?'/account':'/books');refresh()}}/></div><aside className="book-create-aside"><div className="pk-aside-icon"><PawPrint size={23}/></div><h2>Paylaşım türleri</h2><p><b>Bağış:</b> Kitabını ücretsiz paylaş. Ödeme gerekmez.</p><p><b>Takas:</b> Başka bir kitap karşılığında paylaş. Ödeme gerekmez.</p><p><b>Satış:</b> Örnek ödeme akışı kullanılır. Gerçek para tahsil edilmez.</p><div className="prototype">Satıştaki %20 destek hesabı ve ödeme işlemleri yalnızca simülasyondur.</div></aside></div></section>}
 {view==='bookEdit'&&session&&me&&!editingBook&&<section className="workspace"><h1 className="page-title">Düzenlenecek ilan bulunamadı</h1><p className="muted">İlan henüz yüklenmemiş, kaldırılmış veya hesabına ait olmayabilir.</p><button className="secondary" onClick={()=>setView('account')}>Hesabıma dön</button></section>}
{view==='impact'&&<section className="workspace"><div className="eyebrow">ŞEFFAF PAYLAŞIM</div><h1 className="page-title">Birlikte oluşturduğumuz etki</h1><p className="prototype">Gerçek ödeme, bağış tahsilatı veya mama teslimatı yapılmaz. Aşağıdaki destek tutarları %20 örnek oranıyla hesaplanan simülasyon kayıtlarıdır. İşlem gideri örnek modelde sıfırdır.</p><CommunitySupport books={books}/><h2 className="pk-v11-data-heading">PatiKitap uygulama verileri</h2><p className="pk-v11-data-note">Aşağıdaki değerler PatiKitap sistemindeki kayıtları gösterir. Demo satış ve destek tutarları ayrı belirtilir.</p><div className="metrics">{[[impact.active_books||0,'Aktif kullanıcı ilanı'],[impact.completed_transactions||0,'Tamamlanan paylaşım'],[money((impact.simulated_support_cents||0)/100),'Simüle edilen destek'],[money(0),'Gerçekleşen mama desteği']].map(([v,l])=><div key={l}><b>{v}</b><span>{l}</span></div>)}</div><h2>Destek kayıtları</h2>{support.length?support.map(s=><article className="row-card" key={s.id}><div><b>{money(s.amount_cents/100)}</b> <Status value={s.status}/><p>{s.organization||'Kuruluş henüz belirtilmedi'}</p><p>{s.note}</p><small>{stamp(s.created_at)} · Simülasyon</small></div></article>):<p className="empty">Tamamlanan örnek satışlardan oluşan destek kayıtları burada görünecek.</p>}</section>}
 {view==='account'&&session&&me&&<Account onNewBook={share} onEditBook={book=>navigate(`/books/${book.id}/edit`)} favorites={favoriteBooks} onUnfavorite={id=>askConfirm('Favorilerden çıkar','Bu kitabı favorilerinden kaldırmak istiyor musun?',()=>run(`/me/favorites/${id}`,null,'DELETE'),'Evet, çıkar')} api={api} me={me} own={own} requests={requests} transactions={transactions} notifications={notifications} complaints={complaints} busy={busy} run={run} setModal={setModal} done={done} refreshTransactions={refreshTransactions}/>}
 {view==='admin'&&me?.is_admin&&adminData&&<Admin api={api} data={adminData} setModal={setModal} me={me}/>}

 {['account','admin','password','bookNew','bookEdit'].includes(view)&&!authReady&&<p className="empty" role="status">Oturum kontrol ediliyor…</p>}
 {['account','admin','password','bookNew','bookEdit'].includes(view)&&authReady&&!session&&<Navigate to="/auth/login" replace state={{from:location.pathname}}/>}
 {view==='account'&&session&&!me&&<p className="empty" role="status">Hesap bilgileri yükleniyor. Hata varsa yukarıdaki Yenile düğmesini kullan.</p>}
 {view==='admin'&&session&&(!me||me.is_admin&&!adminData)&&<p className="empty" role="status">Yönetim verileri yükleniyor. Hata varsa yukarıdaki Yenile düğmesini kullan.</p>}
 {view==='admin'&&me&&!me.is_admin&&<p className="empty" role="alert">Bu sayfa yönetici yetkisi gerektirir.</p>}
 {view==='auth'&&<section className="workspace auth-page"><h1>Hesabına eriş</h1><AuthForm key={location.pathname} initialMode={authModes[location.pathname]} onModeChange={mode=>navigate(Object.keys(authModes).find(path=>authModes[path]===mode),{state:location.state})} client={client} done={()=>{navigate(safeReturnPath(location.state?.from),{replace:true});refresh()}}/></section>}
 {view==='password'&&authReady&&(!session||client.authCallbackError)&&<section className="workspace auth-page"><h1>Yeni parola bağlantısı iste</h1><p role="alert" className="error">Bu bağlantı kullanılmış, süresi dolmuş veya bu tarayıcıda doğrulanamıyor. Yeni bağlantı iste ve gelen son e-postadaki bağlantıya tıkla.</p><button className="primary" onClick={()=>navigate('/auth/forgot-password',{replace:true})}>Yeni bağlantı iste</button></section>}
 {view==='password'&&session&&!client.authCallbackError&&<section className="workspace auth-page"><h1>Parolanı güncelle</h1><PasswordForm client={client} done={()=>{client.passwordRecovery=false;navigate('/account',{replace:true});done()}}/></section>}
 {view==='notfound'&&<section className="empty"><h1>Sayfa bulunamadı</h1><button className="primary" onClick={()=>setView('catalog')}>Ana sayfaya dön</button></section>}
 </main><footer><img className="logo" src="/patikitap-logo-transparent.png" alt="PatiKitap"/><span>Oku, Paylaş, Destek Ol.</span><small>Selçuk Üniversitesi · Topluma Hizmet Uygulamaları · 2026</small></footer>{notice&&<div className="toast" role="status"><Check size={18}/>{notice}</div>}
 {modal&&!globalConfirm&&<Modal key={modal.type} title={({auth:'PatiKitap’a hoş geldin',password:'Parolanı güncelle',book:modal.book?'İlanı düzenle':'Kitabını paylaş',detail:modal.book?.title,request:'Kitabı talep et',delivery:'Teslimat bilgileri',complaint:'Sorun bildir',resolve:'Şikâyeti sonuçlandır',moderate:'İlan moderasyonu',userstate:'Hesap erişimi',support:'Örnek destek belgesi',confirm:'Teslimi onayla'})[modal.type]} close={()=>setModal(null)}>
 {modal.type==='auth'&&<AuthForm client={client} done={done}/>}{modal.type==='password'&&<PasswordForm client={client} done={done}/>}{modal.type==='book'&&<BookForm api={api} book={modal.book} done={done}/>}{modal.type==='request'&&<RequestForm api={api} book={modal.book} ownBooks={own} done={done}/>}{modal.type==='delivery'&&<DeliveryForm api={api} delivery={modal.delivery} done={done}/>}
 {modal.type==='detail'&&<BookDetailPanel book={modal.book} onEdit={()=>{const id=modal.book.id;setModal(null);navigate(`/books/${id}/edit`)}} signedUrl={signed[modal.book.image_url]} isOwner={modal.book.owner_id===me?.id} isFavorite={favorites.includes(modal.book.id)} onFavorite={()=>favorite(modal.book.id)} onRequest={()=>{if(requireUser())setModal({type:'request',book:modal.book})}} onReport={()=>{if(requireUser())setModal({type:'complaint',book:modal.book})}}/>}
 {modal.type==='confirm'&&<><p>Bağış/satışta alıcı kitabı aldığını, ilan sahibi teslim ettiğini; takasta ise her iki taraf beklediği kitabı aldığını onaylar. Yalnızca teslim gerçekten tamamlandıysa onayla.</p><button disabled={busy} className="primary" onClick={()=>run(`/transactions/${modal.transaction.id}/confirm`)}>Evet, kendi teslimimi onaylıyorum</button></>}
 {modal.type==='complaint'&&<TextAction label="Sorunu açıkla (en az 10 karakter)" button="Bildirimi gönder" submit={reason=>act('/complaints',{reason,book_id:modal.book?.id||null,transaction_id:modal.transaction?.id||null})}><p className="muted">Devam eden işlem için bildirim oluşturursan süreç yönetici incelemesine kadar durdurulur.</p></TextAction>}
 {modal.type==='resolve'&&<TextAction label="Karar ve gerekçe (en az 10 karakter)" fields={[{key:'outcome',label:'Sonuç',value:'resolved',values:[['resolved','Çözüldü, işleme devam'],['dismiss','Şikâyeti kapat'],...(modal.complaint.transaction_id?[['cancel_transaction','İşlemi iptal et']]:[])]}]} submit={(resolution,e)=>act(`/admin/complaints/${modal.complaint.id}/resolve`,{resolution,outcome:e.outcome})}><p>{modal.complaint.reason}</p></TextAction>}
 {modal.type==='moderate'&&<TextAction label="Gerekçe" submit={reason=>act(`/admin/books/${modal.book.id}/moderate`,{reason,hidden:modal.book.status!=='hidden'})}/>}
 {modal.type==='userstate'&&<TextAction label="Gerekçe" submit={reason=>act(`/admin/users/${modal.user.id}`,{reason,disabled:!modal.user.disabled},'PATCH')}/> }
 {modal.type==='support'&&<TextAction label="Örnek destek notu" initial={modal.support.note} fields={[{key:'organization',label:'Kuruluş adı (örnek)',value:modal.support.organization,required:true},{key:'document_url',label:'Örnek belge HTTPS bağlantısı',type:'url',value:modal.support.document_url}]} submit={(note,e)=>act(`/admin/support/${modal.support.id}`,{note,...e},'PATCH')}><p className="prototype">Bu kayıt simülasyon olarak kalır. Gerçek mama teslimatı veya para transferi anlamına gelmez.</p></TextAction>}
 </Modal>}{globalConfirm&&<Modal title={globalConfirm.title} close={()=>setGlobalConfirm(null)}><p>{globalConfirm.description}</p><div className="pk-confirm-actions"><button type="button" className="secondary" onClick={()=>setGlobalConfirm(null)}>Vazgeç</button><button type="button" className="primary" disabled={busy} onClick={()=>{const action=globalConfirm.onConfirm;setGlobalConfirm(null);action()}}>{globalConfirm.confirmLabel}</button></div></Modal>}<ExperienceControls/></>
}
