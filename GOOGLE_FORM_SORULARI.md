# PatiKitap – Selçuk Üniversitesi Topluma Hizmet Uygulamaları Saha Anketi

**Form başlığı:** PatiKitap Kullanıcı Deneyimi ve Kitap Paylaşımı Anketi

**Form açıklaması (kopyalanabilir):**
Selçuk Üniversitesi Teknoloji Fakültesi Bilgisayar Mühendisliği Bölümü Topluma Hizmet Uygulamaları dersi kapsamında geliştirilen PatiKitap uygulamasını değerlendirmek amacıyla hazırlanmıştır. Anket gönüllüdür; ad, öğrenci numarası ve e-posta adresi istenmez. Lütfen uygulamayı kısaca deneyip görüşlerinizi paylaşın. Yanıtlar toplu değerlendirilerek dersin saha çalışması ve proje iyileştirmeleri için kullanılacaktır. Demo satışlar ve %20 mama desteği simülasyondur; gerçek ödeme veya bağış gerçekleşmez. Kimlik ve iletişim bilgisi yazmayın.

**Google Forms ayarları:** Yanıtlayan e-postalarını toplama: Kapalı. Kurumla sınırla/oturum açma zorunluluğu: Kapalı (izin verilen kapsamda). Form açıklamasında veri sorumlusu, iletişim ve saklama politikası için öğretim elemanıyla onaylanan bilgileri kullanın. Görüntü/ses izinleri bu anketin dışında yazılı onamla alınmalıdır.

1. **PatiKitap uygulamasını hangi cihazda denediniz?** (Tek seçim, zorunlu)
   - Telefon
   - Bilgisayar
   - Tablet
2. **Uygulamada kitap bulmak ve filtreleri kullanmak ne kadar kolaydı?** (1–5 doğrusal ölçek, zorunlu; 1 = Çok zor, 5 = Çok kolay)
3. **Kitap ekleme ve ISBN ile bilgi doldurma bölümü ne kadar anlaşılırdı?** (Tek seçim, zorunlu)
   - Çok anlaşılır
   - Kısmen anlaşılır
   - Anlaşılır değildi
   - Bu özelliği denemedim
4. **PatiKitap'ta hangi paylaşım modelini kullanmak istersiniz?** (Tek seçim, zorunlu)
   - Ücretsiz kitap bağışı
   - Kitap takası
   - Örnek satış
   - Henüz karar vermedim
5. **Bağış, takas veya satış işleminde sıradaki adımı anlamakta zorlandınız mı?** (Tek seçim, zorunlu)
   - Hayır, adımlar açıktı
   - Bazen zorlandım
   - Evet, zorlandım
   - İşlem başlatmadım
6. **Kitapların yeniden kullanılmasını ve öğrencilere ulaşmasını destekleyen bu uygulamayı faydalı buldunuz mu?** (1–5 doğrusal ölçek, zorunlu; 1 = Hiç faydalı değil, 5 = Çok faydalı)
7. **Satışlarda gösterilen %20 *örnek* mama desteği ve THKD'nin resmî bağış sayfasına gönüllü yönlendirme hakkında ne düşünüyorsunuz?** (Tek seçim, zorunlu)
   - Fikir faydalı ve açıklayıcı
   - Fikir güzel ama demo/gerçek bağış ayrımı daha net olmalı
   - Fikri yararlı bulmadım
   - Bu bölümü görmedim
8. **PatiKitap'ı daha iyi hâle getirmek için öneriniz veya yaşadığınız bir sorun var mı?** (Paragraf, isteğe bağlı; kişisel bilgi yazılmaması hatırlatılmalı)

**Kısa saha ölçümü (anket dışı):** Katılımcı sayısı, form yanıt sayısı, oluşturulan gerçek ilan sayısı, tamamlanan gerçek kitap teslimleri, gözlenen hata/sorun sayısı ve anketlerin toplu dağılımları. Her rakam yalnızca gerçekten kaydedildiyse rapora yazılmalı.

**Anket bağlantısını siteye ekleme:** Formu Google Forms'ta oluşturup **Gönder → Bağlantı** üzerinden paylaşıma açık `https://forms.gle/...` veya `https://docs.google.com/forms/...` adresini kopyalayın. `frontend/.env.local` içine `VITE_PATIKITAP_SURVEY_URL=https://forms.gle/GERCEK_FORM_ADRESI` satırını ekleyin ve `npm run dev` sunucusunu yeniden başlatın. Canlı Render sürümünde aynı `VITE_PATIKITAP_SURVEY_URL` değeri *frontend build sırasında* sağlanmalıdır; yalnızca sonradan backend ortam değişkeni olarak eklemek, önceden üretilmiş Vite dosyalarını değiştirmez.
