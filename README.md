# Polat POS

Polat POS, küçük ve orta ölçekli bir malzeme/market işletmesi için hazırlanmış yerel masaüstü satış sistemi. Ürün ekleme, satış oluşturma, sepet takibi ve fatura PDF çıktısı üretme işlevlerini sağlar.

Bu proje Electron + SQLite + jsPDF kullanılarak geliştirilmiştir. Veriler bilgisayarda yerel olarak saklanır; ayrı bir sunucu kurmadan çalışır.

## Neler yapar?

- Ürün ekleme, düzenleme ve silme
- Sepet / satış oluşturma
- KDV ve indirim hesabı
- Fatura PDF üretimi
- Yerel veritabanı ile veri saklama

## Gereksinimler

- Node.js 18 veya üzeri
- npm
- Bilgisayarınızda yerel terminal erişimi

## Kurulum

1. Projeyi klonlayın:

```bash
git clone https://github.com/kullaniciAdi/projeAdi.git
cd projeAdi
```

2. Bağımlılıkları yükleyin:

```bash
npm install
```

3. Uygulamayı başlatın:

```bash
npm start
```

Uygulama açıldığında ürün yönetimi ve satış ekranı kullanılabilir.

## Geliştirme için temel yapı

- `main.js` — Electron ana pencere ve uygulama başlangıcı
- `preload.js` — güvenli arayüz erişimi
- `src/views/` — ekran HTML şablonları
- `src/frontend/` — arayüz mantığı
- `src/backend/` — veritabanı ve satış/ürün servisleri

## Projeyi GitHub'a yükleme

Aşağıdaki adımları terminalde sırayla çalıştırın:

1. GitHub'da yeni bir repository oluşturun.
   - GitHub ana sayfasında “New repository” seçin
   - Repo adına örneğin `polat-pos` yazın
   - “Public” veya “Private” seçin
   - “Create repository” tıklayın

2. Proje klasöründe git başlatın:

```bash
git init
```

3. Tüm dosyaları ekleyin:

```bash
git add .
```

4. İlk commit'i oluşturun:

```bash
git commit -m "Initial commit"
```

5. GitHub repo adresini ekleyin:

```bash
git branch -M main
git remote add origin https://github.com/kullaniciAdi/projeAdi.git
```

6. Yükleyin:

```bash
git push -u origin main
```

İsterseniz GitHub hesabınızda repo zaten varsa bu adımı kullanın:

```bash
git remote set-url origin https://github.com/kullaniciAdi/projeAdi.git
git push -u origin main
```

## Paketleme (opsiyonel)

Distribusyon üretmek için:

```bash
npm run build
```

Bu komut Electron paketleme çıktısı üretmeye çalışır.

## Not

Bu proje yerel kullanım için tasarlanmıştır. Eğer isterseniz sonraki adımda bunu daha da geliştirebiliriz:

- üretim paketleme
- otomatik yedekleme
- loglama
- test ve CI kurulumları
